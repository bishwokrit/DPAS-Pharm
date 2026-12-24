// Exam cram page: a mixed quiz from the period's practice exams, and a review sheet you can hide and check row by row.
(function () {
  const D = JSON.parse(document.getElementById("cr-data")?.textContent || "null");
  if (!D) return;
  const root = document.documentElement.dataset.root || "../../";

  // ---- cram quiz: every practice question for the period, spread across topics so a short quiz still covers the period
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
    window.dpasQuiz.start(qs, { title: `${D.title || `${D.label || `Exam ${D.unit}`} cram`} · ${qs.length} questions`, feedback: "each", resumeKey: `cram:u${D.unit}:${n}` });
  });

  // ---- review sheet: hide every answer at once, tap a row to check it, count what you have checked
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

// ---- the 2-hour plan: a countdown to the exam, and a clock that lights the block you should be on
(function () {
  const D = JSON.parse(document.getElementById("cr-data")?.textContent || "null"), plan = document.getElementById("cr-plan");
  if (!D || !plan) return;
  const cd = document.getElementById("cr-cd"), now = document.getElementById("cr-now"), btn = document.getElementById("cr-start"), KEY = `cram:start:${D.unit}:${D.exam}`;
  const m = /(\d+):(\d+)\s*([ap]m)?/i.exec(D.time || ""), ap = /([ap]m)/i.exec(D.time || "")?.[1] || "";
  let examAt = null;
  if (D.exam && m) { const [y, mo, d] = D.exam.split("-").map(Number); examAt = new Date(y, mo - 1, d, (+m[1] % 12) + (/p/i.test(m[3] || ap) ? 12 : 0), +m[2]); }
  let start = null, scale = 1; try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); if (v) { start = v.at || +v || null; scale = v.k || 1; } } catch {}
  const items = [...plan.querySelectorAll(".cr-pl")];
  // less than two hours left when the clock starts: every block shrinks in proportion, so the plan ends 10 minutes before the exam
  const hm = (x) => `${Math.floor(x / 60)}:${String(Math.round(x % 60)).padStart(2, "0")}`;
  const relabel = () => items.forEach((li) => { const a = +li.dataset.a * scale, b = +li.dataset.b * scale;
    li.querySelector(".cr-pt").textContent = `${hm(a)}–${hm(b)}`; li.querySelector(".cr-pm").textContent = `${Math.max(1, Math.round(b - a))} min`; });
  const dock = document.getElementById("cr-dock");
  const tick = () => {
    const t = Date.now();
    if (dock) dock.classList.toggle("on", !!(start || (examAt && examAt - t > -36e5 && examAt - t < 864e5)));  // shows on exam day, or once the clock runs
    if (examAt) { const left = Math.round((examAt - t) / 6e4); cd.textContent = left > 0 ? `${left >= 60 ? `${Math.floor(left / 60)} h ` : ""}${left % 60} min until the exam` : left > -60 ? "Exam in progress — good luck" : ""; }
    if (!start) { now.textContent = ""; return; }
    const min = (t - start) / 6e4 / scale;
    let cur = null;
    items.forEach((li) => { const a = +li.dataset.a, b = +li.dataset.b, on = min >= a && min < b; li.classList.toggle("on", on); li.classList.toggle("done", min >= b); if (on) cur = { li, left: Math.max(1, Math.round((b - min) * scale)) }; });
    now.textContent = (cur ? `Now: ${cur.li.querySelector("strong").textContent} · ${cur.left} min left in this block` : min >= 120 ? "Plan done. Go get it." : "")
      + (scale < 1 && min < 120 ? ` · squeezed to ${Math.round(120 * scale)} min to fit before the exam` : "");
    btn.textContent = "Restart the clock";
  };
  btn.addEventListener("click", () => {
    start = Date.now();
    const avail = examAt ? (examAt - start) / 6e4 - 10 : 120;
    scale = avail >= 120 || avail < 20 ? 1 : avail / 120;
    try { localStorage.setItem(KEY, JSON.stringify({ at: start, k: scale })); } catch {}
    relabel(); tick();
    items[0].scrollIntoView({ block: "center", behavior: "smooth" }); });
  relabel(); tick(); setInterval(tick, 15000);
})();

// ---- every drug at a glance: cover the right side, recall, tap a row to check it
(function () {
  const t = document.querySelector(".cr-dt"), b = document.getElementById("cr-dhide");
  if (!t || !b) return;
  b.addEventListener("click", () => { const on = t.classList.toggle("hide"); t.querySelectorAll("tr.show").forEach((r) => r.classList.remove("show")); b.textContent = on ? "Show all" : "Cover the answers"; });
  t.addEventListener("click", (e) => { const r = e.target.closest("tbody tr"); if (r && t.classList.contains("hide")) r.classList.toggle("show"); });
})();

// ---- the plan list folds away; your choice is remembered (once the clock runs, the bottom timer shows where you are)
(function () {
  const box = document.getElementById("cr-plan-box"); if (!box) return;
  const K = "cram:planOpen";
  try { const v = localStorage.getItem(K); if (v !== null) box.open = v === "1"; } catch {}
  box.addEventListener("toggle", () => { try { localStorage.setItem(K, box.open ? "1" : "0"); } catch {} });
})();
