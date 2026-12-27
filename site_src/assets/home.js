// Home hero: the period's signature drug as a real 3D molecule (heavy atoms, from drugs/mol3d.json) and the semester's curve.
// Pointing at a period rearranges the atoms into its drug; dragging turns it. Still under reduced motion.
(function () {
  const raw = document.getElementById("hs-data"), cv = document.getElementById("hs-mol"); if (!raw || !cv) return;
  const D = JSON.parse(raw.textContent), S = D.stops, stage = document.getElementById("hs-stage"), cap = document.getElementById("hs-cap"), g = cv.getContext("2d");
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const R = document.documentElement, still = () => matchMedia("(prefers-reduced-motion: reduce)").matches || R.dataset.pmotion === "off";
  const now = new Date(), iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const when = (d) => new Date(d + "T00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

  // ---- the curve: what is behind you is filled in, and the next class wears a ring
  const links = [...document.querySelectorAll(".hs-stop")], next = S.findIndex((s) => s.d >= iso), day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5;
  const x = Math.max(0, Math.min(100, (day - D.lo) / (D.hi - D.lo) * 100)), plot = document.querySelector(".hs-plot"), today = plot.querySelector(".hs-today");
  plot.style.setProperty("--now", `${x}%`); links.forEach((a, i) => { a.classList.toggle("done", S[i].d < iso); a.classList.toggle("next", i === next); });
  if (x > 0 && x < 100 && S[next]?.d !== iso) { today.hidden = false; }
  // the molecule on stage: this week's period, or the latest one posted
  const withStar = S.map((s, i) => (s.star ? i : -1)).filter((i) => i >= 0), home = S[next]?.star ? next : withStar.filter((i) => i < (next < 0 ? 1e9 : next)).pop() ?? withStar[0];

  // ---- atoms as shaded balls, drawn once per element and theme
  const EL = { C: null, O: "#ff453a", N: "#3b82f6", S: "#f5b800", F: "#30c25a", Cl: "#30c25a", Br: "#a5432a", I: "#8944ab", P: "#ff8a1f" }, NAME = { C: "Carbon", O: "Oxygen", N: "Nitrogen", S: "Sulfur", F: "Fluorine", Cl: "Chlorine", Br: "Bromine", I: "Iodine", P: "Phosphorus" };
  let dark = false, balls = {};
  const theme = () => { const b = getComputedStyle(document.body).backgroundColor.match(/\d+/g) || [255, 255, 255], d = 0.299 * b[0] + 0.587 * b[1] + 0.114 * b[2] < 128; if (d !== dark || !balls.C) { dark = d; balls = {}; } };
  const base = (el) => EL[el] || (dark ? "#aebbd6" : "#465269");
  const mix = (hex, to, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), a = p(hex), b = p(to); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(",")})`; };
  const ball = (el) => balls[el] ||= (() => {
    const c = document.createElement("canvas"); c.width = c.height = 160; const q = c.getContext("2d"), col = base(el), gr = q.createRadialGradient(58, 50, 4, 80, 80, 78);
    gr.addColorStop(0, mix(col, "#ffffff", 0.82)); gr.addColorStop(0.22, mix(col, "#ffffff", 0.36)); gr.addColorStop(0.6, mix(col, "#ffffff", 0)); gr.addColorStop(1, mix(col, "#05070d", 0.5));
    q.fillStyle = gr; q.beginPath(); q.arc(80, 80, 78, 0, 7); q.fill();
    const rim = q.createRadialGradient(80, 80, 62, 80, 80, 78); rim.addColorStop(0, "rgba(255,255,255,0)"); rim.addColorStop(1, `rgba(255,255,255,${dark ? 0.2 : 0.12})`); q.fillStyle = rim; q.beginPath(); q.arc(80, 80, 78, 0, 7); q.fill(); return c;
  })();

  // ---- one molecule at a time; a change moves the atoms from the old places to the new ones
  const fit = (m) => { const c = [1, 2, 3].map((k) => m.a.reduce((s, a) => s + a[k], 0) / m.a.length), a = m.a.map((p) => ({ el: p[0], v: [p[1] - c[0], p[2] - c[1], p[3] - c[2]] })); return { a, b: m.b, r: Math.max(...a.map((p) => Math.hypot(...p.v))) }; };
  const mols = {}, get = (i) => mols[i] ||= fit(S[i].star.mol);
  let cur = home, from = null, t0 = 0, yaw = 0.6, tilt = -0.32, vy = 0, drag = null, W = 0, H = 0, last = 0, seen = true, raf = 0, dim = 1, dimTo = 1;
  const MORPH = 900, ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
  function draw(ts) {
    theme(); const T = get(cur), k = from ? Math.min(1, (ts - t0) / MORPH) : 1, e = ease(k); if (k >= 1) from = null;
    const F = from || T, n = Math.max(T.a.length, F.a.length), rad = F.r + (T.r - F.r) * e, z = Math.min(W, H) * 0.43 / (rad + 0.7), burst = Math.sin(Math.PI * k) * (from ? 0.28 : 0);
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(tilt), sx = Math.sin(tilt), P = [];
    for (let i = 0; i < n; i++) {
      const A = F.a[i], B = T.a[i], a = (A || B).v, b = (B || A).v, s = (A ? 1 - e : 0) + (B ? e : 0), v = a.map((q, j) => (q + (b[j] - q) * e) * (1 + burst));
      const x1 = v[0] * cy + v[2] * sy, z1 = -v[0] * sy + v[2] * cy, y1 = v[1] * cx - z1 * sx, z2 = v[1] * sx + z1 * cx, p = 1 / (1 - z2 / (rad * 5));
      P.push({ x: W / 2 + x1 * z * p, y: H / 2 - y1 * z * p, z: z2, p, s, el: (e < 0.5 ? A || B : B || A).el });
    }
    g.clearRect(0, 0, W, H); g.globalAlpha = dim; g.lineCap = "round";
    const items = P.map((p) => ({ z: p.z, p })), bonds = (from && k < 0.45 ? F : !from || k > 0.55 ? T : { b: [] }).b, bs = from ? Math.abs(k - 0.5) * 2 : 1;
    for (const [i, j] of bonds) items.push({ z: (P[i].z + P[j].z) / 2 - 0.25, b: [P[i], P[j]] });
    items.sort((a, b) => a.z - b.z);
    const fog = (q) => 0.55 + 0.45 * Math.min(1, Math.max(0, (q / rad + 1) / 1.6));
    for (const it of items) {
      if (it.b) { const [a, b] = it.b, w = z * 0.24 * (a.p + b.p) / 2 * bs; g.globalAlpha = dim * fog(it.z) * bs; g.strokeStyle = dark ? "#5b6784" : "#8d99b0"; g.lineWidth = w; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); g.strokeStyle = dark ? "rgba(214,226,255,.4)" : "rgba(255,255,255,.6)"; g.lineWidth = w * 0.3; g.beginPath(); g.moveTo(a.x - w * 0.12, a.y - w * 0.2); g.lineTo(b.x - w * 0.12, b.y - w * 0.2); g.stroke(); } else {
        const q = it.p, r = z * (q.el === "C" ? 0.46 : 0.55) * q.p * q.s; if (r < 0.3) continue; g.globalAlpha = dim * fog(q.z); g.drawImage(ball(q.el), q.x - r, q.y - r, r * 2, r * 2);
      }
    }
    g.globalAlpha = 1;
  }
  function frame(ts) {
    raf = 0; const dt = Math.min(50, ts - (last || ts)) / 1000; last = ts; const calm = still();
    if (!drag) { yaw += (calm ? 0 : 0.32 * dt) + vy * dt; vy *= Math.exp(-dt * 2.2); tilt += (-0.32 - tilt) * (1 - Math.exp(-dt * 0.9)); }
    if (calm && from) t0 = -1e9; dim += (dimTo - dim) * (calm ? 1 : 1 - Math.exp(-dt * 7)); draw(ts);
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
    const s = S[i], m = s.star, els = m ? [...new Set(m.mol.a.map((a) => a[0]))].filter((q) => NAME[q]) : [];
    cap.innerHTML = m ? `<p class="hs-k">${esc(s.tag)} · ${esc(s.name)}</p><p class="hs-n">${esc(m.drug)}</p><p class="hs-c">${esc(m.cls).replace(/(alpha|beta)-(\d)/g, "$1\u2011$2")}</p><p class="hs-f">${esc(m.fact)} <span class="cite">${esc(m.src)}</span></p><p class="hs-e" aria-hidden="true">${els.map((q) => `<span><i style="background:${EL[q] || "var(--at-c)"}"></i>${NAME[q]}</span>`).join("")}</p>`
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
  // the drug of the day wears the same shaded look, standing still
  window.dpasMolStill = (mol) => {
    const m = fit(mol), turn = (ay, ax) => m.a.map(({ el, v: [px, py, pz] }) => { const x1 = px * Math.cos(ay) + pz * Math.sin(ay), z1 = -px * Math.sin(ay) + pz * Math.cos(ay); return { el, x: x1, y: py * Math.cos(ax) - z1 * Math.sin(ax), z: py * Math.sin(ax) + z1 * Math.cos(ax) }; });
    let P = null, top = -1e9; for (let i = 0; i < 16; i++) for (let j = -7; j < 8; j++) { const Q = turn(i * 0.2, j * 0.2), n = -Q.reduce((s, p, q) => { for (let w = 0; w < q; w++) s += Math.max(0, 1.15 - Math.hypot(p.x - Q[w].x, p.y - Q[w].y)); return s; }, 0); if (n > top) { top = n; P = Q; } }
    const k = 50 / (Math.max(...P.map((p) => Math.hypot(p.x, p.y))) + 0.6), X = (p) => 50 + p.x * k, Y = (p) => 50 - p.y * k, f = (n) => n.toFixed(1);
    const parts = [...m.b.map(([i, j]) => [(P[i].z + P[j].z) / 2 - 0.3, `<path d="M${f(X(P[i]))} ${f(Y(P[i]))}L${f(X(P[j]))} ${f(Y(P[j]))}"/>`]), ...P.map((p) => { const r = k * (p.el === "C" ? 0.44 : 0.52); return [p.z, `<g stroke="none"><circle cx="${f(X(p))}" cy="${f(Y(p))}" r="${f(r)}" fill="${EL[p.el] || (p.el === "C" ? "var(--at-c)" : "#8e8e93")}"/><circle cx="${f(X(p) - r * 0.3)}" cy="${f(Y(p) - r * 0.34)}" r="${f(r * 0.34)}" fill="#fff" fill-opacity=".45"/></g>`]; })];
    return `<svg class="pd-mol" viewBox="-2 -2 104 104" aria-hidden="true"><g stroke="var(--at-b)" stroke-width="${f(k * 0.24)}" stroke-linecap="round">${parts.sort((a, b) => a[0] - b[0]).map((q) => q[1]).join("")}</g></svg>`;
  };
})();
