// Small shared behaviors: theme toggle, review-sheet hide/reveal, tap-to-answer self-tests,
// objective checklist. Saved settings live in this browser only.
(function () {
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: just don't save */ } },
  };

  // a smooth page change. A second change can cut the first one short; that is fine, so its "skipped" notice is not an error
  const glide = (fn) => { const v = document.startViewTransition(fn); [v.ready, v.finished].forEach((p) => p.catch(() => {})); };

  // every answer anywhere on the site, with a time: Insight uses it for fading topics, patterns and the streak calendar.
  // Keyed by the start of the question text, so the same question matches wherever it was answered. Capped at 6,000.
  window.dpasLog = (q, ok, secs) => {
    if (!q || !q.stem) return;
    const log = store.get("act:log", []);
    log.push({ t: Date.now(), k: String(q.stem).replace(/<[^>]+>|\*\*/g, "").slice(0, 90), ok: ok ? 1 : 0, s: secs == null ? null : Math.round(secs), tp: q.topic || "", lid: q.lid || (q.id && /^L\d+:/.test(q.id) ? q.id.split(":")[0] : "") || ((q.link?.href || "").match(/(L\d+)\//) || [])[1] || "", kd: q.kind || "" });
    store.set("act:log", log.slice(-6000));
  };

  // one drawn icon set for every script (no emoji): window.dpasIcon(name)
  const ICON = {"sun": "<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"/>", "retry": "<path d=\"M3 12a9 9 0 1 0 3-6.7\"/><path d=\"M3 4v5h5\"/>", "timer": "<circle cx=\"12\" cy=\"13\" r=\"8\"/><path d=\"M12 9v4l2.5 2.5M9 2h6\"/>", "sliders": "<path d=\"M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0\"/><circle cx=\"16\" cy=\"6\" r=\"2\"/><circle cx=\"10\" cy=\"12\" r=\"2\"/><circle cx=\"18\" cy=\"18\" r=\"2\"/>", "headphones": "<path d=\"M4 15v-3a8 8 0 0 1 16 0v3\"/><rect x=\"3\" y=\"14\" width=\"5\" height=\"7\" rx=\"2\"/><rect x=\"16\" y=\"14\" width=\"5\" height=\"7\" rx=\"2\"/>", "sparkle": "<path d=\"M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z\"/><path d=\"M19 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z\"/>", "pin": "<path d=\"M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z\"/><circle cx=\"12\" cy=\"9.5\" r=\"2.5\"/>", "help": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01\"/>", "compare": "<path d=\"M7 4v16M17 4v16M3 8h8M13 16h8\"/>", "card": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2.5\"/><path d=\"M7 10h10M7 14h6\"/>", "highlight": "<path d=\"M15 4l5 5-9 9H6v-5z\"/><path d=\"M4 21h16\"/>", "copy": "<rect x=\"8\" y=\"8\" width=\"12\" height=\"12\" rx=\"2\"/><path d=\"M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2\"/>", "book": "<path d=\"M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z\"/><path d=\"M4 21V5M8 7h7\"/>", "check": "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"4\"/><path d=\"M8 12l3 3 5-6\"/>", "pill": "<rect x=\"2.5\" y=\"8\" width=\"19\" height=\"8\" rx=\"4\" transform=\"rotate(-35 12 12)\"/><path d=\"M9.5 8.5l5 7\"/>", "chart": "<path d=\"M4 20V10M10 20V4M16 20v-7M22 20H2\"/>", "calendar": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2.5\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/>"};
  window.dpasIcon = (n, s = 20) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n] || ""}</svg>`;

  document.querySelectorAll("[data-ic]").forEach((el) => (el.innerHTML = window.dpasIcon(el.dataset.ic, 22)));
  // search shortcut hint matches the keyboard: ⌘K on Apple devices, Ctrl K elsewhere
  if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) document.querySelectorAll(".kbd-k").forEach((k) => (k.textContent = "⌘K"));

  // ---- jumps that land. Figures and answers above a heading change height as they load, so a plain link (or a smooth scroll that
  // aims once) ends up screens away on a long guide. This hops close, glides the rest, and keeps the heading in place until the page settles.
  let jumpRun = 0;
  const jumpTop = (el) => {
    const pad = Math.max(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 72, parseFloat(getComputedStyle(el).scrollMarginTop) || 0), box = el.getBoundingClientRect();
    const head = el.matches("section, header") ? [...el.querySelectorAll(".part, .kicker, h1, h2, h3")].find((h) => h.offsetHeight) : null, h = head?.getBoundingClientRect();
    return h && h.top - box.top < 260 ? h.top - pad - 28 : box.top - pad;  // a section's own padding is not worth a third of the screen
  };
  const unfold = (el) => { for (let d = el.closest("details"); d; d = d.parentElement?.closest("details")) if (!d.matches(".toc-dd, .sem-dd")) d.open = true; };
  addEventListener("beforeprint", () => document.querySelectorAll("main .fold").forEach((d) => (d.open = true)));
  window.dpasGo = (el, center) => {
    unfold(el);
    const run = ++jumpRun, lens = window.dpasLenis, still = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.pmotion === "off";
    const want = () => { const r = el.getBoundingClientRect(); return Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, scrollY + (center ? r.top - Math.max(130, (innerHeight - r.height) / 2) : jumpTop(el)))); };
    const to = (y) => (lens ? lens.scrollTo(y, { immediate: true, force: true }) : scrollTo({ top: y, behavior: "instant" }));
    const far = want() - scrollY; if (still) to(want()); else if (Math.abs(far) > innerHeight * 2) to(want() - Math.sign(far) * innerHeight * 0.7);
    const from = scrollY, t0 = performance.now(), T = still ? 0 : 520, end = T + 1500, ev = ["wheel", "touchstart", "pointerdown", "keydown"], quit = () => { if (run === jumpRun) jumpRun++; };
    setTimeout(() => ev.forEach((e) => addEventListener(e, quit, { passive: true, once: true })), 0);
    const step = (now) => {
      const t = now - t0; if (run !== jumpRun || t > end) { ev.forEach((e) => removeEventListener(e, quit)); return; }
      const p = T ? Math.min(1, Math.max(0, t / T)) : 1, y = want(), at = from + (y - from) * (1 - (1 - p) ** 3); if (Math.abs(at - scrollY) > 1) to(at);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.('a[href^="#"]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const id = decodeURIComponent(a.getAttribute("href").slice(1)), el = id && document.getElementById(id); if (!el) return;
    e.preventDefault(); unfold(el); const old = location.href; if (location.hash.slice(1) !== id) { history.pushState(null, "", `#${id}`); dispatchEvent(new HashChangeEvent("hashchange", { oldURL: old, newURL: location.href })); }
    dpasGo(el); if (!el.matches("a, button, input, summary, [tabindex]")) el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true });
  });
  if (location.hash.length > 1) addEventListener("load", () => { const el = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (el && scrollY < jumpTop(el) + scrollY + 4000) dpasGo(el); });

  // ---- one-time tips: a short welcome on the first visit, and a backup reminder once there's progress worth keeping
  const tip = (key, html, delay, strip) => {
    if (store.get(key, false)) return;
    try { if (sessionStorage.getItem(key)) return; } catch { /* blocked */ }
    setTimeout(() => {
      if (document.querySelector(".tipcard")) return;
      const t = document.createElement("div");
      t.className = `tipcard${strip ? " strip" : ""}`; t.setAttribute("role", "dialog"); t.innerHTML = html + '<div class="tip-btns"><button class="btn small" data-ok>Got it</button>' + (strip ? "" : '<button class="btn ghost small" data-never>Don\'t remind me again</button>') + "</div>";
      document.body.append(t); requestAnimationFrame(() => t.classList.add("on"));
      const hide = () => { t.classList.remove("on"); setTimeout(() => t.remove(), 300); };
      // "Got it" hides it for this visit (the welcome strip: for good); "Don't remind me again" hides it for good on this device
      t.querySelector("[data-ok]").onclick = () => { if (strip) store.set(key, true); try { sessionStorage.setItem(key, "1"); } catch { /* blocked */ } hide(); };
      // the welcome strip leaves by itself: after 12 seconds, or once you start reading
      if (strip) {
        const ok = t.querySelector("[data-ok]"), from = scrollY, off = () => { removeEventListener("scroll", moved); clearTimeout(timer); if (t.isConnected && !t.matches(":hover, :focus-within")) ok.click(); };
        const moved = () => { if (Math.abs(scrollY - from) > 300) off(); }, timer = setTimeout(off, 12000);
        addEventListener("scroll", moved, { passive: true });
      }
      t.querySelector("[data-never]")?.addEventListener("click", () => { store.set(key, true); hide(); });
      t.querySelector("[data-open-set]")?.addEventListener("click", () => { document.querySelector(".set-btn")?.click(); });
    }, delay);
  };
  tip("tip:welcome", `<strong>Welcome</strong><ul><li><b>Search</b> finds any drug or fact.</li><li><b>Sidekick</b> (bottom right) answers questions from the course.</li><li>Progress saves <b>on this device</b>.</li></ul>`, 1800, true);
  let progress = 0;
  try { progress = (window.dpasKeys ? dpasKeys() : Object.keys(localStorage)).filter((k) => /^(miss:|done:|exam:|grades:|sk:fc:|sk:notes:|check:)/.test(k)).length; } catch { /* blocked */ }
  let welcomed = store.get("tip:welcome", false); try { welcomed ||= !!sessionStorage.getItem("tip:welcome"); } catch { /* blocked */ }
  // backup reminder: once there's progress, and again every 14 days since the last backup ("Don't remind me again" ends it)
  const lastBk = store.get("bk:last", null), bkAge = lastBk ? Math.floor((Date.now() - lastBk) / 864e5) : null;
  if (progress >= 3 && welcomed && (bkAge === null || bkAge >= 14)) {
    tip("tip:backup", bkAge === null
      ? `<strong>Studying on more than one device?</strong><p>Progress stays in this browser. <a href="#" data-open-set>Back it up</a> to move it or keep it safe.</p>`
      : `<strong>Time for a backup</strong><p>Your last one was ${bkAge} days ago. <a href="#" data-open-set>Back up now</a>: one small file, kept by you.</p>`, 2500);
  }

  // ---- home roadmap: which unit is current is decided today, in the browser (not when the site was built)
  {
    const d = new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const rows = [...document.querySelectorAll(".unit-row[data-exam]")];
    const cur = rows.find((r) => (r.dataset.exam || "9999") >= today);
    rows.forEach((r) => {
      const st = r.dataset.exam && r.dataset.exam < today ? "done" : r === cur ? "now" : "later";
      r.classList.remove("done", "now", "later"); r.classList.add(st);
      r.open = st === "now";
      const b = r.querySelector(".unit-badge"); if (b) { b.textContent = { done: "Done", now: "Current period", later: "" }[st]; b.hidden = st === "later"; }
    });
  }

  // the semester grid (weekly course): done, up next, or this week, decided today
  {
    const d = new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const all = [...document.querySelectorAll(".pd[data-class]")], next = all.find((t) => t.dataset.class >= today);
    all.forEach((t) => {
      const st = t === next ? "now" : t.dataset.class < today ? "done" : "later", b = t.querySelector(".pd-badge");
      t.classList.add(st); if (st !== "later") { b.hidden = false; b.textContent = st === "done" ? "Done" : t.dataset.class === today ? "Today" : "Up next"; }
    });
  }

  // semester menu: closes on a click elsewhere or Esc
  document.querySelectorAll(".sem-dd, .toc-dd").forEach((m) => {
    addEventListener("pointerdown", (e) => { if (m.open && !m.contains(e.target)) m.open = false; });
    m.addEventListener("keydown", (e) => { if (e.key === "Escape" && m.open) { m.open = false; m.querySelector("summary").focus(); } });
  });

  // ---- settings (gear in the top bar): theme, accent, text size, motion, and hiding clutter. Saved in this browser.
  const root = document.documentElement;
  const applyTheme = (t) => { if (t === "auto") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", t); };
  let theme = store.get("theme", "auto");
  applyTheme(theme);
  const prefs = store.get("prefs", {});
  const setPref = (k, v, def) => { if (v === def) delete prefs[k]; else prefs[k] = v; store.set("prefs", prefs); if (v === def) root.removeAttribute("data-p" + k); else root.setAttribute("data-p" + k, v); };
  // part reader: "Everything" or "Lecture only" (textbook-only facts fold away); one choice for every lecture
  {
    const paint = () => { const d = prefs.depth || "all"; document.querySelectorAll(".rd-depth button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.depth === d))); };
    paint();
    const go = (d) => { const run = () => { setPref("depth", d, "all"); paint(); };
      document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches && root.dataset.pmotion !== "off" ? glide(run) : run(); };
    document.addEventListener("click", (e) => {
      const b = e.target.closest(".rd-depth button, .rd-more button"); if (!b) return;
      const y = b.getBoundingClientRect().top; go(b.dataset.depth || "all");
      requestAnimationFrame(() => scrollBy(0, b.getBoundingClientRect().top - y));  // keep the switch under the pointer
    });
    document.querySelectorAll(".rd-more").forEach((m) => { m.innerHTML = `${m.textContent} hidden · <button type="button">Show</button>`; });
    const bar = document.querySelector(".subnav"); if (bar && document.querySelector(".rd")) root.style.setProperty("--rd-top", `${document.querySelector(".topbar")?.offsetHeight || 98}px`);
  }
  const gear = document.querySelector(".set-btn");
  if (gear) {
    const pop = document.createElement("div");
    pop.className = "set-pop"; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", "Settings");
    const seg = (k, opts, cur) => `<div class="seg set-seg" data-k="${k}">${opts.map(([v, l]) => `<button data-v="${v}" class="${v === cur ? "on" : ""}">${l}</button>`).join("")}</div>`;
    const tog = (k, label, on) => `<label class="set-tog"><span>${label}</span><input type="checkbox" data-t="${k}" ${on ? "checked" : ""}><i></i></label>`;
    const draw = () => {
      pop.innerHTML = `<div class="set-h">Settings</div>
        <div class="set-g"><div class="set-l">Appearance</div>${seg("theme", [["auto", "Auto"], ["light", "Light"], ["dark", "Dark"]], theme)}
          <div class="set-row"><span>Accent</span><div class="set-sw">${[["blue", "#0a84ff"], ["purple", "#8a5cf6"], ["teal", "#14a3b8"], ["graphite", "#8e8e93"]].map(([v, c]) => `<button data-acc="${v}" style="--sw:${c}" class="${(prefs.accent || "blue") === v ? "on" : ""}" aria-label="${v}"></button>`).join("")}</div></div>
          <div class="set-row"><span>Text size</span>${seg("text", [["s", "A"], ["m", "A"], ["l", "A"], ["xl", "A"]], prefs.text || "m")}</div></div>
        <div class="set-g"><div class="set-l">Comfort</div>${tog("motion", "Animations", prefs.motion !== "off")}${tog("glow", "Background glow", prefs.glow !== "off")}${tog("density", "Compact spacing", prefs.density === "compact")}</div>
        <div class="set-g"><div class="set-l">Show on pages</div>${tog("sk", "Sidekick button", prefs.sk !== "off")}${tog("cites", "Slide & page citations", prefs.cites !== "off")}${tog("prog", "Reading progress bar", prefs.prog !== "off")}${tog("ftimer", "Timer in Focus mode", prefs.ftimer === "on")}</div>
        ${root.dataset.visits ? `<div class="set-g"><div class="set-l">Privacy</div>${tog("visits", "Count my visits (no names)", prefs.visits !== "off")}</div>` : ""}
        <div class="set-g"><div class="set-l">Your progress</div><div class="set-data"><button data-backup>Back up</button><button data-restore>Restore</button><button data-reset class="lg-hold" title="Erases this semester’s scores, misses, notes and grades on this device. Back up first."><span class="lg-hold-fill"></span><span class="lg-hold-t">Hold to reset</span></button></div>
          <div class="set-bk">${(() => { const t = store.get("bk:last", null); if (!t) return "Not backed up yet on this device"; const d = Math.floor((Date.now() - t) / 864e5); return `Last backup: ${d === 0 ? "today" : d === 1 ? "yesterday" : d + " days ago"}`; })()}</div></div>
        <div class="set-foot">Saved only in this browser · <kbd>/</kbd> Sidekick · <kbd>Esc</kbd> close</div>`;
      pop.querySelectorAll(".set-seg").forEach((g) => g.querySelectorAll("button").forEach((b) => b.onclick = () => {
        if (g.dataset.k === "theme") { theme = b.dataset.v; store.set("theme", theme); applyTheme(theme); } else setPref(g.dataset.k, b.dataset.v, "m");
        draw();
      }));
      pop.querySelectorAll("[data-acc]").forEach((b) => b.onclick = () => { setPref("accent", b.dataset.acc, "blue"); draw(); });
      const OFF = { motion: "off", glow: "off", sk: "off", cites: "off", prog: "off", visits: "off" };
      pop.querySelectorAll("[data-t]").forEach((c) => c.onchange = () => {
        const k = c.dataset.t;
        if (k === "density") setPref(k, c.checked ? "compact" : "normal", "normal");
        else if (k === "ftimer") setPref(k, c.checked ? "on" : "off", "off");  // off unless turned on
        else setPref(k, c.checked ? "on" : OFF[k], "on");
      });
      pop.querySelector("[data-backup]").onclick = () => { document.querySelector(".site-foot [data-backup]")?.click(); setTimeout(draw, 50); };
      pop.querySelector("[data-restore]").onclick = () => document.querySelector(".site-foot [data-restore]")?.click();
      const rb = pop.querySelector("[data-reset]");
      window.dpasHold?.(rb, () => {  // press and hold: no accidental wipes, no pop-up
        try { (window.dpasKeys ? dpasKeys() : Object.keys(localStorage)).filter((k) => !["theme", "prefs", "sk:key", "sk:model"].includes(k) && !/^(dx:|fc:|tip:|ekg-)/.test(k)).forEach((k) => localStorage.removeItem(k)); } catch { /* blocked */ }
        location.reload();
      });
    };
    document.body.append(pop);
    pop.addEventListener("click", (e) => e.stopPropagation());  // clicks inside redraw the panel; don't treat them as "outside"
    const openPop = (on) => { if (on) draw(); pop.classList.toggle("open", on); gear.setAttribute("aria-expanded", on); };
    gear.addEventListener("click", (e) => { e.stopPropagation(); openPop(!pop.classList.contains("open")); });
    document.addEventListener("click", (e) => { if (pop.classList.contains("open") && !pop.contains(e.target)) openPop(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && pop.classList.contains("open")) { openPop(false); gear.focus(); } });
  }

  // reading progress bar
  const bar = document.querySelector(".progress-bar");
  if (bar) {
    const upd = () => { document.body.classList.toggle("at-top", scrollY < 240); const h = document.documentElement.scrollHeight - innerHeight; bar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%"; };
    addEventListener("scroll", upd, { passive: true }); upd();
  }

  // ask the browser to keep this site's saved progress (not clear it to free space)
  navigator.storage?.persist?.().catch(() => {});

  // back up / restore: a private file of your progress that you keep (the AI key is never included).
  // Only this site's keys: other sites on the same github.io address share this browser storage.
  const OURS = /^(act:|ak:|bk:|bm:|check:|daily:|done:|dotd|dx:|ekg-|exam:|fc:|focus:|semdone:|grades:|miss:|prefs$|quizprep:|rv:|sk:|sketch$|theme$|tip:)/;
  document.querySelector("[data-backup]")?.addEventListener("click", () => {
    const data = {};
    try { (window.dpasKeys ? dpasKeys() : Object.keys(localStorage)).forEach((k) => { if (k !== "sk:key" && OURS.test(k)) data[k] = localStorage.getItem(k); }); } catch { /* storage blocked */ }
    store.set("bk:last", Date.now());
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: "clinical-pharmacology", sem: document.documentElement.dataset.sem || "pharm1", saved: new Date().toISOString(), data }, null, 1)], { type: "application/json" }));
    a.download = `my-study-progress-${document.documentElement.dataset.semName ? document.documentElement.dataset.semName.replace(/\W+/g, "-").toLowerCase() + "-" : ""}${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(a); a.click(); a.remove();
  });
  document.querySelector("[data-restore]")?.addEventListener("click", () => {
    const inp = Object.assign(document.createElement("input"), { type: "file", accept: "application/json,.json" });
    inp.onchange = async () => {
      try {
        const f = JSON.parse(await inp.files[0].text());
        if (f.app !== "clinical-pharmacology" || typeof f.data !== "object") throw 0;
        if ((f.sem || "pharm1") !== (document.documentElement.dataset.sem || "pharm1")) { alert("That backup is from the other semester. Open that semester (switcher at the top) and restore it there."); return; }
        if (!confirm(`Restore progress saved ${new Date(f.saved).toLocaleString()}? Anything in the backup replaces the same item in this browser.`)) return;
        Object.entries(f.data).forEach(([k, v]) => { if (k !== "sk:key" && OURS.test(k) && typeof v === "string") localStorage.setItem(k, v); });
        location.reload();
      } catch { alert("That file isn't a progress backup from this site."); }
    };
    inp.click();
  });

  // focus mode: hides navigation, sidebars, and decoration; only the section you're reading stays lit.
  // A slim bar shows where you are, a session timer, and an exit. Esc leaves.
  const sections = document.querySelectorAll(".section");
  if (sections.length > 4 && document.querySelector(".subnav") && "IntersectionObserver" in window) {
    let current = null;
    const bar = document.createElement("div");
    bar.className = "fbar"; bar.setAttribute("role", "status");
    bar.innerHTML = `<span class="fbar-dot" aria-hidden="true"></span><span class="fbar-sec"></span><span class="fbar-time" title="Time in this focus session">0:00</span>
      <span class="fbar-prog" aria-hidden="true"><i></i></span><button class="fbar-x" type="button">Exit <kbd>Esc</kbd></button>`;
    document.body.append(bar);
    const name = (sec) => (sec.querySelector("h2")?.textContent || sec.querySelector(".kicker")?.textContent || "").trim();
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      e.target.classList.toggle("in-view", e.isIntersecting);
      if (e.isIntersecting) { current = e.target; bar.querySelector(".fbar-sec").textContent = name(current); }
    }), { rootMargin: "-35% 0px -45% 0px" });
    sections.forEach((s) => io.observe(s));
    let t0 = 0, tick = null;
    const clock = () => { const sec = Math.floor((Date.now() - t0) / 1000); bar.querySelector(".fbar-time").textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`; };
    const prog = () => { const h = document.documentElement; bar.querySelector(".fbar-prog i").style.width = `${Math.min(100, (100 * h.scrollTop) / Math.max(1, h.scrollHeight - h.clientHeight))}%`; };
    const btn = document.createElement("button");
    btn.className = "focus-btn"; btn.textContent = "Focus";
    btn.title = "Focus mode: hide everything except what you're reading";
    const set = (on) => {
      const y = current?.getBoundingClientRect().top;
      document.body.classList.toggle("focus", on); btn.setAttribute("aria-pressed", on);
      clearInterval(tick);
      if (on) { t0 = Date.now(); clock(); tick = setInterval(clock, 1000); prog(); }
      if (current && y !== undefined) scrollBy(0, current.getBoundingClientRect().top - y);  // keep your place when chrome hides
    };
    set(store.get("focus:v2", false));
    // cross-fade the whole page when focus turns on/off (where the browser supports it)
    const toggle = (on) => { store.set("focus:v2", on); document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches ? glide(() => set(on)) : set(on); };
    btn.addEventListener("click", () => toggle(!document.body.classList.contains("focus")));
    bar.querySelector(".fbar-x").addEventListener("click", () => toggle(false));
    addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.classList.contains("focus") && !document.querySelector(".qm, .sr-box.open, .sk-panel.open")) toggle(false); });
    addEventListener("scroll", () => { if (document.body.classList.contains("focus")) prog(); }, { passive: true });
    document.querySelector(".subnav-tools")?.append(btn);
  }

  // nav highlights the section you're in
  const navLinks = [...document.querySelectorAll(".nav-links a[href^='#']")];
  if (navLinks.length && "IntersectionObserver" in window) {
    const byId = new Map(navLinks.map((a) => [a.getAttribute("href").slice(1), a]));
    const spy = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      navLinks.forEach((a) => a.classList.remove("active"));
      const a = byId.get(e.target.id);
      if (a) {  // keep the active link visible in the nav without scrolling the page
        a.classList.add("active");
        const bar = a.parentElement;
        bar.scrollTo({ left: a.offsetLeft - bar.clientWidth / 2 + a.offsetWidth / 2, behavior: "smooth" });
      }
    }), { rootMargin: "-45% 0px -50% 0px" });
    byId.forEach((_, id) => { const el = document.getElementById(id); if (el) spy.observe(el); });
  }

  // study guide: the contents menu names the part you are in; the arrows step to the one before or after
  const toc = document.querySelector(".toc");
  if (toc) {
    const dd = toc.querySelector(".toc-dd"), rows = [...toc.querySelectorAll(".toc-menu a")], parts = rows.filter((a) => a.querySelector("span").textContent).length;
    const secs = rows.map((a) => document.getElementById(a.getAttribute("href").slice(1))).map((el, i) => ({ a: rows[i], el })).filter((x) => x.el).sort((x, y) => (x.el.compareDocumentPosition(y.el) & 4 ? -1 : 1));
    let at = -1, tick = false;
    const [prev, next] = toc.querySelectorAll(".toc-step");
    const paint = () => {
      tick = false; const y = innerHeight * 0.4; let i = -1;
      secs.forEach((x, k) => { if (x.el.getBoundingClientRect().top <= y) i = k; });
      if (i === at && at !== -1) return; at = i;
      const cur = secs[i]?.a, n = cur?.querySelector("span").textContent;
      rows.forEach((a) => (a === cur ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
      toc.querySelector(".toc-now").innerHTML = cur ? (n ? `<small>Part ${n} of ${parts}</small>` : "") + `<b>${cur.lastChild.textContent.replace(/[&<]/g, (c) => (c === "&" ? "&amp;" : "&lt;"))}</b>` : "<b>Contents</b>";
      prev.disabled = i <= 0; next.disabled = i >= secs.length - 1;
    };
    addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(paint); } }, { passive: true });
    [prev, next].forEach((b) => b.addEventListener("click", () => secs[Math.max(0, at) + (at < 0 ? 0 : +b.dataset.step)]?.a.click()));
    rows.forEach((a) => a.addEventListener("click", () => (dd.open = false)));
    dd.addEventListener("toggle", () => { if (dd.open) toc.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" }); });
    paint();
  }

  // Textbook: open your own Katzung PDF at a printed page (the file stays on this device), or AccessMedicine.
  // Shared with Sidekick through window.dpasTextbook.
  const db = () => new Promise((ok, bad) => { const r = indexedDB.open("dpas", 1); r.onupgradeneeded = () => r.result.createObjectStore("files"); r.onsuccess = () => ok(r.result); r.onerror = () => bad(r.error); });
  const idb = async (mode, fn) => { const d = await db(); return new Promise((ok, bad) => { const t = d.transaction("files", mode); const q = fn(t.objectStore("files")); t.oncomplete = () => ok(q?.result); t.onerror = () => bad(t.error); }); };
  const textbook = {
    get: () => idb("readonly", (st) => st.get("katzung")).catch(() => null),
    pick: () => new Promise((ok) => {
      const input = Object.assign(document.createElement("input"), { type: "file", accept: "application/pdf" });
      input.addEventListener("change", async () => { const f = input.files[0]; if (f) await idb("readwrite", (st) => st.put(f, "katzung")).catch(() => {}); ok(f || null); });
      input.click();
    }),
    async open(page, offset, file) {
      file = file || (await textbook.get()) || (await textbook.pick());
      if (!file) return;
      if (!window.open(URL.createObjectURL(file) + "#page=" + (page + offset), "_blank")) alert("Allow pop-ups to open the textbook.");
    },
  };
  window.dpasTextbook = textbook;
  let pop;
  const closePop = () => { pop?.remove(); pop = null; };
  document.addEventListener("click", (e) => { if (pop && !pop.contains(e.target) && !e.target.closest(".deeper-btn")) closePop(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePop(); });
  document.querySelectorAll(".deeper-btn").forEach((btn) => btn.addEventListener("click", async () => {
    if (pop) { closePop(); return; }
    const page = +btn.dataset.page, offset = +btn.dataset.offset, have = await textbook.get();
    pop = document.createElement("div");
    pop.className = "deeper-pop";
    pop.innerHTML = `<div class="small muted">${btn.dataset.label}</div>
      <button data-open>${have ? "Open in my textbook PDF" : "Choose my Katzung PDF…"}<span>${have ? `Jumps to page ${page}` : "Pick it once; it stays on this device only"}</span></button>
      <a href="${btn.dataset.am}" target="_blank" rel="noopener">Find on AccessMedicine<span>School library login · Chapter ${btn.dataset.label.match(/Ch\. (\d+)/)[1]}</span></a>
      ${have ? '<button data-change class="small-link">Use a different PDF</button>' : ""}`;
    btn.after(pop);
    pop.querySelector("[data-open]").addEventListener("click", () => { closePop(); textbook.open(page, offset, have); });
    pop.querySelector("[data-change]")?.addEventListener("click", async () => { closePop(); const f = await textbook.pick(); if (f) textbook.open(page, offset, f); });
  }));

  // scroll reveal + count-up numbers (skipped for reduced motion)
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const countUp = (el) => {
    const to = +el.dataset.count; if (calm || !to) return;
    const t0 = performance.now(), dur = 1100;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const gsapOn = window.gsap && window.ScrollTrigger && !calm && document.documentElement.dataset.pmotion !== "off";  // motion.js takes over
  if (gsapOn) { /* reveals and count-ups run in motion.js */ }
  else if ("IntersectionObserver" in window) {
    const ro = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      e.target.querySelectorAll("[data-count]").forEach(countUp);
      ro.unobserve(e.target);
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    document.querySelectorAll(".appear").forEach((el) => ro.observe(el));
  } else document.querySelectorAll(".appear").forEach((el) => el.classList.add("in"));

  // home: show the lecture closest to right now (class starts 8:30), before or after, and label it
  // Today / Next / This week / Latest — so a student opening the site on the weekend sees Monday's lecture coming up
  const closest = (dates) => {
    const now = Date.now();
    let best = 0, gap = Infinity;
    dates.forEach((d, i) => { const g = Math.abs(new Date(d + "T08:30").getTime() - now); if (g < gap) { gap = g; best = i; } });
    return best;
  };
  const panels = [...document.querySelectorAll(".now-panel")];
  if (panels.length) {
    const cur = panels[closest(panels.map((p) => p.dataset.date))];
    const t0 = new Date(); t0.setHours(0, 0, 0, 0);
    const d = Math.round((t0 - new Date(cur.dataset.date + "T00:00")) / 864e5);
    cur.hidden = false;
    const k = cur.querySelector("[data-now-kicker]");
    if (k) k.textContent = d === 0 ? "Today's lecture" : d < 0 ? (d >= -6 ? "This week's lecture · coming up" : "Next lecture") : d <= 6 ? "This week's lecture" : "Latest lecture";
  }

  // home teaser: the pitch of that same closest lecture (switches by itself, no rebuild needed)
  const td = document.getElementById("teaser-data"), tp = document.documentElement.matches(".exam-day, .final-mode, .sem-done, .sem-open") ? null : document.getElementById("home-teaser");  // exam day keeps its own line
  if (td && tp) {
    const list = JSON.parse(td.textContent);
    const pick = list.length ? list[closest(list.map((x) => x.date))] : null;
    if (pick) {
      // the teaser is written as "Today: …"; say when that lecture really is
      const t0 = new Date(); t0.setHours(0, 0, 0, 0);
      const ld = new Date(pick.date + "T00:00"), d = Math.round((t0 - ld) / 864e5);
      const wd = Math.abs(d) < 7 ? ld.toLocaleDateString(undefined, { weekday: "long" }) : ld.toLocaleDateString(undefined, { month: "long", day: "numeric" });  // "Thursday" only means this week's
      const when = d === 0 ? "Today" : d === 1 ? "Yesterday" : d === -1 ? "Tomorrow" : d < 0 ? `Coming up ${wd}` : d < 7 ? `Last ${wd}` : `From ${wd}`;
      tp.textContent = pick.text.replace(/^Today:/, `${when}:`);
    }
  }

  // home: a lecture with several hands-on figures shows one at a time; the dots switch, and after 2 minutes without
  // a touch it moves on to the next one (paused while the tab is hidden)
  document.querySelectorAll(".now-figs").forEach((box) => {
    const figs = [...box.querySelectorAll(":scope > .now-fig")], dots = [...box.querySelectorAll(".now-dots button")];
    const wait = (+box.dataset.rotate || 120) * 1000;
    let cur = 0, idle = 0;
    const show = (i, dir = 1) => {
      cur = (i + figs.length) % figs.length;
      figs.forEach((f, k) => { f.hidden = k !== cur; f.classList.remove("fig-in", "fig-in-r", "fig-in-l"); });
      void figs[cur].offsetWidth;  // restart the entrance animation
      figs[cur].classList.add(dir < 0 ? "fig-in-l" : "fig-in-r");
      dots.forEach((d, k) => d.setAttribute("aria-selected", k === cur ? "true" : "false"));
    };
    const arm = () => { clearTimeout(idle); idle = setTimeout(() => { if (document.hidden) return arm(); show(cur + 1); arm(); }, wait); };
    dots.forEach((d, k) => d.addEventListener("click", () => { show(k, k < cur ? -1 : 1); arm(); }));
    // swipe right-to-left for the next figure, left-to-right for the previous one (a drag that starts on a draggable
    // chart or a slider still belongs to the chart); a two-finger trackpad swipe does the same on a laptop
    const grabs = (t) => t.closest("input, .vz-ctl, button") || (t.closest(".viz svg") && !t.closest(".vz-static"));
    let sx = null, sy = 0, st = 0;
    box.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse" || grabs(e.target)) { sx = null; return; } sx = e.clientX; sy = e.clientY; st = Date.now(); }, { passive: true });
    box.addEventListener("pointerup", (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > 1.6 * Math.abs(dy) && Date.now() - st < 800) { show(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); arm(); }
    });
    box.addEventListener("pointercancel", () => (sx = null));
    let wx = 0, wlock = 0;
    box.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Date.now() < wlock) return;
      wx += e.deltaX;
      if (Math.abs(wx) > 80) { const d = wx > 0 ? 1 : -1; wx = 0; wlock = Date.now() + 700; show(cur + d, d); arm(); }
    }, { passive: true });
    box.addEventListener("keydown", (e) => {
      if (e.target.closest("input")) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const d = e.key === "ArrowRight" ? 1 : -1; show(cur + d, d); arm(); }
    });
    ["pointerdown", "pointermove", "keydown", "input", "wheel", "focusin"].forEach((ev) => box.addEventListener(ev, arm, { passive: true }));
    arm();
  });

  // home: "coming up" cards, computed in the browser so they stay current without a rebuild
  const hd = document.getElementById("home-data"), hu = document.getElementById("home-up");
  if (hd && hu) {
    const D = JSON.parse(hd.textContent), now = new Date(); now.setHours(0, 0, 0, 0);
    const day = (s) => new Date(s + "T00:00"), days = (s) => Math.round((day(s) - now) / 864e5);
    const fmt = (s) => day(s).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
    const T = window.dpasDue, ahead = (date, text) => T.upcoming(date, text);
    const dl = store.get("daily:log", {});
    const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    let streak = 0;
    const d = new Date(now);
    if (!dl[ymd(d)]) d.setDate(d.getDate() - 1);  // today not done yet: count back from yesterday
    while (dl[ymd(d)] && streak < 366) { streak++; d.setDate(d.getDate() - 1); }
    const num = (n, unit) => `<div class="up-num"><strong>${n}</strong><span>${unit}</span></div>`;
    const card = (href, n, unit, k, t, sub, kc) => `<a class="upcard appear" href="${href}" style="--kc:${kc}">${num(n, unit)}<div><div class="up-k">${k}</div><div class="up-t">${t}</div><div class="up-s">${sub}</div></div></a>`;
    // redrawn every 30 s so a same-day countdown (hours, then minutes) stays live
    const paintUp = (first) => {
      const ex = D.exams.find((e) => e.kind !== "quiz" && ahead(e.date, e.time));  // a weekly quiz shows as the next deadline instead
      const due = D.due.find((d) => ahead(d.date, d.label) && !["exam", "final"].includes(d.kind));
      const out = [];
      if (D.first && days(D.first.date) >= 0) { const n = days(D.first.date); out.push(card(`${D.first.id}/index.html`, n || "✓", n === 1 ? "day" : n ? "days" : "today", "First class", D.first.title, fmt(D.first.date), "var(--accent)")); }
      if (due) { const l = T.left(due.date, due.label), tm = due.label.split(" · ")[1]; out.push(card("syllabus/index.html#schedule", l.n, l.unit, l.word ? `Due ${l.word.toLowerCase()}` : "Next deadline", due.label.split(" · ")[0], `${fmt(due.date)} · ${/\d:\d{2}/.test(tm || "") ? tm : T.timeOf(due.label)}`, "var(--warn)")); }
      if (ex) { const l = T.left(ex.date, ex.time); out.push(card(ex.unit ? `cram/u${ex.unit}/index.html` : document.getElementById("exam-week") && document.documentElement.matches(".cram-time") ? "#exam-week" : D.finalPrep === false ? "review/index.html?scope=all" : "cram/final/index.html", l.n, l.unit, l.word ? `Exam ${l.word.toLowerCase()}` : "Next exam", ex.label, `${fmt(ex.date)} · ${ex.time}`, "var(--bad)")); }
      const done = dl[ymd(now)];
      out.push(card("review/index.html", done ? "✓" : "10", done ? "done" : "questions", "Today", done ? `Daily 10: ${done.score}/${done.of}` : "Daily 10", streak ? `${streak}-day streak — keep it going` : "A quick, weighted daily set", "var(--good)"));
      hu.innerHTML = out.join("");
      if (!first) hu.querySelectorAll(".appear").forEach((el) => el.classList.add("in"));
    };
    paintUp(true);
    setInterval(() => { if (!document.hidden) paintUp(false); }, 30000);

    // practice follows the calendar: the period whose exam is next (after the last quiz: final prep)
    const unitEx = D.exams.find((e) => e.unit && day(e.date) >= now), cur = unitEx ? String(unitEx.unit) : "final";
    document.querySelectorAll("#practice [data-unit]").forEach((g) => (g.hidden = g.dataset.unit !== cur));
    const ps = document.getElementById("pr-sub");
    if (ps) {
      const fe = D.exams.find((e) => e.unit === 0), dd = (e) => { const n = days(e.date); return n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`; };
      ps.innerHTML = unitEx ? `Practice for the period you are on. Everything from earlier periods lives in <a href="review/index.html?scope=all">Insight</a>.`
        : fe && day(fe.date) >= now ? `<strong>Final prep</strong> · comprehensive final ${fmt(fe.date)} (${dd(fe)}).` : "";
    }
    hu.querySelectorAll(".appear").forEach((el, i) => { el.style.setProperty("--d", `${0.45 + i * 0.08}s`); requestAnimationFrame(() => el.classList.add("in")); });
  }

  // Prepare page: a different line under the headline each visit
  const pl = document.getElementById("pr-lines"), pq = document.getElementById("pr-quote");
  if (pl && pq) {
    const L = JSON.parse(pl.textContent), q = L[Math.floor(Math.random() * L.length)];
    pq.querySelector(".pr-t").textContent = q.t;
    pq.querySelector(".pr-by").textContent = q.by ? `— ${q.by}` : "";
    pq.classList.toggle("has-by", !!q.by);
    pq.classList.toggle("show-by", !!q.show);
    pq.addEventListener("click", () => pq.classList.toggle("show-by"));  // phones: tap to see who said it
  }

  // practice page: the period whose exam is next goes first and is marked current
  const pd = document.getElementById("practice-data"), pu = document.getElementById("pr-units");
  if (pd && pu) {
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const ex = JSON.parse(pd.textContent).exams.find((e) => e.unit && new Date(e.date + "T00:00") >= t);
    const sec = ex && pu.querySelector(`[data-unit="${ex.unit}"]`);
    if (sec) { pu.prepend(sec); sec.classList.add("now"); sec.querySelector(".pr-now").hidden = false; pu.classList.add("slim"); }
    // after the current one: earlier periods, newest first, then the ones still to come, in order
    const cur = ex ? ex.unit : 1e9, rank = (s) => { const u = +s.dataset.unit; return u < cur ? cur - u : 1e3 + u; };
    [...pu.children].slice(sec ? 1 : 0).sort((a, b) => rank(a) - rank(b)).forEach((s) => pu.append(s));
  }

  // review sheet: hide answers for active recall; tap a cell to peek
  document.querySelectorAll("[data-cram-toggle]").forEach((btn) => {
    const table = document.getElementById(btn.dataset.cramToggle);
    btn.addEventListener("click", () => {
      table.classList.toggle("hide");
      table.querySelectorAll("td.show").forEach((td) => td.classList.remove("show"));
      btn.textContent = table.classList.contains("hide") ? "Show all answers" : "Hide answers (quiz yourself)";
    });
    table.addEventListener("click", (e) => { const td = e.target.closest("td:last-child"); if (td && table.classList.contains("hide")) td.classList.toggle("show"); });
  });

  // self-test misses: a question stays "missed" until you get it right (inline or in focus mode)
  const qdata = (() => { try { return JSON.parse(document.getElementById("quiz-data")?.textContent || "null"); } catch { return null; } })();
  const missKey = qdata ? "miss:" + qdata.lecture : null;
  const record = (id, ok) => {
    if (!missKey) return;
    const m = new Set(store.get(missKey, []));
    ok ? m.delete(id) : m.add(id);
    store.set(missKey, [...m]);
    if (ok) store.set("done:" + qdata.lecture, [...new Set([...store.get("done:" + qdata.lecture, []), id])]);
    renderMisses();
  };
  function renderMisses() {
    const box = document.getElementById("misses");
    if (!box || !qdata) return;
    const ids = store.get(missKey, []), items = qdata.items.filter((q) => ids.includes(q.id));
    box.hidden = !items.length;
    if (!items.length) return;
    box.innerHTML = `<div class="callout trap"><div class="label">Review your misses (${items.length})</div><ul>${items.map((q) =>
      `<li><a href="#${q.id}">${q.stem.length > 110 ? q.stem.slice(0, 108) + "…" : q.stem}</a> ${q.link ? `<a class="jump" href="${q.link.href}">${q.link.label.replace("Study this: ", "")}</a>` : ""}</li>`).join("")}</ul>
      <button class="btn" data-retry-misses style="margin-top:10px">Retry these in focus mode →</button></div>`;
    box.querySelector("[data-retry-misses]").addEventListener("click", () => window.dpasQuiz?.start(items, { title: "Retry: misses", onAnswer: (q, L, ok) => record(q.id, ok) }));
  }
  renderMisses();
  document.querySelectorAll("[data-focus-quiz]").forEach((b) => b.addEventListener("click", () => {
    if (!qdata || !window.dpasQuiz) return;
    window.dpasQuiz.setup(qdata.items, { title: "Self-test", missed: store.get(missKey, []), onAnswer: (q, L, ok) => record(q.id, ok) });
  }));

  document.querySelectorAll("[data-part-quiz]").forEach((b) => {
    const items = (qdata?.items || []).filter((x) => x.topic === b.dataset.partQuiz);
    if (!items.length) { b.remove(); return; }
    b.querySelector("span").textContent = `${items.length} question${items.length === 1 ? "" : "s"}`;
    b.addEventListener("click", () => window.dpasQuiz?.start(items, { title: b.dataset.partQuiz, onAnswer: (q, L, ok) => record(q.id, ok) }));
  });

  if (qdata && new URLSearchParams(location.search).get("quiz")) {  // ?quiz=1 from the home page
    addEventListener("load", () => window.dpasQuiz?.setup(qdata.items, { title: "Self-test", missed: store.get(missKey, []), onAnswer: (q, L, ok) => record(q.id, ok) }));
  }

  // self-test: first tap answers the question and reveals the explanation
  document.querySelectorAll(".q").forEach((q) => {
    q.querySelectorAll(".opt").forEach((opt) => opt.addEventListener("click", () => {
      if (q.classList.contains("answered")) return;
      q.classList.add("answered");
      q.querySelectorAll(".opt").forEach((o) => { if (o.dataset.correct === "1") o.classList.add("right"); });
      if (opt.dataset.correct !== "1") opt.classList.add("wrong");
      if (q.dataset.qid) { record(q.dataset.qid, opt.dataset.correct === "1"); const it = qdata?.items.find((x) => x.id === q.dataset.qid); if (it) window.dpasLog({ ...it, lid: qdata.lecture }, opt.dataset.correct === "1", null); }
    }));
  });

  // objectives checklist, remembered per lecture (older saves were keyed by page path)
  document.querySelectorAll("input[data-check]").forEach((box) => {
    const key = "check:" + (qdata?.lecture || location.pathname) + ":" + box.dataset.check;
    box.checked = store.get(key, store.get("check:" + location.pathname + ":" + box.dataset.check, false));
    box.addEventListener("change", () => store.set(key, box.checked));
  });

  // home page: progress rings per lecture and exam (all from this browser's saved progress)
  const ring = (n, d, label) => { const p = d ? Math.round((100 * n) / d) : 0;
    return `<div class="pring" title="${label}: ${n} of ${d}"><div class="pring-c" style="--p:${p}"><span>${p}%</span></div><div><strong>${n}/${d}</strong><span>${label}</span></div></div>`; };
  document.querySelectorAll("[data-progress]").forEach((card) => {
    const d = card.dataset, lid = d.lid, out = card.querySelector(".progress");
    if (d.progress === "exam") {
      const st = store.get("exam:" + d.slug + ":v1", null), ans = st ? Object.keys(st.answers).length : 0;
      if (ans) out.innerHTML = ring(ans, +d.total, "answered");
      return;
    }
    const objs = d.objs.split(","), checked = objs.filter((o) => store.get("check:" + lid + ":" + o, false)).length;
    const boxes = store.get("sk:fc:" + lid, {}), mine = store.get("sk:mycards:" + lid, []).length;
    const strong = Object.values(boxes).filter((b) => b >= 4).length;
    const done = store.get("done:" + lid, []).length, misses = store.get("miss:" + lid, []).length;
    // home "current lecture" card: three slim meters, always shown, and one next step that follows your progress
    if (card.querySelector(".pmeters")) {
      const set = (k, n, of) => { const m = card.querySelector(`[data-pm="${k}"]`); if (!m) return;
        m.querySelector("[data-n]").textContent = `${Math.min(n, of)} / ${of}`; m.querySelector("i").style.setProperty("--p", of ? Math.min(1, n / of) : 0); m.classList.toggle("zero", !n); };
      set("objs", checked, objs.length); set("cards", strong, +d.cards + mine); set("qs", done, +d.qs);
      const nx = card.querySelector("[data-next]"), go = (t, h) => { nx.textContent = t + " →"; nx.href = `${lid}/index.html${h}`; };
      if (!done && !misses) go("Start the self-test", "?quiz=1");
      else if (misses) go(`Retry your ${misses} miss${misses === 1 ? "" : "es"}`, "?quiz=1");
      else if (strong < (+d.cards + mine) / 2) go("Drill the flashcards", "?sk=cards");
      else if (checked < objs.length) go("Check off your objectives", "#checklist");
      else go("Take a focus quiz", "?quiz=1");
      return;
    }
    if (checked + strong + done === 0) return;
    out.innerHTML = ring(checked, objs.length, "objectives") + ring(strong, +d.cards + mine, "flashcards strong") + ring(done, +d.qs, "questions right");
  });
})();

// Site-wide search (⌘K / Ctrl+K or the Search button): every fact, review row, question, objective,
// deadline and page. Results open at the right section with the words highlighted.
(function () {
  const root = document.documentElement.dataset.root ?? "";
  let index = null, box, input, list, sel = 0, hits = [];
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const norm = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/\*\*/g, "");
  const GROUP_RANK = (g) => (g === "Pages" ? 0 : /Objectives|Summary/.test(g) ? 1 : /Part|Sources|Why|Mnemonic/.test(g) ? 2 : /Cram|Review sheet/.test(g) ? 3 : /Self-test|Exam/.test(g) ? 4 : 5);

  async function load() {
    if (!index) index = await fetch(`${root}search.json${document.documentElement.dataset.v ? "?v=" + document.documentElement.dataset.v : ""}`).then((r) => r.json()).catch(() => []);
    index.forEach((e) => (e._n ||= norm(e.t + " " + e.g + " " + (e.s || ""))));
  }
  function run(q) {
    const terms = norm(q).split(/[^a-z0-9.]+/).filter((t) => t.length > 0);
    if (!terms.length) return [];
    const here = location.pathname.split("/").slice(-2).join("/");
    return index.map((e) => {
      let score = 0;
      for (const t of terms) {
        const re = new RegExp("(^|[^a-z0-9])" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
        if (!re.test(e._n)) return null;
        score += norm(e.t).includes(t) ? 3 : 1;
      }
      if (terms.length > 1 && e._n.includes(terms.join(" "))) score += 4;
      if (e.u.split("#")[0].endsWith(here)) score += 1.5;  // this page first
      if (e.k === "drug" && norm(e.t).startsWith(terms.join(" "))) score += 9;  // typing a drug's name opens that drug
      if (e.g === "Pages") score += 2;
      return { e, score: score - GROUP_RANK(e.g) * 0.4 - e.t.length / 900 };
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 40).map((x) => x.e);
  }
  const mark = (text, q) => {
    let h = esc(text.replace(/\*\*/g, ""));
    norm(q).split(/[^a-z0-9.]+/).filter((t) => t.length > 1).forEach((t) => { h = h.replace(new RegExp("(" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"), "<mark>$1</mark>"); });
    return h;
  };
  function draw() {
    const q = input.value;
    hits = q.trim() ? run(q) : index.filter((e) => e.k === "go");  // nothing typed yet: the places people go most
    sel = 0;
    if (!hits.length) { list.innerHTML = '<div class="sr-empty">No matches. Not covered in materials — or try fewer words.</div>'; return; }
    let last = "";
    list.innerHTML = (q.trim() ? "" : `<div class="sr-tip">Type a drug, a class, a symptom or a date. Try <em>${esc(document.documentElement.dataset.eg || "propranolol")}</em>.</div>`) + hits.map((h, i) => {
      const g = !q.trim() ? "Go to" : h.k === "drug" ? "Drug card" : h.g, head = g !== last ? `<div class="sr-g">${esc(g)}</div>` : "";
      last = g;
      const t = h.t.length > 220 ? h.t.slice(0, 218) + "…" : h.t;
      return `${head}<a class="sr" href="${root + h.u + (h.u.includes("#") && h.g !== "Pages" ? "" : "")}" data-i="${i}">${mark(t, q)}${h.s ? ` <span class="cite">${esc(h.s)}</span>` : ""}</a>`;
    }).join("");
    list.querySelectorAll(".sr").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); go(+a.dataset.i); }));
    paint();
  }
  function paint() { list.querySelectorAll(".sr").forEach((a, i) => a.classList.toggle("on", i === sel)); list.querySelector(".sr.on")?.scrollIntoView({ block: "nearest" }); }
  function go(i) {
    const h = hits[i]; if (!h) return;
    try { sessionStorage.setItem("find", input.value); } catch { /* ignore */ }
    const [path, hash] = (root + h.u).split("#");
    const samePage = new URL(path, location.href).pathname === location.pathname;
    close();
    if (samePage) { if (hash && location.hash !== `#${hash}`) { const old = location.href; history.pushState(null, "", `#${hash}`); dispatchEvent(new HashChangeEvent("hashchange", { oldURL: old, newURL: location.href })); const el = document.getElementById(hash); if (el) window.dpasGo(el); } highlight(input.value, hash); }
    else location.href = root + h.u;
  }
  async function open() {
    if (!box) {
      box = document.createElement("div");
      box.className = "sr-box";
      box.innerHTML = `<div class="sr-panel" role="dialog" aria-label="Search"><div class="sr-in"><svg viewBox="0 0 16 16" width="18" height="18"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M11 11l3.5 3.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
        <input type="search" placeholder="Search drugs, facts, quizzes, dates…" autocomplete="off" spellcheck="false"><kbd>Esc</kbd></div><div class="sr-list"></div>
        <div class="sr-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span>Results open at the spot, highlighted</span></div></div>`;
      document.body.append(box);
      input = box.querySelector("input"); list = box.querySelector(".sr-list");
      box.addEventListener("mousedown", (e) => { if (e.target === box) close(); });
      input.addEventListener("input", () => index && draw());
      input.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") { sel = Math.min(hits.length - 1, sel + 1); paint(); e.preventDefault(); }
        else if (e.key === "ArrowUp") { sel = Math.max(0, sel - 1); paint(); e.preventDefault(); }
        else if (e.key === "Enter") { go(sel); e.preventDefault(); }
        else if (e.key === "Escape") close();
      });
    }
    requestAnimationFrame(() => box.classList.add("open"));
    document.documentElement.style.overflow = "hidden";
    input.focus(); input.select();  // focus first so fast typing isn't lost while the index loads
    await load();
    draw();
  }
  function close() { box?.classList.remove("open"); document.documentElement.style.overflow = ""; }
  document.querySelectorAll(".search-btn").forEach((b) => b.addEventListener("click", open));
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); box?.classList.contains("open") ? close() : open(); }
  });

  // Arriving from a search: highlight the words inside the target section and scroll to them
  function highlight(q, hash) {
    const terms = norm(q || "").split(/[^a-z0-9.]+/).filter((t) => t.length > 2);
    if (!terms.length) return;
    const scope = (hash && document.getElementById(hash)) || document.querySelector("main, body");
    document.querySelectorAll("mark.find").forEach((m) => m.replaceWith(...m.childNodes));
    const walk = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.parentElement.closest("script, style, .sr-box, .sk-panel") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const re = new RegExp(terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "i");
    const nodes = [];
    for (let n; (n = walk.nextNode());) if (re.test(n.data)) nodes.push(n);
    let first = null;
    nodes.slice(0, 60).forEach((n) => {
      const parts = n.data.split(new RegExp("(" + re.source + ")", "ig"));
      const frag = document.createDocumentFragment();
      parts.forEach((p, i) => { if (i % 2) { const m = Object.assign(document.createElement("mark"), { className: "find", textContent: p }); first ||= m; frag.append(m); } else if (p) frag.append(p); });
      n.replaceWith(frag);
    });
    if (first) setTimeout(() => window.dpasGo(first, true), 150);
    setTimeout(() => document.querySelectorAll("mark.find").forEach((m) => m.classList.add("fade")), 6000);
  }
  let pending = null;
  try { pending = sessionStorage.getItem("find"); sessionStorage.removeItem("find"); } catch { /* ignore */ }
  if (pending) addEventListener("load", () => highlight(pending, location.hash.slice(1)));
})();

