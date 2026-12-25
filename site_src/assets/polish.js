// Small, purposeful motion and a few conveniences, shared by every page. Nothing here is needed to study: if it fails,
// the page still works. Motion respects the OS "reduce motion" setting and the site's own Animations switch.
(() => {
  const root = document.documentElement;
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches || root.dataset.pmotion === "off";
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* blocked */ } };

  // ---- toasts: one polite live region, messages stack and leave on their own
  let tray;
  window.dpasToast = (msg, kind = "") => {
    if (!tray) { tray = Object.assign(document.createElement("div"), { className: "toasts" }); tray.setAttribute("role", "status"); tray.setAttribute("aria-live", "polite"); document.body.append(tray); }
    const t = Object.assign(document.createElement("div"), { className: "toast " + kind, textContent: msg });
    tray.append(t); requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add("in")));
    setTimeout(() => { t.classList.remove("in"); setTimeout(() => t.remove(), 450); }, 3400);
  };

  // ---- button text swap: "Back up" -> "Saved ✓" for a moment, cross-fading
  window.dpasSwap = (btn, text, ms = 1800) => {
    const t = btn.querySelector(".lg-hold-t") || btn; if (btn.dataset.swapping) return;
    const old = t.innerHTML; btn.dataset.swapping = 1; btn.classList.add("swap-out");
    setTimeout(() => { t.textContent = text; btn.classList.remove("swap-out"); }, 140);
    setTimeout(() => { btn.classList.add("swap-out"); setTimeout(() => { t.innerHTML = old; btn.classList.remove("swap-out"); delete btn.dataset.swapping; }, 140); }, ms);
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-backup]"); if (b) { dpasSwap(b, "Saved ✓"); dpasToast("Backup file saved to your downloads."); }
  });

  // ---- confetti for a perfect score (a short burst in the site's colors; skipped when motion is reduced)
  window.dpasConfetti = () => {
    if (calm()) return;
    const c = Object.assign(document.createElement("canvas"), { className: "confetti" }); c.setAttribute("aria-hidden", "true");
    const dpr = Math.min(2, devicePixelRatio || 1); c.width = innerWidth * dpr; c.height = innerHeight * dpr; document.body.append(c);
    const g = c.getContext("2d"), cs = getComputedStyle(root);
    const cols = ["--accent", "--good", "--violet", "--warn"].map((v) => cs.getPropertyValue(v).trim() || "#0a84ff");
    const P = Array.from({ length: 140 }, (_, i) => ({ x: innerWidth / 2 + (Math.random() - .5) * 120, y: innerHeight * .38, vx: (Math.random() - .5) * 15, vy: -Math.random() * 15 - 5,
      r: Math.random() * Math.PI, vr: (Math.random() - .5) * .35, w: 6 + Math.random() * 6, h: 3 + Math.random() * 4, c: cols[i % cols.length] }));
    const t0 = performance.now();
    const frame = (n) => {
      const k = (n - t0) / 1900; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
      P.forEach((p) => { p.vy += .42; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr; g.save(); g.globalAlpha = Math.max(0, 1 - k * k); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore(); });
      k < 1 ? requestAnimationFrame(frame) : c.remove();
    };
    requestAnimationFrame(frame);
  };

  // ---- pill glide: segmented controls slide one highlight to the chosen option instead of jumping
  const glide = (seg, instant) => {
    const on = seg.querySelector(":scope > button.on, :scope > button[aria-pressed=true]");
    let pill = seg.querySelector(":scope > .seg-glide");
    if (!on) { pill?.remove(); seg.classList.remove("has-glide"); return; }
    if (!pill) { pill = Object.assign(document.createElement("span"), { className: "seg-glide" }); pill.setAttribute("aria-hidden", "true"); seg.prepend(pill); instant = true; }
    seg.classList.add("has-glide"); // anchors the group first, so the offsets below are measured from it
    if (instant || calm()) pill.style.transition = "none";
    pill.style.width = on.offsetWidth + "px"; pill.style.height = on.offsetHeight + "px"; pill.style.transform = `translate(${on.offsetLeft}px, ${on.offsetTop}px)`;
    if (instant || calm()) { void pill.offsetWidth; pill.style.transition = ""; }
  };
  const glideAll = () => document.querySelectorAll(".seg").forEach((s) => s.offsetParent && glide(s));
  let qd = 0;
  new MutationObserver((rs) => { if (!qd && rs.some((r) => r.target.closest?.(".seg") || r.target.querySelector?.(".seg"))) qd = requestAnimationFrame(() => { qd = 0; glideAll(); }); })
    .observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "aria-pressed", "hidden", "open"] });
  addEventListener("resize", () => document.querySelectorAll(".seg").forEach((s) => s.offsetParent && glide(s, true)));
  glideAll();

  // ---- no freeze between pages: a page starts loading when you point at its link, so it is ready by the click
  const warmed = new Set(), warm = (e) => {
    const a = e.target.closest?.("a[href]"); if (!a || a.target || a.hasAttribute("download") || navigator.connection?.saveData) return;
    const u = new URL(a.href, location.href); if (u.origin !== location.origin || u.pathname === location.pathname || !/(\/|\.html)$/.test(u.pathname) || warmed.has(u.pathname)) return;
    warmed.add(u.pathname); document.head.append(Object.assign(document.createElement("link"), { rel: "prefetch", href: u.pathname + u.search }));
  };
  for (const t of ["pointerover", "focusin", "touchstart"]) document.addEventListener(t, warm, { passive: true });

  // ---- magnetic primary buttons and gentle 3D tilt on cards (mouse and trackpad only)
  if (fine) {
    let mag = null;
    document.addEventListener("pointermove", (e) => {
      if (calm()) return;
      const b = e.target.closest?.(".btn:not(.ghost):not(.lg-hold)");
      if (mag && mag !== b) { mag.style.transform = ""; mag = null; }
      if (b) { const r = b.getBoundingClientRect(); b.style.transform = `translate(${((e.clientX - r.left) / r.width - .5) * 6}px, ${((e.clientY - r.top) / r.height - .5) * 5}px)`; mag = b; }
      const c = e.target.closest?.(".card.lec, .up-card, .tile, .dx-tile");
      document.querySelectorAll(".tilting").forEach((x) => x !== c && (x.classList.remove("tilting"), (x.style.transform = "")));
      if (c && !c.closest(".dx-sheet")) { const r = c.getBoundingClientRect(), ry = ((e.clientX - r.left) / r.width - .5) * 5, rx = -((e.clientY - r.top) / r.height - .5) * 5;
        c.classList.add("tilting"); c.style.transform = `perspective(900px) translateY(-3px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`; }
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => { if (mag) mag.style.transform = ""; document.querySelectorAll(".tilting").forEach((x) => { x.classList.remove("tilting"); x.style.transform = ""; }); });
  }

  // ---- velocity tilt on flip cards: flick across a card and it leans with your motion, then settles
  if (fine) {
    let card = null, lx = 0, lt = 0, v = 0, raf = 0;
    const settle = () => { v *= .86; if (card) card.style.setProperty("--vt", v.toFixed(2) + "deg"); if (Math.abs(v) > .05) raf = requestAnimationFrame(settle); else { raf = 0; card?.style.removeProperty("--vt"); } };
    document.addEventListener("pointermove", (e) => {
      const c = e.target.closest?.(".sk-card"); if (!c || calm()) return;
      const now = performance.now(); if (c !== card) { card = c; lx = e.clientX; lt = now; return; }
      const dt = Math.max(8, now - lt); v = Math.max(-9, Math.min(9, v * .6 + ((e.clientX - lx) / dt) * 4)); lx = e.clientX; lt = now;
      if (!raf) raf = requestAnimationFrame(settle);
    }, { passive: true });
  }

  // ---- search fields: a clear button that dissolves in and out (the drug search and the site search)
  document.querySelectorAll(".dx-search input[type=search]").forEach((inp) => {
    const x = Object.assign(document.createElement("button"), { type: "button", className: "srch-x", innerHTML: "×" });
    x.setAttribute("aria-label", "Clear search"); inp.after(x);
    const sync = () => x.classList.toggle("on", !!inp.value);
    inp.addEventListener("input", sync); sync();
    x.onclick = () => { inp.value = ""; inp.dispatchEvent(new Event("input", { bubbles: true })); inp.focus(); };
  });

  // ---- origin-aware menus: the settings panel grows out of the gear that opened it
  const gear = document.querySelector(".set-btn");
  gear?.addEventListener("click", () => requestAnimationFrame(() => {
    const pop = document.querySelector(".set-pop"); if (!pop) return;
    const g = gear.getBoundingClientRect(), p = pop.getBoundingClientRect();
    pop.style.transformOrigin = `${g.left + g.width / 2 - p.left}px ${g.top + g.height / 2 - p.top}px`;
  }));

  // ---- save a question for later: a bookmark on every self-test question; the list lives on Insight
  const BK = "bm:q";
  const lid = () => (location.pathname.match(/\/(L\d\d)\//) || [])[1] || "";
  const mark = (q) => {
    if (q.querySelector(".bm-btn") || !q.id) return;
    const key = lid() + "#" + q.id, on = get(BK, []).some((x) => x.k === key);
    const b = Object.assign(document.createElement("button"), { type: "button", className: "bm-btn" + (on ? " on" : "") });
    b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", "Save this question for later"); b.title = "Save for later";
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h12v17l-6-4.2-6 4.2z"/></svg>';
    b.onclick = (e) => {
      e.stopPropagation(); const list = get(BK, []), i = list.findIndex((x) => x.k === key);
      if (i >= 0) list.splice(i, 1); else list.unshift({ k: key, lid: lid(), stem: (q.dataset.stem || q.querySelector(".stem")?.textContent || "").slice(0, 220), at: Date.now() });
      set(BK, list.slice(0, 200)); const now = i < 0; b.classList.toggle("on", now); b.setAttribute("aria-pressed", now);
      if (now && !calm()) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
      dpasToast(now ? "Saved. Find it in Insight → Your collections → Saved." : "Removed from saved questions.");
    };
    q.prepend(b);
  };
  document.querySelectorAll(".card.q[id]").forEach(mark);
  // ---- hold-to-confirm for other "erase" buttons, instead of a pop-up
  // (dpasHold lives in site.js; each page's own script opts in by marking its button data-hold)
})();
