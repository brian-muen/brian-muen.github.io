// Draws the live robot and runs it in step with the clock. The task itself is in sim.js.
import * as T from './three.module.min.js?v=1798487792';
import load from './mujoco.js?v=1798487792';
import {Rider, park} from './sim.js?v=1798487792';

const STEP = .02, {PI} = Math, at = f => new URL(f, import.meta.url);
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

async function files(progress) {
  // Sizes in bytes, to show how far the download is.
  const list = {'robot.json': 46e3, 'policy.bin': 2.6e6, 'motions.bin': .5e6, 'meshes.bin': .5e6, 'mujoco.wasm': 10.1e6};
  const total = Object.values(list).reduce((a, b) => a + b); let done = 0;
  const [json, policy, motions, meshes, wasm] = await Promise.all(Object.keys(list).map(async name => {
    const r = await fetch(at(name + '?v=1798487792'));
    if (!r.ok) throw Error(`${name}: ${r.status}`);
    const counted = new TransformStream({transform(chunk, out) { progress(Math.min(1, (done += chunk.length) / total)); out.enqueue(chunk); }});
    return new Response(r.body.pipeThrough(counted)).arrayBuffer();
  }));
  const meta = JSON.parse(new TextDecoder().decode(json));
  // Weights are stored as half floats after the 1228 full-precision input statistics.
  const packed = new Uint16Array(policy, 4912), weights = new Float32Array(1228 + packed.length);
  weights.set(new Float32Array(policy, 0, 1228));
  packed.forEach((h, i) => {
    const e = h >> 10 & 31, m = h & 1023, v = e ? 2 ** (e - 15) * (1 + m / 1024) : 2 ** -14 * m / 1024;
    weights[1228 + i] = h & 0x8000 ? -v : v;
  });
  const rows = meta.clips.length * meta.variants * 91;
  return {
    meta, xml: meta.xml, policy: weights, grab: new Float32Array(motions, 0, rows), pelvis: new Float32Array(motions, rows * 4, rows * 4),
    reference: Float32Array.from(new Int16Array(motions, rows * 20), v => v / 1e4), meshes, wasm,
  };
}

function robot(rider, buffer) {
  const {meta, model, mj} = rider, bodies = new Map(), group = new T.Group();
  let v = 0, i = meta.meshes.reduce((n, m) => n + m.v, 0) * 6;
  const material = {};
  for (const m of meta.meshes) {
    const id = mj.mj_name2id(model, mj.mjtObj.mjOBJ_BODY.value, m.body);
    if (!bodies.has(id)) { const g = new T.Group(); bodies.set(id, g); group.add(g); }
    const from = new Int16Array(buffer, v, m.v * 3), index = new Uint16Array(buffer, i, m.i);
    v += m.v * 6; i += m.i * 2;
    const flat = new Float32Array(m.i * 3);
    index.forEach((k, j) => { for (let c = 0; c < 3; c++) flat[3 * j + c] = from[3 * k + c] / 3e4; });
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.BufferAttribute(flat, 3));
    geometry.setAttribute('normal', new T.BufferAttribute(normals(flat, index), 3));
    const c = m.color.join();
    material[c] ??= new T.MeshStandardMaterial({color: new T.Color(...m.color.map(x => x * x)), roughness: .55, metalness: .05, side: T.DoubleSide});
    const mesh = new T.Mesh(geometry, material[c]);
    mesh.castShadow = mesh.receiveShadow = true;
    bodies.get(id).add(mesh);
  }
  return {group, bodies};
}

// A see-through copy that shows the target motion.
function shadow(bodies) {
  const group = new T.Group(), copies = new Map(), back = {polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 3};
  // The first pass only fills the depth, so that nothing inside the body shows through.
  const solid = new T.MeshBasicMaterial({colorWrite: false, ...back});
  const tint = new T.MeshLambertMaterial({color: 0x19c39f, emissive: 0x0b7a63, transparent: true, opacity: .42, depthWrite: false, ...back});
  for (const [id, body] of bodies) {
    const g = new T.Group();
    for (const mesh of body.children) for (const [material, order] of [[solid, 1], [tint, 2]]) {
      const copy = new T.Mesh(mesh.geometry, material);
      copy.renderOrder = order; g.add(copy);
    }
    copies.set(id, g); group.add(g);
  }
  return {group, bodies: copies, tint};
}

