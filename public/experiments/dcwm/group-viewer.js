// Animated viewer for the learned patch groups of the grouped Push-T world model.
// Mounts into every <div class="gv" data-src="/path/to/groups/">, which must hold
// groups.json (from scripts/export_group_viewer.py) and the frame images it names.
//
// Two modes: "Denoising" sweeps one frame from pure noise to clean and shows the
// groups splitting as detail appears; "Over time" plays consecutive frames of an
// episode and shows the groups following the pusher and the T.
(() => {
  const CSS = `
.gv{display:grid;grid-template-columns:minmax(0,1fr) 13.5rem;gap:1rem 1.25rem;align-items:start;font-size:.85rem}
@media (max-width:640px){.gv{grid-template-columns:1fr}}
.gv-modes{grid-column:1/-1}
.gv-stage{position:relative;width:100%;aspect-ratio:1;border-radius:6px;overflow:hidden;background:var(--border);touch-action:none;cursor:crosshair}
.gv-stage canvas{width:100%;height:100%;display:block}
.gv-badge{position:absolute;left:.6rem;top:.6rem;padding:.18rem .55rem;border-radius:999px;background:rgba(20,19,17,.72);color:#f2efe8;font-size:.78rem;pointer-events:none;font-variant-numeric:tabular-nums}
.gv-transport{display:flex;align-items:center;gap:.6rem;margin-top:.6rem}
.gv-play{font:inherit;width:2rem;height:2rem;border-radius:999px;border:1px solid var(--border);background:none;color:var(--text);cursor:pointer;display:grid;place-items:center;flex:0 0 auto}
.gv-play svg{width:.8rem;height:.8rem;fill:currentColor}
.gv-transport input[type=range]{flex:1;accent-color:var(--text)}
.gv-read{color:var(--muted);min-width:6.2rem;text-align:right;font-variant-numeric:tabular-nums}
.gv-status{margin-top:.35rem;color:var(--muted);min-height:1.2em}
.gv-side{display:flex;flex-direction:column;gap:.9rem}
.gv-label{color:var(--muted);margin-bottom:.3rem}
.gv-seg{display:inline-flex;flex-wrap:wrap;border:1px solid var(--border);border-radius:999px;padding:2px}
.gv-seg button{font:inherit;color:var(--muted);background:none;border:0;border-radius:999px;padding:.22rem .62rem;cursor:pointer}
.gv-seg button[aria-pressed="true"]{background:var(--text);color:var(--bg)}
.gv-count{display:flex;align-items:baseline;gap:.55rem}
.gv-count b{font-weight:400;font-size:1.9rem;line-height:1;font-variant-numeric:tabular-nums}
.gv-count span{color:var(--muted)}
.gv-sub{color:var(--muted);display:flex;gap:2.4rem;margin-top:.15rem}
.gv-spark{width:100%;height:42px;display:block;margin-top:.5rem}
.gv-check{display:flex;gap:.4rem;align-items:center;color:var(--muted);cursor:pointer}
.gv-legend{display:flex;align-items:center;gap:.45rem;color:var(--muted);font-size:.75rem}
.gv-legend i{display:block;width:4.5rem;height:.5rem;border-radius:2px;background:linear-gradient(90deg,hsl(22,85%,58%),hsl(48,80%,60%),hsl(160,45%,55%),hsl(215,55%,62%))}
.gv-thumbs{grid-column:1/-1;display:flex;gap:.5rem;overflow-x:auto;padding-bottom:.2rem}
.gv-thumbs button{flex:0 0 auto;border:1px solid var(--border);border-radius:5px;padding:0;background:none;cursor:pointer;width:5.2rem;opacity:.6;color:inherit}
.gv-thumbs button[aria-pressed="true"]{opacity:1;outline:1.5px solid var(--text);outline-offset:1px}
.gv-thumbs img{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:4px}
.gv-thumbs small{display:block;color:var(--muted);font-size:.7rem;line-height:1.25;padding:.2rem .3rem .3rem;white-space:normal}
`;
  const ACCENT = "#e8833a";
  const ACTION_NAMES = { real: "Real", flipped: "Flipped", masked: "Masked" };
  const STEP_MS = { denoise: 520, time: 330 };
  const FADE_MS = 240;
  const HOLD_MS = 1300;
  const PLAY = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1l7 4-7 4z"/></svg>';
  const PAUSE = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1h2.2v8H2zM5.8 1H8v8H5.8z"/></svg>';
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function ari(a, b) {
    const n = a.length, table = new Map(), ra = new Map(), rb = new Map();
    for (let i = 0; i < n; i++) {
      const k = a[i] * 4096 + b[i];
      table.set(k, (table.get(k) || 0) + 1);
      ra.set(a[i], (ra.get(a[i]) || 0) + 1);
      rb.set(b[i], (rb.get(b[i]) || 0) + 1);
    }
    const c2 = (x) => (x * (x - 1)) / 2;
    let sij = 0, sa = 0, sb = 0;
    table.forEach((v) => (sij += c2(v)));
    ra.forEach((v) => (sa += c2(v)));
    rb.forEach((v) => (sb += c2(v)));
    const exp = (sa * sb) / c2(n), max = (sa + sb) / 2;
    return max === exp ? 1 : (sij - exp) / (max - exp);
  }

  // Shade by group size: singletons warm, large merged regions cool.
  // One hue per group, spread by the golden angle so neighbouring ids differ.
  function groupColour(id, alpha) {
    return `hsla(${(id * 137.508) % 360},72%,58%,${alpha})`;
  }

  function sizeColour(size, alpha) {
    const u = Math.min(1, Math.log(size) / Math.log(64));
    const stops = [[22, 85, 58], [48, 80, 60], [160, 45, 55], [215, 55, 62]];
    const x = u * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(x)), f = x - i;
    const [h1, s1, l1] = stops[i], [h2, s2, l2] = stops[i + 1];
    return `hsla(${h1 + (h2 - h1) * f},${s1 + (s2 - s1) * f}%,${l1 + (l2 - l1) * f}%,${alpha})`;
  }

  function seg(label, options, value, onPick) {
    const wrap = document.createElement("div");
    if (label) wrap.innerHTML = `<div class="gv-label">${label}</div>`;
    const row = document.createElement("div");
    row.className = "gv-seg";
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", label || "Mode");
    const buttons = options.map(([key, text]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = text;
      b.dataset.key = key;
      b.setAttribute("aria-pressed", String(key === value));
      b.addEventListener("click", () => {
        buttons.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        onPick(key);
      });
      row.appendChild(b);
      return b;
    });
    wrap.appendChild(row);
    return wrap;
  }

  async function mount(root) {
    const base = root.dataset.src.replace(/\/?$/, "/");
    const data = await (await fetch(base + "groups.json")).json();
    const [gh, gw] = data.grid;
    const npatch = gh * gw;
    const hasEpisodes = Array.isArray(data.episodes) && data.episodes.length > 0;
    const S = {
      mode: "denoise", item: 0, step: 0, action: "real", view: "noisy",
      bounds: true, shade: true, colour: "group", hover: null, playing: false,
    };
    const cache = {};
    const img = (name) => {
      if (!cache[name]) {
        cache[name] = new Image();
        cache[name].decoding = "async";
        cache[name].src = base + name;
        cache[name].onload = () => paint();
      }
      return cache[name];
    };

    // ---- data access
    const steps = () => (S.mode === "denoise" ? data.noise_levels.length : data.episodes[S.item].steps.length);
    const labelsAt = (step, action = S.action) => S.mode === "denoise"
      ? data.frames[S.item].groups[data.noise_levels[step]][action]
      : data.episodes[S.item].steps[step].groups[action];
    const imageAt = (step) => {
      if (S.mode === "time") return `e${data.episodes[S.item].id}_t${step}.jpg`;
      const f = data.frames[S.item];
      return S.view === "clean" ? `f${f.id}.jpg` : `f${f.id}_s${data.noise_levels[step]}.jpg`;
    };
    const readout = (step) => S.mode === "denoise"
      ? `σ = ${data.noise_levels[step]}`
      : `step ${step + 1} / ${steps()}`;

    // ---- layout
    root.innerHTML = "";
    const modes = seg("", [["denoise", "Denoising"], ["time", "Over time"]], S.mode, (v) => setMode(v));
    modes.className = "gv-modes";
    if (!hasEpisodes) modes.style.display = "none";

    const left = document.createElement("div");
    const stage = document.createElement("div");
    stage.className = "gv-stage";
    const canvas = document.createElement("canvas");
    canvas.setAttribute("role", "img");
    const badge = document.createElement("div");
    badge.className = "gv-badge";
    stage.append(canvas, badge);
    const transport = document.createElement("div");
    transport.className = "gv-transport";
    const playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.className = "gv-play";
    const slider = document.createElement("input");
    slider.type = "range";
    slider.min = "0";
    slider.step = "1";
    const read = document.createElement("span");
    read.className = "gv-read";
    transport.append(playBtn, slider);
    const status = document.createElement("div");
    status.className = "gv-status";
    left.append(stage, transport, status);

    const side = document.createElement("div");
    side.className = "gv-side";
    const actionSeg = seg("Leading action", data.actions.map((a) => [a, ACTION_NAMES[a] || a]), S.action,
      (v) => { S.action = v; jump(S.step, false); });
    const colourSeg = seg("Colour", [["group", "By group"], ["size", "By size"]], S.colour,
      (v) => { S.colour = v; paint(); });
    const viewSeg = seg("Show", [["noisy", "Router input"], ["clean", "Clean frame"]], S.view,
      (v) => { S.view = v; jump(S.step, false); });
    const count = document.createElement("div");
    const spark = document.createElement("canvas");
    spark.className = "gv-spark";
    spark.setAttribute("aria-hidden", "true");
    const sparkNote = document.createElement("div");
    sparkNote.className = "gv-sub";
    sparkNote.style.cssText = "margin-top:-.55rem;font-size:.72rem";
    const checks = document.createElement("div");
    checks.style.cssText = "display:flex;flex-direction:column;gap:.35rem";
    for (const [key, text] of [["shade", "Fill groups"], ["bounds", "Group outlines"]]) {
      const l = document.createElement("label");
      l.className = "gv-check";
      const c = document.createElement("input");
      c.type = "checkbox";
      c.checked = S[key];
      c.addEventListener("change", () => { S[key] = c.checked; paint(); });
      l.append(c, document.createTextNode(text));
      checks.appendChild(l);
    }
    const legend = document.createElement("div");
    legend.className = "gv-legend";
    legend.innerHTML = "<span>1 patch</span><i></i><span>64+</span>";
    checks.appendChild(legend);
    side.append(actionSeg, colourSeg, viewSeg, count, spark, sparkNote, checks);

    const thumbs = document.createElement("div");
    thumbs.className = "gv-thumbs";
    thumbs.setAttribute("role", "group");
    root.append(modes, left, side, thumbs);

    // ---- transitions
    let prev = null;          // {img, labels} of the step being faded out
    let fadeStart = 0;
    let raf = 0;
    let timer = 0;

    function buildThumbs() {
      thumbs.innerHTML = "";
      const items = S.mode === "denoise"
        ? data.frames.map((f) => [`f${f.id}.jpg`, f.set])
        : data.episodes.map((e) => [`e${e.id}_t0.jpg`, e.set]);
      thumbs.setAttribute("aria-label", S.mode === "denoise" ? "Held-out frame" : "Episode");
      items.forEach(([src, lab], i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-pressed", String(i === S.item));
        b.setAttribute("aria-label", `${lab}, ${S.mode === "denoise" ? "frame" : "episode"} ${i + 1}`);
        b.innerHTML = `<img src="${base}${src}" alt="" loading="lazy"><small>${lab}</small>`;
        b.addEventListener("click", () => {
          [...thumbs.children].forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          S.item = i;
          prev = null;
          preload();
          jump(0, false);
          if (S.playing) schedule();
        });
        thumbs.appendChild(b);
      });
    }

    function preload() {
      for (let k = 0; k < steps(); k++) img(imageAt(k));
    }

    function setMode(m) {
      S.mode = m;
      S.item = 0;
      prev = null;
      viewSeg.style.display = m === "denoise" ? "" : "none";
      slider.max = String(steps() - 1);
      buildThumbs();
      preload();
      jump(0, false);
      if (S.playing) schedule();
    }

    function jump(k, fade) {
      if (fade) prev = { img: img(imageAt(S.step)), labels: labelsAt(S.step) };
      else prev = null;
      S.step = k;
      slider.value = String(k);
      fadeStart = performance.now();
      info();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    }

    function frame(now) {
      const t = prev ? Math.min(1, (now - fadeStart) / FADE_MS) : 1;
      paint(t);
      if (t < 1) raf = requestAnimationFrame(frame);
      else prev = null;
    }

    function schedule() {
      clearTimeout(timer);
      if (!S.playing) return;
      const last = S.step >= steps() - 1;
      timer = setTimeout(() => {
        jump(last ? 0 : S.step + 1, !last);
        schedule();
      }, last ? HOLD_MS : STEP_MS[S.mode]);
    }

    function setPlaying(p) {
      S.playing = p;
      playBtn.innerHTML = p ? PAUSE : PLAY;
      playBtn.setAttribute("aria-label", p ? "Pause" : "Play");
      if (p) schedule();
      else clearTimeout(timer);
    }

    // ---- readouts
    function info() {
      const lab = labelsAt(S.step);
      const k = new Set(lab).size;
      read.textContent = readout(S.step);
      badge.textContent = readout(S.step);
      let agree = "";
      if (S.action !== "real") {
        const r = ari(lab, labelsAt(S.step, "real"));
        agree = `<div class="gv-sub" style="margin-top:.45rem">Agreement with the real-action grouping: ${r.toFixed(2)}</div>`;
      }
      count.innerHTML = `<div class="gv-count"><b>${npatch}</b><span>→</span><b>${k}</b></div>
        <div class="gv-sub"><span>patches</span><span>groups</span></div>${agree}`;
      drawSpark();
    }

    function drawSpark() {
      const dpr = window.devicePixelRatio || 1;
      const r = spark.getBoundingClientRect();
      const W = Math.max(1, Math.round(r.width * dpr)), H = Math.round(42 * dpr);
      if (spark.width !== W) { spark.width = W; spark.height = H; }
      const ctx = spark.getContext("2d");
      ctx.clearRect(0, 0, W, H);
      const n = steps();
      const ks = Array.from({ length: n }, (_, i) => new Set(labelsAt(i)).size);
      const hi = Math.max(128, ...ks);
      const x = (i) => (n === 1 ? W / 2 : (i / (n - 1)) * (W - 8 * dpr) + 4 * dpr);
      const y = (v) => H - 4 * dpr - (v / hi) * (H - 8 * dpr);
      const style = getComputedStyle(root);
      ctx.strokeStyle = style.getPropertyValue("--muted") || "#888";
      ctx.lineWidth = 1.2 * dpr;
      ctx.beginPath();
      ks.forEach((v, i) => (i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v))));
      ctx.stroke();
      ctx.fillStyle = ACCENT;
      ctx.beginPath();
      ctx.arc(x(S.step), y(ks[S.step]), 3 * dpr, 0, Math.PI * 2);
      ctx.fill();
      sparkNote.textContent = S.mode === "denoise" ? "Groups at each noise level, σ 0.95 → 0.05" : "Groups at each step of the episode";
    }

    // ---- drawing
    function paint(t = 1) {
      const rect = stage.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const size = Math.max(1, Math.round(rect.width * dpr));
      if (canvas.width !== size) { canvas.width = size; canvas.height = size; }
      const ctx = canvas.getContext("2d");
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, size, size);
      const cur = { img: img(imageAt(S.step)), labels: labelsAt(S.step) };
      const layers = prev && t < 1 ? [[prev, 1 - t], [cur, t]] : [[cur, 1]];
      const ready = (im) => im.complete && im.naturalWidth;
      // Images: crossfade.
      for (const [L, a] of layers) {
        if (!ready(L.img)) continue;
        ctx.globalAlpha = a === 1 ? 1 : a;
        ctx.drawImage(L.img, 0, 0, size, size);
      }
      ctx.globalAlpha = 1;
      legend.innerHTML = S.colour === "size"
        ? "<span>1 patch</span><i></i><span>64+</span>"
        : "<span>Each colour is one group. Colours repeat for distant groups.</span>";
      const cw = size / gw, ch = size / gh;
      for (const [L, a] of layers) {
        const lab = L.labels;
        const at = (r, c) => lab[r * gw + c];
        if (S.shade) {
          const sizes = new Map();
          lab.forEach((g) => sizes.set(g, (sizes.get(g) || 0) + 1));
          for (let r = 0; r < gh; r++) for (let c = 0; c < gw; c++) {
            ctx.fillStyle = S.colour === "group"
              ? groupColour(at(r, c), 0.42 * a)
              : sizeColour(sizes.get(at(r, c)), 0.3 * a);
            ctx.fillRect(c * cw, r * ch, cw + 0.5, ch + 0.5);
          }
        }
        if (S.bounds) {
          ctx.strokeStyle = `rgba(255,255,255,${0.95 * a})`;
          ctx.lineWidth = Math.max(1.5, 1.5 * dpr);
          ctx.beginPath();
          for (let r = 0; r < gh; r++) for (let c = 0; c < gw; c++) {
            const g = at(r, c);
            if (c + 1 < gw && g !== at(r, c + 1)) { ctx.moveTo((c + 1) * cw, r * ch); ctx.lineTo((c + 1) * cw, (r + 1) * ch); }
            if (r + 1 < gh && g !== at(r + 1, c)) { ctx.moveTo(c * cw, (r + 1) * ch); ctx.lineTo((c + 1) * cw, (r + 1) * ch); }
          }
          ctx.stroke();
        }
      }
      // Hovered patch: highlight whichever group holds it now.
      const lab = cur.labels;
      const at = (r, c) => lab[r * gw + c];
      let groupText = "";
      if (S.hover != null) {
        const s = lab[S.hover];
        ctx.fillStyle = "rgba(0,0,0,0.42)";
        for (let r = 0; r < gh; r++) for (let c = 0; c < gw; c++)
          if (at(r, c) !== s) ctx.fillRect(c * cw, r * ch, cw + 0.5, ch + 0.5);
        ctx.strokeStyle = ACCENT;
        ctx.lineWidth = 2.2 * dpr;
        ctx.beginPath();
        for (let r = 0; r < gh; r++) for (let c = 0; c < gw; c++) {
          if (at(r, c) !== s) continue;
          const x0 = c * cw, y0 = r * ch, x1 = x0 + cw, y1 = y0 + ch;
          if (c === 0 || at(r, c - 1) !== s) { ctx.moveTo(x0 + (c === 0 ? 1 : 0), y0); ctx.lineTo(x0 + (c === 0 ? 1 : 0), y1); }
          if (c === gw - 1 || at(r, c + 1) !== s) { ctx.moveTo(x1 - (c === gw - 1 ? 1 : 0), y0); ctx.lineTo(x1 - (c === gw - 1 ? 1 : 0), y1); }
          if (r === 0 || at(r - 1, c) !== s) { ctx.moveTo(x0, y0 + (r === 0 ? 1 : 0)); ctx.lineTo(x1, y0 + (r === 0 ? 1 : 0)); }
          if (r === gh - 1 || at(r + 1, c) !== s) { ctx.moveTo(x0, y1 - (r === gh - 1 ? 1 : 0)); ctx.lineTo(x1, y1 - (r === gh - 1 ? 1 : 0)); }
        }
        ctx.stroke();
        const n = lab.filter((g) => g === s).length;
        groupText = `Highlighted group · ${n} patch${n === 1 ? "" : "es"}`;
      }
      status.textContent = groupText || "Hover over or tap the frame to follow a patch's group.";
      const k = new Set(lab).size;
      const where = S.mode === "denoise" ? data.frames[S.item].set : `${data.episodes[S.item].set} episode`;
      canvas.setAttribute("aria-label", `${where}, ${readout(S.step)}: ${k} groups with the ${ACTION_NAMES[S.action].toLowerCase()} action.`);
    }

    // ---- input
    function pick(ev) {
      const r = stage.getBoundingClientRect();
      const x = Math.floor(((ev.clientX - r.left) / r.width) * gw);
      const y = Math.floor(((ev.clientY - r.top) / r.height) * gh);
      if (x < 0 || y < 0 || x >= gw || y >= gh) return;
      const p = y * gw + x;
      if (p !== S.hover) { S.hover = p; paint(); }
    }
    stage.addEventListener("pointermove", pick);
    stage.addEventListener("pointerdown", pick);
    stage.addEventListener("pointerleave", (ev) => {
      if (ev.pointerType === "mouse") { S.hover = null; paint(); }
    });
    slider.addEventListener("input", () => { setPlaying(false); jump(Number(slider.value), false); });
    playBtn.addEventListener("click", () => setPlaying(!S.playing));
    new ResizeObserver(() => { paint(); drawSpark(); }).observe(stage);

    setMode("denoise");
    setPlaying(false);
    if (!reduced && "IntersectionObserver" in window) {
      let started = false;
      new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (e.isIntersecting && !started) { started = true; setPlaying(true); }
          else if (!e.isIntersecting && S.playing) setPlaying(false);
          else if (e.isIntersecting && started && !S.playing && root.dataset.autoresume !== "0") setPlaying(true);
        }
      }, { threshold: 0.4 }).observe(stage);
      // Stop auto-resuming once the reader pauses or scrubs by hand.
      playBtn.addEventListener("click", () => { if (!S.playing) root.dataset.autoresume = "0"; });
      slider.addEventListener("input", () => { root.dataset.autoresume = "0"; });
    }
  }

  function init() {
    if (!document.getElementById("gv-style")) {
      const s = document.createElement("style");
      s.id = "gv-style";
      s.textContent = CSS;
      document.head.appendChild(s);
    }
    document.querySelectorAll(".gv[data-src]").forEach((el) => {
      if (!el.dataset.mounted) {
        el.dataset.mounted = "1";
        mount(el).catch((e) => { el.textContent = "Could not load the group viewer."; console.error(e); });
      }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