// Sketch mode: hidden until Ctrl+Alt+S and the password. The flag lives in this browser only.
(function () {
  const KEY = "sketch", HASH = "2a6418844dfee1492a837215a559f0e0257b1ddfc75129686a8f86534c8d6c64";
  const on = () => { try { return JSON.parse(localStorage.getItem(KEY)) === true; } catch { return false; } };
  const root = document.documentElement.dataset.root || "";
  const here = /\/sketch\//.test(location.pathname);
  function addTab(fresh) {
    if (document.querySelector(".nav-sketch")) return;
    document.documentElement.classList.add("sx-on");
    const href = `${root}sketch/index.html`, cur = here ? ' aria-current="page"' : "";
    document.querySelector(".nav-main")?.insertAdjacentHTML("beforeend", `<a class="nav-sketch${fresh ? " new" : ""}" href="${href}"${cur}>Sketch</a>`);
    document.querySelector(".tabbar")?.insertAdjacentHTML("beforeend", `<a class="nav-sketch" href="${href}"${cur}><span>${window.dpasIcon("highlight", 22)}</span>Sketch</a>`);
    // one lock at a time: on the Sketch page a labeled pill at the end of the section bar (where Focus sits elsewhere); on every other page a small padlock beside settings
    const bar = here && document.querySelector(".subnav-tools"), tools = bar || document.querySelector(".nav-tools"), gear = !bar && tools?.querySelector(".set-btn");
    if (tools && !tools.querySelector(".sx-lockbtn")) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "sx-lockbtn" + (bar ? " pill" : "") + (fresh ? " new" : ""); b.title = "Lock Sketch mode"; b.setAttribute("aria-label", "Lock Sketch mode");
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path class="shackle" d="M8 11V7.5a4 4 0 0 1 7.6-1.7"/></svg>' + (bar ? "<span>Lock</span>" : "");
      b.onclick = () => { b.disabled = true; lock(); };
      gear ? tools.insertBefore(b, gear) : tools.append(b);
    }
  }
  if (on()) addTab(false);
  const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const calmMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PAL = ["#0F7173", "#E9A23B", "#D1495B", "#2A6F97", "#8fe0d6", "#ffffff"];

  // locking: the page dims behind frosted glass, two hairlines meet in the middle, the lock's shackle closes
  function lock() {
    try { localStorage.removeItem(KEY); } catch { /* blocked */ }
    const finish = () => { document.querySelectorAll(".nav-sketch").forEach((a) => a.remove()); document.documentElement.classList.remove("sx-on"); };
    if (calmMotion()) { finish(); document.querySelector(".sx-lockbtn")?.remove(); if (here) location.href = `${root}index.html`; return; }
    const d = document.createElement("div");
    d.className = "sx-doors"; d.setAttribute("aria-live", "polite");
    d.innerHTML = '<i class="l"></i><i class="r"></i><div class="sx-locked"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path class="shackle" d="M8 11V7.5a4 4 0 0 1 8 0V11"/></svg><span>Sketch mode locked</span></div>';
    document.body.append(d);
    requestAnimationFrame(() => d.classList.add("shut"));
    setTimeout(finish, 700);
    setTimeout(() => {
      if (here) { location.href = `${root}index.html`; return; }
      d.classList.add("gone"); setTimeout(() => d.remove(), 600);
      const b = document.querySelector(".sx-lockbtn"); if (b) { b.classList.add("bye"); setTimeout(() => b.remove(), 350); }
    }, 1800);
  }
  window.dpasSketchLock = lock;

  // unlocking: a check draws itself, a ring and a burst of color, then the new tab arrives with a shimmer
  function reward(g, card) {
    card.classList.add("ok");
    card.innerHTML = '<svg class="sx-check" viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg><strong>You\'re in.</strong><span>Welcome to Sketch mode.</span>';
    if (!calmMotion()) {
      const r = card.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + 46;
      for (let i = 0; i < 28; i++) {
        const p = document.createElement("i"), a = (i / 28) * Math.PI * 2 + Math.random() * 0.3, dist = 90 + Math.random() * 120, sz = 4 + Math.random() * 5;
        p.className = "sx-spark"; p.style.cssText = `left:${cx}px;top:${cy}px;width:${sz}px;height:${sz}px;background:${PAL[i % PAL.length]};border-radius:${i % 3 ? "50%" : "2px"}`;
        g.append(p);
        p.animate([{ transform: "translate(-50%,-50%) scale(.4)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * dist}px), calc(-50% + ${Math.sin(a) * dist + 30}px)) scale(1) rotate(${Math.random() * 360}deg)`, opacity: 0 }],
          { duration: 900 + Math.random() * 500, delay: 260, easing: "cubic-bezier(.15,.7,.3,1)", fill: "forwards" });
      }
    }
    setTimeout(() => { addTab(true); g.classList.add("out"); setTimeout(() => g.remove(), 320); }, calmMotion() ? 600 : 1500);
  }

  // the gate: the screen cuts to dark and the card slams in (a jump-scare beat, kept minimal)
  function gate() {
    if (document.querySelector(".sx-gate")) return;
    const g = document.createElement("div");
    g.className = "sx-gate"; g.setAttribute("role", "dialog"); g.setAttribute("aria-modal", "true"); g.setAttribute("aria-label", "Sketch mode");
    g.innerHTML = on()
      ? '<form class="sx-card"><strong>Sketch mode is on</strong><span>The Sketch tab is in the top bar.</span><div class="sx-row"><button class="btn small" type="button" data-go>Open Sketch</button><button class="btn ghost small" type="button" data-lock>Lock</button></div></form>'
      : '<form class="sx-card"><div class="sx-eyebrow">Restricted</div><strong>Sketch mode</strong><input type="password" autocomplete="off" placeholder="Password" aria-label="Password"><div class="sx-row"><button class="btn small" type="submit">Unlock</button><button class="btn ghost small" type="button" data-x>Cancel</button></div></form>';
    document.body.append(g);
    // only opacity and transform animate (GPU-composited): no page shake, no animated blur, so it never stutters
    g.classList.add("on", calmMotion() ? "calm" : "slam");
    const close = () => { g.classList.add("out"); setTimeout(() => g.remove(), 320); };
    const card = g.querySelector(".sx-card"), input = g.querySelector("input");
    // focus after the card lands: opening the phone keyboard mid-animation forces a relayout and a dropped frame
    setTimeout(() => (input || g.querySelector("button")).focus({ preventScroll: true }), calmMotion() ? 0 : 380);
    g.addEventListener("click", (e) => { if (e.target === g || e.target.closest("[data-x]")) close(); });
    g.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    g.querySelector("[data-go]")?.addEventListener("click", () => (location.href = `${root}sketch/index.html`));
    g.querySelector("[data-lock]")?.addEventListener("click", () => { g.remove(); lock(); });
    card.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (input && (await sha(input.value.trim().toLowerCase())) === HASH) {
        try { localStorage.setItem(KEY, "true"); } catch { /* blocked */ }
        reward(g, card);
      } else if (input) { card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake"); input.select(); }
    });
  }
  // e.code, not e.key: on a Mac, Option+S types "ß"
  document.addEventListener("keydown", (e) => { if (e.ctrlKey && e.altKey && e.code === "KeyS") { e.preventDefault(); gate(); } });

  // ---- hold to confirm: destructive buttons ([data-wipe], [data-hold]) fire only after being held ~1.2 s (mouse, touch, or Space/Enter held)
  window.dpasHold = (btn, onDone, ms = 1200) => {
    let t0 = 0, raf = 0;
    const label = btn.querySelector(".lg-hold-t") || btn, orig = label.textContent;
    const stop = () => { cancelAnimationFrame(raf); t0 = 0; btn.style.setProperty("--h", 0); };
    const tick = (n) => { const k = Math.min(1, (n - t0) / ms); btn.style.setProperty("--h", k); if (k >= 1) { stop(); onDone(); } else raf = requestAnimationFrame(tick); };
    const go = (e) => { if (t0) return; e.preventDefault(); t0 = performance.now(); raf = requestAnimationFrame(tick); };
    btn.addEventListener("pointerdown", go); ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => btn.addEventListener(ev, stop));
    btn.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) go(e); });
    btn.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") stop(); });
    btn.addEventListener("click", (e) => { e.preventDefault(); if (!t0) { label.textContent = "Keep holding to confirm…"; setTimeout(() => (label.textContent = orig), 1600); } });
    btn.setAttribute("aria-description", "Press and hold to confirm");
  };
  // turn any plain button into a press-and-hold one (used for every "erase" action instead of a pop-up)
  window.dpasHoldify = (btn, onDone, label) => {
    if (!btn || btn.dataset.held) return; btn.dataset.held = 1; btn.classList.add("lg-hold");
    btn.innerHTML = `<span class="lg-hold-fill"></span><span class="lg-hold-t">${label || btn.textContent}</span>`;
    window.dpasHold(btn, onDone);
  };
  document.querySelectorAll("[data-wipe]").forEach((b) => window.dpasHold(b, () => {
    // only this site's keys (every semester): other sites on the same github.io address share this storage
    try { const L = localStorage, ks = []; for (let i = 0; i < L.length; i++) ks.push(L.key(i));
      ks.filter((k) => OURS.test(k.replace(/^p\d+:/, ""))).forEach((k) => (window.dpasRaw ? dpasRaw.remove(k) : L.removeItem(k))); sessionStorage.clear(); } catch { /* blocked */ }
    b.classList.add("is-done"); (b.querySelector(".lg-hold-t") || b).textContent = "Deleted. Everything this site saved on this device is gone.";
  }));

  // ---- links to other sites: open in a new tab, marked with ↗ and a screen-reader note
  document.querySelectorAll('a[href^="http"]').forEach((a) => {
    let u; try { u = new URL(a.href); } catch { return; }
    if (u.host === location.host) return;
    a.target = "_blank"; a.rel = "noopener noreferrer";
    if (!a.querySelector(".sr-only")) { a.classList.add("ext-link"); a.insertAdjacentHTML("beforeend", '<span class="sr-only"> (opens an outside site)</span>'); }
  });
})();

