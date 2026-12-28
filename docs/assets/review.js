// Exam-week review: everything you've missed, flagged, or saved — across every lecture and practice exam —
// plus Daily 10 and a weak-spot mixed exam. Reads only this browser's saved progress.
(function () {
  const CFG = JSON.parse(document.getElementById("review-data").textContent);
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const $ = (id) => document.getElementById(id);

  let pool = [], kbs = {}, exams = {};
  // Scope: "unit" = the period whose exam is next; "all" = cumulative, every period so far (final prep).
  // Practice on the home page is the current period; this page adds earlier periods and the final.
  const unitOf = Object.fromEntries(CFG.lectures.map((l) => [l.id, l.unit]));
  const nextUnitExam = (CFG.upcoming || []).find((e) => e.unit && e.date >= today());
  const cur = nextUnitExam ? nextUnitExam.unit : Math.max(1, ...CFG.lectures.map((l) => l.unit));
  const finalPeriod = !nextUnitExam, WEEKLY = (document.documentElement.dataset.unit || "Unit") !== "Unit";  // a quiz every week: no final-prep talk
  let scope = (() => {
    const q = new URLSearchParams(location.search).get("scope");
    if (q === "unit" || q === "all") return q;
    const saved = store.get("rv:scope", null);  // a choice sticks until the period changes
    return saved && saved.unit === cur ? saved.s : finalPeriod || document.documentElement.matches(".cram-time") ? "all" : "unit";  // the week of a midterm or final is cumulative
  })();
  const P = () => (scope === "unit" ? pool.filter((q) => q.unit === cur) : pool);
  const lidIn = (lid) => scope === "all" || unitOf[lid] === cur;
  // One topic list for everything: lecture questions are filed under the practice exams' (finer) topics,
  // so "Distribution" or "Drug development" means the same thing whichever source a question came from.
  const CANON = [[/language/i, "Language & drug names"], [/development|regulation/i, "Drug development & approval"], [/receptor|pharmacodynamic/i, "Receptors & drug targets"],
    [/dose-?response/i, "Dose-response & therapeutic index"], [/metabolism|cyp/i, "Metabolism & CYP450"], [/excretion|renal/i, "Excretion & renal dosing"],
    [/half-life|pk calc|steady state|clearance/i, "Half-life, steady state & clearance"], [/pharmacogenom|decision|putting it all/i, "Pharmacogenomics & decisions"]];
  const canon = (q) => {
    const t = q.topic || "";
    if (/absorption|distribution|adme/i.test(t)) return /distribut|\bvd\b|volume of distribution|protein[- ]bound|barrier|albumin/i.test(q.stem + " " + Object.values(q.options || {}).join(" ")) ? "Distribution" : "Absorption & routes";
    return (CANON.find(([re]) => re.test(t)) || [, t])[1];
  };

  async function load() {
    await Promise.all(CFG.lectures.map(async (l) => {
      const kb = await fetch(`../${l.id}/kb.json${document.documentElement.dataset.v ? "?v=" + document.documentElement.dataset.v : ""}`).then((r) => r.json()).catch(() => null);
      if (!kb) return;
      kbs[l.id] = kb;
      kb.quiz.forEach((q) => pool.push({ ...q, id: `${l.id}:${q.id}`, raw: q.id, unit: l.unit, from: { type: "lec", lid: l.id }, topic: canon(q), label: `${l.id} · ${q.topic}`,
        link: q.link ? { href: `../${l.id}/index.html${q.link.href}`, label: `Study this: ${l.id} · ${q.link.label.replace("Study this: ", "")}` } : null }));
    }));
    await Promise.all(CFG.exams.map(async (e) => {
      const qs = await fetch(`../exams/${e.id}/quiz.json${document.documentElement.dataset.v ? "?v=" + document.documentElement.dataset.v : ""}`).then((r) => r.json()).catch(() => null);
      if (!qs) return;
      exams[e.id] = e;
      qs.forEach((q) => pool.push({ ...q, raw: q.id, unit: e.unit, from: { type: "exam", slug: e.id }, label: `${e.title} · ${q.topic}`,
        link: q.link ? { ...q.link, href: q.link.href.replace(/^\.\.\/\.\.\//, "../") } : null }));
    }));
  }

  // ---- saved progress, read from each feature's own keys
  const examState = (slug) => store.get(`exam:${slug}:v1`, null) || { answers: {}, flags: [] };
  const examLog = (slug) => store.get(`exam:${slug}:log`, []);
  function status(q) {
    if (q.from.type === "lec") {
      if (store.get(`miss:${q.from.lid}`, []).includes(q.raw)) return "missed";
      if (store.get(`done:${q.from.lid}`, []).includes(q.raw)) return "right";
      return "new";
    }
    const st = examState(q.from.slug), a = st.answers[q.raw];
    if (a !== undefined) return a === q.answer ? (examLog(q.from.slug).some((e) => e.id === q.raw) ? "fixed" : "right") : "missed";
    return examLog(q.from.slug).some((e) => e.id === q.raw) ? "missed" : "new";
  }
  const flagged = (q) => q.from.type === "exam" && (examState(q.from.slug).flags || []).includes(q.raw);
  function record(q, L, ok) {
    if (q.from.type === "lec") {
      const lid = q.from.lid, m = new Set(store.get(`miss:${lid}`, []));
      ok ? m.delete(q.raw) : m.add(q.raw);
      store.set(`miss:${lid}`, [...m]);
      if (ok) store.set(`done:${lid}`, [...new Set([...store.get(`done:${lid}`, []), q.raw])]);
    } else {
      const slug = q.from.slug, st = examState(slug);
      st.answers[q.raw] = L; st.order ||= []; st.flags ||= [];
      store.set(`exam:${slug}:v1`, st);
      if (!ok) store.set(`exam:${slug}:log`, [...examLog(slug), { id: q.raw, topic: q.topic, chose: L, at: new Date().toISOString() }]);
    }
  }

  function topicStats() {
    const t = {};
    P().forEach((q) => {
      const s = status(q);
      if (s === "new") return;
      const r = (t[q.topic] ||= { ok: 0, n: 0, link: q.link });
      r.n++; if (s === "right" || s === "fixed") r.ok++;
    });
    return Object.entries(t).map(([topic, r]) => ({ topic, ...r, pct: Math.round((100 * r.ok) / r.n) })).sort((a, b) => a.pct - b.pct);
  }
  function weighted(n, from = P()) {
    const weak = new Set(topicStats().filter((t) => t.pct < 70).map((t) => t.topic));
    const w = (q) => { const s = status(q); return (s === "missed" ? 6 : s === "new" ? 3 : 1) + (flagged(q) ? 3 : 0) + (weak.has(q.topic) ? 2 : 0); };
    // weighted sampling without replacement
    const items = from.map((q) => ({ q, k: Math.pow(Math.random(), 1 / w(q)) }));
    return items.sort((a, b) => b.k - a.k).slice(0, n).map((x) => x.q);
  }
  const refresh = () => render();
  const opts = (title, extra = {}) => ({ title, onAnswer: (q, L, ok) => record(q, L, ok), onExit: refresh, ...extra });

  // ---- Daily 10 with a streak
  function streak() {  // any day you answered something counts (Daily 10, self-tests, exams, quizzes)
    const done = { ...store.get("daily:log", {}) };
    store.get("act:log", []).forEach((e) => { const d = new Date(e.t); done[`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`] = 1; });
    let n = 0;
    for (let d = new Date(); ; d.setDate(d.getDate() - 1)) {
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      if (done[key]) n++; else if (key !== today()) break;
      if (n > 365) break;
    }
    return n;
  }
  // final mock: the same number from every period so far, weighted toward weak spots within each
  function finalMock(n) {
    const units = [...new Set(pool.map((q) => q.unit))].sort();
    const per = Math.ceil(n / Math.max(1, units.length));
    return shuffle(units.flatMap((u) => weighted(per, pool.filter((q) => q.unit === u)))).slice(0, n);
  }
  function startDaily() {
    // this-unit Daily 10 still spaces in a few questions from earlier periods, so they don't fade before the final
    const past = pool.filter((q) => q.unit < cur);
    const mine = weighted(7);  // a brand-new period with no lectures yet: all ten come from earlier periods
    const qs = scope === "unit" && past.length ? shuffle([...mine, ...weighted(10 - mine.length, past)]) : weighted(10);
    window.dpasQuiz.start(qs, opts("Daily 10", {
      onFinish: (r) => { const log = store.get("daily:log", {}); log[today()] = { score: r.correct, of: r.total }; store.set("daily:log", log); },
    }));
  }

  // ---- weak flashcards (boxes 1–2 you've already seen)
  function weakCards() {
    const out = [];
    for (const [lid, kb] of Object.entries(kbs)) {
      if (!lidIn(lid)) continue;
      const boxes = store.get(`sk:fc:${lid}`, {});
      kb.cards.forEach((c, i) => { if (boxes[i] !== undefined && boxes[i] <= 2) out.push({ ...c, lid, key: i }); });
      store.get(`sk:mycards:${lid}`, []).forEach((c, i) => { const k = "m" + i; if (boxes[k] !== undefined && boxes[k] <= 2) out.push({ ...c, lid, key: k, mine: true }); });
    }
    return out;
  }
  function drill(cards) {
    let i = 0;
    const el = document.createElement("div");
    el.className = "qm";
    document.body.append(el);
    document.documentElement.style.overflow = "hidden";
    const close = () => { el.remove(); document.documentElement.style.overflow = ""; document.removeEventListener("keydown", key, true); render(); };
    const draw = () => {
      if (i >= cards.length) { el.innerHTML = `<div class="qm-scroll"><div class="qm-card" style="text-align:center;padding-top:15vh"><div class="qm-score">Drill done</div><p class="muted">${cards.length} cards reviewed.</p><button class="btn" data-x>Back to review</button></div></div>`; el.querySelector("[data-x]").onclick = close; return; }
      const c = cards[i];
      el.innerHTML = `<div class="qm-top"><button class="qm-x" data-x>✕</button><div class="qm-count">${i + 1} <span>/ ${cards.length}</span></div><div class="qm-title">Weak flashcards · ${c.lid}</div><span></span></div>
        <div class="qm-scroll"><div class="qm-card"><div class="sk-card" tabindex="0" style="min-height:260px"><div class="sk-face"><div class="small muted">Tap or press Enter to flip</div><div class="sk-q">${md(c.q)}</div></div>
        <div class="sk-face back"><div class="sk-a">${md(c.a)}</div><span class="cite">${esc(c.src || "")}</span></div></div>
        <div class="sk-row" style="justify-content:center;margin-top:18px"><button class="btn ghost" data-again>Again (←)</button><button class="btn" data-good>Got it (→)</button></div></div></div>`;
      el.querySelector("[data-x]").onclick = close;
      const card = el.querySelector(".sk-card");
      card.onclick = () => card.classList.toggle("flipped");
      el.querySelector("[data-again]").onclick = () => grade(false);
      el.querySelector("[data-good]").onclick = () => grade(true);
    };
    const grade = (up) => { const c = cards[i], k = `sk:fc:${c.lid}`, b = store.get(k, {}); b[c.key] = up ? Math.min(5, (b[c.key] || 1) + 1) : 1; store.set(k, b); i++; draw(); };
    const key = (e) => {
      if (e.key === "Escape") close();
      else if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown" || e.key === "ArrowUp") { el.querySelector(".sk-card")?.classList.toggle("flipped"); e.preventDefault(); }
      else if (e.key === "ArrowRight" && i < cards.length) grade(true);
      else if (e.key === "ArrowLeft" && i < cards.length) grade(false);
    };
    document.addEventListener("keydown", key, true);
    draw();
  }

  // ---- page: 1 practice · 2 progress · 3 saved collections
  let tab = store.get("rv:tab", "misses");
  function render() {
    const SP = P(), missed = SP.filter((q) => status(q) === "missed"), flags = SP.filter(flagged), cards = weakCards(), topics = topicStats();
    const notes = Object.keys(kbs).filter(lidIn).flatMap((lid) => store.get(`sk:notes:${lid}`, []).map((n) => ({ ...n, lid })));
    const uname = `Period ${cur}`;
    $("rv-scope").innerHTML = `<button data-s="unit" class="${scope === "unit" ? "on" : ""}">This period · ${uname}</button><button data-s="all" class="${scope === "all" ? "on" : ""}">${WEEKLY ? "Everything so far" : "Cumulative · final prep"}</button>`;
    $("rv-scope").querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => { scope = b.dataset.s; store.set("rv:scope", { s: scope, unit: cur }); render(); }));
    $("rv-scope-sub").textContent = scope === "unit" ? `${uname}: ${CFG.units?.[cur] || ""}. Your Daily 10 still mixes in a few questions from earlier periods.` : WEEKLY ? "Every period so far, so nothing fades." : "Every period so far, for spaced review and the comprehensive final.";
    const daily = store.get("daily:log", {})[today()];
    const answered = SP.filter((q) => status(q) !== "new"), right = answered.filter((q) => ["right", "fixed"].includes(status(q)));

    // countdown to the next exam, computed today (not when the site was built)
    const nxt = (CFG.upcoming || []).find((e) => window.dpasDue.upcoming(e.date, e.time));
    if (nxt) {
      const l = window.dpasDue.left(nxt.date, nxt.time);
      $("rv-count").hidden = false;
      $("rv-count").innerHTML = `<span class="rv-dot"></span><strong>${esc(nxt.label)}</strong> ${l.text} · ${new Date(nxt.date + "T00:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}${nxt.time ? " · " + esc(nxt.time) : ""}`;
    }

    const tile = (k, ic, title, sub, cta, off) => `<button class="rv-act${k === "dose" ? " main" : ""}" data-a="${k}" ${off ? "disabled" : ""}><span class="rv-ic">${ic}</span><span class="rv-t"><strong>${title}</strong><span>${sub}</span></span><span class="rv-cta">${cta}</span></button>`;
    $("act").innerHTML =
      tile("dose", window.dpasIcon("sun"), "Best next 10", "Your top three parts above, shuffled together", "Start →", !SP.length) +
      tile("daily", window.dpasIcon("calendar"), "Daily 10", daily ? `Done today · ${daily.score}/${daily.of}. Go again anytime.` : "10 questions, about 5 minutes, weighted toward your weak spots", daily ? "Again →" : "Start →") +
      tile("misses", window.dpasIcon("retry"), "Retry misses", missed.length ? `${missed.length} question${missed.length === 1 ? "" : "s"} you got wrong` : "Nothing to retry yet", "Start →", !missed.length) +
      (scope === "unit" ? tile("mixed", window.dpasIcon("timer"), `Timed ${uname} ${CFG.assess || "exam"}`, `${WEEKLY ? "20 questions, the real quiz length" : "40 questions at exam pace"}, ${uname} only`, "Start →", !SP.length)
        : tile("mixed", window.dpasIcon("timer"), WEEKLY ? "Timed mix" : "Final mock", "50 questions, timed, balanced across every period so far", "Start →")) +
      tile("custom", window.dpasIcon("sliders"), "Build your own", "Pick size, topic, or misses only", "Set up →");
    const A = (k) => $("act").querySelector(`[data-a="${k}"]`);
    A("daily").onclick = startDaily;
    A("dose").onclick = () => TODAY && window.dpasQuiz.start(TODAY(), opts("Best next 10"));
    A("misses").onclick = () => missed.length && window.dpasQuiz.start(shuffle(missed.slice()), opts("Retry: all misses"));
    A("mixed").onclick = () => scope === "unit" ? window.dpasQuiz.start(weighted(WEEKLY ? 20 : 40), opts(`Timed ${uname} ${CFG.assess || "exam"}`, { timed: true, feedback: "end" }))
      : window.dpasQuiz.start(finalMock(50), opts(WEEKLY ? "Timed mix" : "Final mock", { timed: true, feedback: "end" }));
    A("custom").onclick = () => window.dpasQuiz.setup(SP, opts(scope === "unit" ? `Build your own · ${uname}` : "Build your own · all periods", { missed: missed.map((q) => q.id) }));

    const pct = answered.length ? Math.round((100 * right.length) / answered.length) : null;
    const stat = (n, l, sub = "") => `<div class="rv-stat"><strong>${n}</strong><span>${l}</span>${sub ? `<i style="width:${sub}%"></i>` : ""}</div>`;
    if (!answered.length) $("stats").innerHTML = '<p class="rv-empty" style="grid-column:1/-1">Nothing tracked yet. Start with the <strong>Daily 10</strong> above. Every answer you give here, in self-tests, or in practice exams shows up as progress.</p>';
    else $("stats").innerHTML = stat(`${answered.length}<small>/${SP.length}</small>`, "questions answered", (100 * answered.length) / Math.max(1, SP.length)) +
      stat(pct === null ? "—" : `${pct}%`, "accuracy", pct ?? 0) + stat(missed.length, "to retry") + stat(`${streak()}`, `day streak`);

    const units = [...new Set(pool.map((q) => q.unit))].sort();
    $("units").innerHTML = scope === "all" && units.length ? `<h3 class="rv-h3">By period</h3><div class="rv-topics">${units.map((u) => {
      const qs = pool.filter((q) => q.unit === u), a = qs.filter((q) => status(q) !== "new"), r = a.filter((q) => ["right", "fixed"].includes(status(q)));
      const pc = a.length ? Math.round((100 * r.length) / a.length) : null;
      return `<div class="rv-topic"><span class="rv-tn">Period ${u} · ${esc(CFG.units?.[u] || "")}</span><span class="rv-bar"><i style="width:${pc ?? 0}%;background:${pc === null ? "var(--hair)" : pc >= 80 ? "var(--good)" : pc >= 60 ? "var(--warn)" : "var(--bad)"}"></i></span><span class="rv-tp">${pc === null ? "—" : pc + "%"}</span><span class="rv-go small muted">${a.length}/${qs.length}</span></div>`;
    }).join("")}</div>` : "";
    const weak = topics.filter((t) => t.pct < 80);
    $("topics").innerHTML = topics.length && !weak.length ? '<p class="rv-empty">Every topic you have tried is at 80% or better.</p>' : topics.length ? `<div class="rv-topics">${weak.slice(0, 8).map((t) => `<a class="rv-topic" ${t.link ? `href="${esc(t.link.href)}"` : ""}>
        <span class="rv-tn">${md(t.topic)}</span><span class="rv-bar"><i style="width:${t.pct}%;background:${t.pct >= 80 ? "var(--good)" : t.pct >= 60 ? "var(--warn)" : "var(--bad)"}"></i></span><span class="rv-tp">${t.pct}%</span><span class="rv-go">${t.link ? "Study →" : ""}</span></a>`).join("")}</div>`
      : '<p class="rv-empty">Answer a few self-test or practice-exam questions and your weakest topics will rank here, each linked to the part of the study guide that covers it.</p>';

    const list = (qs) => `<ul class="rv-list">${qs.slice(0, 40).map((q) => `<li><span class="small muted">${esc(q.label)}</span><div>${md(q.stem.length > 140 ? q.stem.slice(0, 138) + "…" : q.stem)}</div>${q.link ? `<a class="jump" href="${esc(q.link.href)}">${esc(q.link.label)}</a>` : ""}</li>`).join("")}</ul>`;
    const saved = store.get("bm:q", []);
    const T = {
      misses: ["Missed", missed.length, () => missed.length ? `<button class="btn small" data-go="misses">Retry all ${missed.length} →</button>${list(missed)}` : "Questions you get wrong in self-tests, Sidekick quizzes, or practice exams land here until you get them right."],
      saved: ["Saved", saved.length, () => saved.length ? `<ul class="rv-list">${saved.map((x) => `<li><span class="small muted">${esc(x.lid)} · saved question</span><div>${esc(x.stem)}</div><a class="jump" href="../${esc(x.lid)}/index.html#${esc(x.k.split("#")[1])}">Open it →</a> <button type="button" class="bm-x" data-k="${esc(x.k)}">Remove</button></li>`).join("")}</ul>`
        : "Tap the bookmark on any self-test question in a lecture to save it here for later."],
      flags: ["Flagged", flags.length, () => flags.length ? list(flags) : "Press F on any practice-exam question to flag it for later. Flagged questions collect here."],
      cards: ["Flashcards", cards.length, () => cards.length ? `<p>${cards.length} card${cards.length === 1 ? "" : "s"} you marked "Again" or haven't learned yet.</p><button class="btn small" data-drill>Drill them →</button>` : `Study flashcards in Sidekick (the ✦ button on any lecture page). Cards you mark "Again" collect here.`],
      notes: ["Notes", notes.length, () => notes.length ? `<ul class="rv-list">${notes.map((n) => `<li><span class="small muted">${esc(n.lid)} · ${esc(n.where)}</span><div><mark class="hl">${esc(n.text)}</mark>${n.src ? ` <span class="cite">${esc(n.src)}</span>` : ""}</div></li>`).join("")}</ul>` : "Highlight any text in a study guide and tap Save. Your highlights collect here."],
    };
    if (!T[tab]) tab = "misses";
    $("rv-tabs").innerHTML = Object.entries(T).map(([k, [l, n]]) => `<button data-t="${k}" class="${k === tab ? "on" : ""}">${l}${n ? ` <b>${n}</b>` : ""}</button>`).join("");
    const body = T[tab][2]();
    $("rv-panel").innerHTML = body.startsWith("<") ? body : `<p class="rv-empty">${body}</p>`;
    $("rv-tabs").querySelectorAll("[data-t]").forEach((b) => b.onclick = () => { tab = b.dataset.t; store.set("rv:tab", tab); render(); });
    $("rv-panel").querySelectorAll(".bm-x").forEach((b) => b.onclick = () => { store.set("bm:q", store.get("bm:q", []).filter((y) => y.k !== b.dataset.k)); render(); });
    $("rv-panel").querySelector("[data-go]")?.addEventListener("click", () => A("misses").click());
    $("rv-panel").querySelector("[data-drill]")?.addEventListener("click", () => drill(shuffle(cards)));
    // a brand-new student sees what works on day one; the charts that need answers arrive with the first ones
    document.body.classList.toggle("rv-fresh", !LOGS().length && !pool.some((q) => status(q) !== "new" || flagged(q)) && !saved.length && !notes.length && !cards.length);
    insight();
  }

  // ================================================================ Insight: fading, streak, coverage, patterns
  // All from this browser's own activity log (act:log: every answer, with its time) plus the saved statuses.
  const DAY = 864e5;
  const ymd = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const keyOf = (q) => String(q.stem || "").replace(/<[^>]+>|\*\*/g, "").slice(0, 90);
  let byKey = null;
  const poolByKey = () => (byKey ||= new Map(pool.map((q) => [keyOf(q), q])));
  const LOGS = () => store.get("act:log", []);
  const inScope = (q) => scope === "all" || q.unit === cur;
  const ago = (d) => (d < 1 / 24 ? "just now" : d < 1 ? `${Math.round(d * 24)} h ago` : `${Math.round(d)} day${Math.round(d) === 1 ? "" : "s"} ago`);
  const lvlColor = (v) => (v >= 70 ? "var(--good)" : v >= 40 ? "var(--warn)" : "var(--bad)");
  const quiz = (qs, title) => qs.length && window.dpasQuiz.start(shuffle(qs.slice()).slice(0, 15), opts(title));

  // ---- The memory model. Every part of every lecture has a "level": the share of it you would likely recall right now.
  // level = how well you answer it × how much of it you have tried × how much has faded since. Fading follows the power curve
  // used by modern flashcard schedulers: recall is 90% after S days. S starts at about a day, grows with every good study day
  // (more when some forgetting had set in: the spacing effect), and shrinks after a bad one. An estimate, and the page says so.
  const fadeAt = (days, S) => (1 + (19 / 81) * (Math.max(0, days) / S)) ** -0.5;
  const NEWP = () => ({ S: 1.2, last: null, hist: [], seen: new Set() });
  function dose(st, t, results, keys = []) {  // one study day on one part
    const good = results.filter(Boolean).length / results.length >= 0.6, R = st.last == null ? 1 : fadeAt((t - st.last) / DAY, st.S);
    st.S = st.last == null ? (good ? 2 : 1.2) : good ? Math.min(150, st.S * (1.5 + 2.2 * (1 - R))) : Math.max(1.2, st.S * 0.6);
    st.last = t; st.hist = [...st.hist, ...results].slice(-10); keys.forEach((k) => st.seen.add(k));
  }
  const levelAt = (st, n, t) => {
    if (st.last == null) return 0;
    const know = (st.hist.filter(Boolean).length + 1) / (st.hist.length + 1.25), breadth = Math.min(1, st.seen.size / Math.max(3, Math.ceil(n * 0.35)));
    return 100 * Math.min(1, know) * breadth * fadeAt((t - st.last) / DAY, st.S);
  };
  let PARTS = [];
  function model() {
    const map = new Map();
    P().forEach((q) => {
      const k = partOf(q); if (!k) return; const [lid, n] = k.split(":"), l = CFG.lectures.find((x) => x.id === lid), p = l.parts.find((x) => x.n === +n);
      if (!map.has(k)) map.set(k, { k, lid, name: p.name, href: `../${lid}/index.html#${p.anchor}`, qs: [], days: {} }); map.get(k).qs.push(q);
    });
    LOGS().forEach((e) => { const q = poolByKey().get(e.k), it = q && map.get(partOf(q)); if (it) (it.days[ymd(e.t)] ||= []).push(e); });
    PARTS = [...map.values()].map((it) => ({ ...it, n: it.qs.length, days: Object.values(it.days).map((es) => es.sort((x, y) => x.t - y.t)).sort((x, y) => x[0].t - y[0].t) }));
  }
  const stateAt = (it, T) => { const st = NEWP(); it.days.forEach((es) => { const e = es.filter((x) => x.t <= T); if (e.length) dose(st, e[e.length - 1].t, e.map((x) => x.ok), e.map((x) => x.k)); }); return st; };
  const readiness = (sts, t) => { const W = PARTS.reduce((x, it) => x + it.n, 0) || 1; return PARTS.reduce((x, it, i) => x + it.n * levelAt(sts[i], it.n, t), 0) / W; };
  const clone = (st) => ({ ...st, hist: [...st.hist], seen: new Set(st.seen) });
  function target() {  // what this view is counting down to: the period's quiz, or the next midterm or final
    const up = (CFG.upcoming || []).filter((e) => window.dpasDue.upcoming(e.date, e.time));
    const e = scope === "unit" ? up.find((x) => x.unit === cur) || up[0] : up.find((x) => !x.unit) || up[0];
    return e ? { t: new Date(e.date + "T09:00").getTime(), label: e.label.replace(/ \(.*\)/, ""), date: e.date } : { t: Date.now() + 14 * DAY, label: "In two weeks", date: null };
  }
  // the next 10 questions, two parts a day, always the parts that would gain the most by exam day
  const gain = (it, st, now, T) => { const a = clone(st); dose(a, now, [1, 1, 1, 1, 0], ["a", "b", "c", "d", "e"].map((x) => x + st.seen.size)); return it.n * (levelAt(a, it.n, T) - levelAt(st, it.n, T)); };
  function planLine(sts, now, T, perDay) {
    const S = sts.map(clone), out = [[now, readiness(S, now)]], step = Math.max(1, Math.round(perDay / 5));
    for (let t = now; t < T; t += DAY) {
      PARTS.map((it, i) => [gain(it, S[i], t, T), i]).sort((x, y) => y[0] - x[0]).slice(0, step).forEach(([, i]) => dose(S[i], t, [1, 1, 1, 1, 0], [1, 2, 3, 4, 5].map((x) => `${x}:${S[i].seen.size}`)));
      out.push([Math.min(T, t + DAY * 0.02), readiness(S, t)], [Math.min(T, t + DAY * 0.98), readiness(S, Math.min(T, t + DAY * 0.98))]);
    }
    return out;
  }
  const GOALS = [5, 10, 20, 30], goalOf = () => { const g = store.get("rv:goal", 10); return GOALS.includes(g) ? g : 10; };
  const pc = (x) => `${Math.round(x)}%`, dshort = (t) => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" });

  // ---- 1. The level chart: your past, then two futures
  function forecast() {
    const now = Date.now(), T = target(), any = PARTS.some((it) => it.days.length), el = $("in-fc"), demo = !any;
    const left = Math.max(1, Math.ceil((T.t - now) / DAY)), back = demo ? 1 : Math.min(21, Math.max(7, Math.round(left * 0.7)));
    const sts = PARTS.map((it) => stateAt(it, now));
    let past = [], stop = [], doses = [];
    if (any) {
      const T0 = now - back * DAY; for (let i = 0; i <= back * 4; i++) { const t = T0 + (i * DAY) / 4; past.push([t, readiness(PARTS.map((it) => stateAt(it, t)), t)]); }
      LOGS().forEach((e) => { if (e.t >= T0 && poolByKey().get(e.k) && inScope(poolByKey().get(e.k))) { const d = ymd(e.t), x = doses.find((y) => y.d === d); x ? x.n++ : doses.push({ d, t: e.t, n: 1 }); } });
    }
    for (let i = 0; i <= left * 4; i++) { const t = Math.min(T.t, now + (i * DAY) / 4); stop.push([t, readiness(sts, t)]); }
    const plan = PARTS.length ? planLine(sts, now, T.t, goalOf()) : [[now, 0], [T.t, 0]];
    const lvl = readiness(sts, now), end = plan[plan.length - 1][1], endStop = stop[stop.length - 1][1];
    $("in-now").innerHTML = demo ? `<strong>0<small>%</small></strong><span>Your level starts with your first answer.</span>` : `<strong>${Math.round(lvl)}<small>%</small></strong><span>of ${scope === "unit" ? `Period ${cur}` : "everything so far"} you would likely recall today</span>`;
    const W = Math.max(320, el.clientWidth || 800), H = W < 560 ? 250 : 340, L = 38, R = 16, top = 22, bot = 44, x0 = now - back * DAY, X = (t) => L + ((t - x0) / (T.t - x0)) * (W - L - R), Y = (v) => top + (1 - v / 100) * (H - top - bot);
    const path = (pts) => pts.map(([t, v], i) => `${i ? "L" : "M"}${X(t).toFixed(1)} ${Y(v).toFixed(1)}`).join(""), days = [], every = Math.max(1, Math.ceil((back + left) / (W / 90)));
    for (let d = -back; d <= left; d += every) if (Math.abs(d) >= every * 0.6 && left - d >= every * 0.6) days.push(now + d * DAY);
    const flip = X(T.t) - X(now) < 150;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Your recall level over time. Today ${pc(lvl)}. On ${esc(T.label)}: ${pc(end)} with ${goalOf()} questions a day, ${pc(endStop)} if you stop now.">
      <defs><linearGradient id="in-g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" class="in-g0"/><stop offset="1" class="in-g1"/></linearGradient></defs>
      <rect class="in-win" x="${L}" y="${Y(100)}" width="${W - L - R}" height="${Y(80) - Y(100)}" rx="6"/><text class="in-win-t" x="${W - R - 10}" y="${Y(100) + 17}" text-anchor="end">${W < 560 ? "" : "Target range, 80% and up"}</text>
      ${[0, 20, 40, 60, 80, 100].map((v) => `<line class="in-gl" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="in-ax" x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join("")}
      ${days.map((t) => `<text class="in-ax" x="${X(t)}" y="${H - 8}" text-anchor="middle">${dshort(t)}</text>`).join("")}
      ${past.length ? `<path class="in-area" d="${path(past)}L${X(now)} ${Y(0)}L${X(x0)} ${Y(0)}Z"/><path class="in-past" d="${path(past)}"/>` : ""}
      <path class="in-stop" d="${path(stop)}"/><path class="in-plan" d="${path(plan)}"/>
      ${doses.map((d) => `<circle class="in-dose" cx="${X(d.t)}" cy="${H - bot + 14}" r="${Math.min(7, 3 + Math.sqrt(d.n) / 2)}"/>`).join("")}
      <line class="in-nowl" x1="${X(now)}" x2="${X(now)}" y1="${top + (demo ? 0 : 10)}" y2="${H - bot}"/><text class="in-lb" x="${X(now)}" y="${top + 2}" text-anchor="${demo ? "start" : "middle"}" ${demo ? 'dx="8"' : ""}>Today</text>
      <circle class="in-dot" cx="${X(now)}" cy="${Y(lvl)}" r="5"/><circle class="in-dot p" cx="${X(T.t)}" cy="${Y(end)}" r="5"/>
      <text class="in-lb" x="${W - R - 10}" y="${Y(end) + (end > 88 ? 24 : -12)}" text-anchor="end">${pc(end)}${flip ? "" : ` with ${goalOf()} a day`}</text>${!demo && endStop > 3 && end - endStop > 9 ? `<text class="in-lb q" x="${W - R - 10}" y="${Y(endStop) - 10}" text-anchor="end">${pc(endStop)}${flip ? "" : " if you stop"}</text>` : ""}
      <g class="in-hv" hidden><line y1="${top}" y2="${H - bot}"/></g></svg><div class="in-tip" hidden></div>`;
    $("in-key").innerHTML = `${past.length ? '<span><i class="k1"></i>Your level</span>' : ""}<span><i class="k2"></i>With ${goalOf()} questions a day</span>${demo ? "" : '<span><i class="k3"></i>If you stop now</span><span><i class="k4"></i>A study day</span>'}<em>${esc(T.label)}${T.date ? `, ${dshort(T.t)}` : ""}</em>`;
    $("in-note").textContent = `${demo ? "This line is a forecast for someone starting today. " : ""}An estimate from your own answers, not a grade prediction. Parts you have not tried count as zero, and the plan assumes about 8 in 10 right.`;
    const svg = el.querySelector("svg"), hv = svg.querySelector(".in-hv"), tip = el.querySelector(".in-tip"), at = (pts, t) => { let b = pts[0]; for (const p of pts) if (Math.abs(p[0] - t) < Math.abs(b[0] - t)) b = p; return b?.[1]; };
    svg.onpointermove = (e) => {
      const r = svg.getBoundingClientRect(), t = x0 + (((e.clientX - r.left) * (W / r.width) - L) / (W - L - R)) * (T.t - x0); if (t < x0 || t > T.t || (t < now && !past.length)) return svg.onpointerleave();
      hv.hidden = tip.hidden = false; hv.removeAttribute("hidden"); hv.firstChild.setAttribute("x1", X(t)); hv.firstChild.setAttribute("x2", X(t));
      const dn = doses.find((d) => d.d === ymd(t));
      tip.innerHTML = `<b>${new Date(t).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</b>${t <= now ? `<span>Level ${pc(at(past, t))}</span>${dn ? `<span>${dn.n} answered</span>` : ""}` : `<span>With the plan ${pc(at(plan, t))}</span>${demo ? "" : `<span>If you stop ${pc(at(stop, t))}</span>`}`}`;
      const px = X(t) * (r.width / W); tip.style.left = `${Math.max(4, Math.min(r.width - tip.offsetWidth - 4, px + (px > r.width * 0.7 ? -tip.offsetWidth - 12 : 12)))}px`;
    };
    svg.onpointerleave = () => { hv.setAttribute("hidden", ""); tip.hidden = true; };
    return { sts, now, T, lvl, end, endStop, any };
  }

  // ---- 2. What to study next: parts ranked by how much one short session would add by exam day
  function nextUp(F) {
    const W = PARTS.reduce((x, it) => x + it.n, 0) || 1;
    const rows = PARTS.map((it, i) => ({ it, st: F.sts[i], now: levelAt(F.sts[i], it.n, F.now), then: levelAt(F.sts[i], it.n, F.T.t), g: gain(it, F.sts[i], F.now, F.T.t) / W })).sort((a, b) => b.g - a.g);
    const why = (r) => { if (r.st.last == null) return "Not started"; const h = r.st.hist.slice(-5), miss = h.filter((x) => !x).length, d = (F.now - r.st.last) / DAY; return miss >= 2 ? `Missed ${miss} of the last ${h.length}` : d >= 1 ? `Last seen ${ago(d)}, fading` : "Practiced today"; };
    $("next").innerHTML = rows.length ? rows.slice(0, 6).map((r, i) => `<li><span class="nx-n">${i + 1}</span><div class="nx-t"><a href="${esc(r.it.href)}">${esc(r.it.name)}</a><span>${scope === "all" ? `${r.it.lid} · ` : ""}${why(r)}</span></div>
        <div class="nx-b" role="img" aria-label="Level now ${pc(r.now)}, ${pc(r.then)} by ${esc(F.T.label)} if left alone"><i style="width:${r.now.toFixed(0)}%"></i><b style="left:${r.then.toFixed(0)}%"></b></div><span class="nx-v">${pc(r.now)}</span><button class="btn ghost small" data-nx="${esc(r.it.k)}">Practice</button></li>`).join("") : '<li class="rv-empty">No lectures here yet.</li>';
    $("next").querySelectorAll("[data-nx]").forEach((b) => (b.onclick = () => { const it = PARTS.find((x) => x.k === b.dataset.nx); window.dpasQuiz.start(weighted(10, it.qs), opts(it.name)); }));
    TODAY = () => { const top = rows.slice(0, 3); return shuffle(top.flatMap((r, i) => weighted(i ? 3 : 4, r.it.qs))); };
    // when each part you have studied next drops below 85% of where you left it
    const due = Array(7).fill(0); rows.forEach((r) => { if (r.st.last == null) return; const d = Math.ceil((r.st.last + r.st.S * 1.64 * DAY - F.now) / DAY); if (d < 7) due[Math.max(0, d)]++; });
    const mx = Math.max(1, ...due), tot = due.reduce((x, y) => x + y, 0);
    $("refill").innerHTML = `<h3>Coming back this week</h3><p>${tot ? `${tot} part${tot === 1 ? "" : "s"} you have studied will need a refresher.` : "Study a part and its refresher day shows up here."}</p><div class="rf">${due.map((n, i) => `<div><b>${n || ""}</b><i style="height:${n ? 8 + (62 * n) / mx : 3}px" class="${n ? "" : "z"}"></i><span>${i ? new Date(F.now + i * DAY).toLocaleDateString(undefined, { weekday: "short" }) : "Today"}</span></div>`).join("")}</div>`;
  }
  let TODAY = null;

  // ---- 3. The numbers, and the daily goal
  function goal() {
    const g = goalOf(), L = LOGS(), t = L.filter((e) => ymd(e.t) === today()).length, times = L.filter((e) => e.s != null && e.s < 300).map((e) => e.s).sort((a, b) => a - b), med = times.length ? times[times.length >> 1] : 45, C = 2 * Math.PI * 42;
    $("goal").innerHTML = `<div class="gl-r"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42"/><circle class="f" cx="50" cy="50" r="42" style="${t ? "" : "display:none;"}stroke-dasharray:${(Math.min(1, t / g) * C).toFixed(1)} ${C.toFixed(1)}"/></svg><strong>${t}<small>/ ${g}</small></strong></div>
      <div><h3>Daily goal</h3><p>${t >= g ? "Done for today. Sleep does the rest." : `${g - t} to go, about ${Math.max(1, Math.round(((g - t) * med) / 60))} minutes at your pace.`}</p><div class="seg" role="group" aria-label="Questions a day">${GOALS.map((n) => `<button type="button" data-g="${n}" class="${n === g ? "on" : ""}" aria-pressed="${n === g}">${n}</button>`).join("")}</div></div>`;
    $("goal").querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => { store.set("rv:goal", +b.dataset.g); goal(); forecast(); }));
  }

  // ---- 4. Your own data on how you remember
  const vbars = (rows, label) => { const mx = 100; return `<div class="vb" role="img" aria-label="${esc(label)}: ${rows.map((r) => `${r.l} ${r.n ? pc((100 * r.ok) / r.n) + " of " + r.n : "no data"}`).join(", ")}">${rows.map((r) => { const v = r.n ? (100 * r.ok) / r.n : 0; return `<div title="${esc(r.l)}: ${r.n ? `${r.ok} of ${r.n} right` : "no answers yet"}"><b>${r.n ? pc(v) : ""}</b><i class="${r.n >= 5 ? "" : "few"}" style="height:${r.n ? Math.max(4, (v / mx) * 110) : 3}px"></i><span>${r.l}</span><small>${r.n || "–"}</small></div>`; }).join("")}</div>`; };
  const bin = (labels) => labels.map((l) => ({ l, n: 0, ok: 0 }));
  function memory() {
    const L = LOGS().filter((e) => { const q = poolByKey().get(e.k); return q && inScope(q); }), last = {}, gaps = bin(["Same day", "1 day", "2–3", "4–7", "8–14", "15+"]), sp = bin(["Under 20 s", "20–45", "45–75", "Over 75"]), tod = bin(["Morning", "Midday", "Evening", "Night"]);
    let pairs = 0;
    L.slice().sort((a, b) => a.t - b.t).forEach((e) => {
      const p = last[e.k]; if (p && p.ok) { const d = Math.round((new Date(ymd(e.t)) - new Date(ymd(p.t))) / DAY), g = gaps[d < 1 ? 0 : d < 2 ? 1 : d < 4 ? 2 : d < 8 ? 3 : d < 15 ? 4 : 5]; g.n++; g.ok += e.ok; pairs++; } last[e.k] = e;
      if (e.s != null) { const x = sp[e.s < 20 ? 0 : e.s < 45 ? 1 : e.s <= 75 ? 2 : 3]; x.n++; x.ok += e.ok; }
      const h = new Date(e.t).getHours(), y = tod[h >= 5 && h < 11 ? 0 : h >= 11 && h < 17 ? 1 : h >= 17 && h < 22 ? 2 : 3]; y.n++; y.ok += e.ok;
    });
    // name a winner only when it beats the rest by more than chance would: 20 answers on each side, and a two-proportion test
    const best = (r) => {
      const f = r.filter((x) => x.n >= 20).sort((x, y) => y.ok / y.n - x.ok / x.n)[0]; if (!f) return null;
      const n = r.reduce((x, y) => x + y.n, 0) - f.n, ok = r.reduce((x, y) => x + y.ok, 0) - f.ok; if (n < 20) return null;
      const p = (f.ok + ok) / (f.n + n), z = (f.ok / f.n - ok / n) / Math.sqrt(p * (1 - p) * (1 / f.n + 1 / n) || 1); return z >= 1.64 ? f : null;
    }, bt = best(tod), bs = best(sp), late = gaps.slice(2).reduce((x, g) => ({ n: x.n + g.n, ok: x.ok + g.ok }), { n: 0, ok: 0 });
    const card = (h, sub, need, have, chart, msg) => `<div class="rv-pat mem"><h3>${h}</h3><p>${sub}</p>${have >= need ? `${chart}<p class="rv-pat-msg">${msg}</p>` : `<div class="lock"><span style="--w:${Math.round((100 * have) / need)}%"></span><em>${have} of ${need} so far</em></div>`}</div>`;
    $("mem").innerHTML = card("Your forgetting curve", "Questions you once got right, tried again after a gap.", 12, pairs, vbars(gaps, "Percent still right by gap"), late.n >= 8 ? `After two days or more you still get <b>${pc((100 * late.ok) / late.n)}</b>.` : "Come back to old questions after a few days to fill in the right side.")
      + card("Speed", "How often you are right, by time spent on the question.", 20, sp.reduce((x, y) => x + y.n, 0), vbars(sp, "Percent right by time spent"), bs ? `You do best at <b>${bs.l.toLowerCase()}${/s$/.test(bs.l) ? "" : " s"}</b>.` : "No speed stands out yet.")
      + card("Time of day", "When you study, and how well it goes.", 20, tod.reduce((x, y) => x + y.n, 0), vbars(tod, "Percent right by time of day"), bt ? `<b>${bt.l}</b> is your strongest time so far. Save new material for it.` : "No time of day stands out yet.");
  }
  function csv() {
    const c = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`, rows = [["Date", "Time", "Lecture", "Topic", "Question", "Right", "Seconds"], ...LOGS().map((e) => { const d = new Date(e.t), q = poolByKey().get(e.k); return [ymd(e.t), d.toTimeString().slice(0, 5), e.lid || "", q?.topic || e.tp || "", q ? q.stem.replace(/\*\*/g, "") : e.k, e.ok ? "yes" : "no", e.s ?? ""]; })];
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.map(c).join(",")).join("\r\n")], { type: "text/csv" })); a.download = `study-data-${today()}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  // ---- Streak calendar + weekly trend
  function streakView() {
    const L = LOGS(), daily = store.get("daily:log", {}), per = {};
    L.forEach((e) => { const k = ymd(e.t); (per[k] ||= { n: 0, ok: 0 }); per[k].n++; per[k].ok += e.ok; });
    Object.entries(daily).forEach(([k, v]) => { if (!per[k]) per[k] = { n: v.of || 10, ok: v.score || 0 }; });
    const today0 = new Date(); today0.setHours(0, 0, 0, 0);
    let cur = 0; for (let d = new Date(today0); ; d.setDate(d.getDate() - 1)) { if (per[ymd(d)]) cur++; else if (ymd(d) !== ymd(today0)) break; if (cur > 999) break; }
    let best = 0, run = 0; const days = Object.keys(per).sort();
    days.forEach((k, i) => { run = i && (new Date(k + "T00:00") - new Date(days[i - 1] + "T00:00")) / DAY === 1 ? run + 1 : 1; best = Math.max(best, run); });
    // 18 weeks of days, Sunday-first columns
    const start = new Date(today0); start.setDate(start.getDate() - start.getDay() - 7 * 17);
    const cells = [], months = [];
    for (let w = 0; w < 18; w++) {
      for (let r = 0; r < 7; r++) {
        const d = new Date(start); d.setDate(start.getDate() + w * 7 + r);
        const k = ymd(d), n = per[k]?.n || 0, future = d > today0;
        const lv = n === 0 ? 0 : n < 5 ? 1 : n < 15 ? 2 : n < 30 ? 3 : 4;
        cells.push(`<i class="l${lv}${future ? " fut" : ""}${k === ymd(today0) ? " now" : ""}" style="grid-column:${w + 1};grid-row:${r + 1}" title="${d.toLocaleDateString(undefined, { month: "short", day: "numeric" })}: ${n ? `${n} answered${per[k].n ? `, ${Math.round((100 * per[k].ok) / per[k].n)}% right` : ""}` : "no study"}"></i>`);
        if (r === 0 && d.getDate() <= 7) months.push(`<span style="grid-column:${w + 1}">${d.toLocaleDateString(undefined, { month: "short" })}</span>`);
      }
    }
    // last 8 weeks: questions (bars) and accuracy (line)
    const weeks = Array.from({ length: 8 }, (_, i) => { const s0 = new Date(today0); s0.setDate(s0.getDate() - s0.getDay() - 7 * (7 - i)); return { s0, n: 0, ok: 0 }; });
    L.forEach((e) => { const w = weeks.findLast((x) => e.t >= x.s0.getTime()); if (w && e.t < w.s0.getTime() + 7 * DAY) { w.n++; w.ok += e.ok; } });
    // two charts, one scale each: how much, then how well
    const maxN = Math.max(10, ...weeks.map((w) => w.n)), W = 420, bw = W / 8, md = (w) => w.s0.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const vol = `<svg viewBox="0 0 ${W} 112" class="rv-trend" role="img" aria-label="Questions a week: ${weeks.map((w) => `${md(w)} ${w.n}`).join(", ")}">${weeks.map((w, i) => { const h = (w.n / maxN) * 74; return `<g><title>Week of ${md(w)}: ${w.n} answered</title><rect x="${i * bw}" y="0" width="${bw}" height="112" fill="transparent"/><path class="rv-tb${i === 7 ? " now" : ""}" d="M${i * bw + 9} 92v${-Math.max(h - 4, 0)}q0 -4 4 -4h${bw - 26}q4 0 4 4v${Math.max(h - 4, 0)}z" ${w.n ? "" : 'style="display:none"'}/>${w.n ? `<text x="${i * bw + bw / 2}" y="${86 - h}" text-anchor="middle" class="v">${w.n}</text>` : ""}<text x="${i * bw + bw / 2}" y="108" text-anchor="middle">${i % 2 ? md(w) : ""}</text></g>`; }).join("")}<line x1="0" x2="${W}" y1="92" y2="92" class="rv-ax"/></svg>`;
    const xy = weeks.map((w, i) => (w.n >= 5 ? [i * bw + bw / 2, 78 - (w.ok / w.n) * 62, w] : null)).filter(Boolean);
    const acc = `<svg viewBox="0 0 ${W} 84" class="rv-trend" role="img" aria-label="Percent right each week: ${weeks.map((w) => `${md(w)} ${w.n ? Math.round((100 * w.ok) / w.n) + "%" : "none"}`).join(", ")}"><line x1="0" x2="${W}" y1="78" y2="78" class="rv-ax"/><line x1="0" x2="${W}" y1="${78 - 0.8 * 62}" y2="${78 - 0.8 * 62}" class="rv-ax g"/><text x="0" y="${72 - 0.8 * 62}">80%</text>${xy.length > 1 ? `<polyline points="${xy.map((q) => q.slice(0, 2).join(",")).join(" ")}" class="rv-tl"/>` : ""}${xy.map(([x, y, w], i) => `<g><title>Week of ${md(w)}: ${Math.round((100 * w.ok) / w.n)}% right</title><circle cx="${x}" cy="${y}" r="4.5" class="rv-td"/>${i === xy.length - 1 ? `<text x="${x}" y="${y > 40 ? y - 10 : y + 20}" text-anchor="middle" class="v">${Math.round((100 * w.ok) / w.n)}%</text>` : ""}</g>`).join("")}</svg>`;
    const chart = `<h3>Questions a week</h3>${vol}<h3>Percent right</h3>${xy.length ? acc : '<p class="rv-soon">Shows up after five answers in a week.</p>'}`;
    const thisWeek = weeks[7];
    $("streak").innerHTML = `<div class="rv-streak"><div class="rv-cal-box"><div class="rv-cal-h"><strong>${cur}</strong><span>day streak</span><em>Best ${best} · ${Object.keys(per).length} study days</em></div>
        <div class="rv-cal-m">${months.join("")}</div><div class="rv-cal">${cells.join("")}</div>
        <div class="rv-cal-k">Less <i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i> More</div></div>
      <div class="rv-trend-box"><div class="rv-cal-h"><strong>${thisWeek.n}</strong><span>this week</span><em>${thisWeek.n ? `${Math.round((100 * thisWeek.ok) / thisWeek.n)}% right` : "Nothing yet this week"}</em></div>${chart}</div></div>`;
  }

  // ---- Coverage map: lecture × part, shaded by how much you've answered and how well
  const partOf = (q) => {
    const L = CFG.lectures.find((l) => l.id === (q.from.type === "lec" ? q.from.lid : (q.link?.href.match(/(L\d+)\//) || [])[1]));
    const anchor = (q.link?.href.split("#")[1] || "");
    const p = L?.parts?.find((x) => x.anchor === anchor);
    return L && p ? `${L.id}:${p.n}` : null;
  };
  function coverage() {
    const lecs = CFG.lectures.filter((l) => scope === "all" || l.unit === cur), by = {};
    pool.forEach((q) => { const k = partOf(q); if (k) (by[k] ||= []).push(q); });
    if (!lecs.length) { $("cover").innerHTML = '<p class="rv-empty">No lectures in this period yet.</p>'; return; }
    const untouched = [], mapCols = (n) => (n < 8 ? n : [7, 6, 5].map((c) => [c, (c - (n % c)) % c]).sort((a, b) => a[1] - b[1])[0][0]);  // the column count that leaves the fewest empty cells
    $("cover").innerHTML = `<div class="rv-cov">${lecs.map((l) => `<div class="rv-cov-row"><div class="rv-cov-l"><strong>${l.id}</strong><span>${esc(l.title.replace(/^.*—\s*/, ""))}</span></div><div class="rv-cov-cells" style="--n:${mapCols((l.parts || []).length)}">${(l.parts || []).map((p) => {
      const qs = by[`${l.id}:${p.n}`] || [], ans = qs.filter((q) => status(q) !== "new"), ok = ans.filter((q) => ["right", "fixed"].includes(status(q)));
      const share = qs.length ? ans.length / qs.length : 0, acc = ans.length ? ok.length / ans.length : 0;
      const st = !qs.length ? "none" : !ans.length ? "new" : share >= 0.6 && acc >= 0.8 ? "hi" : acc >= 0.6 ? "mid" : "lo";
      if (qs.length && share < 0.25) untouched.push(...qs);
      return `<button class="rv-cell s-${st}" data-cov="${l.id}:${p.n}" ${qs.length ? "" : "disabled"} title="${esc(p.name)}"><b>Part ${p.n}</b><span>${esc(p.name)}</span>
        <small>${!qs.length ? "No questions yet" : `${ans.length}/${qs.length} answered${ans.length ? ` · ${Math.round(acc * 100)}%` : ""}`}</small><i style="--w:${Math.round(share * 100)}%"></i></button>`;
    }).join("")}</div></div>`).join("")}</div>
      <div class="rv-cov-k"><span><i class="s-new"></i>Not started</span><span><i class="s-lo"></i>Below 60%</span><span><i class="s-mid"></i>Building</span><span><i class="s-hi"></i>Mastered: most of it answered, 80% right</span>
      ${untouched.length ? `<button class="btn small" data-untouched>Practice my untouched parts →</button>` : ""}</div>`;
    $("cover").querySelectorAll("[data-cov]").forEach((b) => b.addEventListener("click", () => {
      const l = CFG.lectures.find((x) => x.id === b.dataset.cov.split(":")[0]), p = l.parts.find((x) => x.n === +b.dataset.cov.split(":")[1]);
      quiz(by[b.dataset.cov] || [], `${l.id} · Part ${p.n}: ${p.name}`);
    }));
    $("cover").querySelector("[data-untouched]")?.addEventListener("click", () => quiz(untouched, "Untouched parts"));
  }

  // ---- Mistake patterns
  const PAIRS = [["Potency vs efficacy", /potenc/i, /efficac/i], ["Agonist vs antagonist", /(^|[^n])agonist/i, /antagonist/i], ["Competitive vs noncompetitive", /\bcompetitive/i, /noncompetitive|irreversible/i],
    ["CYP inhibitor vs inducer", /inhibit/i, /induc/i], ["Pharmacokinetics vs pharmacodynamics", /pharmacokinetic|\bPK\b/, /pharmacodynamic|\bPD\b/], ["Half-life vs clearance", /half-life|t½/i, /clearance/i],
    ["ED₅₀, TD₅₀ and the therapeutic index", /ED₅₀|ED50|effective dose/i, /TD₅₀|TD50|toxic dose|therapeutic index/i], ["Phase I vs Phase II metabolism", /phase I\b/i, /phase II\b/i],
    ["Generic vs brand name", /generic/i, /brand/i], ["Efficacy vs effectiveness", /efficacy/i, /effectiveness/i], ["Absorption vs distribution", /absor/i, /distribut/i]];
  function patterns() {
    const SP = P(), text = (q) => `${q.stem} ${Object.values(q.options || {}).join(" ")} ${q.why || ""}`;
    const missedQs = SP.filter((q) => status(q) === "missed" || status(q) === "fixed");
    const mix = PAIRS.map(([name, a, b]) => { const all = SP.filter((q) => a.test(text(q)) && b.test(text(q))); const miss = all.filter((q) => missedQs.includes(q)); return { name, all, miss }; })
      .filter((r) => r.miss.length).sort((x, y) => y.miss.length - x.miss.length || y.miss.length / y.all.length - x.miss.length / x.all.length).slice(0, 4);
    const kinds = { vignette: ["Patient cases", 0, 0], other: ["Straight recall", 0, 0] };
    SP.forEach((q) => { const s = status(q); if (s === "new") return; const k = q.kind === "vignette" ? "vignette" : "other"; kinds[k][2]++; if (s === "right" || s === "fixed") kinds[k][1]++; });
    const wrong = LOGS().filter((e) => !e.ok && e.s != null && poolByKey().get(e.k) && inScope(poolByKey().get(e.k)));
    const fast = wrong.filter((e) => e.s < 20).length, slow = wrong.filter((e) => e.s > 75).length, mid = wrong.length - fast - slow;
    const kc = Object.values(kinds).filter((k) => k[2] >= 3);
    const kp = (k) => Math.round((100 * k[1]) / k[2]);
    const styleMsg = kc.length === 2 ? (Math.abs(kp(kinds.vignette) - kp(kinds.other)) < 10 ? "About even. Cases aren't the problem."
      : kp(kinds.vignette) < kp(kinds.other) ? "Cases cost you more than facts. Practice reading the stem for the one detail that matters (the drug, the lab, the patient)." : "Facts cost you more than cases. Your reasoning is solid; the review sheet will close the gap.") : "Needs a few more answers of each style.";
    const speedMsg = wrong.length < 5 ? "Needs a few more timed misses to call it." : fast / wrong.length >= 0.4 ? "Most misses come in under 20 seconds: that's rushing. Read the last line of the stem first, then every option."
      : slow / wrong.length >= 0.4 ? "Most misses take over a minute: that's a gap, not carelessness. Study the topic, then retry." : "A mix of quick and slow misses. Nothing systematic.";
    if (!missedQs.length && !wrong.length) { $("pat").innerHTML = '<p class="rv-empty">No misses to learn from yet. Patterns appear once you\'ve gotten a few questions wrong, which is the point of practicing.</p>'; return; }
    $("pat").innerHTML = `<div class="rv-pats">
      <div class="rv-pat"><div class="rv-pat-k">Mix-ups you repeat</div>${mix.length ? mix.map((r, i) => `<div class="rv-mix"><div><strong>${esc(r.name)}</strong><span>missed ${r.miss.length} of ${r.all.length} questions that involve both</span></div><button class="btn ghost small" data-mix="${i}">Drill →</button></div>`).join("")
        : '<p class="rv-pat-msg">No repeated mix-ups so far.</p>'}</div>
      <div class="rv-pat"><div class="rv-pat-k">Question style</div>${Object.values(kinds).map((k) => `<div class="rv-pbar"><span>${k[0]}</span><b><i style="--w:${k[2] ? kp(k) : 0}%;background:${k[2] ? lvlColor(kp(k)) : "var(--hair)"}"></i></b><em>${k[2] ? kp(k) + "%" : "—"}</em></div>`).join("")}<p class="rv-pat-msg">${styleMsg}</p></div>
      <div class="rv-pat"><div class="rv-pat-k">Rushing or gaps</div>${wrong.length ? `<div class="rv-split"><i style="flex:${fast};background:var(--warn)"></i><i style="flex:${mid};background:var(--hair)"></i><i style="flex:${slow};background:var(--bad)"></i></div>
        <div class="rv-split-k"><span>Under 20 s · ${fast}</span><span>Over 75 s · ${slow}</span></div>` : ""}<p class="rv-pat-msg">${speedMsg}</p></div></div>`;
    $("pat").querySelectorAll("[data-mix]").forEach((b) => b.addEventListener("click", () => quiz(mix[+b.dataset.mix].all, `Mix-up: ${mix[+b.dataset.mix].name}`)));
  }
  function insight() {
    byKey = null; model(); const F = forecast(); nextUp(F); goal(); streakView(); coverage(); memory(); patterns();
    $("csv").hidden = !LOGS().length; $("csv").onclick = csv;
  }
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => pool.length && forecast(), 160); });

  load().then(() => (document.readyState === "loading" ? addEventListener("DOMContentLoaded", render) : render()));  // icons come from site.js, which loads after this file
})();
