// Exam cram page: a mixed quiz from the unit's practice exams, and a cram sheet you can hide and check row by row.
(function () {
  const D = JSON.parse(document.getElementById("cr-data")?.textContent || "null");
  if (!D) return;
  const root = document.documentElement.dataset.root || "../../";

  // ---- cram quiz: every practice question for the unit, spread across topics so a short quiz still covers the unit
  const box = document.getElementById("cr-quiz"), qn = document.getElementById("cr-qn");
  let pool = null;
  const load = async () => {
    if (pool) return pool;
    const sets = await Promise.all(D.pools.map((s) => fetch(`${root}exams/${s}/quiz.json`).then((r) => (r.ok ? r.json() : [])).catch(() => [])));
    const seen = new Set();
    pool = sets.flat().filter((q) => q && q.id && !seen.has(q.id) && seen.add(q.id));
    pool.forEach((q) => { if (q.link?.href && !/^(https?:|\/|\.\.)/.test(q.link.href)) q.link = { ...q.link, href: root + q.link.href.replace(/^\.\.\/\.\.\//, "") }; });
    return pool;
  };
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const spread = (qs, n) => {  // round-robin across topics, so 15 questions touch as many topics as possible
    const by = {}; shuffle([...qs]).forEach((q) => (by[q.topic || "Other"] ||= []).push(q));
    const lists = shuffle(Object.values(by)), out = [];
    while (out.length < n && lists.some((l) => l.length)) lists.forEach((l) => { if (l.length && out.length < n) out.push(l.pop()); });
    return out;
  };
  load().then((p) => { if (qn) qn.textContent = p.length ? `${p.length} questions in the pool` : "Questions could not be loaded"; });
  box?.addEventListener("click", async (e) => {
    const b = e.target.closest("button[data-n]"); if (!b || !window.dpasQuiz) return;
    const p = await load(); if (!p.length) return;
    const n = +b.dataset.n || p.length, qs = n >= p.length ? shuffle([...p]) : spread(p, n);
    window.dpasQuiz.start(qs, { title: `Exam ${D.unit} cram · ${qs.length} questions`, feedback: "each", resumeKey: `cram:u${D.unit}:${n}` });
  });

  // ---- cram sheet: hide every answer at once, tap a row to check it, count what you have checked
  const sheet = document.getElementById("cr-sheet"), btn = document.getElementById("cr-hide"), count = document.getElementById("cr-count");
  if (!sheet || !btn) return;
  const tables = [...sheet.querySelectorAll("table.cram")], cells = tables.flatMap((t) => [...t.querySelectorAll("tbody td:last-child")]);
  const paint = () => { const hidden = tables[0]?.classList.contains("hide"); const n = cells.filter((c) => c.classList.contains("show")).length;
    count.textContent = hidden ? `${n} of ${cells.length} checked` : `${cells.length} rows`; };
  btn.addEventListener("click", () => {
    const on = !tables[0].classList.contains("hide");
    tables.forEach((t) => t.classList.toggle("hide", on)); cells.forEach((c) => c.classList.remove("show"));
    btn.textContent = on ? "Show all answers" : "Hide answers (quiz yourself)"; paint();
  });
  sheet.addEventListener("click", (e) => { const td = e.target.closest("tbody td:last-child, tbody td:first-child"); if (!td) return;
    const t = td.closest("table"); if (!t.classList.contains("hide")) return; td.parentElement.lastElementChild.classList.add("show"); paint(); });
  paint();
})();
