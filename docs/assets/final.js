// Final prep page: the doomsday countdown, today's line in the day plan, the predicted mock, and hide-the-answers study-guide tables.
(function () {
  const D = JSON.parse(document.getElementById("fp-data")?.textContent || "null");
  if (!D) return;
  const root = document.documentElement.dataset.root || "../../";

  // ---- countdown to the start of the final (the exam's own local time is Eastern)
  const m = /(\d+):(\d+)\s*([ap]m)?/i.exec(D.time || ""), ap = /([ap]m)/i.exec(D.time || "")?.[1] || "am";
  const [y, mo, dd] = D.exam.split("-").map(Number);
  const hr = (+m[1] % 12) + (/p/i.test(m[3] || ap) ? 12 : 0);
  // build the start time in US Eastern regardless of the viewer's own time zone (EST is UTC−5 in December)
  const start = new Date(Date.UTC(y, mo - 1, dd, hr + 5, +m[2]));
  const box = document.getElementById("fp-doom"), lab = document.getElementById("fp-doom-t");
  const set = (k, v) => { const b = box?.querySelector(`[data-k="${k}"]`); if (b && b.textContent !== v) { b.textContent = v; b.classList.remove("tick"); void b.offsetWidth; b.classList.add("tick"); } };
  const tick = () => {
    let s = Math.floor((start - Date.now()) / 1000);
    if (s <= 0) { box?.classList.add("done"); if (lab) lab.textContent = s > -3600 ? "The final is happening now. Breathe. You know this." : "The final is done. Go celebrate."; s = 0; }
    set("d", String(Math.floor(s / 86400))); set("h", String(Math.floor(s / 3600) % 24).padStart(2, "0"));
    set("m", String(Math.floor(s / 60) % 60).padStart(2, "0")); set("s", String(s % 60).padStart(2, "0"));
  };
  tick(); setInterval(tick, 1000);

  // ---- day plan: light today, dim the days already past
  const iso = (t) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
  const today = iso(new Date());
  document.querySelectorAll(".fp-day").forEach((li) => { li.classList.toggle("today", li.dataset.date === today); li.classList.toggle("past", li.dataset.date < today); });

  // ---- predicted mock: lectures' quick checks first (the best predictor), then practice-exam questions, evenly across units
  let pool = null;
  const load = async () => pool || (pool = await fetch("pool.json").then((r) => (r.ok ? r.json() : [])).catch(() => []));
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (qs, n, qcShare) => {
    const out = [], units = D.units, per = Math.floor(n / units.length), extra = n - per * units.length;
    shuffle([...units]).forEach((u, i) => {
      const want = per + (i < extra ? 1 : 0), qc = shuffle(qs.filter((q) => q.unit === u && q.qc)), ex = shuffle(qs.filter((q) => q.unit === u && !q.qc));
      const nq = Math.min(qc.length, Math.round(want * qcShare));
      out.push(...qc.slice(0, nq), ...ex.slice(0, want - nq));
    });
    return shuffle(out);
  };
  const run = async (kind) => {
    const p = await load(); if (!p.length || !window.dpasQuiz) return;
    if (kind === "final") window.dpasQuiz.start(pick(p, 50, 0.45), { title: "Predicted final · 50 questions", timed: true, secondsPer: 72, resumeKey: "final:predicted" });
    else if (kind === "qc") window.dpasQuiz.start(shuffle(p.filter((q) => q.qc)), { title: "Every lecture quick check", feedback: "each", resumeKey: "final:qc" });
    else window.dpasQuiz.start(pick(p, 15, 0.45), { title: "Final · quick 15", feedback: "each", resumeKey: "final:quick" });
  };
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-mock]"); if (!b) return; e.preventDefault(); run(b.dataset.mock); });

  // ---- study-guide tables: hide the answer key, tap a row to check it
  document.querySelectorAll(".fp-sghide").forEach((btn) => {
    const t = btn.closest(".cr-more-in").querySelector("table.fp-sg");
    btn.addEventListener("click", () => { const on = t.classList.toggle("hide"); t.querySelectorAll("td.show").forEach((td) => td.classList.remove("show")); btn.textContent = on ? "Show answers" : "Hide answers"; });
    t.addEventListener("click", (e) => { const tr = e.target.closest("tbody tr"); if (tr && t.classList.contains("hide")) tr.lastElementChild.classList.toggle("show"); });
  });
  // open the period a link points at
  const openHash = () => { const el = location.hash && document.querySelector(location.hash); if (el?.tagName === "DETAILS") el.open = true; };
  addEventListener("hashchange", openHash); openHash();
})();
