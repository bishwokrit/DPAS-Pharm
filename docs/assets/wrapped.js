// Congrats hero: a Class | You switch, only for students whose grade calculator (syllabus page) is completely filled in.
// "You" is worked out exactly the way the calculator does it, from this browser's saved scores.
(function () {
  const R = document.documentElement, dataEl = document.getElementById("wrapped-data"), big = document.querySelector("#sem-done .sd-big");
  if (!dataEl || !big || !R.classList.contains("sem-done")) return;
  const D = JSON.parse(dataEl.textContent), G = D.grading;
  let S = {}; try { S = JSON.parse(localStorage.getItem("grades:v1")) || {}; } catch { /* private mode */ }
  if (!G) return;
  const has = (v) => v !== null && v !== undefined && v !== "" && !isNaN(v);
  if (!G.items.every((it) => Array.from({ length: it.count }, (_, i) => S[it.key]?.[i]).every(has))) return;
  let req = 0;
  G.items.forEach((it) => { for (let i = 0; i < it.count; i++) req += (+S[it.key][i] / 100) * (it.key === "final" ? it.points_each : (it.weight * 10) / it.count); });
  req = Math.round(req * 1e6) / 1e6;
  const earned = (S.cpb || []).slice(0, G.bonus.count).filter((v) => has(v) && +v >= 90).length;
  const total = Math.min(1000, req + Math.min(G.bonus.max, earned * G.bonus.points_each)), fin = +S.final[0];
  const L = fin < 75 || total < 750 ? "F" : (G.scale.find(([, min]) => total >= min) || G.scale[G.scale.length - 1])[0];
  if (L === "F") return;  // a celebration screen is no place to break that news; the calculator still shows it
  const pct = (Math.floor(total + 1e-7) / 10).toFixed(1), ex = S.exam.map(Number), exAvg = (Math.round((10 * ex.reduce((a, b) => a + b, 0)) / ex.length) / 10).toFixed(1);
  const cls = big.innerHTML;
  const you = `<b>${pct}<small>%</small></b><span>your course grade · <strong class="sd-L" data-l="${L}">${L}</strong></span>` +
    `<div class="sd-vs"><span><em>Your exams</em>${exAvg}%</span><span><em>Class exams</em>${D.avg}%</span><span><em>Your final</em>${fin}%</span>${D.final ? `<span><em>Class final</em>${D.final}%</span>` : ""}</div>`;
  big.insertAdjacentHTML("beforebegin", '<div class="sd-seg" role="group" aria-label="Show the class or your own numbers"><button type="button" data-v="you">You</button><button type="button" data-v="class">Class</button></div>');
  const seg = big.previousElementSibling;
  const set = (v) => {
    big.innerHTML = v === "you" ? you : cls; big.classList.toggle("is-you", v === "you");
    seg.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === v));
    try { localStorage.setItem("semdone:view", v); } catch { /* private mode */ }
  };
  seg.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) set(b.dataset.v); });
  let v0 = "you"; try { v0 = localStorage.getItem("semdone:view") || "you"; } catch { /* default */ }
  set(v0);
})();

