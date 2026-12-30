// The Freestyle task in JavaScript: MuJoCo, the snow model of snow.py, the big air jump of
// park.py and the trained policy. Runs in browsers and in Node.

const {sin, cos, sqrt, abs, min, max, hypot, atan, atan2, PI} = Math;
const clamp = (x, lo, hi) => x < lo ? lo : x > hi ? hi : x;
const DT = .002, SUBSTEPS = 10, J = 29, HISTORY = 5;
const AHEAD = [0, .08, .16, .25, .35];

// q (wxyz) times v, for quaternions stored at offset o.
const rotate = (q, o, x, y, z, out) => {
  const w = q[o], a = q[o + 1], b = q[o + 2], c = q[o + 3];
  const tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x);
  out[0] = x + w * tx + b * tz - c * ty; out[1] = y + w * ty + c * tx - a * tz; out[2] = z + w * tz + a * ty - b * tx;
  return out;
};
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const multiply = (a, b) => [
  a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
  a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];

// The big air lane of park.py.
export const park = {
  tan: Math.tan(18 * PI / 180), steeper: Math.tan(35 * PI / 180) - Math.tan(18 * PI / 180),
  lip: 14, H: 1.2, L: 4.6, wall: .25, half: 2.5,
  base(x) {
    const u = clamp(x - 45, 0, 12), beyond = max(x - 57, 0);
    const on = clamp(x - 14, 0, 2), off = clamp(x - 30, 0, 14);
    return [
      -this.tan * (x - u * u / 24 - beyond)
        - this.steeper * (on * on / 4 + max(x - 16, 0) - off * off / 28 - max(x - 44, 0)),
      -this.tan * (1 - u / 12) - this.steeper * (on / 2 - off / 14)];
  },
  // Height and slope at x, dy from the middle of the lane.
  surface(x, dy, out) {
    const [h, hx] = this.base(x), u = x - this.lip + this.L;
    let b = 0, bx = 0;
    if (u >= 0 && u <= this.L) { b = this.H * (u / this.L) ** 2; bx = 2 * this.H * u / this.L ** 2; }
    else if (u > this.L && u < this.L + this.wall) { b = this.H * (1 - (u - this.L) / this.wall); bx = -this.H / this.wall; }
    const side = (abs(dy) - this.half) / this.wall, w = clamp(1 - side, 0, 1);
    out[0] = h + w * b; out[1] = hx + w * bx; out[2] = side > 0 && side < 1 ? -Math.sign(dy) / this.wall * b : 0;
    return out;
  },
};

class Policy {
  constructor(weights) {
    let at = 0;
    const take = n => weights.subarray(at, at += n);
    this.mean = take(614); this.std = take(614).map(v => sqrt(v + 1e-4));
    this.layers = [[614, 1024], [1024, 512], [512, 256], [256, J]].map(([n, m]) => ({n, m, w: take(n * m), b: take(m), y: new Float32Array(m)}));
    this.x = new Float32Array(614);
  }
  run(obs) {
    let x = this.x;
    for (let i = 0; i < 614; i++) x[i] = clamp((obs[i] - this.mean[i]) / this.std[i], -10, 10);
    this.layers.forEach(({n, m, w, b, y}, k) => {
      for (let i = 0, o = 0; i < m; i++, o += n) {
        let s0 = 0, s1 = 0, s2 = 0, s3 = 0, j = 0;
        for (; j + 3 < n; j += 4) { s0 += w[o + j] * x[j]; s1 += w[o + j + 1] * x[j + 1]; s2 += w[o + j + 2] * x[j + 2]; s3 += w[o + j + 3] * x[j + 3]; }
        for (; j < n; j++) s0 += w[o + j] * x[j];
        const s = s0 + s1 + s2 + s3 + b[i];
        y[i] = k === 3 || s > 0 ? s : Math.expm1(s);  // ELU, except at the output.
      }
      x = y;
    });
    return x;
  }
}

// A fall: one of these parts touches the snow. Name and radius.
const PARTS = {head: .06, torso: .09, pelvis: .07, left_hand: .035, right_hand: .035, left_elbow_yaw: .035, right_elbow_yaw: .035, left_thigh: .055, right_thigh: .055};

