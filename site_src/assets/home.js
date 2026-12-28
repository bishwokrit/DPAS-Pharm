// Home hero: the period's signature drug as a constellation (its real 3D structure, heavy atoms, from drugs/mol3d.json; the same look as the
// drug cards in mol3d.js) and the semester, month by month. Pointing at a period rearranges the stars into its drug; dragging turns it. Still under reduced motion.
(function () {
  const raw = document.getElementById("hs-data"), cv = document.getElementById("hs-mol"); if (!raw || !cv) return;
  const D = JSON.parse(raw.textContent), S = D.stops, stage = document.getElementById("hs-stage"), cap = document.getElementById("hs-cap"), g = cv.getContext("2d");
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const R = document.documentElement, still = () => matchMedia("(prefers-reduced-motion: reduce)").matches || R.dataset.pmotion === "off";
  const now = new Date(), iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const when = (d) => new Date(d + "T00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

  // ---- the semester: classes behind you step back, the next one is marked
  const links = [...document.querySelectorAll(".hs-stop")], next = S.findIndex((s) => s.d >= iso);
  links.forEach((a, i) => { a.classList.toggle("done", S[i].d < iso); a.classList.toggle("next", i === next); if (S[i].d === iso) a.querySelector("em").textContent = "Today"; });
  // the molecule on stage: this week's period, or the latest one posted
  const withStar = S.map((s, i) => (s.star ? i : -1)).filter((i) => i >= 0), home = S[next]?.star ? next : withStar.filter((i) => i < (next < 0 ? 1e9 : next)).pop() ?? withStar[0];

  // ---- starlight: white on a dark page, soft graphite on a light one. The halo is drawn once per theme
  let dark = null, ink = "", halo = null;
  const theme = () => {
    const b = getComputedStyle(document.body).backgroundColor.match(/\d+/g) || [255, 255, 255], d = 0.299 * b[0] + 0.587 * b[1] + 0.114 * b[2] < 128; if (d === dark) return;
    dark = d; ink = d ? "255,255,255" : "40,44,52"; halo = document.createElement("canvas"); halo.width = halo.height = 128;
    const q = halo.getContext("2d"), gr = q.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 0.5], [0.18, 0.26], [0.45, 0.08], [1, 0]].forEach(([s, a]) => gr.addColorStop(s, `rgba(${ink},${a})`)); q.fillStyle = gr; q.fillRect(0, 0, 128, 128);
  };

  // ---- one molecule at a time; a change moves the atoms from the old places to the new ones
  const fit = (m) => { const c = [1, 2, 3].map((k) => m.a.reduce((s, a) => s + a[k], 0) / m.a.length), a = m.a.map((p) => ({ el: p[0], v: [p[1] - c[0], p[2] - c[1], p[3] - c[2]] })); return { a, b: m.b, r: Math.max(...a.map((p) => Math.hypot(...p.v))) }; };
  const mols = {}, get = (i) => mols[i] ||= fit(S[i].star.mol);
  let cur = home, from = null, t0 = 0, yaw = 0.6, tilt = -0.32, vy = 0, drag = null, W = 0, H = 0, last = 0, seen = true, raf = 0, dim = 1, dimTo = 1;
  const MORPH = 900, ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
  function draw(ts) {
    theme(); const T = get(cur), k = from ? Math.min(1, (ts - t0) / MORPH) : 1, e = ease(k); if (k >= 1) from = null;
    const F = from || T, n = Math.max(T.a.length, F.a.length), rad = F.r + (T.r - F.r) * e, z = Math.min(W, H) * 0.49 / (rad + 0.4), burst = Math.sin(Math.PI * k) * (from ? 0.28 : 0);
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(tilt), sx = Math.sin(tilt), P = [];
    for (let i = 0; i < n; i++) {
      const A = F.a[i], B = T.a[i], a = (A || B).v, b = (B || A).v, s = (A ? 1 - e : 0) + (B ? e : 0), v = a.map((q, j) => (q + (b[j] - q) * e) * (1 + burst));
      const x1 = v[0] * cy + v[2] * sy, z1 = -v[0] * sy + v[2] * cy, y1 = v[1] * cx - z1 * sx, z2 = v[1] * sx + z1 * cx, p = 1 / (1 - z2 / (rad * 5));
      P.push({ x: W / 2 + x1 * z * p, y: H / 2 - y1 * z * p, z: z2, p, s, el: (e < 0.5 ? A || B : B || A).el });
    }
    g.clearRect(0, 0, W, H); g.lineCap = "round";
    const depth = (q) => 0.3 + 0.7 * Math.min(1, Math.max(0, (q / rad + 1) / 2)), u = Math.min(W, H) / 260, tick = still() ? 0 : ts / 1000; // far stars dim, like distance
    const bonds = (from && k < 0.45 ? F : !from || k > 0.55 ? T : { b: [] }).b, bs = from ? Math.abs(k - 0.5) * 2 : 1;
    g.lineWidth = Math.max(0.8, 0.62 * u);
    for (const [i, j] of bonds) { const a = P[i], b = P[j]; g.strokeStyle = `rgba(${ink},${(dark ? 0.42 : 0.46) * depth((a.z + b.z) / 2) * bs})`; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
    P.forEach((q, i) => { // oxygen, nitrogen and the rest are the brighter stars; carbons the faint ones
      const c = q.el === "C", d = depth(q.z) * q.s, tw = 0.84 + 0.16 * Math.sin(tick * 1.3 + i * 1.7), r = (c ? 1.25 : 2.1) * u * q.p * (0.5 + 0.5 * q.s), h = r * (c ? 5 : 6.5); if (d < 0.02) return;
      g.globalAlpha = d * tw * (dark ? 1 : 0.7); g.drawImage(halo, q.x - h, q.y - h, h * 2, h * 2);
      g.globalAlpha = 1; g.fillStyle = `rgba(${ink},${0.95 * d * tw})`; g.beginPath(); g.arc(q.x, q.y, r, 0, 7); g.fill();
    });
  }
  function frame(ts) {
    raf = 0; const dt = Math.min(50, ts - (last || ts)) / 1000; last = ts; const calm = still();
    if (!drag) { yaw += (calm ? 0 : 0.32 * dt) + vy * dt; vy *= Math.exp(-dt * 2.2); tilt += (-0.32 - tilt) * (1 - Math.exp(-dt * 0.9)); }
    if (calm && from) t0 = -1e9; dim += (dimTo - dim) * (calm ? 1 : 1 - Math.exp(-dt * 7)); cv.style.opacity = dim.toFixed(3); draw(ts);
    if (seen && !document.hidden && (!calm || drag || from || Math.abs(vy) > 0.02)) raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
  const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; if (!r.width) return; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); wake(); };
  new ResizeObserver(size).observe(cv); new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }).observe(cv);
  document.addEventListener("visibilitychange", wake); new MutationObserver(wake).observe(R, { attributes: true, attributeFilter: ["data-theme", "data-pmotion"] });
  cv.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, t: performance.now() }; cv.setPointerCapture(e.pointerId); vy = 0; cv.classList.add("held"); wake(); });
  cv.addEventListener("pointermove", (e) => { if (!drag) return; const n = performance.now(), dx = e.clientX - drag.x; yaw += dx * 0.009; tilt = Math.max(-1.3, Math.min(1.3, tilt - (e.clientY - drag.y) * 0.007)); vy = Math.max(-5, Math.min(5, dx * 0.009 / Math.max(0.008, (n - drag.t) / 1000))); drag = { x: e.clientX, y: e.clientY, t: n }; });
  const drop = () => { drag = null; cv.classList.remove("held"); wake(); }; cv.addEventListener("pointerup", drop); cv.addEventListener("pointercancel", drop);

  // ---- caption: what this molecule is, in one line from its own lecture
  function caption(i) {
    const s = S[i], m = s.star;
    cap.innerHTML = m ? `<p class="hs-k">${esc(s.tag)} · ${esc(s.name)}</p><p class="hs-n">${esc(m.drug)}</p><p class="hs-c">${esc(m.cls).replace(/(alpha|beta)-(\d)/g, "$1\u2011$2")}</p><p class="hs-f">${esc(m.fact)} <span class="cite">${esc(m.src)}</span></p>`
      : `<p class="hs-k">${esc(s.big ? s.tag : s.tag)}</p><p class="hs-n">${esc(s.name)}</p><p class="hs-c">${when(s.d)}</p><p class="hs-f">${s.big ? "In class. Every period before it counts." : "Its guide, deck and quiz open once the slides are posted."}</p>`;
    links.forEach((a, j) => a.classList.toggle("on", j === i)); stage.style.setProperty("--c", s.c);
  }
  let shown = -1, back = 0;
  function show(i) {
    if (i === shown) return; shown = i; const s = S[i]; caption(i);
    if (s.star) { dimTo = 1; if (i !== cur) { from = get(cur); cur = i; t0 = performance.now(); cv.setAttribute("aria-label", `3D structure of ${s.star.drug}`); } } else dimTo = 0.16;
    wake();
  }
  links.forEach((a, i) => { a.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { clearTimeout(back); show(i); } }); a.addEventListener("focus", () => { if (a.matches(":focus-visible")) show(i); });
    a.addEventListener("click", (e) => { if (matchMedia("(hover: none)").matches && shown !== i) { e.preventDefault(); show(i); } }); }); // on a touch screen the first tap looks, the second opens
  document.getElementById("hs-track").addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") back = setTimeout(() => show(home), 900); });
  show(home); size();
})();