// phones: a table wider than the screen turns into one card per row, each value under its column's name, so nothing scrolls sideways
(function () {
  const mq = matchMedia("(max-width: 760px)");
  const fit = () => document.querySelectorAll("main .table-wrap > table:not(.ek-table)").forEach((t) => {
    if (!mq.matches) { t.classList.remove("stack"); return; }
    if (t.classList.contains("stack") || !t.clientWidth || t.scrollWidth - t.parentElement.clientWidth < 2) return;
    const heads = [...(t.tHead?.rows[0]?.cells || [])].map((c) => c.textContent.trim()); if (heads.length < 2) return;
    t.setAttribute("role", "table"); [...t.tBodies].forEach((b) => { b.setAttribute("role", "rowgroup"); [...b.rows].forEach((r) => { r.setAttribute("role", "row"); [...r.cells].forEach((c, i) => { c.setAttribute("role", i ? "cell" : "rowheader"); if (i && heads[i]) c.dataset.l = heads[i]; }); }); });
    t.classList.add("stack");
  });
  fit(); mq.addEventListener("change", fit); document.addEventListener("toggle", fit, true);
})();

// visit counter (GoatCounter; the code is in site.json, off when empty): one count per page opened. Sends the page's address and title and, for a
// link from another website, that site's name. No cookies, nothing about scores or answers. Off on this computer's test copy, for robots, when the
// browser asks not to be tracked, and when "Count my visits" is off in Settings
(function () {
  const R = document.documentElement, code = R.dataset.visits; if (!code || R.dataset.pvisits === "off") return;
  if (!/\.github\.io$/.test(location.hostname) || navigator.webdriver || window !== window.top) return;
  if (navigator.doNotTrack === "1" || navigator.globalPrivacyControl) return;
  const q = new URLSearchParams({ p: location.pathname.replace(/index\.html$/, ""), t: document.title, rnd: Math.random().toString(36).slice(2, 7) });
  try { const h = new URL(document.referrer).hostname; if (h !== location.hostname) q.set("r", `https://${h}`); } catch (e) { /* opened directly */ }
  const send = () => navigator.sendBeacon?.(`https://${code}.goatcounter.com/count?${q}`);
  document.visibilityState === "prerender" || document.hidden ? document.addEventListener("visibilitychange", send, { once: true }) : send();
})();