export class Rider {
  // files: {xml, meta, policy, reference, grab}
  constructor(mujoco, files) {
    this.mj = mujoco; this.meta = files.meta;
    const m = this.model = mujoco.MjModel.from_xml_string(files.xml), d = this.data = new mujoco.MjData(m);
    this.policy = new Policy(files.policy); this.motions = files.reference; this.grabs = files.grab; this.pelvisQuat = files.pelvis;
    const id = (type, name) => mujoco.mj_name2id(m, type.value, `robot/${name}`), O = mujoco.mjtObj;
    this.board = id(O.mjOBJ_BODY, 'board'); this.pelvis = id(O.mjOBJ_BODY, 'pelvis');
    this.motor = this.meta.actuators.map(a => this.meta.joints.indexOf(a.replace('robot/', '')));
    this.parts = Object.entries(PARTS).map(([name, r]) => [id(O.mjOBJ_GEOM, `${name}_collision`), r]);
    this.hands = ['left', 'right'].map(side => id(O.mjOBJ_GEOM, `${side}_hand_collision`));
    this.ankle = id(O.mjOBJ_BODY, 'right_ankle_roll_link');
    this.exposed = this.meta.drag.map(({body, ...link}) => ({...link, body: id(O.mjOBJ_BODY, body)}));
    this.obs = new Float32Array(614); this.action = new Float32Array(J);
    this.push = [0, 0, 0];
    this.halfLane = 3.5;
    this.reset('straight');
  }

  // Puts the rider at the top. Without random starts, every run of a trick is the same.
  reset(trick, variant = 0, {random = false, y = 0} = {}) {
    const {meta, data: d, mj, model} = this, r = () => random ? 2 * Math.random() - 1 : 0;
    mj.mj_resetData(model, d);
    this.choose(trick, variant);
    const x = .5 + .1 * r(), speed = 3.5 + .1 * r(), theta = atan(park.tan), q = [cos(theta / 2), 0, sin(theta / 2), 0], p = [0, 0, 0];
    rotate(q, 0, meta.root0[0], meta.root0[1], meta.root0[2], p);
    const root = multiply(q, meta.root0.slice(3, 7)), qpos = d.qpos, qvel = d.qvel;
    qpos.set([x + p[0], meta.lane_y + (y || .4 * r()) + p[1], park.base(x)[0] - .005 + p[2], ...root]);
    for (let j = 0; j < J; j++) qpos[7 + j] = meta.default[j] + (/hip|knee|ankle/.test(meta.joints[j]) ? 0 : .05 * r());
    qvel[0] = speed * cos(theta); qvel[2] = -speed * sin(theta);
    this.start();
  }

  start() {
    Object.assign(this, {time: 0, air: 0, ground: 0, spin: 0, flip: 0, landed: false, since: 0, held: 0, fallen: false, done: false,
      error: 0, align: 0, bad: false, force: 0, airtime: 0, top: 0});
    this.action.fill(0); this.history = null;
    this.mj.mj_forward(this.model, this.data);
  }

  choose(trick, variant = this.variant) {
    const [clip, spin, flip] = this.meta.tricks[trick];
    Object.assign(this, {trick, variant, clip: this.meta.clips.indexOf(clip) * this.meta.variants + variant, wanted: [spin, flip]});
  }

  // Interpolated row of a table with 91 phases per clip.
  sample(table, width, phase, i) {
    const f = clamp(phase, 0, 3) * 30, k = min(Math.floor(f), 89), o = (this.clip * 91 + k) * width + i;
    return table[o] + (f - k) * (table[o + width] - table[o]);
  }

  // Phase of the timed trick command: 0-1 wind-up, 1-2 flight, 2-3 landing.
  get phase() {
    const t = this.time - 2.35;
    return clamp(1 + t / .65, 0, 1) + clamp(t / 1.5, 0, 1) + clamp((t - 1.5) / .8, 0, 1);
  }