// Smooth normals that keep edges sharper than 35 degrees.
function normals(p, index) {
  const n = index.length, faces = new Float32Array(n), out = new Float32Array(3 * n), near = new Map(), a = new T.Vector3(), b = new T.Vector3();
  for (let f = 0; f < n; f += 3) {
    const o = 3 * f;
    a.set(p[o + 3] - p[o], p[o + 4] - p[o + 1], p[o + 5] - p[o + 2]); b.set(p[o + 6] - p[o], p[o + 7] - p[o + 1], p[o + 8] - p[o + 2]);
    a.cross(b).toArray(faces, f);  // Its length weighs large faces more.
    for (let k = 0; k < 3; k++) { const v = index[f + k]; near.has(v) ? near.get(v).push(f) : near.set(v, [f]); }
  }
  for (let j = 0; j < n; j++) {
    a.fromArray(faces, j - j % 3); const size = a.length() || 1, sum = [0, 0, 0];
    for (const f of near.get(index[j])) {
      b.fromArray(faces, f);
      if (a.dot(b) > .82 * size * b.length()) for (let c = 0; c < 3; c++) sum[c] += faces[f + c];
    }
    a.fromArray(sum).normalize().toArray(out, 3 * j);
  }
  return out;
}

// The slope and the kicker: white, with a one metre grid that fades out around the rider.
function slope(lane) {
  const xs = [], ys = [-16, -10, -6, -2.75, -2.5, 0, 2.5, 2.75, 6, 10, 16], s = [0, 0, 0], p = [], index = [];
  for (let x = -14; x < 80; x += x > 9 && x < 14 ? .1 : .4) xs.push(x);
  xs.push(14, 14.25, 9.4); xs.sort((a, b) => a - b);
  for (const x of xs) for (const y of ys) p.push(x, lane + y, park.surface(x, y, s)[0] - .012);
  const w = ys.length;
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < w - 1; j++) { const k = i * w + j; index.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3)); geometry.setIndex(index); geometry.computeVertexNormals();
  const look = {value: new T.Vector3()};
  const snow = new T.Mesh(geometry, new T.ShaderMaterial({
    uniforms: {look}, side: T.DoubleSide,
    vertexShader: 'varying vec3 p; void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 p; uniform vec3 look;
      void main(){
        vec3 n=normalize(cross(dFdx(p),dFdy(p)));
        float wall=smoothstep(.75,.35,abs(n.z));
        vec2 w=fwidth(p.xy)+1e-6, gap=abs(p.xy-floor(p.xy+.5));
        vec2 line=clamp(.008/w+.9-gap/w,0.,1.)*clamp(.03/w,0.,1.);
        float away=length((p.xy-look.xy)/vec2(7.,5.)), fade=smoothstep(0.,1.,1.25-away);
        float grey=fade*(.2*max(line.x,line.y)*(1.-wall)+.1*wall);
        gl_FragColor=vec4(vec3(1.-grey),1.);
      }`,
  }));
  const shade = new T.Mesh(geometry, new T.ShadowMaterial({opacity: .17, color: 0x0b1526, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1}));
  shade.receiveShadow = true;
  return {snow, shade, look};
}

export async function start(canvas, {progress, change}) {
  const f = await files(progress);
  const rider = new Rider(await load({wasmBinary: f.wasm, print() {}, printErr: console.warn}), f);
  rider.halfLane = 12;  // There are no other lanes here.
  const {meta} = rider, {group, bodies} = robot(rider, f.meshes), ground = slope(meta.lane_y);
  const ghost = shadow(bodies), aim = new rider.mj.MjData(rider.model);
  ghost.group.visible = false;
  const renderer = new T.WebGLRenderer({canvas, antialias: true});
  renderer.setClearColor(0xffffff); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(40, 1, .1, 200), sun = new T.DirectionalLight(0xffffff, 2.1);
  camera.up.set(0, 0, 1);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .01;
  Object.assign(sun.shadow.camera, {left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 1, far: 16});
  const lamp = new T.DirectionalLight(0xffffff, 1.3);
  scene.add(group, ghost.group, ground.snow, ground.shade, sun, sun.target, lamp, lamp.target, new T.HemisphereLight(0xffffff, 0xc9d2de, 1.5));

  // Poses of the last two control steps; the picture is a blend, so slow motion stays smooth.
  const count = rider.model.nbody, blank = () => ({p: new Float64Array(3 * count), q: new Float64Array(4 * count)});
  const before = blank(), after = blank(), aimBefore = blank(), aimAfter = blank();
  const save = (a, b, data) => { a.p.set(b.p); a.q.set(b.q); b.p.set(data.xpos); b.q.set(data.xquat); };
  const keep = () => {
    save(before, after, rider.data);
    if (!ghost.group.visible) return;
    rider.target(aim.qpos); rider.mj.mj_kinematics(rider.model, aim);
    // Keep the shadow's board on top of the snow.
    const b = 3 * rider.board, under = park.surface(aim.xpos[b], aim.xpos[b + 1] - meta.lane_y, [0, 0, 0])[0] - aim.xpos[b + 2] + .02;
    if (under > 0) { aim.qpos[2] += under; rider.mj.mj_kinematics(rider.model, aim); }
    save(aimBefore, aimAfter, aim);
  };
  const view = {azimuth: 125, elevation: -13, distance: 3.9}, look = new T.Vector3(), q = new T.Quaternion(), r = new T.Quaternion();
  let trick = 'bs_360_indy', speed = .5, owed = 0, last = 0, running = false, visible = true, frame = 0, rest = 0, shove = 0, state = '';

  const say = (next, detail = '') => { if (next !== state) { state = next; change({state, detail, rider, trick}); } };
  const drop = () => {
    rider.reset(trick, meta.best?.[trick] ?? 0, {random: true}); rider.push.fill(0);
    keep(); keep(); owed = rest = shove = 0; look.set(...pelvis(1)); state = ''; say('riding');
  };
  const pelvis = t => [0, 1, 2].map(k => before.p[3 * rider.pelvis + k] * (1 - t) + after.p[3 * rider.pelvis + k] * t);

  const tick = () => {
    if (rest) return;
    if (shove && --shove === 0) rider.push.fill(0);
    rider.step(); keep();
    if (rider.fallen) { rest = 2.2; say('fell'); }
    else if (rider.landed && rider.since > 1.5 || rider.done) { rest = .9; say(rider.clean ? 'clean' : 'landed'); }
    else if (rider.landed && rider.since > .5) say(rider.clean ? 'clean' : 'landed');
    else if (rider.air > .1 && !rider.landed) say('air');
  };

  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { renderer.setPixelRatio(d); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  };
  const draw = t => {
    size();
    const robots = [[bodies, before, after]];
    if (ghost.group.visible) robots.push([ghost.bodies, aimBefore, aimAfter]);
    for (const [list, a, b] of robots) for (const [id, g] of list) {
      const p = 3 * id, o = 4 * id;
      g.position.set(...[0, 1, 2].map(k => a.p[p + k] * (1 - t) + b.p[p + k] * t));
      q.set(a.q[o + 1], a.q[o + 2], a.q[o + 3], a.q[o]); r.set(b.q[o + 1], b.q[o + 2], b.q[o + 3], b.q[o]);
      g.quaternion.copy(q.slerp(r, t));
    }
    look.set(...(view.center || pelvis(t))); if (!view.center) look.z -= .05; ground.look.value.copy(look);
    const a = view.azimuth * PI / 180, e = view.elevation * PI / 180, far = view.distance * Math.max(1, 1.15 / camera.aspect);
    const forward = new T.Vector3(Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e));
    camera.position.copy(look).addScaledVector(forward, -far);
    // Never below the snow.
    camera.position.z = Math.max(camera.position.z, park.base(camera.position.x)[0] + .25);
    camera.lookAt(look);
    sun.target.position.copy(look); sun.position.copy(look).add({x: -.8, y: -1.3, z: 8});
    lamp.target.position.copy(look); lamp.position.copy(camera.position).add({x: 0, y: 0, z: 1.5});
    renderer.render(scene, camera);
  };
  const loop = now => {
    frame = requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, .1); last = now;
    if (rest && (rest -= dt) <= 0) drop();
    owed += dt * speed;
    // A slow device plays in slow motion instead of falling behind.
    for (let n = 0; owed >= STEP && n < 3; n++) { tick(); owed -= STEP; }
    owed = Math.min(owed, STEP);
    draw(rest ? 1 : clamp(owed / STEP, 0, 1));
  };
  const run = on => {
    if (on === running) return;
    running = on; cancelAnimationFrame(frame);
    if (on) { last = performance.now(); frame = requestAnimationFrame(loop); }
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(visible && !document.hidden); }, {threshold: .05}).observe(canvas);
  document.addEventListener('visibilitychange', () => run(visible && !document.hidden));

  // Sideways as seen on screen, for a tenth of a second.
  const push = (side, away = 0, force = 260) => {
    if (rest) return;
    const a = view.azimuth * PI / 180;
    rider.push = [force * (Math.sin(a) * side + Math.cos(a) * away), force * (-Math.cos(a) * side + Math.sin(a) * away), 0];
    shove = 6;
  };
  // Drag to look around. Click the robot to shove it away from that side.
  const marks = [], ray = new T.Raycaster(); let drag = null;
  canvas.onpointerdown = e => { drag = {x: e.clientX, y: e.clientY, moved: false}; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    drag = {x: e.clientX, y: e.clientY, moved: true};
    view.azimuth -= dx * .35; view.elevation = clamp(view.elevation - dy * .2, -70, 4);
  };
  canvas.onpointercancel = () => drag = null;
  canvas.onpointerup = e => {
    if (drag && !drag.moved) {
      const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 2 - 1, y = 1 - (e.clientY - b.top) / b.height * 2;
      const middle = look.clone().project(camera).x, side = x < middle ? 1 : -1;
      ray.setFromCamera({x, y}, camera);
      if (ray.intersectObject(group).length || Math.abs(x - middle) < .22) push(side);
    }
    drag = null;
  };
  drop(); draw(1); run(true);
  return {
    drop(name = trick) { trick = name; drop(); }, push, rider, view,
    speed(v) { speed = v; }, run,
    ghost(on) { ghost.group.visible = on; keep(); keep(); },
    // Draws one recorded state, for filming; other is shown as a red shadow: imagined, not the target.
    // trail holds more red poses, each with its strength.
    pose(qpos, other, trail = []) {
      ghost.tint.color.set(0xff4b4b); ghost.tint.emissive.set(0x9c1414);
      ghost.group.visible = false;
      rider.data.qpos.set(qpos); rider.mj.mj_forward(rider.model, rider.data); keep(); keep();
      while (marks.length < trail.length) { const m = shadow(bodies); m.tint.color.set(0xff4b4b); m.tint.emissive.set(0x9c1414); marks.push(m); scene.add(m.group); }
      marks.forEach((m, i) => {
        m.group.visible = i < trail.length;
        if (!m.group.visible) return;
        aim.qpos.set(trail[i][0]); rider.mj.mj_kinematics(rider.model, aim); m.tint.opacity = trail[i][1];
        for (const [id, g] of m.bodies) { const p = 3 * id, o = 4 * id, {xpos: x, xquat: w} = aim; g.position.set(x[p], x[p + 1], x[p + 2]); g.quaternion.set(w[o + 1], w[o + 2], w[o + 3], w[o]); }
      });
      // Wide shots need the robot's shadow far from the middle too.
      if (view.center) { const far = Math.max(1.6, view.distance); Object.assign(sun.shadow.camera, {left: -far, right: far, top: far, bottom: -far, near: .1, far: 30}); sun.shadow.camera.updateProjectionMatrix(); }
      if (other) { aim.qpos.set(other); rider.mj.mj_kinematics(rider.model, aim); save(aimBefore, aimAfter, aim); save(aimBefore, aimAfter, aim); ghost.group.visible = true; }
      draw(1);
    },
  };
}