// Semester Wrapped (home page, after the final): a story of bold cards. The class cards come from the posted class
// stats; the personal cards come only from this browser's own activity log and never leave it. Opens only on request.
(function () {
  const R = document.documentElement, dlg = document.getElementById("wrapped"), host = document.getElementById("wrapped-host"), dataEl = document.getElementById("wrapped-data");
  if (!dlg || !host || !dataEl || !R.classList.contains("sem-done")) return;
  const D = JSON.parse(dataEl.textContent);
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const plain = (s) => esc(String(s || "").replace(/\*\*|__|`/g, ""));
  const fmt = (n) => Number(n).toLocaleString("en-US");
  const ymd = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const W = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const word = (n) => W[n] || fmt(n);
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);

  // ---- personal numbers, from this browser only
  const L = get("act:log", []).filter((e) => e && e.t);
  const me = { n: L.length };
  if (L.length) {
    me.ok = L.reduce((a, e) => a + (e.ok ? 1 : 0), 0);
    me.acc = Math.round((100 * me.ok) / L.length);
    const days = [...new Set(L.map((e) => ymd(e.t)))].sort();
    me.days = days.length;
    let best = 0, run = 0;
    days.forEach((k, i) => { run = i && (new Date(k + "T00:00") - new Date(days[i - 1] + "T00:00")) / 864e5 === 1 ? run + 1 : 1; best = Math.max(best, run); });
    me.streak = best;
    const per = {}; L.forEach((e) => { if (e.lid) per[e.lid] = (per[e.lid] || 0) + 1; });
    const top = Object.entries(per).sort((a, b) => b[1] - a[1])[0];
    if (top && D.lectures[top[0]]) me.lec = { id: top[0], title: D.lectures[top[0]], n: top[1] };
  }
  const hasMe = me.n >= 20;

  // ---- the cards
  const accLine = (a) => (a >= 90 ? "That's not studying, that's showing off." : a >= 80 ? "Solid. The misses were the point: that's where it stuck."
    : a >= 70 ? "You hunted down your weak spots instead of farming easy wins. Respect." : "You went after the hard ones. That's how the exam got easier.");
  const cards = [];
  const C = (cls, inner, lbl) => cards.push({ cls, inner, lbl });
  C("w-intro", `<p class="w-k">Fall 2026</p><h3 class="w-xl">Your semester,<br>wrapped.</h3><p class="w-s">${cap(word(D.lectures_n))} lectures. ${cap(word(D.exams.length + 1))} exams. Let's see the receipts.</p>
    ${hasMe ? "" : '<p class="w-tiny">Your personal stats live in the browser you studied in. Open this page there to see yours.</p>'}`, "Your semester, wrapped");
  if (hasMe) {
    C("w-blue", `<p class="w-k">You answered</p><b class="w-num" data-to="${me.n}">${fmt(me.n)}</b><p class="w-m">questions</p><p class="w-s"><strong>${me.acc}% right.</strong> ${accLine(me.acc)}</p>`, `You answered ${me.n} questions, ${me.acc} percent right`);
    C("w-green", `<p class="w-k">You studied on</p><b class="w-num" data-to="${me.days}">${me.days}</b><p class="w-m">different days</p><p class="w-s">Longest streak: <strong>${me.streak} day${me.streak === 1 ? "" : "s"}</strong> in a row.${me.streak >= 7 ? " Consistency is a superpower." : ""}</p>`, `Studied on ${me.days} days`);
    if (me.lec) C("w-violet", `<p class="w-k">Your lecture on repeat</p><p class="w-tag">${esc(me.lec.id)}</p><h3 class="w-l">${esc(me.lec.title)}</h3><p class="w-s">${fmt(me.lec.n)} questions. You two had a thing.</p>`, `Lecture on repeat: ${me.lec.title}`);
  }
  const ex = D.exams;
  const exb = D.final ? ex.concat([{ short: "Final", mean: D.final, fin: 1 }]) : ex, lo0 = Math.floor(Math.min(...exb.map((e) => e.mean)) - 3);
  C("w-gold", `<p class="w-k">The class, ${word(ex.length)} unit exams${D.final ? " + the final" : ""}</p><b class="w-num" data-to="${D.avg}" data-dec="1">${D.avg}</b><p class="w-m">percent unit-exam average${D.final ? `, then ${D.final}% on the final` : ""}</p>
    <div class="w-bars" aria-hidden="true">${exb.map((e) => `<span${e.fin ? ' class="w-fin"' : ""} style="--h:${Math.max(8, ((e.mean - lo0) / (100 - lo0)) * 100)}%"><i>${e.mean.toFixed(1)}</i><em>${esc(e.short)}</em></span>`).join("")}</div>`,
  `Class average ${D.avg} percent across ${ex.length} unit exams`);
  C("w-outro", `<p class="w-k">That's a wrap</p><h3 class="w-xl">See you next semester.</h3><p class="w-s">${cap(word(D.lectures_n))} lectures, ${fmt(D.drugs)} drug cards and ${fmt(D.questions)} practice questions, all still here for PANCE. Rest up. Same place, same plan, harder drugs.</p>
    <div class="w-acts"><button type="button" class="w-share" data-share>Share my wrap</button><button type="button" class="w-again" data-again>Watch again</button></div>`, "See you next semester");

  // ---- the player
  host.innerHTML = `<div class="wr-stage" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Your semester, wrapped. Left and right arrow keys move between cards.">
    <div class="wr-bars">${cards.map(() => "<span><i></i></span>").join("")}</div>
    ${cards.map((c, i) => `<section class="wr-card ${c.cls}" aria-roledescription="slide" aria-label="${i + 1} of ${cards.length}: ${esc(c.lbl)}"${i ? " hidden" : ""}><div class="wr-in">${c.inner}</div></section>`).join("")}
    <button type="button" class="wr-nav wr-prev" aria-label="Previous card">‹</button><button type="button" class="wr-nav wr-next" aria-label="Next card">›</button>
    <button type="button" class="wr-pause" aria-label="Pause">❚❚</button></div>`;
  const stage = host.querySelector(".wr-stage"), els = [...host.querySelectorAll(".wr-card")], bars = [...host.querySelectorAll(".wr-bars i")];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches || R.getAttribute("data-pmotion") === "off";
  const DUR = 5600;
  let cur = 0, last = 0, el = 0, paused = still, seen = false;
  const pauseBtn = host.querySelector(".wr-pause");
  const setPaused = (p) => { paused = p; pauseBtn.textContent = p ? "▶" : "❚❚"; pauseBtn.setAttribute("aria-label", p ? "Play" : "Pause"); };
  setPaused(paused);
  function countUp(card) {
    card.querySelectorAll("[data-to]").forEach((b) => {
      const to = +b.dataset.to, dec = +(b.dataset.dec || 0), s = performance.now(), dur = 900;
      if (still) { b.textContent = dec ? to.toFixed(dec) : fmt(to); return; }
      const step = (n) => { const k = Math.min(1, (n - s) / dur), v = to * (1 - Math.pow(1 - k, 3)); b.textContent = dec ? v.toFixed(dec) : fmt(Math.round(v)); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }
  function show(i) {
    cur = (i + cards.length) % cards.length; el = 0;
    els.forEach((c, k) => { c.hidden = k !== cur; c.classList.toggle("is-on", k === cur); });
    bars.forEach((b, k) => b.style.setProperty("--p", k < cur ? 1 : 0));
    stage.classList.toggle("is-light", els[cur].classList.contains("w-gold"));
    countUp(els[cur]);
  }
  function tick(n) {
    const dt = last ? Math.min(100, n - last) : 0; last = n;
    if (seen && !paused && !document.hidden) {
      el += dt;
      const p = Math.min(1, el / DUR);
      bars[cur].style.setProperty("--p", p);
      if (p >= 1) { if (cur < cards.length - 1) show(cur + 1); else setPaused(true); }
    }
    requestAnimationFrame(tick);
  }
  host.querySelector(".wr-next").addEventListener("click", () => show(cur + 1));
  host.querySelector(".wr-prev").addEventListener("click", () => show(cur - 1));
  pauseBtn.addEventListener("click", () => setPaused(!paused));
  stage.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { show(cur + 1); e.preventDefault(); } else if (e.key === "ArrowLeft") { show(cur - 1); e.preventDefault(); } else if (e.key === " ") { setPaused(!paused); e.preventDefault(); } });
  // tap the left third to go back, anywhere else to go forward (like a story), unless the tap was on a button
  stage.addEventListener("click", (e) => { if (e.target.closest("button")) return; const r = stage.getBoundingClientRect(); show(e.clientX - r.left < r.width / 3 ? cur - 1 : cur + 1); });
  host.querySelector("[data-again]")?.addEventListener("click", () => { show(0); setPaused(still); });
  host.querySelector("[data-share]")?.addEventListener("click", async (e) => {
    const txt = `My Fall 2026 pharm, wrapped: ${hasMe ? `${fmt(me.n)} questions answered, ${me.acc}% right, ${me.days} study days, longest streak ${me.streak} days. ` : ""}Class average across ${ex.length} unit exams: ${D.avg}%${D.final ? `, final: ${D.final}%` : ""}. Semester cleared.`;
    try { if (navigator.share) await navigator.share({ title: "Semester wrapped", text: txt }); else { await navigator.clipboard.writeText(txt); e.target.textContent = "Copied"; } } catch { /* cancelled */ }
  });
  dlg.addEventListener("close", () => { seen = false; });
  dlg.querySelector("[data-close]").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  document.querySelectorAll("[data-wrapped]").forEach((b) => b.addEventListener("click", () => {
    show(0); setPaused(still); seen = true;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    stage.focus();
  }));
  requestAnimationFrame(tick);
})();