  observe() {
    const {qpos, qvel} = this.data, {default: rest} = this.meta, g = [0, 0, 0];
    rotate([qpos[3], -qpos[4], -qpos[5], -qpos[6]], 0, 0, 0, -1, g);
    const now = [[qvel[3], qvel[4], qvel[5]], g, [], [], [...this.action]];
    for (let j = 0; j < J; j++) { now[2].push(qpos[7 + j] - rest[j]); now[3].push(qvel[6 + j]); }
    this.history = this.history ? [...this.history.slice(1), now] : Array(HISTORY).fill(now);
    let at = 0;
    for (let term = 0; term < 5; term++) for (const frame of this.history) { this.obs.set(frame[term], at); at += frame[term].length; }
    this.obs.set(this.wanted, at); at += 2;
    const phase = this.phase;
    for (const dt of AHEAD) for (let j = 0; j < J; j++) this.obs[at++] = this.sample(this.motions, J, min(phase + dt, 3), j) - rest[j];
    const [, , , w, x, y, z] = qpos, yaw = atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z));
    this.obs[at++] = sin(yaw); this.obs[at] = cos(yaw);
    return this.obs;
  }

  // One 20 ms control step.
  step() {
    const {mj, model, data: d, meta} = this;
    this.action.set(this.policy.run(this.observe()));
    this.time += DT * SUBSTEPS;
    for (let k = 0; k < SUBSTEPS; k++) {
      this.drive();
      mj.mj_step1(model, d);
      this.snow();
      mj.mj_step2(model, d);
    }
    this.judge();
  }

  // Motor torques with Unitree's torque-speed curves, as in motors.py.
  drive() {
    const {meta, action, data: {ctrl, qpos, qvel}} = this;
    this.motor.forEach((j, i) => {
      const [stiffness, damping, drive, brake, knee, top] = meta.motors[i], v = qvel[6 + j];
      const torque = stiffness * (meta.default[j] + meta.scale[j] * action[j] - qpos[7 + j]) - damping * v;
      const limit = (torque * v > 0 ? drive : brake) * clamp((top - abs(v)) / (top - knee), 0, 1);
      ctrl[i] = clamp(torque, -limit, limit);
    });
  }

  // Forces of the snow on the board, as in snow.py, and air drag on the robot's links.
  snow() {
    const {meta, data: d, board: B, pelvis: P} = this;
    const xpos = d.xpos, xquat = d.xquat, com = d.xipos, cvel = d.cvel, f = d.xfrc_applied, origin = d.subtree_com;
    const b = 3 * B, qb = 4 * B, p = [0, 0, 0], t = [0, 0, 0], s = [0, 0, 0];
    const wx = cvel[6 * B], wy = cvel[6 * B + 1], wz = cvel[6 * B + 2], o = 3 * P;
    // cvel is taken at the robot's centre of mass; move it to the board's.
    const at = (body, k) => {
      const i = 3 * body, c = 6 * body, r = [com[i] - origin[o], com[i + 1] - origin[o + 1], com[i + 2] - origin[o + 2]];
      return cvel[c + 3 + k] + cvel[c + (k + 1) % 3] * r[(k + 2) % 3] - cvel[c + (k + 2) % 3] * r[(k + 1) % 3];
    };
    const v = [at(B, 0), at(B, 1), at(B, 2)], side = rotate(xquat, qb, 0, 1, 0, [0, 0, 0]);
    const hits = []; let total = 0;
    for (let i = 0; i < 27; i++) {
      const q = meta.points[i]; rotate(xquat, qb, q[0], q[1], q[2], p);
      const x = p[0] + xpos[b], y = p[1] + xpos[b + 1], z = p[2] + xpos[b + 2];
      park.surface(x, y - meta.lane_y, s);
      const l = 1 / hypot(s[1], s[2], 1), nx = -s[1] * l, ny = -s[2] * l, depth = (s[0] - z) * l;
      if (depth <= 0) continue;
      const rx = x - com[b], ry = y - com[b + 1], rz = z - com[b + 2];
      const vx = v[0] + wy * rz - wz * ry, vy = v[1] + wz * rx - wx * rz, vz = v[2] + wx * ry - wy * rx;
      const fn = meta.area[i] * clamp(4e7 * depth * depth / (depth + .3) - 5000 * (vx * nx + vy * ny + vz * l), 0, 9e5);
      total += fn; hits.push({i, n: [nx, ny, l], r: [rx, ry, rz], v: [vx, vy, vz], fn, depth});
    }
    const F = [0, 0, 0], M = [0, 0, 0], lo = sin(2 * PI / 180), hi = sin(20 * PI / 180);
    const nose = rotate(xquat, qb, 1, 0, 0, [0, 0, 0]), push = (h, f, a) => { h.f[0] += f * a[0]; h.f[1] += f * a[1]; h.f[2] += f * a[2]; };
    // Directions along and across the board or its edge, in the snow surface.
    const axes = (a, n) => {
      const out = dot(a, n), t = [a[0] - out * n[0], a[1] - out * n[1], a[2] - out * n[2]], size = max(hypot(...t), 1e-6);
      t[0] /= size; t[1] /= size; t[2] /= size;
      return [t, [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]]];
    };
    for (const h of hits) {
      const tilt = abs(dot(side, h.n));
      h.engage = clamp((tilt - lo) / (hi - lo), 0, 1); h.f = h.n.map(v => h.fn * v);
      h.grip = min(.08 + tilt / sqrt(max(1 - tilt * tilt, 1e-6)) / max(h.engage, 1e-6), 1.1);
      h.base = axes(nose, h.n); h.edge = axes(rotate(xquat, qb, ...meta.tangents[h.i], t), h.n);
    }
    // One friction budget per direction, shared by all loaded points.
    const friction = (axis, mu, weight) => {
      let rms = 0;
      for (const h of hits) { h.slip = dot(h.v, axis(h)); rms += h.fn * h.slip * h.slip; }
      rms = sqrt(max(rms / max(total, 1e-6), 1e-12));
      for (const h of hits) push(h, -weight(h) * h.fn / max(total, 1e-6) * min(mu(h) * total / rms, 750) * h.slip, axis(h));
    };
    friction(h => h.base[0], () => .04, h => 1 - h.engage); friction(h => h.edge[0], () => .04, h => h.engage);
    friction(h => h.edge[1], h => h.grip, h => h.engage); friction(h => h.base[1], () => .08, h => 1 - h.engage);
    for (const h of hits) {
      // The buried side that advances into the snow has to shear it.
      const length = meta.side[h.i], size = abs(length), way = Math.sign(length), out = max(dot(h.v, h.base[1]) * way, 0);
      push(h, -way * min(4e4 * size * min(h.depth, meta.thickness), 375 * size / meta.side_total * out), h.base[1]);
      const {f: a, r} = h;
      for (let k = 0; k < 3; k++) { F[k] += a[k]; M[k] += r[(k + 1) % 3] * a[(k + 2) % 3] - r[(k + 2) % 3] * a[(k + 1) % 3]; }
    }
    f.set([...F, ...M], 6 * B);
    for (const {body, at: arm, share} of this.exposed) {
      const c = 6 * body; rotate(xquat, 4 * body, ...arm, p);
      const u = [0, 1, 2].map(k => at(body, k) + cvel[c + (k + 1) % 3] * p[(k + 2) % 3] - cvel[c + (k + 2) % 3] * p[(k + 1) % 3]);
      const drag = -.2 * share * min(hypot(...u), 40), a = u.map(v => drag * v);
      f.set([...a, ...[0, 1, 2].map(k => p[(k + 1) % 3] * a[(k + 2) % 3] - p[(k + 2) % 3] * a[(k + 1) % 3])], c);
    }
    for (let k = 0; k < 3; k++) f[6 * P + k] += this.push[k];
    this.track(total, [wx, wy, wz], v);
  }

  // Air time, turns, grab and landing, as in mdp.py.
  track(force, spin, velocity) {
    const {data: d, meta, board: B} = this, x = d.xpos[3 * B], qb = 4 * B, q = [0, 0, 0], s = [0, 0, 0];
    this.force = force;
    // The board must not dig in or land tilted, and must stay on the feet.
    const up = rotate(d.xquat, qb, 0, 0, 1, [0, 0, 0]);
    if (d.xpos[3 * B + 2] - park.base(x)[0] < 3) for (const c of meta.outline) {
      rotate(d.xquat, qb, ...c, q);
      park.surface(q[0] + x, q[1] + d.xpos[3 * B + 1] - meta.lane_y, s);
      const l = 1 / hypot(s[1], s[2], 1), depth = (s[0] - q[2] - d.xpos[3 * B + 2]) * l;
      if (depth > .1 || depth > 0 && force > 20 && l >= .5 && (-s[1] * up[0] - s[2] * up[1] + up[2]) * l < .5) this.bad = true;
    }
    rotate(d.xquat, qb, ...meta.ankle, q);
    if (hypot(...[0, 1, 2].map(k => d.xpos[3 * this.ankle + k] - d.xpos[3 * B + k] - q[k])) > .02) this.bad = true;

    const hand = meta.grab_hand[this.clip], flying = this.air > .06;
    if (hand >= 0 && this.held < .1) {
      const w = d.xquat, g = 3 * this.hands[hand], y = d.geom_xpos;
      rotate([w[qb], -w[qb + 1], -w[qb + 2], -w[qb + 3]], 0, y[g] - x, y[g + 1] - d.xpos[3 * B + 1], y[g + 2] - d.xpos[3 * B + 2], q);
      const near = hypot(...q.map((v, k) => v - meta.grab_point[this.clip][k])) < .08;
      const wanted = flying && !this.landed && this.sample(this.grabs, 1, 1 + this.progress(), 0) > .5;
      this.held = near && wanted && force <= 1 ? this.held + DT : 0;
    }
    const touching = force > 1, [, hx] = park.base(x), l = 1 / hypot(hx, 1);
    if (touching && !this.ground && !this.landed && this.air > .25) {
      // How well the board points along its motion at first touch, in the slope's plane.
      const n = [-hx * l, 0, l], flat = a => { const out = dot(a, n); return a.map((v, k) => v - out * n[k]); };
      const nose = flat(rotate(d.xquat, qb, 1, 0, 0, [0, 0, 0])), v = flat(velocity);
      this.align = abs(dot(nose, v)) / max(hypot(...nose) * hypot(...v), .1);
    }
    this.ground = touching ? this.ground + DT : 0;
    const ended = this.ground > .03;
    if (!touching) { this.spin += (spin[2] - spin[0] * hx) * l / (2 * PI) * DT; this.flip += spin[1] / (2 * PI) * DT; }
    if (ended && this.air > .25 && !this.landed) {
      this.landed = true; this.airtime = this.air; this.turned = [this.spin, this.flip];
      this.error = abs(this.wanted[0] - this.spin) + abs(this.wanted[1] - this.flip);
    }
    if (this.landed) this.since += DT;
    this.top = max(this.top, d.xpos[3 * B + 2] - park.base(x)[0]);
    this.air = ended ? 0 : touching ? this.air : this.air + DT;
    if (ended) this.spin = this.flip = 0;
  }

  // The target motion at this moment, placed where the robot is.
  target(qpos) {
    const {data: d, meta, board: B} = this, x = d.xpos[3 * B], toLip = park.lip - x, flying = this.air > .06 && toLip < .3 && !this.landed;
    const done = this.landed ? 1 : flying ? this.progress() : 0, turn = this.wanted.map(v => v * done), size = hypot(...turn);
    const phase = this.landed ? min(2 + this.since / .8, 3) : flying ? 1 + done : clamp(1 - toLip / 5, 0, 1);
    const here = park.surface(x, d.xpos[3 * B + 1] - meta.lane_y, [0, 0, 0])[1], lip = 2 * park.H / park.L - park.tan;
    const slope = flying ? lip + done * (park.base(park.lip + 11)[1] - lip) : here, a = -atan(slope) / 2, half = PI * size;
    const rest = [0, 1, 2, 3].map(i => this.sample(this.pelvisQuat, 4, phase, i)), length = hypot(...rest);
    let q = [cos(a), 0, sin(a), 0];
    if (size > 1e-6) q = multiply(q, [cos(half), 0, sin(half) * turn[1] / size, sin(half) * turn[0] / size]);
    qpos.set(d.qpos.subarray(0, 3)); qpos.set(multiply(q, rest.map(v => v / length)), 3);
    for (let j = 0; j < J; j++) qpos[7 + j] = this.sample(this.motions, J, phase, j);
  }

  // Share of the flight done, from a ballistic estimate of touchdown.
  progress() {
    const {qpos: p, qvel: v} = this.data, [h, slope] = park.base(p[0]), root = (a, b) => max(a + sqrt(a * a + 19.62 * b + 1e-6), 0) / 9.81;
    let left = root(v[2] - v[0] * slope, max(p[2] - h - .74, 0));
    for (let i = 0; i < 2; i++) left = root(v[2], max(p[2] - .74 - park.base(p[0] + v[0] * left)[0], 0));
    return this.air / max(this.air + left, .001);
  }

  judge() {
    const {data: d, meta, board: B} = this, g = d.geom_xpos, s = [0, 0, 0], y = d.xpos[3 * B + 1] - meta.lane_y;
    for (const [i, r] of this.parts) if (g[3 * i + 2] - park.surface(g[3 * i], g[3 * i + 1] - meta.lane_y, s)[0] < r) this.fallen = true;
    if (abs(y) > this.halfLane - .61 - .3) this.fallen = true;
    if (d.xpos[3 * B] > 62) this.done = true;
  }

  get grabbed() { return this.meta.grab_hand[this.clip] < 0 || this.held + 1e-6 >= .1; }
  get clean() { return this.landed && !this.fallen && !this.bad && this.error < .15 && this.align >= Math.SQRT1_2 && this.grabbed && this.since >= .5; }
}
