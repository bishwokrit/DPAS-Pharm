// Sidekick: a NotebookLM-style study assistant that lives in a side panel on each lecture page.
// Free tools run entirely in the browser from this lecture's kb.json (our cited study content).
// Optional AI chat calls Claude with the student's OWN API key, kept only in this browser.
const SDK_URL = new URL("vendor/anthropic-sdk.mjs", import.meta.url).href; // official SDK, bundled by pipeline/build_vendor.mjs
const MODELS = [
  ["claude-opus-5-6", "Claude Opus 5.6 — best answers"],
  ["claude-sonnet-5-5", "Claude Sonnet 5.5 — faster, cheaper"],
  ["claude-haiku-5-5", "Claude Haiku 5.5 — fastest, cheapest"],
];

// the chosen model; a choice saved before a model was replaced moves to the current first one
const getModel = () => { const m = store.get("sk:model", MODELS[0][0]); return MODELS.some(([id]) => id === m) ? m : MODELS[0][0]; };
const effortFor = (model) => (model === "claude-opus-5-6" ? "medium" : "low");

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
  del(k) { try { localStorage.removeItem(k); } catch { /* ignore */ } },
};
// The student's own API key: kept in this browser, or only for this tab if they chose "forget when I close the tab".
const getKey = () => { try { return sessionStorage.getItem("sk:key") || JSON.parse(localStorage.getItem("sk:key") || '""'); } catch { return ""; } };
const setKey = (k, sessionOnly) => {
  try { localStorage.removeItem("sk:key"); sessionStorage.removeItem("sk:key"); if (k) sessionOnly ? sessionStorage.setItem("sk:key", k) : localStorage.setItem("sk:key", JSON.stringify(k)); } catch { /* blocked */ }
};
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
// Citation check: a citation the AI writes must actually appear in the course sources it was given; otherwise it's flagged.
const CITE_RE = /\b(?:(L\d{2})\s*·?\s*)?(S\d{1,3}(?:\s*\(?notes\)?)?|p\.\s?\d{1,4}|SG\s?U\d+-R\d+)/g;
function checkCites(text, source) {
  const norm = (c) => c.replace(/\s+/g, " ").replace(/\(?notes\)?/, "").replace("p.", "p. ").replace(/p\.\s+/, "p. ").trim();
  const bySection = {};
  source.split(/^=== (L\d{2})[^\n]*===$/m).forEach((part, i, arr) => { if (i % 2 === 1) bySection[part] = arr[i + 1] || ""; });
  const bad = new Set();
  for (const m of text.matchAll(CITE_RE)) {
    const c = norm(m[2]), hay = (m[1] && bySection[m[1]]) || source;
    const re = new RegExp(`\\b${c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(" ", "\\s?")}\\b`);
    if (!re.test(hay)) bad.add(m[0]);
  }
  return [...bad];
}
const flagCites = (h, bad) => bad.reduce((acc, b) => acc.split(esc(b)).join(`<span class="cite-bad" title="Not found in the course materials — double-check this">${esc(b)} ⚠</span>`), h);
// markdown links to pages on this site only (paths like syllabus/index.html#calc); anything else stays plain text
const links = (h) => h.replace(/\[([^\]]{1,80})\]\(((?:L\d+|syllabus|drugs|review|exams)[\w\-./#]*|index\.html[\w#\-]*)\)/g, (m, t, u) => `<a href="${(document.documentElement.dataset.root || "") + u}">${t} →</a>`);
const plain = (s) => String(s ?? "").replace(/\*\*/g, "");
const cite = (src) => (src ? `<span class="cite">${esc(src)}</span>` : "");
const tags = (o) => (o.tb ? '<span class="tag tb">TB</span>' : "") + (o.sg ? '<span class="tag sg">SG</span>' : "");
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const goTo = (anchor) => { const el = document.getElementById(anchor); if (el) { el.scrollIntoView({ behavior: "smooth" }); if (matchMedia("(max-width: 760px)").matches) close(); } };

let Anthropic, kb, sourceText = "", panel, body, tab = store.get("sk:tab", "ask");
// Lecture pages get that lecture's Sidekick; every other page gets one built from all lectures + the site map + the course calendar.
const ROOT = document.documentElement.dataset.root || "", GLOBAL = document.documentElement.dataset.sk === "global";

// ---------------------------------------------------------------- search (BM25 over cited chunks)
const STOP = new Set("a an and are as at be by can do does for from has have how i in is it its of on or that the this to was what when which who why will with you your vs versus".split(" "));
const stem = (w) => w.replace(/(ations?|ization|ments?|ness|ically|ical|ally|ing|ed|ies|es|s|ly)$/, "") || w;
// the way students write it → the way the guides write it (applied to both, so either finds the other)
const SAME = [[/\bmaois?\b/gi, "mao inhibitor"], [/\bmonoamine oxidase\b/gi, "mao"], [/\bbenzos?\b/gi, "benzodiazepine"], [/\bTCAs?\b/gi, "tricyclic"], [/\bnarcan\b/gi, "naloxone"], [/\bRLS\b/g, "restless legs"], [/\bPD\b/g, "parkinson disease"], [/\bGAD\b/g, "generalized anxiety"],
  [/\bNMS\b/g, "neuroleptic malignant syndrome"], [/\bEPS\b/g, "extrapyramidal"], [/\bOUD\b/g, "opioid use disorder"], [/\bAUD\b/g, "alcohol use disorder"], [/\bHTN\b|\bhigh blood pressure\b/gi, "hypertension"], [/\bBPH\b/g, "benign prostatic hyperplasia"], [/\bTB\b/g, "tuberculosis"], [/\bOCD\b/g, "obsessive-compulsive"],
  [/\bethanol\b/gi, "alcohol"], [/\bcontracepti(ves?|ons?)\b/gi, "contraception"], [/\bbirth control( pills?)?\b|\bOCPs?\b|\boral contraceptives?\b/gi, "contraception"], [/\bgingival hyperplasia\b|\bgum overgrowth\b/gi, "gingival overgrowth"], [/\brenal\b/gi, "kidney"], [/\bhepatic\b/gi, "liver"], [/\basthma attacks?\b/gi, "acute asthma"], [/\bsuicid(e|al) thoughts\b/gi, "suicidality"], [/\bsleep(ing)? (aid|pill|med)s?\b/gi, "insomnia"]];
const alike = (t) => SAME.reduce((x, [re, to]) => x.replace(re, to), String(t));
const terms = (raw) => { const s = alike(raw); return plain(s).toLowerCase().normalize("NFKC").match(/[a-z0-9₀-₉]+/g)?.filter((w) => !STOP.has(w)).map(stem) || []; };
let index, indexAll = null, allSources = "";
function makeIndex(chunks) {
  const docs = chunks.map((c) => terms(c.text + " " + c.where));
  const df = new Map();
  docs.forEach((d) => new Set(d).forEach((t) => df.set(t, (df.get(t) || 0) + 1)));
  const avg = docs.reduce((n, d) => n + d.length, 0) / Math.max(1, docs.length);
  return { docs, df, avg, N: docs.length, chunks };
}
function buildIndex() { index = makeIndex(kb.chunks.map((c) => ({ ...c, lid: c.lid || kb.lecture }))); }
const search = (q, k = 6, idx = index) => scored(q, idx).slice(0, k).map(([, c]) => c);
function scored(q, idx = index, boost = () => 1) {
  const qt = [...new Set(terms(q))];
  if (!qt.length) return [];
  const { docs, df, avg, N } = idx;
  return docs.map((d, i) => {
    let s = 0;
    for (const t of qt) {
      const tf = d.filter((w) => w === t || (t.length > 3 && w.startsWith(t))).length;
      if (!tf) continue;
      const idf = Math.log(1 + (N - (df.get(t) || 0) + 0.5) / ((df.get(t) || 0) + 0.5));
      s += idf * (tf * 2.2) / (tf + 1.2 * (0.25 + 0.75 * d.length / avg));
    }
    return [s && s * boost(idx.chunks[i]), idx.chunks[i]];
  }).filter(([s]) => s > 0).sort((a, b) => b[0] - a[0]);
}
// Every lecture at once (for cumulative review): loads the other lectures' cited chunks on first use
async function ensureAll() {
  if (GLOBAL) return index;
  if (indexAll) return indexAll;
  const others = await Promise.all((kb.lectures || []).filter((l) => l.id !== kb.lecture).map((l) =>
    fetch(`${ROOT}${l.id}/kb.json${document.documentElement.dataset.v ? "?v=" + document.documentElement.dataset.v : ""}`).then((r) => r.json()).then((k) => ({ k, l })).catch(() => null)));
  const chunks = kb.chunks.map((c) => ({ ...c, lid: kb.lecture }));
  others.filter(Boolean).forEach(({ k }) => k.chunks.forEach((c) => chunks.push({ ...c, lid: k.lecture, where: `${k.lecture} · ${c.where}` })));
  indexAll = makeIndex(chunks);
  return indexAll;
}
async function loadAllSources() {
  if (allSources) return allSources;
  const parts = await Promise.all((kb.lectures || []).map((l) => fetch(`${ROOT}${l.id}/${l.source}${document.documentElement.dataset.v ? "?v=" + document.documentElement.dataset.v : ""}`).then((r) => r.text()).then((t) => `=== ${l.id}: ${l.title} ===\n${t}`).catch(() => "")));
  return (allSources = parts.filter(Boolean).join("\n\n"));
}
const hitLink = (h) => (h.lid && h.lid !== kb.lecture ? `${ROOT}${h.lid}/index.html#${h.anchor}` : `#${h.anchor}`);
function wireGo(root) {
  root.querySelectorAll("[data-go]").forEach((a) => a.addEventListener("click", (e) => {
    if (a.getAttribute("href").startsWith("#")) { e.preventDefault(); goTo(a.dataset.go); }
  }));
}

// ---------------------------------------------------------------- panel shell
const TABS = [["ask", "Ask"], ["notes", "Notes"], ["cards", "Flashcards"], ["quiz", "Quiz"], ["pod", "Podcast"], ["listen", "Listen"], ["map", "Mind map"], ["brief", "Briefing"], ["faq", "FAQ"]]
  .filter(([id]) => !GLOBAL || ["ask", "pod", "cards", "quiz", "brief", "faq"].includes(id));
function mount() {
  panel = document.createElement("aside");
  panel.className = "sk-panel noprint";
  panel.setAttribute("aria-label", "Sidekick study assistant");
  panel.innerHTML = `<div class="sk-head"><div><div class="sk-title">${window.dpasIcon?.("sparkle", 17) || ""} Sidekick</div><div class="small muted">${esc(kb.title)}</div></div>
    <button class="sk-x" aria-label="Close">✕</button></div>
    <div class="sk-tabs" role="tablist">${GROUPS.map(([g, l, ids]) => `<button role="tab" data-group="${g}" data-tab="${ids[0]}">${l}</button>`).join("")}</div>
    <div class="sk-sub" hidden></div>
    <div class="sk-body"></div>`;
  document.body.append(panel);
  body = panel.querySelector(".sk-body");
  panel.querySelector(".sk-x").addEventListener("click", close);
  panel.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => show(b.dataset.tab)));
}
// four groups instead of nine tabs: Ask · Practice · Listen · More
const NAMES = Object.fromEntries(TABS);
const GROUPS = [["ask", "Ask", ["ask"]], ["practice", "Practice", ["quiz", "cards"]], ["listen", "Listen", ["pod", "listen"]], ["more", "More", ["brief", "notes", "map", "faq"]]]
  .map(([g, l, ids]) => [g, l, ids.filter((id) => NAMES[id])]).filter(([, , ids]) => ids.length);
const groupOf = (id) => GROUPS.find(([, , ids]) => ids.includes(id));
function open() { panel.classList.add("open"); document.body.classList.add("sk-on"); store.set("sk:open", true); show(tab); }
function close() { panel.classList.remove("open"); document.body.classList.remove("sk-on"); store.set("sk:open", false); speechSynthesis?.cancel(); }
function show(id, arg) {
  tab = id; store.set("sk:tab", id);
  const grp = groupOf(id);
  if (grp) {
    panel.querySelectorAll(".sk-tabs [data-group]").forEach((b) => b.setAttribute("aria-selected", b.dataset.group === grp[0]));
    const sub = panel.querySelector(".sk-sub");
    sub.hidden = grp[2].length < 2;
    sub.innerHTML = grp[2].map((t) => `<button data-tab="${t}" class="${t === id ? "on" : ""}">${NAMES[t]}</button>`).join("");
    sub.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => show(b.dataset.tab)));
  }
  if (id !== "listen" && id !== "pod") speechSynthesis?.cancel();
  body.classList.toggle("chat", id === "ask");
  ({ ask: askTab, pod: podTab, listen: listenTab, cards: cardsTab, quiz: quizTab, map: mapTab, brief: briefTab, faq: faqTab, notes: notesTab, source: sourceView, explain: explainFree, card: newCard, compare: compareView })[id](arg);
  if (id !== "ask") body.scrollTop = 0;
}

// ---------------------------------------------------------------- Ask: one conversation, with or without AI
// No key: the answer is put together from the cited facts of the study guides (nothing is generated, so nothing can be made up).
// With the student's own key: Claude answers from the same guides. Both share one thread; free turns are never sent to Claude.
const chat = { history: [], busy: false, drugs: [], q: "" };
let scope = GLOBAL ? "all" : store.get("sk:scope", "this");
function toLatest() { const m = [...body.querySelectorAll(".sk-msg.me")].pop(); if (m) body.scrollTo({ top: m.offsetTop - body.offsetTop - 14, behavior: "smooth" }); }
function askTab(prefill) {
  const key = getKey(), fresh = !chat.history.length;
  const sugg = GLOBAL ? ["When is the next quiz?", "What do I need on the final?", "Compare lorazepam and diazepam", "Quiz me"] : ["Quiz me"];
  body.innerHTML = `<div class="sk-ai-line small"><span class="sk-mode${key ? " on" : ""}">${key ? `AI chat on · ${esc(MODELS.find((m) => m[0] === getModel())?.[1].split(" —")[0])}` : "Answers from your study guides"}</span><span><a href="#" data-ai>${key ? "Settings" : "Turn on AI chat"}</a>${fresh ? "" : ' · <a href="#" data-clear>New chat</a>'}</span></div>
    ${!GLOBAL && (kb.lectures || []).length > 1 ? `<div class="sk-scope small"><button data-scope="this" class="${scope === "this" ? "on" : ""}">This lecture</button><button data-scope="all" class="${scope === "all" ? "on" : ""}">All lectures (${kb.lectures.length})</button></div>` : ""}
    <div class="sk-thread" role="log" aria-live="polite">${fresh ? `<div class="sk-msg ai"><strong>What are you working on?</strong><br>${GLOBAL ? "Ask about a drug, a topic, your grade or a due date." : "Ask me anything from this lecture. You can also highlight text in the guide."}${key ? "" : " I answer from your study guides, with the slide or page for every fact."}</div><div class="sk-sugg">${sugg.map((x) => `<button data-sugg>${esc(x)}</button>`).join("")}</div>` : ""}</div>
    <form class="sk-ask"><input name="q" aria-label="Your question" placeholder="${fresh ? (GLOBAL ? "Ask a question…" : "Ask about this lecture…") : "Ask a follow-up…"}" autocomplete="off"><button class="btn">Ask</button></form>`;
  const form = body.querySelector("form");
  body.querySelector("[data-ai]").addEventListener("click", (e) => { e.preventDefault(); aiSettings(); });
  body.querySelector("[data-clear]")?.addEventListener("click", (e) => { e.preventDefault(); if (chat.busy) return; Object.assign(chat, { history: [], drugs: [], q: "" }); askTab(); });
  body.querySelectorAll("[data-scope]").forEach((b) => b.addEventListener("click", () => { if (chat.busy) return; scope = b.dataset.scope; store.set("sk:scope", scope); Object.assign(chat, { history: [], drugs: [], q: "" }); askTab(); }));
  body.querySelectorAll("[data-sugg]").forEach((b) => { b.onclick = () => ask(b.textContent); });
  if (!fresh) { renderThread(); toLatest(); }
  else if (!GLOBAL) allDrugs().then((l) => {  // starters built from the drugs this lecture talks about most
    const text = kb.chunks.map((c) => c.text).join(" "), box = body.querySelector(".sk-sugg"), n = (d) => text.split(d.re).length;
    const [a, b] = l.filter((d) => d.now && d.facts.some((f) => /Mechanism/.test(f.where)) && d.re.test(text)).sort((x, y) => n(y) - n(x));
    if (!box || !a) return;
    box.insertAdjacentHTML("afterbegin", [`How does ${a.name.toLowerCase()} work?`, b && `Compare ${a.name.toLowerCase()} and ${b.name.toLowerCase()}`].filter(Boolean).map((x) => `<button data-sugg>${esc(x)}</button>`).join(""));
    box.querySelectorAll("[data-sugg]").forEach((e) => { e.onclick = () => ask(e.textContent); });
  });
  form.addEventListener("submit", (e) => { e.preventDefault(); const q = form.q.value.trim(); if (!q || chat.busy) return; form.q.value = ""; ask(q); });
  if (prefill) ask(prefill);
  else form.q.focus();
}
function renderThread() {
  const t = body.querySelector(".sk-thread");
  if (!t) return;
  const last = chat.history[chat.history.length - 1];
  t.innerHTML = chat.history.map((m, i) => m.role === "user" ? `<div class="sk-msg me">${esc(m.label || m.content)}</div>`
    : m.quiz ? quizHTML(m, i)
    : m.free ? `<div class="sk-msg ai">${m.html}</div>`
    : `<div class="sk-msg ai">${lines(flagCites(links(md(m.content)), m.bad || []))}${m.bad?.length ? `<div class="cite-warn">⚠ ${m.bad.length} citation${m.bad.length > 1 ? "s" : ""} couldn't be matched to the course materials. Treat ${m.bad.length > 1 ? "those points" : "that point"} as unverified and check the slide or page.</div>` : ""}${m.more || ""}</div>`).join("") +
    (last?.role === "assistant" && !chat.busy ? `<div class="sk-follow">${(last.free ? last.chips || [] : FOLLOW.map(([l]) => l)).map((l) => `<button data-f="${esc(l)}">${esc(l)}</button>`).join("")}</div>` : "");
  t.querySelectorAll("[data-f]").forEach((b) => b.addEventListener("click", () => { const f = !last.free && FOLLOW.find(([l]) => l === b.dataset.f); f ? aiAnswer(f[1], f[0]) : ask(b.dataset.f); }));
  t.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => { const m = chat.history[+b.dataset.m]; m.pick = b.dataset.pick; const y = body.scrollTop; renderThread(); body.scrollTop = y; }));
  const ph = body.querySelector(".sk-ask input"); if (ph && chat.history.length) ph.placeholder = "Ask a follow-up…";
  wireGo(t);
}
async function ask(q) {
  if (chat.busy) return;
  if (getKey()) return aiAnswer(q);
  chat.busy = true;
  chat.history.push({ role: "user", content: q, free: true });
  let turn;
  try { turn = await freeAnswer(q); } catch (e) { console.error("Sidekick:", e); turn = { html: "Something went wrong while I looked that up. Try asking again.", chips: [] }; }
  chat.history.push({ role: "assistant", content: "", free: true, ...turn });
  chat.busy = false;
  renderThread(); toLatest();
}

// Claude's "- " lines become a real list
const lines = (h) => h.split("\n").reduce((o, l) => { const li = l.match(/^\s*[-•*] +(.*)$/); if (li) { if (o.at(-1)?.ul) o.at(-1).ul.push(li[1]); else o.push({ ul: [li[1]] }); } else if (l.trim()) o.push(l); return o; }, []).map((x) => (x.ul ? `<ul>${x.ul.map((i) => `<li>${i}</li>`).join("")}</ul>` : `<p>${x}</p>`)).join("");
// what kind of fact a question asks for → where the guides keep it
const FIELDS = [
  ["Interactions", /interact|combin|taken? with|\bmix|together|\bwith an?\b|\bdrink|alcohol (with|and|while|on)\b/i, /Drug interactions/],
  ["Contraindications", /contraindicat|\bavoid|\bsafe\b|unsafe|should ?n[o’']t|pregnan|who can.?t/i, /Contraindications|cannot forget/],
  ["Side effects", /side.?effect|adverse|toxic|danger|boxed|black.?box|\bcauses?\b|\brisks?\b|reaction|problem/i, /Adverse effects/],
  ["Monitoring", /monitor|\blabs?\b|\blevels?\b|check (for|before|first)|what (do|should) (i|you) check/i, /Monitoring|cannot forget/],
  ["Mechanism", /mechanism|\bmoa\b|how (does|do|is|are) (?!i\b|we\b|you\b)|\bworks?\b/i, /Mechanism of action|How it works/],
  ["Uses", /used? (for|to)|\btreats?\b|treatment|indicat|\buses\b|first.?(line|choice)|(which|what) (drug|med)|best (drug|treatment|choice)|instead|alternative/i, /Indications|Clinical relevance|→ drug|patient\?/],
  ["Kinetics", /half.?life|kinetic|metaboli|onset|duration|excret|absor|clearance|how long/i, /Pharmacokinetics/],
  ["Memory aid", /mnemonic|remember|memor/i, /Mnemonic/],
  ["Exam traps", /\btraps?\b|trick|mistake|confus/i, /Exam traps/],
];
const WHAT = /Class$|Prototype|Key definitions/;
// plain "why…", "how…" and "what is…" questions still point at a kind of fact
const fieldsFor = (p) => { const f = FIELDS.filter(([, re]) => re.test(p)); return f.length ? f : /^\s*(why|how come)\b/i.test(p) ? [["Mechanism", /./, /Mechanism of action|How it works/]] : /\b(what('| i|’)?s|what are|tell me about|define|explain|overview)\b/i.test(p) ? [["What it is", /./, /Class$|Prototype|Key definitions|How it works|Mechanism of action/]] : []; };
const BETTER = /prefer|lowest|safer|instead|first.?(choice|line)|\bfits?\b|starts? with|\bchoose\b/i, WORSE = /alternative|selected|off-label|add-on|adjunct/i;
const ASKS_BEST = /first.?(line|choice)|\bbest\b|prefer|drug of choice|start with/i;
// words that say how to answer, not what about: they never decide whether the guides cover a question
const GENERIC = new Set(terms("affect affects give given take taking taken start started wait long can cant explain tell me about more know give need should could would use uses used instead problem problems cause causes work works mechanism side effect effects adverse interaction interactions contraindication contraindications monitoring monitor drug drugs medication medicine medications list main important best first line choice treat treatment patient patients people get make mean means define difference different compare between mnemonic remember trap traps avoid safe happens happen like then also just really please help understand kinetics whats there any some all most common summary summarize overview quick"));
const NAMED = /[.*+?^${}()|[\]\\]/g;
// drug cards: every fact with its source; this semester's facts replace last semester's in the same section
const SEC = { moa: "Mechanism of action", ind: "Indications", contra: "Contraindications", ae: "Adverse effects", ix: "Drug interactions", pt: "Patient factors", extra: "Good to know" };
let drugList;
const allDrugs = async () => (drugList ||= await fetch(`${ROOT}drugs/cards.json${VER ? "?v=" + VER : ""}`).then((r) => r.json()).then((l) => l.map(([name, aliases, cls, tags, now, facts]) => {
  const abbr = cls.match(/\(([A-Z][A-Za-z0-9-]{2,7})\)/)?.[1], fresh = new Set(facts.filter((f) => f[2].startsWith("P2 ")).map((f) => f[0]));
  return { name, cls, now, abbr, re: new RegExp(`\\b(${[...new Set([name, name.replace(/ \(.*/, ""), ...aliases])].filter((n) => n.length > 2).map((n) => n.replace(NAMED, "\\$&")).join("|")})(?![a-z]{2})`, "i"),
    facts: facts.filter((f) => !f[2].startsWith("P1 ") || !fresh.has(f[0])).map(([sec, text, src, tb]) => ({ text, src: src.replace(/\bP2 /g, "").replace(/\bP1 /g, "Pharm 1 "), tb: !!tb, where: `Drug card · ${SEC[sec] || sec} · ${tags.join(" ")}`, card: name, lid: "", anchor: "" })) };
})).catch(() => { drugList = null; return []; }));
async function findDrugs(q) {
  const at = (d) => q.search(d.re), l = (await allDrugs()).filter((d) => at(d) >= 0).sort((a, b) => at(a) - at(b) || b.name.length - a.name.length);
  return l.filter((d, i) => !l.slice(0, i).some((x) => at(x) === at(d) || x.name.toLowerCase().includes(d.name.toLowerCase()) || (x.re.source === d.re.source))).slice(0, 3);
}
// "which drug for…" also looks at what each card is for; only drugs these lectures teach
const pools = {};
async function pool(idx) {
  const k = scope === "all" ? "all" : "this"; if (pools[k]) return pools[k];
  const text = idx.chunks.map((c) => c.text).join(" ");
  return (pools[k] = makeIndex([...idx.chunks, ...(await allDrugs()).filter((d) => d.now && d.re.test(text)).flatMap((d) => d.facts.filter((f) => /Indications|Mechanism/.test(f.where)).map((f) => ({ ...f, text: `**${d.name}:** ${f.text}`, where: `${f.where} · ${d.cls}` })))]));
}
// table rows read as a line: "Receptor · Triptan: … · Ergot: …" → only the columns the question is about
function rowText(c, words) {
  const seg = c.text.split(" · "); if (seg.length < 2 || !seg.slice(1).every((x) => /^[^:]{2,40}: /.test(x))) return c.text;
  const kv = seg.slice(1).map((x) => [x.slice(0, x.indexOf(": ")), x.slice(x.indexOf(": ") + 2)]).filter(([, v]) => v !== "—" || seg.length === 2);
  const n = kv.map(([k]) => terms(k).filter((w) => words?.includes(w)).length), top = Math.max(0, ...n), cols = top && !/: /.test(seg[0]) ? kv.filter((_, i) => n[i] === top) : kv, head = seg[0].replace(/^[^:]{2,24}: /, "");
  if (kv.length === 1 && head !== seg[0]) return `${seg[0]}. ${kv[0][0]}: ${kv[0][1]}`;  // two columns: keep both headings, or the row loses its meaning
  return cols.length === 1 ? `**${head}:** ${cols[0][1]}` : `**${head}.** ${cols.map(([k, v]) => `${k}: ${v}`).join(". ")}`;
}
const fieldOf = (c) => FIELDS.find(([, , w]) => w.test(c.where))?.[0] || (WHAT.test(c.where) ? "What it is" : "");
const src3 = (s) => { const p = String(s || "").split("; "); return p.length > 3 ? p.slice(0, 3).join("; ") + ` +${p.length - 3}` : s; };
let about = [];  // the words of the question being answered
let lastRow = "";
const rowOf = (h) => { const t = String(h.where).split(" · ").pop(), was = lastRow; lastRow = t; return t !== was && rowText(h, about) !== h.text && !fieldOf(h) ? `<span class="muted">${esc(t)}${/[?]$/.test(t) ? "" : ":"}</span> ` : ""; };
const factHTML = (h, label) => `${label ? `<b class="sk-k">${esc(label)}</b> ` : ""}${tags(h)}${rowOf(h)}${md(rowText(h, about))} ${cite(src3(h.src))}`;
const openLink = (h) => h.card ? `<a class="small" href="${esc(ROOT)}drugs/index.html#${encodeURIComponent(h.card)}">${esc(h.card)}: full drug card →</a>` : `<a class="small" href="${esc(hitLink(h))}" data-go="${esc(h.anchor)}">${h.lid && h.lid !== kb.lecture ? `Read this in ${esc(h.lid)}` : "Read this part"} →</a>`;
function distinct(list, n) {
  const out = [], sets = [];
  for (const c of list) {
    const t = new Set(terms(c.text));
    const twin = sets.findIndex((s) => [...t].filter((w) => s.has(w)).length / Math.min(t.size, s.size) > 0.7);
    if (twin >= 0) { if (c.card && /^\*\*/.test(c.text) && !out[twin].card && !out[twin].text.includes(":")) out[twin] = c; else if (out[twin].card && !c.card && t.size > sets[twin].size * 1.4) { out[twin] = c; sets[twin] = t; } continue; }  // the copy that names its drug, or says more, wins
    out.push(c); sets.push(t); if (out.length === n) break;
  }
  return out;
}
// the best facts for one question. One drug: its own card and every lecture line that names it. No drug: the whole pool.
function facts(p, idx, d, fields, alt) {
  const wants = fields.map(([, , w]) => w), isKind = (c) => wants.some((w) => w.test(c.where)), idf = (w) => Math.log(1 + idx.N / (1 + (idx.df.get(w) || 0)));
  const all = [...new Set(terms(p))].filter((w) => !GENERIC.has(w)), own = d ? all.filter((w) => !d.re.test(w)) : all, sum = own.reduce((n, w) => n + idf(w), 0) || 1;
  const cov = (c, where) => { const t = terms(where ? `${c.text} ${c.where}` : c.text); return own.filter((w) => t.some((x) => x === w || (w.length > 4 && x.startsWith(w)))).reduce((n, w) => n + idf(w), 0) / sum; };
  const best = ASKS_BEST.test(p);
  let out; const wide = (c) => !c.card || /Indications/.test(c.where);
  if (!d) {
    // the lecture that teaches the topic outranks one that mentions it in passing
    const per = {}; own.forEach((w) => { const n = {}; idx.docs.forEach((t, i) => { const l = idx.chunks[i].lid; if (l && t.includes(w)) n[l] = (n[l] || 0) + 1; }); Object.entries(n).forEach(([l, x]) => { per[l] = (per[l] || 0) + x * idf(w); }); });
    const home = Math.max(1, ...Object.values(per));
    out = scored(own.length ? own.join(" ") : p, idx, (c) => (c.lid ? 0.35 + 0.65 * (per[c.lid] || 0) / home : 1) * (isKind(c) ? 1.8 : 1) * (c.tb ? 0.8 : 1) * (c.card ? 0.65 : 1) * (c.text.includes(" · ") ? 0.75 : 1) * ((alt || best) && BETTER.test(c.text) ? 2.5 : 1) * (best && WORSE.test(c.text) ? 0.3 : 1)).slice(0, 80).map(([n, c]) => [n * (0.3 + cov(c, wide(c))), c, cov(c, wide(c))]);
  } else {
    const named = (c) => c.card === d.name || d.re.test(c.text) || (d.abbr && new RegExp(`^\\W*${d.abbr}\\b`).test(c.text));
    out = [...idx.chunks.filter((c) => !c.card && named(c)), ...d.facts].map((c) => {
      const v = cov(c), at = c.text.replace(/\*/g, "").search(d.re);
      return [(isKind(c) ? 5 : 0) + 6 * v + (isKind(c) || v ? (c.card || at === 0 ? 1.5 : 0) - (c.tb ? 0.6 : 0) : 0), c, v];
    }).filter(([n]) => n > 1);
  }
  // when some facts speak to the question's own words, drop the ones that don't
  const most = Math.max(0, ...out.map((x) => x[2]));
  return out.filter((x) => x[2] >= most * 0.6).sort((a, b) => b[0] - a[0]);
}
async function related(q) {
  const idx = scope === "all" ? await ensureAll() : index, hits = distinct(search(q, 10, idx), 4);
  return hits.length ? `<details class="sk-more"><summary>Where this is in your guides</summary><ul>${hits.map((h) => `<li>${factHTML(h)} ${openLink(h)}</li>`).join("")}</ul></details>` : "";
}
const pageLink = (u, t) => `<a href="${esc(ROOT + u)}">${esc(t)} →</a>`;
const day = (d) => new Date(d + "T00:00").toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
// dates, grades and "where is…": answered from the syllabus and the site map
async function courseAnswer(q) {
  const g = GLOBAL ? kb : await fetch(`${ROOT}sidekick.json${VER ? "?v=" + VER : ""}`).then((r) => r.json()).catch(() => null);
  if (!g) return null;
  const course = g.course || "", line = (k) => course.match(new RegExp(`^${k}: (.*)$`, "m"))?.[1] || "";
  if (/\b(grades?|gpa|weights?|percent|syllabus says|pass (the )?(class|course))\b|need on (the|my) (final|midterm|quiz)|get an? [abc]\b/i.test(q)) {
    const fin = (g.pages || []).find((p) => /#final$/.test(p.u)), calc = (g.pages || []).find((p) => /#calc$/.test(p.u));
    return { html: `That depends on your scores so far. Enter them in the calculator and it shows exactly what you need.<ul><li><b class="sk-k">Weights</b> ${esc(line("GRADING"))}</li><li><b class="sk-k">Scale</b> ${esc(line("SCALE"))}</li></ul>${/draft/i.test(line("NOTE")) ? '<p class="small muted">The syllabus still marks these weights as a draft, so check them with the course.</p>' : ""}${[/final/i.test(q) && fin, calc].filter(Boolean).map((p) => pageLink(p.u, p.t)).join("<br>")}`, chips: ["When is the midterm?", "When is the final?"] };
  }
  const asksWhen = /\b(when|what (day|date)|due|deadline|next (quiz|exam|class|test|lecture)|upcoming|coming up)\b/i.test(q);
  if (asksWhen) {
    const now = new Date().toLocaleDateString("en-CA"), kind = /quiz/i.test(q) ? /quiz/i : /midterm/i.test(q) ? /exam — midterm/i : /final/i.test(q) ? /final —/i : /exam|test/i.test(q) ? /(exam|final) —/i : /class|lecture|period/i.test(q) ? /class —/i : null;
    let cal = course.split("\n").filter((l) => /^\d{4}-/.test(l) && (!kind || kind.test(l)));
    const num = q.match(/\b(?:quiz|period)\s*(\d+)/i)?.[1], rest = terms(q).filter((w) => !GENERIC.has(w) && !/^(quiz|exam|class|test|next|due|date|day|midterm|final|lecture|period|upcom|com|\d+)/.test(w));
    if (num) cal = course.split("\n").filter((l) => /^\d{4}-/.test(l) && new RegExp(`\\b${/quiz/i.test(q) ? "Quiz" : "Period"} ${num}\\b(?!\\))`).test(l));
    else if (rest.length) cal = cal.filter((l) => rest.some((w) => terms(l).includes(w)));
    const up = cal.filter((l) => l.slice(0, 10) >= now);
    if (up.length || cal.length) {
      const [d, ...r] = (up[0] || cal[cal.length - 1]).split(": "), left = Math.round((new Date(d + "T00:00") - new Date(now + "T00:00")) / 864e5);
      const what = r.join(": ").replace(/^\w+ — /, "").replace(/ \(note:.*/, "").split(" · ");
      return { html: `<strong>${esc(what[0])}</strong> is on <strong>${day(d)}</strong>${left > 1 ? `, ${left} days from now` : left === 1 ? ", tomorrow" : left === 0 ? ", today" : " (already past)"}.${what[1] ? ` ${esc(what.slice(1).join(", ").replace(/^./, (x) => x.toUpperCase()))}.` : ""}${!num && up[1] ? `<ul>${up.slice(1, 3).map((l) => { const [e, ...x] = l.split(": "); return `<li>Then ${day(e)}: ${esc(x.join(": ").replace(/^\w+ — /, "").replace(/ \(note:.*/, "").split(" · ")[0])}</li>`; }).join("")}</ul>` : "<br>"}${pageLink("syllabus/index.html#schedule", "See the schedule")}`, chips: ["What do I need on the final?", "Quiz me"] };
    }
  }
  if (/\bwhere\b|\bfind\b|\bopen\b|\blink\b|take me to|calculator|show me the/i.test(q)) {
    const qt = new Set(terms(q)), p = (g.pages || []).map((x) => [terms(x.t).filter((w) => qt.has(w)).length, x]).filter(([n]) => n).sort((a, b) => b[0] - a[0]).slice(0, 3).map(([, x]) => x);
    if (p.length) return { html: `${p.length > 1 ? "These look right:" : "Here it is:"}<br>${p.map((x) => pageLink(x.u, x.t)).join("<br>")}`, chips: [] };
  }
  return null;
}
const quizPool = () => kb.quiz.filter((x) => x.options && x.whys);
function quizTurn(q, drugs) {
  const about = terms(`${drugs.map((d) => d.name).join(" ")} ${q}`).filter((w) => !GENERIC.has(w) && w !== "quiz" && w !== "question"), used = new Set(chat.history.filter((m) => m.quiz).map((m) => m.quiz.stem));
  const fits = quizPool().filter((x) => !used.has(x.stem)).map((x) => { const t = new Set(terms(x.stem + " " + Object.values(x.options).join(" ") + " " + x.topic)); return [about.filter((w) => t.has(w)).length, x]; });
  const best = Math.max(0, ...fits.map(([n]) => n)), pick = shuffle(fits.filter(([n]) => n === best))[0]?.[1];
  return pick ? { quiz: pick, chips: ["Another question"] } : { html: "You’ve seen every question I have here. The Practice tab has the full quizzes.", chips: [] };
}
function quizHTML(m, i) {
  const q = m.quiz, done = !!m.pick, ok = m.pick === q.answer;
  return `<div class="sk-msg ai"><div class="small muted">${esc(q.topic)}</div><div>${md(q.stem)}</div><div class="sk-opts">${Object.entries(q.options).map(([k, v]) => `<button data-pick="${k}" data-m="${i}" ${done ? "disabled" : ""} class="${done && k === q.answer ? "ok" : done && k === m.pick ? "no" : ""}"><b>${k}</b><span>${esc(v)}</span></button>`).join("")}</div>${done ? `<div class="sk-verdict"><strong>${ok ? "Right." : `Not quite. It’s ${q.answer}.`}</strong> ${md(q.why)}${!ok && q.whys[m.pick] ? `<br><b class="sk-k">Why not ${m.pick}</b> ${md(q.whys[m.pick])}` : ""}</div>` : ""}</div>`;
}
const AI_HINT = '<p class="small muted">I can only use facts that are in your guides. For a full back-and-forth, turn on AI chat above.</p>';
async function freeAnswer(q) {
  if (/^\s*(hi|hey|hello|yo|thanks|thank you|thx|ok|okay|cool|great)\b[\s!.]*$/i.test(q)) return { html: /than|thx/i.test(q) ? "Anytime. What’s next?" : "Hey! Ask me about a drug, a topic or a due date, or say “quiz me”.", chips: ["Quiz me", "When is the next quiz?"] };
  const idx = scope === "all" ? await ensureAll() : index;
  const named = await findDrugs(q);
  if (q === "Try all lectures") { scope = "all"; store.set("sk:scope", "all"); body.querySelectorAll("[data-scope]").forEach((b) => b.classList.toggle("on", b.dataset.scope === "all")); return freeAnswer(chat.q); }
  if (/\bquiz me\b|another question|ask me (a|one)|test me/i.test(q)) return quizTurn(/another question/i.test(q) ? chat.q : q, named.length ? named : chat.drugs);
  const course = !named.length && await courseAnswer(q);
  if (course) return course;
  // a question with two parts gets two answers
  const parts = q.split(/\?\s+(?=\S)|,?\s+and\s+(?=(?:what|which|how|why|when|who|is|does|do|should|can)\b)/i).map((x) => x.trim()).filter((x) => terms(x).length || FIELDS.some(([, re]) => re.test(x))).slice(0, 3);
  if (!parts.length) return { html: "Tell me a little more: which drug or topic?", chips: ["Quiz me"] };
  lastRow = "";
  const blocks = [], misses = [], seen = [], wide = await pool(idx); let prev = "", used = [];
  for (const p of parts) {
    let d = await findDrugs(p);
    const words = alike(p).match(/[\w’'-]+/g) || [], fields = fieldsFor(p), alt = /instead|alternative|switch|replace/i.test(p);
    // what the question is about, once the "how to answer" words are gone
    const subj = [...new Set(words.filter((w) => !FIELDS.some(([, re]) => re.test(w))).flatMap(terms).filter((w) => !GENERIC.has(w)))];
    // "it", "and in pregnancy?", "side effects?" → the drug we were just talking about
    if (!d.length && (/\b(it|its|they|them|this (drug|one)|that (drug|one))\b/i.test(p) || (fields.length && !subj.length))) d = used.length ? used : chat.drugs;
    about = alt ? [] : terms(`${p} ${d.map((x) => x.name).join(" ")}`);
    if (d.length > 1 && (fields.some(([l]) => /Interactions|Contraindications/.test(l)) || /\b(can|could|ok|okay|safe|take|taking|give|giving|use)\b.*\b(with|and)\b/i.test(p)) && !/\bor\b|\bvs\b|versus|compare/i.test(p)) { blocks.push(pairAnswer(d[0], d[1], idx)); prev = p; continue; }
    if (d.length > 1 && parts.length === 1 && !/^\s*(why|how)\b/i.test(p)) { const c = compareTurn(d.slice(0, 2), idx); if (c) { chat.drugs = d; chat.q = q; return c; } }
    if (d.length) used = d;
    const one = d.length === 1 && !alt ? d[0] : null;
    if (one && fields.every(([l]) => l === "What it is") && words.length < 7 && !subj.some((w) => !terms(one.name).includes(w) && !one.re.test(w))) { blocks.push(overview(one, idx)); prev = p; continue; }  // just a drug's name: the whole picture
    const query = `${p} ${alt ? prev : ""} ${d.length > 1 ? d.map((x) => x.name).join(" ") : ""}`;
    const ranked = facts(query, wide, one, fields, alt).filter(([, c]) => !seen.includes(c.text)), top = ranked[0]?.[0] || 0;
    const keep = distinct(ranked.filter(([s]) => s >= top * (one ? 0.55 : 0.45)).map(([, c]) => c), alt ? 3 : 5);
    const idf = (w) => Math.log(1 + wide.N / (1 + (wide.df.get(w) || 0))), hit = subj.filter((w) => (one && one.re.test(w)) || (one && terms(one.name).includes(w)) || keep.slice(0, 3).some((c) => terms(`${c.text} ${c.where}`).some((x) => x === w || (w.length > 3 && x.startsWith(w)))));
    const cover = subj.length ? hit.reduce((n, w) => n + idf(w), 0) / subj.reduce((n, w) => n + idf(w), 0) : one || alt ? 1 : 0;
    if (!keep.length || cover < 0.5) { misses.push([p, one ? keep.slice(0, 1) : [], one]); prev = p; continue; }
    if (one && keep.length < 2 && /^\s*why\b/i.test(p)) { const m = kindFact(one, /Mechanism of action/, idx); if (m && m !== keep[0]) keep.push(m); }
    keep.forEach((c) => seen.push(c.text));
    // a fact of the kind that was asked for leads; the rest support it
    const asked = (c) => fields.some(([, , w]) => w.test(c.where)), lead = (!alt && !ASKS_BEST.test(p) && keep.find(asked)) || keep[0], rest = keep.filter((c) => c !== lead), kind = fieldOf(lead);
    const note = one && FIELDS.some(([, re]) => re.test(p)) && !asked(lead) ? `<p class="small muted">Your guides don’t list this for ${esc(one.name)} by name. The closest facts:</p>` : "";
    blocks.push(`${parts.length > 1 ? `<div class="sk-part">${esc(p.replace(/[?.]$/, "").replace(/^./, (x) => x.toUpperCase()))}</div>` : ""}${note}<div class="sk-lead">${factHTML(lead, lead.card && lead.text.length < 40 ? kind : "")}</div>${rest.length ? `<ul>${rest.map((c) => `<li>${factHTML(c, fieldOf(c) === kind ? "" : fieldOf(c))}</li>`).join("")}</ul>` : ""}${openLink(lead)}`);
    prev = p;
  }
  chat.drugs = used; chat.q = q;
  const missed = misses.map(([p, near, d]) => `<p>${blocks.length ? `I couldn’t find “${esc(p.replace(/[?.]$/, ""))}” in ${scope === "all" ? "your guides" : "this lecture"}.` : `I couldn’t find that in ${scope === "all" ? "your study guides" : "this lecture’s guide"}. It may be worded differently there, so try a drug name or a simpler phrase.`}</p>${near.length ? `<p class="small muted">The closest thing I have:</p><div>${factHTML(near[0])}</div>${openLink(near[0])}` : d ? openLink({ card: d.name }) : ""}`).join("");
  const one = used.length === 1 && blocks.length ? used[0] : null, done = FIELDS.filter(([, re]) => re.test(q)).map(([l]) => l);
  const chips = one ? [...["Mechanism", "Side effects", "Contraindications", "Interactions"].filter((l) => !done.includes(l) && one.facts.some((c) => FIELDS.find(([x]) => x === l)[2].test(c.where))).slice(0, 3).map((l) => `${one.name}: ${l.toLowerCase()}`), "Quiz me"] : ["Quiz me"];
  if (misses.length && !blocks.length && scope !== "all") chips.unshift("Try all lectures");
  return { html: blocks.join("") + missed + (misses.length ? AI_HINT : ""), chips };
}
// "can I give X with Y": facts from either drug's side that name the other drug or its class
const VAGUE = new Set(terms("inhibitor inhibitors agonist antagonist receptor selective nonselective oral acid short acting long blocker combination medication drug pain anxiety depression acute chronic mood ion stabilizer agent first second generation rescue inhaled other"));
function pairAnswer(a, b, idx) {
  const find = (x, y) => { const cls = terms(y.cls).filter((w) => !VAGUE.has(w) && w.length > 2 && !/^\d/.test(w)); return [...x.facts, ...idx.chunks.filter((c) => c.text.replace(/\*/g, "").search(x.re) === 0 || (x.abbr && new RegExp(`^\\W*${x.abbr}\\b`).test(c.text)))].filter((c) => /interactions|Contraindications/i.test(c.where) && (y.re.test(c.text) || terms(c.text).some((w) => cls.includes(w)))); };
  const hits = distinct([...find(a, b), ...find(b, a)], 4), li = (l) => `<ul>${l.map((c) => `<li>${c.card ? `<b>${esc(c.card)}</b> ` : ""}${factHTML(c)}</li>`).join("")}</ul>`, links = `${openLink({ card: a.name })}<br>${openLink({ card: b.name })}`;
  if (hits.length) return `<strong>${esc(a.name)} with ${esc(b.name)}</strong>${li(hits)}${links}`;
  const each = [a, b].map((d) => kindFact(d, /Drug interactions/, idx)).filter(Boolean), both = each.length === 2 && [["serotonergic medications", /serotonergic/i], ["other depressants", /depressants/i]].find(([, re]) => each.every((c) => re.test(c.text)))?.[0];
  return `<p>I don’t see a line in your guides that names ${esc(a.name)} and ${esc(b.name)} together. That doesn’t mean the pair is safe.${both ? ` Both of their interaction lists mention <strong>${both}</strong>.` : ""}</p>${each.length ? `<p class="small muted">What each one interacts with:</p>${li(each)}` : ""}${links}`;
}
const KINDS = [["Mechanism", /Mechanism of action/], ["Uses", /Indications/], ["Side effects", /Adverse effects/], ["Contraindications", /Contraindications/], ["Interactions", /Drug interactions/], ["Monitoring", /Monitoring/], ["Know", /Patient factors/]];
// one line per kind of fact: the drug's card first, a lecture line that opens with its name if the card has none
const kindFact = (d, re, idx) => d.facts.filter((c) => re.test(c.where)).sort((a, b) => a.tb - b.tb)[0] || idx.chunks.filter((c) => re.test(c.where) && c.text.replace(/\*/g, "").search(d.re) === 0).sort((a, b) => a.text.length - b.text.length)[0];
function overview(d, idx) {
  const rows = KINDS.map(([l, re]) => [l, kindFact(d, re, idx)]).filter(([, c], i, a) => c && distinct([...a.slice(0, i).map((x) => x[1]).filter(Boolean), c], 99).includes(c)), part = idx.chunks.find((c) => c.text.replace(/\*/g, "").search(d.re) === 0 && c.anchor);
  return `<strong>${esc(d.name)}</strong><div>${esc(d.cls)}.</div><ul>${rows.map(([l, c]) => `<li>${factHTML(c, l)}</li>`).join("")}</ul>${part ? openLink(part) + "<br>" : ""}${openLink({ card: d.name })}`;
}
function compareTurn([a, b], idx) {
  const rows = KINDS.map(([l, re]) => [l, kindFact(a, re, idx), kindFact(b, re, idx)]).filter(([, x, y]) => x || y);
  if (!rows.some(([, x]) => x) || !rows.some(([, , y]) => y)) return null;
  const both = distinct(idx.chunks.filter((c) => a.re.test(c.text) && b.re.test(c.text) && c.text.split(" · ").length < 3).sort((x, y) => (/effective longer|unlike|instead|than/i.test(y.text) ? 1 : 0) - (/effective longer|unlike|instead|than/i.test(x.text) ? 1 : 0)), 2);
  const cell = (c, d) => `<div><b>${esc(d.name)}</b> ${c ? factHTML(c) : '<span class="muted">nothing listed</span>'}</div>`;
  return { html: `<strong>${esc(a.name)} or ${esc(b.name)}</strong>${both.length ? `<ul>${both.map((c) => `<li>${factHTML(c)}</li>`).join("")}</ul>` : ""}<div class="sk-vs">${rows.map(([l, x, y]) => `<div><b class="sk-k">${l}</b>${x && y && x.text === y.text ? `<div>Both: ${factHTML(x)}</div>` : cell(x, a) + cell(y, b)}</div>`).join("")}</div>`, chips: [a.name, b.name, "Quiz me"] };
}
async function loadSource() {
  if (!sourceText && kb.source) sourceText = await fetch(kb.source).then((r) => r.text()).catch(() => "");
  return sourceText;
}
const FOLLOW = [
  ["Simpler", "Explain that again more simply, like you're talking to a first-year student. Same facts, same citations."],
  ["Clinical example", "Give a short clinical example (a patient scenario) that shows this — using only drugs and facts from the source, with citations."],
  ["Mnemonic", "Give one memory aid for this. Label it \"Mnemonic (memory aid)\" and do not add any fact that isn't in the source."],
  ["Quiz me", "Ask me one PANCE-style question (options A–E) on this, from the source only. Don't give the answer until I reply."],
];
async function askAI(prompt, label) {
  if (!panel.classList.contains("open")) open();
  if (tab !== "ask") show("ask");
  aiAnswer(prompt, label);
}
async function aiAnswer(q, label) {
  if (chat.busy) return;
  chat.busy = true;
  chat.history.push({ role: "user", content: q, label });
  renderThread();
  const t = body.querySelector(".sk-thread");
  t.querySelector(".sk-follow")?.remove();
  const out = document.createElement("div");
  out.className = "sk-msg ai";
  out.innerHTML = '<span class="shimmer">Thinking…</span><div class="skel-lines" aria-hidden="true"><i></i><i></i><i></i></div>';
  t.append(out); toLatest();
  let text = "";
  try {
    Anthropic ||= (await import(SDK_URL)).default;
    // Only ever the student's own key from this browser, sent straight to Anthropic — no proxy, no shared key.
    const key = getKey();
    if (!/^sk-ant-/.test(key)) throw new Error("No personal API key saved");
    spendGuard();
    const client = new Anthropic({ apiKey: key, authToken: null, baseURL: "https://api.anthropic.com", dangerouslyAllowBrowser: true });
    const source = scope === "all" ? await loadAllSources() : await loadSource();
    const model = getModel();
    const stream = client.beta.messages.stream({
      model,
      max_tokens: 8000,  // room for thinking, which counts toward the limit
      ...(model === "claude-haiku-5-5" ? {} : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" }),
      output_config: { effort: effortFor(model) },
      system: [
        ...(GLOBAL ? [{ type: "text", text: `You are also this study site's guide. When asked where something is, or when a page would help, link it in markdown using these site paths exactly, e.g. [Grade calculator](syllabus/index.html#calc). Use the course calendar for dates and the grading info for grade questions; today is ${new Date().toDateString()}.\nSITE PAGES:\n${(kb.pages || []).map((p) => `- ${p.t}: ${p.u}`).join("\n")}\n\n${kb.course || ""}` }] : []),
        { type: "text", text: "You are Sidekick, a tutor for a physician assistant student in clinical pharmacology who is preparing for course exams and the PANCE and is short on time.\n\nRules:\n- Answer only from the source below. Cite every fact the way the source does, e.g. (S12), (S12 notes), (p. 17), (SG U1-R3). If the source does not cover something, say \"Not covered in materials\", then point to the closest thing it does cover. Never fill a gap from outside knowledge.\n- Talk with the student like a tutor, not a search tool. Answer the question itself: explain and connect the facts, and don't just list or quote matching lines. Use what was said earlier, so \"it\" or \"that one\" means the drug or topic you were discussing. If a question could mean two things, answer the likelier one and say which you took.\n- Lead with the direct answer in one sentence, then short bullets, one idea each. Use **bold** for the single most testable point.\n- Answer every part of the question. Keep each point tight, but never shorten the answer by leaving out something the question needs, above all a boxed warning, contraindication or interaction. If you leave out anything else relevant, end with one line that names it, so the student can ask.\n- An answer is at most 200 words, unless the student asks for more depth.\n- When you're given a maximum word or character count, by the user or in these instructions, aim for about 70% of it, because your replies come out longer than you estimate. When you edit the user's own text or write a piece for a form or application, stay just under the limit instead. A limit given with one request covers only that reply, and one set for the whole conversation holds for later replies until the user asks for something longer. Go over a limit rather than leave out safety information.\n- Explain a mechanism as a chain: target, what changes, the clinical effect, then the adverse effect the same mechanism predicts.\n- For \"X vs Y\" questions, give only the 2 to 4 features that tell them apart, one per bullet.\n- When asked to quiz, ask one PANCE-style question (options A to E) at a time and wait. After the reply, say whether it was right, why the correct option is right, and why the chosen wrong option was tempting, in two or three lines.\n- Plain language, no filler, no praise." },
        { type: "text", text: scope === "all" ? `COURSE SOURCES (every lecture so far):\n\n${source}` : `LECTURE SOURCE (${kb.title}):\n\n${source}`, cache_control: { type: "ephemeral" } },
      ],
      messages: chat.history.filter((m) => !m.free).map(({ role, content }) => ({ role, content })),
    });
    stream.on("text", (d) => { text += d; out.innerHTML = lines(md(text)); });
    const msg = await stream.finalMessage();
    if (msg.stop_reason === "refusal") text = text || "Claude declined to answer this one. Try rephrasing the question.";
    if (msg.stop_reason === "max_tokens") text += "\n\n(Answer cut off — ask me to continue.)";
    chat.history.push({ role: "assistant", content: text, bad: checkCites(text, source), more: label ? "" : await related(q) });
    chat.busy = false;
    renderThread();
  } catch (err) {
    console.error("Sidekick chat:", err);
    chat.history.pop();
    const is = (cls) => Anthropic && err instanceof Anthropic[cls];
    const why = /No personal API key/.test(err?.message) ? "AI chat needs your own Anthropic API key (it starts with sk-ant-). Add it in settings."
      : /SPEND_GUARD_MIN/.test(err?.message) ? "Slow down a little: at most 8 AI questions a minute, to protect your API bill. Try again in a moment."
      : /SPEND_GUARD_DAY/.test(err?.message) ? "Daily safety limit reached (150 AI requests from this browser). It resets over the next 24 hours; it protects your API bill."
      : is("AuthenticationError") ? "Your API key was rejected — check it in settings."
      : is("RateLimitError") ? "Rate limited — wait a moment and try again."
      : /retention/i.test(err?.message) ? RETENTION
      : is("PermissionDeniedError") || is("NotFoundError") ? "This key can't use that model — try another model in settings."
      : is("APIConnectionError") || !Anthropic ? "Couldn't reach Claude — check your connection."
      : `Something went wrong (${esc(err?.message || err)}).`;
    out.innerHTML = `<span style="color:var(--bad)">${why}</span>`;
  } finally {
    chat.busy = false;
  }
}
function aiSettings() {
  body.classList.remove("chat");
  const key = getKey(), model = getModel();
  body.innerHTML = `<h3>AI chat (optional)</h3>
    <p class="small">A real back-and-forth with Claude about your lectures. It answers from the same cited study guides, and says "Not covered in materials" otherwise.</p>
    <div class="callout why small"><div class="label">How it works</div><ul>
      <li>Uses <strong>your own</strong> Anthropic API key (create one at console.anthropic.com → API keys). Any usage is billed to <strong>your</strong> Anthropic account — never to the person who shared this site.</li>
      <li>This site has no key of its own and no server: your key is saved only in this browser and sent only to Anthropic. Nobody else can see or use it, and it gives you no access to anyone else's Claude account.</li>
      <li>API keys are separate from a Claude.ai subscription. Tip: set a monthly spend limit in the Anthropic Console.</li>
      <li>Don't use this on a shared or public computer. Click "Forget key" when done.</li></ul></div>
    <label class="sk-field">API key<input type="password" name="key" placeholder="sk-ant-…" value="${esc(key)}" autocomplete="off"></label>
    <label class="sk-check"><input type="checkbox" name="sess" ${(() => { try { return sessionStorage.getItem("sk:key") ? "checked" : ""; } catch { return ""; } })()}> Forget my key when I close this tab</label>
    <label class="sk-field">Model<select name="model" aria-label="Model">${MODELS.map(([id, l]) => `<option value="${id}" ${id === model ? "selected" : ""}>${l}</option>`).join("")}</select></label>
    <p class="small muted">Opus 5.6 needs an Anthropic account that allows 30-day data retention. If yours doesn’t, pick Sonnet or Haiku.</p>
    <div class="btns"><button class="btn" data-save>Save</button>${key ? '<button class="btn ghost" data-forget>Forget key</button>' : ""}<button class="btn ghost" data-back>Back</button></div>`;
  body.querySelector("[data-save]").addEventListener("click", () => {
    const k = body.querySelector("[name=key]").value.trim();
    if (k && !/^sk-ant-/.test(k)) { alert("That doesn't look like an Anthropic API key (it should start with sk-ant-)."); return; }
    setKey(k, body.querySelector("[name=sess]").checked);
    store.set("sk:model", body.querySelector("[name=model]").value);
    show("ask");
  });
  body.querySelector("[data-forget]")?.addEventListener("click", () => { setKey(""); chat.history = []; show("ask"); });
  body.querySelector("[data-back]").addEventListener("click", () => show("ask"));
}

// ---------------------------------------------------------------- Listen: audio overview read aloud
function script() {
  const lines = [`Audio overview: ${plain(kb.title)}.`, "First, the whole lecture in six sentences."];
  kb.summary.forEach((s) => lines.push(plain(s.text)));
  kb.brief.forEach((b) => {
    if (!b.hy.length) return;
    lines.push(`${b.part.replace("·", ":")}. The high-yield points.`);
    b.hy.forEach((h) => lines.push(plain(h)));
    if (b.traps.length) { lines.push("Watch out for this trap."); lines.push(plain(b.traps[0])); }
  });
  lines.push("That's the overview. Open the flashcards or the quiz to lock it in.");
  return lines;
}
function listenTab() {
  const lines = script(), voices = speechSynthesis?.getVoices().filter((v) => v.lang.startsWith("en")) || [];
  if (!window.speechSynthesis) { body.innerHTML = '<p class="muted">Your browser does not support read-aloud. The script is below.</p>' + lines.map((l) => `<p>${esc(l)}</p>`).join(""); return; }
  body.innerHTML = `<p class="small muted">A spoken walkthrough of the summary and every part's high-yield points (about ${Math.round(lines.join(" ").split(" ").length / 150)} min). Uses your device's voice; nothing leaves your browser.</p>
    <div class="sk-row"><button class="btn" data-play>▶ Play</button><button class="btn ghost" data-stop>■ Stop</button>
    <select data-rate aria-label="Playback speed">${[0.9, 1, 1.15, 1.3, 1.5].map((r) => `<option value="${r}" ${r === store.get("sk:rate", 1.15) ? "selected" : ""}>${r}×</option>`).join("")}</select></div>
    ${voices.length ? `<select data-voice class="sk-voice" aria-label="Voice">${voices.map((v, i) => `<option value="${i}" ${v.name === store.get("sk:voice", "") ? "selected" : ""}>${esc(v.name)}</option>`).join("")}</select>` : ""}
    <div class="sk-script">${lines.map((l, i) => `<p data-line="${i}">${esc(l)}</p>`).join("")}</div>`;
  let i = 0, playing = false;
  const playBtn = body.querySelector("[data-play]");
  const say = () => {
    if (i >= lines.length) { playing = false; playBtn.textContent = "▶ Play"; i = 0; return; }
    body.querySelectorAll("[data-line]").forEach((p) => p.classList.toggle("now", +p.dataset.line === i));
    body.querySelector(`[data-line="${i}"]`).scrollIntoView({ block: "center", behavior: "smooth" });
    const u = new SpeechSynthesisUtterance(lines[i]);
    u.rate = +body.querySelector("[data-rate]").value;
    const v = voices[+body.querySelector("[data-voice]")?.value];
    if (v) u.voice = v;
    u.onend = () => { if (playing) { i++; say(); } };
    speechSynthesis.speak(u);
  };
  playBtn.addEventListener("click", () => {
    if (playing && !speechSynthesis.paused) { speechSynthesis.pause(); playBtn.textContent = "▶ Resume"; return; }
    if (playing) { speechSynthesis.resume(); playBtn.textContent = "❚❚ Pause"; return; }
    playing = true; playBtn.textContent = "❚❚ Pause"; say();
  });
  body.querySelector("[data-stop]").addEventListener("click", () => { playing = false; speechSynthesis.cancel(); i = 0; playBtn.textContent = "▶ Play"; });
  body.querySelector("[data-rate]").addEventListener("change", (e) => store.set("sk:rate", +e.target.value));
  body.querySelector("[data-voice]")?.addEventListener("change", (e) => store.set("sk:voice", voices[+e.target.value].name));
  body.querySelectorAll("[data-line]").forEach((p) => p.addEventListener("click", () => { speechSynthesis.cancel(); i = +p.dataset.line; playing = true; playBtn.textContent = "❚❚ Pause"; say(); }));
}

// ---------------------------------------------------------------- Podcast: plan with the AI, then a two-host episode read aloud
// 1 pick topics/drugs  2 the AI asks a few coaching questions  3 approve an outline  4 the AI writes the episode from the
// course sources only (study guides, which carry the slide and textbook-cited facts)  5 play it with recall pauses.
const HOSTS = { A: "Maya", B: "Dev" };
const POD_SYS = `You produce study podcasts for physician assistant (PA) students in clinical pharmacology.
Rules:
- Use ONLY facts in the SOURCES below (the course's study guides; facts marked TB come from the assigned Katzung textbook pages). No outside knowledge, no internet facts. If something requested isn't covered, say so plainly in the episode ("that isn't covered in our materials yet").
- Audience: PA students preparing for course exams and the PANCE. Prioritize high-yield, testable points, common traps, and clinical reasoning.
- Teach for retention: frequent active-recall questions (pose the question, the listener gets a pause, then the answer), brief recaps, contrasts between look-alike concepts, and an occasional short patient vignette.
- Two hosts: ${HOSTS.A} (lead host, asks sharp questions) and ${HOSTS.B} (clinician-educator, explains). Warm, natural, concise, never fluffy. No sound effects, no music cues.
- Every factual line carries its citation in a separate "src" field (e.g. "L01 S26", "p. 72", "SG U1-R7"), never spoken aloud.
- When you're given a maximum word or character count, by the user or in these instructions, aim for about 70% of it, because your replies come out longer than you estimate. When you edit the user's own text or write a piece for a form or application, stay just under the limit instead. A limit given with one request covers only that reply, and one set for the whole conversation holds for later replies until the user asks for something longer. Go over a limit rather than leave out safety information.`;
const podState = { step: "setup", sel: null, qs: null, answers: {}, outline: null, ep: null };
let podDrugs = null, podParts = null;

const S_ = (props, req = Object.keys(props)) => ({ type: "object", properties: props, required: req, additionalProperties: false });
const POD_SCHEMA = {
  coach: S_({ note: { type: "string" }, questions: { type: "array", items: S_({ q: { type: "string" }, options: { type: "array", items: { type: "string" } } }) } }),
  outline: S_({ title: { type: "string" }, segments: { type: "array", items: S_({ title: { type: "string" }, points: { type: "array", items: { type: "string" } }, recall: { type: "integer" } }) } }),
  episode: S_({ title: { type: "string" }, script: { type: "array", items: S_({ who: { type: "string", enum: ["A", "B"] }, kind: { type: "string", enum: ["talk", "recall", "answer", "vignette"] }, say: { type: "string" }, src: { type: "string" }, pause: { type: "integer" } }) } }),
};
const RETENTION = "Opus 5.6 needs an Anthropic account that allows 30-day data retention, and this one doesn’t. Pick another model in settings.";
// Spend guard for the student's own key: a runaway click or loop can't run up their bill.
// At most 8 AI requests a minute and 150 a day from this browser (counted here, before anything is sent).
const AI_LIMIT = { perMin: 8, perDay: 150 };
function spendGuard() {
  const now = Date.now(), calls = (store.get("sk:calls", []) || []).filter((t) => now - t < 864e5);
  if (calls.filter((t) => now - t < 6e4).length >= AI_LIMIT.perMin) throw new Error("SPEND_GUARD_MIN");
  if (calls.length >= AI_LIMIT.perDay) throw new Error("SPEND_GUARD_DAY");
  calls.push(now); store.set("sk:calls", calls);
}
async function claudeJSON(system, user, maxTokens, onProgress, schema) {
  Anthropic ||= (await import(SDK_URL)).default;
  const key = getKey();
  if (!/^sk-ant-/.test(key)) throw new Error("No personal API key saved");
    spendGuard();
  const client = new Anthropic({ apiKey: key, authToken: null, baseURL: "https://api.anthropic.com", dangerouslyAllowBrowser: true });
  const model = getModel();
  const stream = client.beta.messages.stream({
    model, max_tokens: maxTokens,
    ...(model === "claude-haiku-5-5" ? {} : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" }),
    output_config: { effort: effortFor(model), ...(schema ? { format: { type: "json_schema", schema } } : {}) },  // structured output: matches the schema unless stop_reason says otherwise (checked below)
    system, messages: [{ role: "user", content: user }],
  });
  let text = "";
  stream.on("text", (d) => { text += d; onProgress?.(text); });
  const msg = await stream.finalMessage();
  if (msg.stop_reason === "refusal") throw new Error("Claude declined this request — try different topics.");
  if (msg.stop_reason === "max_tokens") throw new Error("The episode ran too long — pick a shorter length.");
  if (msg.stop_reason === "schema_enforcement_failed") throw new Error("Claude couldn't finish that one properly, so nothing was saved. Try again.");
  try { return JSON.parse(text.match(/\{[\s\S]*\}/)[0]); } catch { throw new Error("Couldn't read the AI's reply — try again."); }
}
async function podSources(scopeAll) {
  scopeAll ||= GLOBAL;
  const src = scopeAll ? await loadAllSources() : `=== ${kb.lecture}: ${kb.title} ===\n${await loadSource()}`;
  return [{ type: "text", text: POD_SYS }, { type: "text", text: `SOURCES:\n\n${src}`, cache_control: { type: "ephemeral" } }];
}
async function podChoices(scopeAll) {
  scopeAll ||= GLOBAL;
  if (!podDrugs) podDrugs = await fetch(`${ROOT}drugs/names.json`).then((r) => r.json()).catch(() => []);
  const lec = scopeAll ? await Promise.all((kb.lectures || []).map((l) => l.id === kb.lecture ? kb : fetch(`${ROOT}${l.id}/kb.json${document.documentElement.dataset.v ? "?v=" + document.documentElement.dataset.v : ""}`).then((r) => r.json()).catch(() => null))) : [kb];
  const parts = lec.filter(Boolean).flatMap((k) => k.brief.map((b) => `${k.lecture} · ${b.part.replace(/^Part \d+ · /, "")}`));
  const text = lec.filter(Boolean).map((k) => JSON.stringify(k.chunks)).join(" ").toLowerCase();
  const drugs = podDrugs.filter((d) => [d.name, ...d.aliases].some((n) => text.includes(n.toLowerCase()))).map((d) => d.name);
  const misses = lec.filter(Boolean).flatMap((k) => { const m = store.get(`miss:${k.lecture}`, []); return k.quiz.filter((q) => m.includes(q.id)).map((q) => q.topic); });
  return { parts, drugs, misses: [...new Set(misses)] };
}
const chipsHTML = (name, list, on = []) => `<div class="pod-chips">${list.map((v) => `<label class="pod-chip"><input type="checkbox" name="${name}" value="${esc(v)}" ${on.includes(v) ? "checked" : ""}><span>${esc(v)}</span></label>`).join("")}</div>`;
const podErr = (e) => /retention/i.test(e?.message) ? RETENTION : /No personal API key/.test(e?.message) ? 'The podcast writer uses your own Anthropic API key. <a href="#" data-keyset>Add it in settings</a>.'
  : /SPEND_GUARD/.test(e?.message) ? "Safety limit reached for now (it protects your API bill). Try again in a minute." : esc(e?.message || e);

async function podTab() {
  const st = podState;
  if (st.step === "play" && st.ep) return podPlayer(st.ep);
  const saved = store.get(`sk:pods`, []);
  if (st.step === "setup") {
    const scopeAll = st.sel?.scopeAll ?? false;
    body.innerHTML = `<div class="pod-hero"><div class="pod-badge">${window.dpasIcon?.("headphones", 24) || ""}</div><div><h3>Make a study podcast</h3><p class="small muted">Two hosts, built only from your course materials. Pick what to cover — the AI will help you sharpen it before writing the episode.</p></div></div>
      <div class="sk-row pod-scope" ${GLOBAL ? "hidden" : ""}><button class="${scopeAll ? "" : "on"}" data-scope="0">This lecture</button><button class="${scopeAll ? "on" : ""}" data-scope="1">All lectures</button></div>
      <div id="pod-choices"><p class="muted small">Loading topics…</p></div>
      ${saved.length ? `<h4>My episodes</h4><div class="pod-saved">${saved.map((e, i) => `<div class="pod-ep"><button data-open="${i}"><strong>${esc(e.title)}</strong><span>${esc(e.when)} · ~${e.minutes} min</span></button><button class="sk-x" data-del="${i}" aria-label="Delete">✕</button></div>`).join("")}</div>` : ""}`;
    body.querySelectorAll("[data-scope]").forEach((b) => b.onclick = () => { st.sel = { ...(st.sel || {}), scopeAll: b.dataset.scope === "1" }; podTab(); });
    body.querySelectorAll("[data-open]").forEach((b) => b.onclick = () => { st.ep = saved[+b.dataset.open]; st.step = "play"; podTab(); });
    body.querySelectorAll("[data-del]").forEach((b) => b.onclick = () => { if (confirm("Delete this episode?")) { saved.splice(+b.dataset.del, 1); store.set("sk:pods", saved); podTab(); } });
    const c = await podChoices(scopeAll), prev = st.sel || {};
    const box = body.querySelector("#pod-choices"); if (!box) return;
    box.innerHTML = `<h4>Topics</h4>${chipsHTML("part", c.parts, prev.parts || [])}
      ${c.drugs.length ? `<h4>Drugs</h4>${chipsHTML("drug", c.drugs, prev.drugs || [])}` : ""}
      <h4>Anything specific?</h4><textarea class="pod-ta" name="extra" rows="2" placeholder="e.g. I keep mixing up potency and efficacy">${esc(prev.extra || "")}</textarea>
      <h4>Length</h4><div class="seg pod-len">${[5, 10, 15].map((m) => `<button data-min="${m}" class="${(prev.minutes || 10) === m ? "on" : ""}">${m} min</button>`).join("")}</div>
      <div class="pod-opts"><label><input type="checkbox" name="vig" ${prev.vig !== false ? "checked" : ""}> Include a few patient vignettes</label>
      <label><input type="checkbox" name="recall" ${prev.recall !== false ? "checked" : ""}> Pause for active-recall questions</label>
      ${c.misses.length ? `<label><input type="checkbox" name="miss" ${prev.miss !== false ? "checked" : ""}> Weave in what I've missed (${c.misses.length} topic${c.misses.length > 1 ? "s" : ""})</label>` : ""}</div>
      <button class="btn pod-go" data-plan>Plan my episode →</button>${getKey() ? "" : '<p class="small muted">Needs your own Anthropic API key — <a href="#" data-keyset>add it in settings</a>. Prefer free? The Listen tab reads this lecture aloud with no key.</p>'}`;
    let minutes = prev.minutes || 10;
    box.querySelectorAll("[data-min]").forEach((b) => b.onclick = () => { minutes = +b.dataset.min; box.querySelectorAll("[data-min]").forEach((x) => x.classList.toggle("on", x === b)); });
    box.querySelectorAll("[data-keyset]").forEach((a) => a.onclick = (e) => { e.preventDefault(); aiSettings(); });
    box.querySelector("[data-plan]").onclick = () => {
      const vals = (n) => [...box.querySelectorAll(`[name=${n}]:checked`)].map((x) => x.value);
      st.sel = { scopeAll, parts: vals("part"), drugs: vals("drug"), extra: box.querySelector("[name=extra]").value.trim(), minutes,
        vig: box.querySelector("[name=vig]").checked, recall: box.querySelector("[name=recall]").checked, miss: box.querySelector("[name=miss]")?.checked ?? false, misses: c.misses };
      if (!st.sel.parts.length && !st.sel.drugs.length && !st.sel.extra) { alert("Pick at least one topic or drug, or describe what you want."); return; }
      st.step = "coach"; st.qs = null; st.answers = {}; podTab();
    };
    return;
  }
  const sel = st.sel, selText = `Requested podcast:
- Topics: ${sel.parts.join("; ") || "(none picked)"}
- Drugs: ${sel.drugs.join(", ") || "(none picked)"}
- Student's note: ${sel.extra || "(none)"}
- Length: at most ${sel.minutes} minutes, pauses included (at most ${sel.minutes * 150} spoken words)
- Vignettes: ${sel.vig ? "yes, a few short ones" : "no"}; active-recall pauses: ${sel.recall ? "yes, often" : "only a couple"}
- Topics this student has missed in self-tests: ${sel.miss && sel.misses.length ? sel.misses.join("; ") : "(not used)"}`;
  if (st.step === "coach") {
    body.innerHTML = `<div class="pod-steps"><span class="done">Topics</span><span class="on">Focus</span><span>Outline</span><span>Episode</span></div><div id="pod-q"><p class="muted shimmer">Thinking about what would help most…</p></div>`;
    try {
      if (!st.qs) { const r = await claudeJSON(await podSources(sel.scopeAll), `${selText}

Before writing anything, coach the student toward the most useful episode. Ask 2 or 3 short questions that clarify what they need (e.g. depth, which comparisons confuse them, exam vs. first-pass learning, which drug details matter most). Each question gets 2-4 suggested answers grounded in the sources. If they picked something the sources don't cover, one question should point that out and offer covered alternatives.
Return JSON: {"note": "one encouraging sentence on their choice", "questions": [{"q": "...", "options": ["...", "..."]}]}`, 8000, null, POD_SCHEMA.coach); if (!r.questions?.length) throw new Error("The AI didn't return questions — try again."); st.qs = r; }
    } catch (e) { body.querySelector("#pod-q").innerHTML = `<p style="color:var(--bad)">${podErr(e)}</p><button class="btn ghost" data-back>← Back</button>`; podWire(); return; }
    const q = st.qs;
    body.querySelector("#pod-q").innerHTML = `<p>${esc(q.note || "")}</p>${q.questions.map((x, i) => `<div class="pod-qq"><div class="pod-qt">${esc(x.q)}</div><div class="pod-chips">${x.options.map((o) => `<label class="pod-chip"><input type="radio" name="q${i}" value="${esc(o)}"><span>${esc(o)}</span></label>`).join("")}</div>
      <input class="pod-other" name="o${i}" placeholder="Or in your own words…"></div>`).join("")}
      <div class="sk-row"><button class="btn ghost" data-back>← Topics</button><button class="btn" data-outline>Build the outline →</button></div>`;
    podWire();
    body.querySelector("[data-outline]").onclick = () => {
      st.answers = Object.fromEntries(q.questions.map((x, i) => [x.q, body.querySelector(`[name=o${i}]`).value.trim() || body.querySelector(`[name=q${i}]:checked`)?.value || "no preference"]));
      st.step = "outline"; st.outline = null; podTab();
    };
    return;
  }
  const answers = Object.entries(st.answers).map(([q, a]) => `- ${q} → ${a}`).join("\n");
  if (st.step === "outline") {
    body.innerHTML = `<div class="pod-steps"><span class="done">Topics</span><span class="done">Focus</span><span class="on">Outline</span><span>Episode</span></div><div id="pod-o"><p class="muted">Drafting an outline…</p></div>`;
    try {
      st.outline ||= await claudeJSON(await podSources(sel.scopeAll), `${selText}
Student's answers to your coaching questions:
${answers || "(none)"}${st.revise ? `\nStudent's change request for the outline: ${st.revise}` : ""}

Propose the episode outline. Return only JSON: {"title": "short episode title", "segments": [{"title": "...", "points": ["high-yield point to cover", "..."], "recall": 1}]} — 3 to 6 segments sized for ${sel.minutes} minutes, an opening hook and a final rapid-fire recall round included.`, 8000, null, POD_SCHEMA.outline);
    } catch (e) { body.querySelector("#pod-o").innerHTML = `<p style="color:var(--bad)">${podErr(e)}</p><button class="btn ghost" data-back>← Back</button>`; podWire(); return; }
    const o = st.outline;
    body.querySelector("#pod-o").innerHTML = `<h3 class="pod-title">${esc(o.title)}</h3><ol class="pod-outline">${o.segments.map((g) => `<li><strong>${esc(g.title)}</strong><ul>${g.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></li>`).join("")}</ol>
      <textarea class="pod-ta" name="rev" rows="2" placeholder="Want changes? e.g. more on CYP inducers, drop the history"></textarea>
      <div class="sk-row"><button class="btn ghost" data-revise>Revise</button><button class="btn" data-write>Create the episode →</button></div>`;
    podWire();
    body.querySelector("[data-revise]").onclick = () => { st.revise = body.querySelector("[name=rev]").value.trim(); if (st.revise) { st.outline = null; podTab(); } };
    body.querySelector("[data-write]").onclick = () => { st.step = "write"; podTab(); };
    return;
  }
  if (st.step === "write") {
    body.innerHTML = `<div class="pod-steps"><span class="done">Topics</span><span class="done">Focus</span><span class="done">Outline</span><span class="on">Episode</span></div>
      <div class="pod-writing"><div class="pod-wave"><i></i><i></i><i></i><i></i><i></i></div><p>Writing your episode from the course materials…</p><p class="small muted" id="pod-n">0 words</p></div>`;
    try {
      const ep = await claudeJSON(await podSources(sel.scopeAll), `${selText}
Coaching answers:
${answers || "(none)"}
Approved outline: ${JSON.stringify(st.outline)}

Write the full episode, at most ${sel.minutes * 150} spoken words. Cover every point in the approved outline: keep each one tight instead of dropping it. Lines alternate naturally between the hosts. Kinds:
- "talk": normal dialogue.
- "recall": a host poses a question to the LISTENER (end with something like "Pause and answer."), with "pause" seconds (5-10) before the answer.
- "answer": the reveal right after a recall line.
- "vignette": a short patient case (age, complaint, drug) that sets up a question.
Open with one short line noting the episode is built from the course study guides and assigned textbook pages. End with a rapid-fire recall round and a one-line takeaway.
Return only JSON: {"title": "...", "script": [{"who": "A"|"B", "kind": "talk"|"recall"|"answer"|"vignette", "say": "spoken text", "src": "citation or empty", "pause": 0}]}`,
        32000, (t) => { const n = body.querySelector("#pod-n"); if (n) n.textContent = `${(t.match(/"say":/g) || []).length} lines written…`; }, POD_SCHEMA.episode);
      // flag any line whose citation isn't in the sources it was written from
      const srcText = sel.scopeAll || GLOBAL ? await loadAllSources() : await loadSource();
      ep.script.forEach((l) => { if (l.src && checkCites(l.src, srcText).length) l.unverified = true; });
      ep.minutes = sel.minutes; ep.when = new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" }); ep.outline = st.outline;
      const saved = store.get("sk:pods", []); saved.unshift(ep); store.set("sk:pods", saved.slice(0, 12));
      st.ep = ep; st.step = "play"; podTab();
    } catch (e) { body.querySelector(".pod-writing").innerHTML = `<p style="color:var(--bad)">${podErr(e)}</p><button class="btn ghost" data-back>← Back to outline</button>`; podWire("outline"); }
  }
}
function podWire(back) {
  body.querySelectorAll("[data-back]").forEach((b) => b.onclick = () => { podState.step = back || (podState.step === "outline" ? "coach" : "setup"); podTab(); });
  body.querySelectorAll("[data-keyset]").forEach((a) => a.onclick = (e) => { e.preventDefault(); aiSettings(); });
}

function podPlayer(ep) {
  const lines = ep.script || [];
  const all = speechSynthesis?.getVoices().filter((v) => v.lang.startsWith("en")) || [];
  // two distinct voices for the hosts (prefer higher-quality local voices)
  const rank = (v) => (/(premium|enhanced|natural|neural|siri)/i.test(v.name) ? 0 : 1) + (v.localService ? 0 : 0.5);
  const sorted = all.slice().sort((a, b) => rank(a) - rank(b));
  const vA = sorted.find((v) => /samantha|ava|allison|susan|zira|female|aria|jenny|libby|sonia/i.test(v.name)) || sorted[0];
  const vB = sorted.find((v) => v !== vA && /daniel|alex|tom|fred|david|guy|ryan|male|aaron|evan|nathan/i.test(v.name)) || sorted.find((v) => v !== vA) || vA;
  body.innerHTML = `<div class="pod-player"><div class="pod-art"><div class="pod-wave"><i></i><i></i><i></i><i></i><i></i></div></div>
    <div><div class="kicker">Episode</div><h3 class="pod-title">${esc(ep.title)}</h3><div class="small muted">${HOSTS.A} & ${HOSTS.B} · ~${ep.minutes} min · from your course materials</div></div></div>
    <div class="pod-prog"><i id="pod-bar"></i></div>
    <div class="pod-ctrl"><button class="sk-x" data-prev aria-label="Back">⏮</button><button class="pod-play" data-play aria-label="Play">▶</button><button class="sk-x" data-next aria-label="Skip">⏭</button>
      <select data-rate aria-label="Playback speed">${[0.9, 1, 1.1, 1.25, 1.5].map((r) => `<option value="${r}" ${r === store.get("sk:podrate", 1.1) ? "selected" : ""}>${r}×</option>`).join("")}</select></div>
    <div class="pod-count" id="pod-count" hidden></div>
    <div class="sk-script pod-script">${lines.map((l, i) => `<p data-line="${i}" class="k-${esc(l.kind)}"><b class="who-${l.who === "B" ? "b" : "a"}">${l.who === "B" ? HOSTS.B : HOSTS.A}</b>${l.kind === "vignette" ? '<span class="pod-tag">Case</span>' : l.kind === "recall" ? '<span class="pod-tag">Recall</span>' : ""} ${esc(l.say)}${l.src ? ` <span class="${l.unverified ? "cite-bad" : "cite"}"${l.unverified ? ' title="Not found in the course materials — double-check"' : ""}>${esc(l.src)}${l.unverified ? " ⚠" : ""}</span>` : ""}</p>`).join("")}</div>
    ${lines.some((l) => l.unverified) ? `<p class="cite-warn">⚠ ${lines.filter((l) => l.unverified).length} line(s) cite something not found in the course materials — treat those points as unverified.</p>` : ""}
    <div class="sk-row"><button class="btn ghost small" data-new>New episode</button><button class="btn ghost small" data-dl>Download transcript</button></div>
    ${window.speechSynthesis ? "" : '<p class="small muted">This browser can\'t read aloud — the transcript is above.</p>'}
    <p class="small muted">Voices come from your device (Apple devices and Chrome have the most natural ones). Nothing is recorded or uploaded.</p>`;
  let i = 0, playing = false, timer = 0;
  const btn = body.querySelector("[data-play]"), bar = body.querySelector("#pod-bar"), cnt = body.querySelector("#pod-count");
  const mark = () => { body.querySelectorAll("[data-line]").forEach((p) => p.classList.toggle("now", +p.dataset.line === i)); body.querySelector(`[data-line="${i}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" }); bar.style.width = `${(100 * i) / Math.max(1, lines.length)}%`; };
  const stop = () => { playing = false; clearInterval(timer); cnt.hidden = true; speechSynthesis?.cancel(); btn.textContent = "▶"; };
  const next = () => { if (!playing) return; i++; say(); };
  function say() {
    clearInterval(timer); cnt.hidden = true;
    if (i >= lines.length) { stop(); i = 0; bar.style.width = "100%"; return; }
    mark();
    const l = lines[i], u = new SpeechSynthesisUtterance(plain(l.say));
    u.voice = l.who === "B" ? vB : vA; if (vA === vB) u.pitch = l.who === "B" ? 0.85 : 1.1;
    u.rate = +body.querySelector("[data-rate]").value;
    u.onend = () => {
      if (!playing) return;
      if (l.kind === "recall" && lines[i + 1]) {  // think-time before the answer
        let n = Math.max(3, Math.min(15, +l.pause || 6));
        cnt.hidden = false; cnt.innerHTML = `<span>Your turn — answer out loud</span><strong>${n}</strong><button class="btn ghost small" data-reveal>Reveal now</button>`;
        cnt.querySelector("[data-reveal]").onclick = () => { clearInterval(timer); next(); };
        timer = setInterval(() => { n--; cnt.querySelector("strong").textContent = n; if (n <= 0) { clearInterval(timer); next(); } }, 1000);
      } else next();
    };
    speechSynthesis.speak(u);
  }
  btn.onclick = () => {
    if (!window.speechSynthesis) return;
    if (playing) { stop(); return; }
    playing = true; btn.textContent = "❚❚"; say();
  };
  body.querySelector("[data-prev]").onclick = () => { speechSynthesis.cancel(); i = Math.max(0, i - 1); if (playing) say(); else mark(); };
  body.querySelector("[data-next]").onclick = () => { speechSynthesis.cancel(); i = Math.min(lines.length - 1, i + 1); if (playing) say(); else mark(); };
  body.querySelector("[data-rate]").onchange = (e) => store.set("sk:podrate", +e.target.value);
  body.querySelectorAll("[data-line]").forEach((p) => p.onclick = () => { speechSynthesis.cancel(); i = +p.dataset.line; playing = true; btn.textContent = "❚❚"; say(); });
  body.querySelector("[data-new]").onclick = () => { stop(); podState.step = "setup"; podState.ep = null; podTab(); };
  body.querySelector("[data-dl]").onclick = () => {
    const txt = `${ep.title}\n\n` + lines.map((l) => `${l.who === "B" ? HOSTS.B : HOSTS.A}: ${l.say}${l.src ? ` [${l.src}]` : ""}`).join("\n\n");
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([txt], { type: "text/plain" })), download: `${ep.title.replace(/[^\w ]+/g, "").slice(0, 60) || "episode"}.txt` });
    document.body.append(a); a.click(); a.remove();
  };
  mark();
}

// ---------------------------------------------------------------- Flashcards: Leitner boxes (spaced repetition)
function allCards() {
  return [...kb.cards.map((c, i) => ({ ...c, id: i })), ...store.get(`sk:mycards:${kb.lecture}`, []).map((c, i) => ({ ...c, id: "m" + i, mine: true }))];
}
function cardsTab() {
  const key = `sk:fc:${kb.lecture}`, boxes = store.get(key, {}), cards = allCards();
  const queue = shuffle(cards.map((c, i) => i)).sort((a, b) => (boxes[cards[a].id] || 1) - (boxes[cards[b].id] || 1));
  let n = 0;
  const counts = () => [1, 2, 3, 4, 5].map((b) => cards.filter((c) => (boxes[c.id] || 1) === b).length);
  const draw = () => {
    const c = cards[queue[n % queue.length]], i = c.id, cs = counts();
    body.innerHTML = `<div class="sk-boxes">${cs.map((k, b) => `<div><strong>${k}</strong><span>${["New", "Learning", "Familiar", "Strong", "Mastered"][b]}</span></div>`).join("")}</div>
      <div class="sk-card" tabindex="0"><div class="sk-face"><div class="small muted">Card ${(n % queue.length) + 1} of ${queue.length} · tap to flip</div><div class="sk-q">${c.mine ? '<span class="tag mine">MINE</span>' : ""}${tags(c)}${md(c.q)}</div></div>
      <div class="sk-face back"><div class="sk-a">${md(c.a)}</div>${cite(c.src)}</div></div>
      <div class="sk-row sk-rate" hidden><button class="btn ghost" data-again>Again</button><button class="btn" data-good>Got it</button></div>
      <p class="small muted">"Again" sends a card back to New; "Got it" moves it up a box. Lower boxes come up first. Saved in this browser.</p>`;
    const card = body.querySelector(".sk-card"), rate = body.querySelector(".sk-rate");
    const flip = () => { card.classList.toggle("flipped"); rate.hidden = !card.classList.contains("flipped"); };
    card.addEventListener("click", flip);
    card.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); } });
    const grade = (up) => { boxes[i] = up ? Math.min(5, (boxes[i] || 1) + 1) : 1; store.set(key, boxes); n++; draw(); };
    body.querySelector("[data-again]").addEventListener("click", () => grade(false));
    body.querySelector("[data-good]").addEventListener("click", () => grade(true));
    card.focus();
  };
  if (!cards.length) { body.innerHTML = '<p class="muted">No flashcards for this lecture yet.</p>'; return; }
  draw();
}

// ---------------------------------------------------------------- Quiz: 10 random questions
function recordQ(q, ok) {  // misses/done are kept per lecture, whichever page you answer from
  const lid = q.lid || kb.lecture, id = q.raw || q.id, key = "miss:" + lid, m = new Set(store.get(key, []));
  ok ? m.delete(id) : m.add(id); store.set(key, [...m]);
  if (ok) store.set("done:" + lid, [...new Set([...store.get("done:" + lid, []), id])]);
}
function quizTab(list) {
  const qs = Array.isArray(list) ? list : shuffle([...kb.quiz]).slice(0, 10);
  let n = 0, score = 0;
  const draw = () => {
    if (n >= qs.length) {
      body.innerHTML = `<div class="sk-done"><div class="sk-score">${score}/${qs.length}</div><p>${score >= 0.8 * qs.length ? "Strong — you're ready for this lecture." : score >= 0.6 * qs.length ? "Close. Review the parts you missed, then go again." : "Worth another pass through the guide first."}</p><button class="btn" data-again>New quiz</button></div>`;
      body.querySelector("[data-again]").addEventListener("click", () => quizTab());
      return;
    }
    const q = qs[n];
    body.innerHTML = `<div class="sk-row small"><span class="muted" style="flex:1">Question ${n + 1} of ${qs.length} · score ${score}</span><a href="#" data-full>⛶ Full screen</a></div><div class="small muted">${esc(q.label)}</div><div class="sk-stem">${md(q.stem)}</div>
      <div class="opts">${Object.entries(q.options).map(([L, t]) => `<button class="opt" data-l="${L}"><span class="L">${L}</span><span>${md(t)}</span></button>`).join("")}</div><div class="sk-why"></div>`;
    body.querySelector("[data-full]").addEventListener("click", (e) => {
      e.preventDefault();
      const key = "miss:" + kb.lecture;
      if (GLOBAL) { window.dpasQuiz?.setup(kb.quiz, { title: "Quiz · all lectures", missed: kb.quiz.filter((x) => store.get("miss:" + x.lid, []).includes(x.raw)).map((x) => x.id), onAnswer: (x, L, ok) => recordQ(x, ok) }); return; }
      window.dpasQuiz?.setup(kb.quiz, { title: "Quiz", missed: store.get(key, []), onAnswer: (x, L, ok) => { const m = new Set(store.get(key, [])); ok ? m.delete(x.id) : m.add(x.id); store.set(key, [...m]); if (ok) store.set("done:" + kb.lecture, [...new Set([...store.get("done:" + kb.lecture, []), x.id])]); } });
    });
    body.querySelectorAll(".opt").forEach((b) => b.addEventListener("click", () => {
      if (body.querySelector(".opt.right")) return;
      const ok = b.dataset.l === q.answer;
      if (ok) score++;
      if (q.id) { recordQ(q, ok); window.dpasLog?.({ ...q, lid: q.lid || kb.lecture }, ok, null); }
      body.querySelectorAll(".opt").forEach((o) => { if (o.dataset.l === q.answer) o.classList.add("right"); });
      if (!ok) b.classList.add("wrong");
      const whys = q.whys ? Object.entries(q.whys).filter(([L]) => L !== q.answer).map(([L, w]) => `<li><strong>${L}.</strong> ${md(w)}</li>`).join("") : "";
      body.querySelector(".sk-why").innerHTML = `<div class="callout clin"><div class="label">${ok ? "Correct" : "Answer: " + q.answer}</div>${md(q.why)}${cite(q.src)}${whys ? `<ul class="why-list">${whys}</ul>` : ""}</div>
        <button class="btn" data-next>${n + 1 < qs.length ? "Next question" : "See score"}</button>`;
      body.querySelector("[data-next]").addEventListener("click", () => { n++; draw(); body.scrollTop = 0; });
    }));
  };
  draw();
}

// ---------------------------------------------------------------- Mind map: lecture → parts → sections → facts
function mapTab() {
  body.innerHTML = `<p class="small muted">Tap a branch to open it. Tap a part name to jump to it in the guide.</p>
    <div class="sk-map"><div class="sk-root">${esc(kb.title)}</div><ul>${kb.tree.map((p) => `<li><details><summary><a href="#${esc(p.anchor)}" data-go="${esc(p.anchor)}">${esc(p.name)}</a></summary>
      <ul>${p.children.map((s) => `<li><details><summary>${esc(s.name)} <span class="muted small">${s.facts.length}</span></summary><ul>${s.facts.map((f) => `<li>${md(f)}</li>`).join("")}</ul></details></li>`).join("")}</ul></details></li>`).join("")}</ul></div>`;
  body.querySelectorAll("[data-go]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); goTo(a.dataset.go); }));
}

// ---------------------------------------------------------------- Briefing doc
function briefTab() {
  const html = `<h3>Briefing: ${esc(kb.title)}</h3><h4>In six sentences</h4><ol>${kb.summary.map((s) => `<li>${md(s.text)}${cite(s.src)}</li>`).join("")}</ol>` +
    kb.brief.map((b) => `<h4>${esc(b.part)}</h4><ul>${b.hy.map((h) => `<li>${md(h)}</li>`).join("")}${b.traps.map((t) => `<li class="trap">⚠ ${md(t)}</li>`).join("")}</ul>`).join("");
  body.innerHTML = `<div class="sk-row"><button class="btn ghost" data-print>Print / save as PDF</button></div><div class="sk-brief">${html}</div>`;
  body.querySelector("[data-print]").addEventListener("click", () => {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<!doctype html><meta charset="utf-8"><title>Briefing</title><style>body{font:14px/1.5 -apple-system,Segoe UI,Roboto,sans-serif;max-width:720px;margin:32px auto;padding:0 16px}.cite{color:#666;font-size:11px;margin-left:4px}h4{margin:18px 0 6px}.trap{color:#a00}</style>${html}`);
    w.document.close(); w.focus(); w.print();
  });
}

// ---------------------------------------------------------------- FAQ: suggested questions → Ask
function faqTab() {
  body.innerHTML = `<p class="small muted">Questions worth being able to answer. Tap one to search your materials${getKey() ? " and ask Claude" : ""}.</p>` +
    kb.faq.map((q, i) => `<button class="sk-faq" data-i="${i}">${esc(q)}</button>`).join("");
  body.querySelectorAll(".sk-faq").forEach((b) => b.addEventListener("click", () => show("ask", kb.faq[+b.dataset.i])));
}


// ---------------------------------------------------------------- highlight toolbar: act on any selected text
// Select text anywhere in the guide → Explain · Source · Quiz me · Card · Save · Copy
const refsOf = (src) => {
  const out = { slides: [], notes: [], pages: [], sg: [] };
  const sg = String(src || "").match(/SG\s*U\d+-[A-Z]\d*/g) || [];
  out.sg = sg.map((x) => x.replace(/SG\s*/, ""));
  const rest = String(src || "").replace(/SG\s*U\d+-[A-Z]\d*/g, "");
  for (const m of rest.matchAll(/S\s*(\d+)(?:\s*[-–]\s*S?\s*(\d+))?(\s*\(notes\))?/g)) {
    for (let n = +m[1]; n <= +(m[2] || m[1]); n++) (m[3] ? out.notes : out.slides).push(n);
  }
  for (const m of rest.matchAll(/pp?\.\s*(\d+)(?:\s*[-–]\s*(\d+))?/g)) out.pages.push(+m[1]);
  out.slides = [...new Set([...out.slides, ...out.notes])];
  return out;
};
function selectionContext() {
  const sel = getSelection();
  if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
  const text = sel.toString().replace(/\s+/g, " ").trim();
  const node = sel.getRangeAt(0).commonAncestorContainer;
  const el = node.nodeType === 1 ? node : node.parentElement;
  if (!text || text.length < 2 || text.length > 1500 || !el || el.closest(".sk-panel, .nav, .sk-sel, input, textarea, .sk-fab")) return null;
  const block = el.closest("li, tr, .callout, figcaption, .stem, .opt, .flow, p, h2, h3, td") || el;
  const section = el.closest("section[id]");
  let src = [...block.querySelectorAll(".cite")].map((c) => c.textContent).join("; ");
  const clone = block.cloneNode(true);
  clone.querySelectorAll(".cite, .tag, .jump").forEach((x) => x.remove());
  const blockText = clone.textContent.replace(/\s+/g, " ").trim();
  let guessed = false;
  if (!src && index) { const hit = search(text + " " + blockText, 1)[0]; if (hit) { src = hit.src; guessed = true; } }
  return { text, blockText: blockText.slice(0, 700), src, guessed, anchor: section?.id || "", where: section?.querySelector("h2")?.textContent || kb?.title, rect: sel.getRangeAt(0).getBoundingClientRect() };
}
let bar, ctx;
function hideBar() { bar?.classList.remove("show"); }
function showBar() {
  if (GLOBAL) return;
  ctx = selectionContext();
  if (!ctx) { hideBar(); return; }
  if (!bar) {
    bar = document.createElement("div");
    bar.className = "sk-sel noprint";
    bar.innerHTML = [["explain", "sparkle", "Explain"], ["source", "pin", "Source"], ["quiz", "help", "Quiz me"], ["compare", "compare", "Compare"], ["card", "card", "Card"], ["save", "highlight", "Save"], ["copy", "copy", "Copy"]]
      .map(([a, i, l]) => `<button data-act="${a}" title="${l}"><span>${window.dpasIcon?.(i, 15) || ""}</span>${l}</button>`).join("");
    bar.addEventListener("mousedown", (e) => e.preventDefault());  // keep the selection while clicking
    bar.addEventListener("click", (e) => { const b = e.target.closest("[data-act]"); if (b && ctx) { const c = ctx; ensureKb().then(() => { if (!c.src) { const hit = search(c.text + " " + c.blockText, 1)[0]; if (hit) { c.src = hit.src; c.guessed = true; } } act(b.dataset.act, c); }); hideBar(); } });
    document.body.append(bar);
  }
  const r = ctx.rect, w = bar.offsetWidth || 420;
  bar.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px";
  bar.style.top = (r.top + scrollY - 52 < scrollY + 60 ? r.bottom + scrollY + 10 : r.top + scrollY - 52) + "px";
  bar.classList.add("show");
}
document.addEventListener("mouseup", () => setTimeout(showBar, 10));
document.addEventListener("keyup", (e) => { if (e.shiftKey) setTimeout(showBar, 10); });
document.addEventListener("touchend", () => setTimeout(showBar, 350));
document.addEventListener("selectionchange", () => { if (getSelection()?.isCollapsed) hideBar(); });

function toast(msg) {
  const t = Object.assign(document.createElement("div"), { className: "sk-toast", textContent: msg });
  document.body.append(t);
  setTimeout(() => t.remove(), 2200);
}
const quote = (c) => `“${c.text.length > 90 ? c.text.slice(0, 88) + "…" : c.text}”`;
function act(a, c) {
  if (a === "copy") {
    navigator.clipboard?.writeText(`${c.text} (${c.src || kb.title})`).then(() => toast("Copied with citation"), () => toast("Couldn't copy"));
    return;
  }
  if (a === "save") { saveNote(c); return; }
  if (a === "compare") {
    if (!cmpA || cmpA.text === c.text) { cmpA = c; getSelection()?.removeAllRanges(); toast(`Comparing “${c.text.slice(0, 30)}” — now highlight the second thing`); return; }
    const pair = { a: cmpA, b: c };
    cmpA = null;
    if (!panel.classList.contains("open")) open();
    show("compare", pair);
    return;
  }
  if (!panel.classList.contains("open")) open();
  const ai = !!getKey();
  const where = `It appears in "${c.where}": "${c.blockText}" (${c.src || "no citation"})`;
  if (a === "explain") {
    if (ai) askAI(`Explain this from the lecture in more depth: why it's true, how it connects to the rest of the lecture, and why it matters clinically. Stay within the source and cite.\n\nHighlighted: "${c.text}"\n${where}`, `Explain ${quote(c)}`);
    else show("explain", c);
  } else if (a === "quiz") {
    if (ai) askAI(`Ask me one PANCE-style question (options A–E) that tests this, from the source only. Don't give the answer until I reply.\n\nHighlighted: "${c.text}"\n${where}`, `Quiz me on ${quote(c)}`);
    else {
      const t = new Set(terms(c.text + " " + c.blockText));
      const scored = kb.quiz.map((q) => [terms(q.stem + " " + Object.values(q.options).join(" ")).filter((w) => t.has(w)).length, q]).filter(([n]) => n >= 2).sort((x, y) => y[0] - x[0]).slice(0, 5).map(([, q]) => q);
      if (scored.length) show("quiz", scored);
      else { show("explain", c); toast("No matching practice questions — turn on AI chat to generate one"); }
    }
  } else if (a === "source") show("source", c);
  else if (a === "card") show("card", c);
}

// Explain without AI: the full fact, its source, and the closest related facts
function explainFree(c) {
  if (!c) { show("ask"); return; }
  const related = search(c.text + " " + c.blockText, 7).filter((h) => !c.blockText.includes(plain(h.text).slice(0, 40))).slice(0, 5);
  body.innerHTML = `<h4>You highlighted</h4><blockquote class="sk-quote">${esc(c.text)}</blockquote>
    <h4>In context</h4><div class="sk-hit"><div class="small muted">${esc(c.where)}</div>${esc(c.blockText)}${cite(c.src)}</div>
    <div class="sk-row"><button class="btn ghost" data-src>See the source →</button></div>
    <h4>Related in this lecture</h4>${related.map((h) => `<div class="sk-hit"><div class="small muted">${esc(h.where)}</div><div>${tags(h)}${md(h.text)}${cite(h.src)}</div><a href="#${esc(h.anchor)}" data-go="${esc(h.anchor)}" class="small">Go to section →</a></div>`).join("") || '<p class="muted">Nothing closely related.</p>'}
    <p class="small muted">Want a real explanation in your own words? <a href="#" data-ai>Turn on AI chat</a>.</p>`;
  body.querySelector("[data-src]").addEventListener("click", () => show("source", c));
  body.querySelector("[data-ai]").addEventListener("click", (e) => { e.preventDefault(); show("ask"); aiSettings(); });
  body.querySelectorAll("[data-go]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); goTo(a.dataset.go); }));
}

// Source: the actual slide image(s), speaker notes, textbook page, study-guide item
function sourceView(c) {
  if (!c) { show("ask"); return; }
  const r = refsOf(c.src);
  const slides = r.slides.slice(0, 4).map((n) => {
    const s = kb.slides[n] || {};
    return `<div class="sk-slide"><div class="small muted">Slide ${n}${s.title ? " · " + esc(s.title) : ""}</div>
      ${s.img ? `<img src="slides/S${n}.jpg" alt="Lecture slide ${n}" loading="lazy" data-zoom>` : ""}
      ${r.notes.includes(n) && s.notes ? `<div class="sk-notes"><strong>Speaker notes:</strong> ${esc(s.notes)}</div>` : ""}</div>`;
  }).join("");
  const pages = r.pages.map((pg) => `<div class="sk-tb"><div><strong>Katzung p. ${pg}</strong><div class="small muted">${esc(kb.textbook.book)}</div></div>
      <button class="btn" data-page="${pg}">Open my PDF</button><a class="btn ghost" href="${esc(kb.textbook.am)}" target="_blank" rel="noopener">AccessMedicine</a></div>`).join("");
  const sg = r.sg.map((id) => kb.sg[id] ? `<div class="sk-hit"><div class="small muted">Course study guide · ${esc(id)}</div><div><strong>Q:</strong> ${esc(kb.sg[id].question)}</div><div><strong>A:</strong> ${esc(kb.sg[id].answer)}</div></div>` : "").join("");
  body.innerHTML = `<h4>Where this comes from</h4><blockquote class="sk-quote">${esc(c.text)}</blockquote>
    ${c.src ? `<p class="small muted">${c.guessed ? "No citation right here — closest match in the lecture: " : "Cited as: "}${cite(c.src)}</p>` : '<p class="muted">Not covered in materials.</p>'}
    ${slides}${pages}${sg}
    ${kb.deck ? `<p class="small muted">Want the whole deck? <a href="${esc(kb.deck)}">Download the slides (.pptx)</a>.</p>` : ""}`;
  body.querySelectorAll("[data-page]").forEach((b) => b.addEventListener("click", () => window.dpasTextbook?.open(+b.dataset.page, kb.textbook.offset)));
  body.querySelectorAll("[data-zoom]").forEach((img) => img.addEventListener("click", () => {
    const z = Object.assign(document.createElement("div"), { className: "sk-zoom" });
    z.innerHTML = `<img src="${img.src}" alt="">`;
    z.addEventListener("click", () => z.remove());
    document.body.append(z);
  }));
}

// Card: turn the highlight into your own flashcard
function newCard(c) {
  if (!c) { cardsTab(); return; }
  const m = c.blockText.match(/^([^:]{2,60}):\s*(.+)$/);
  const front = m && c.blockText.includes(c.text) ? m[1] : c.text;
  const back = m ? m[2] : c.blockText;
  body.innerHTML = `<h4>New flashcard</h4>
    <label class="sk-field">Front<textarea rows="2" name="q">${esc(front)}</textarea></label>
    <label class="sk-field">Back<textarea rows="4" name="a">${esc(back.replace(/\s*(S\d+.*|p\. \d+.*)$/, ""))}</textarea></label>
    <div class="sk-row"><button class="btn" data-save>Add to my flashcards</button><button class="btn ghost" data-cancel>Cancel</button></div>
    <p class="small muted">It joins this lecture's deck as a <span class="tag mine">MINE</span> card. Saved in this browser.</p>`;
  body.querySelector("[data-save]").addEventListener("click", () => {
    const key = `sk:mycards:${kb.lecture}`, mine = store.get(key, []);
    mine.push({ q: body.querySelector("[name=q]").value.trim(), a: body.querySelector("[name=a]").value.trim(), src: c.src });
    store.set(key, mine); toast("Flashcard added"); cardsTab();
  });
  body.querySelector("[data-cancel]").addEventListener("click", () => cardsTab());
}

// Notes: saved highlights, re-highlighted on the page, with your own comments
const notesKey = () => `sk:notes:${LID}`;
function markOnPage(n) {
  const sec = document.getElementById(n.anchor) || document.body;
  const walk = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT);
  for (let t; (t = walk.nextNode());) {
    const i = t.data.indexOf(n.text);
    if (i >= 0 && !t.parentElement.closest(".hl, .sk-panel")) {
      const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + n.text.length);
      const mk = Object.assign(document.createElement("mark"), { className: "hl" }); mk.dataset.note = n.id;
      r.surroundContents(mk); return mk;
    }
  }
  const blk = [...sec.querySelectorAll("li, td, p, figcaption")].find((b) => b.textContent.replace(/\s+/g, " ").includes(n.text));
  if (blk) { blk.classList.add("hl-block"); blk.dataset.note = n.id; }
  return blk;
}
function saveNote(c) {
  const notes = store.get(notesKey(), []);
  const n = { id: Date.now().toString(36), text: c.text, src: c.src, anchor: c.anchor, where: c.where, note: "" };
  notes.push(n); store.set(notesKey(), notes);
  getSelection()?.removeAllRanges();
  markOnPage(n);
  toast("Saved to Notes");
  if (tab === "notes" && panel.classList.contains("open")) notesTab();
}
function notesTab() {
  const notes = store.get(notesKey(), []);
  if (!notes.length) { body.innerHTML = '<p class="muted">No notes yet. Highlight text in the guide and tap <strong>Save</strong>. Your highlights stay on the page and collect here.</p>'; return; }
  body.innerHTML = `<div class="sk-row"><button class="btn ghost" data-export>Copy all as text</button></div>` + notes.map((n) =>
    `<div class="sk-note" data-id="${n.id}"><div class="small muted">${esc(n.where)}</div><mark class="hl">${esc(n.text)}</mark>${cite(n.src)}
     <textarea rows="2" placeholder="Add your own note…">${esc(n.note)}</textarea>
     <div class="sk-row small"><a href="#" data-jump>Show on page</a><a href="#" data-src>Source</a><a href="#" data-del>Delete</a></div></div>`).join("");
  const upd = (id, f) => { const all = store.get(notesKey(), []); const i = all.findIndex((x) => x.id === id); if (i >= 0) { f(all, i); store.set(notesKey(), all); } };
  body.querySelectorAll(".sk-note").forEach((el) => {
    const id = el.dataset.id, n = notes.find((x) => x.id === id);
    el.querySelector("textarea").addEventListener("input", (e) => upd(id, (all, i) => { all[i].note = e.target.value; }));
    el.querySelector("[data-jump]").addEventListener("click", (e) => { e.preventDefault(); const mk = document.querySelector(`[data-note="${id}"]`); if (mk) { mk.scrollIntoView({ behavior: "smooth", block: "center" }); mk.classList.add("flash"); setTimeout(() => mk.classList.remove("flash"), 1600); } else goTo(n.anchor); });
    el.querySelector("[data-src]").addEventListener("click", (e) => { e.preventDefault(); show("source", { ...n, blockText: n.text }); });
    el.querySelector("[data-del]").addEventListener("click", (e) => {
      e.preventDefault(); upd(id, (all, i) => all.splice(i, 1));
      document.querySelectorAll(`[data-note="${id}"]`).forEach((mk) => { if (mk.tagName === "MARK") mk.replaceWith(...mk.childNodes); else mk.classList.remove("hl-block"); });
      notesTab();
    });
  });
  body.querySelector("[data-export]").addEventListener("click", () => {
    const txt = notes.map((n) => `• ${n.text} (${n.src || n.where})${n.note ? "\n  ↳ " + n.note : ""}`).join("\n");
    navigator.clipboard?.writeText(`${kb.title} — my notes\n\n${txt}`).then(() => toast("Notes copied"));
  });
}

// ---------------------------------------------------------------- citation peek: hover S23 / p. 47 to preview, click for the full source
let tip;
function citeTip(c) {
  const r = refsOf(c.textContent);
  if (!r.slides.length && !r.pages.length && !r.sg.length) return;
  tip ||= Object.assign(document.createElement("div"), { className: "cite-tip noprint" });
  const n = r.slides[0], s = kb.slides[n] || {};
  tip.innerHTML = (n ? `${s.img ? `<img src="slides/S${n}.jpg" alt="">` : ""}<div><strong>Slide ${n}</strong>${s.title ? " · " + esc(s.title) : ""}${r.slides.length > 1 ? `<span class="muted"> +${r.slides.length - 1} more</span>` : ""}</div>` : "") +
    (r.pages.length ? `<div>📖 Katzung p. ${r.pages.join(", ")}</div>` : "") +
    (r.sg.length ? `<div>Study guide ${r.sg.join(", ")}</div>` : "") + '<div class="muted small">Click for the full source</div>';
  document.body.append(tip);
  const b = c.getBoundingClientRect(), w = 280;
  tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2)) + "px";
  tip.style.top = (b.top > 260 ? b.top + scrollY - tip.offsetHeight - 8 : b.bottom + scrollY + 8) + "px";
  tip.classList.add("show");
}
document.addEventListener("mouseover", (e) => { const c = e.target.closest?.(".cite"); if (c && kb) citeTip(c); });
document.addEventListener("mouseout", (e) => { if (e.target.closest?.(".cite")) tip?.classList.remove("show"); });
document.addEventListener("click", (e) => {
  const c = e.target.closest?.(".cite");
  if (!c || !kb || c.closest(".sk-panel")) return;
  const block = c.closest("li, tr, .callout, figcaption, p, td, .q") || c.parentElement;
  const clone = block.cloneNode(true);
  clone.querySelectorAll(".cite, .tag, .jump").forEach((x) => x.remove());
  const text = clone.textContent.replace(/\s+/g, " ").trim().slice(0, 300);
  tip?.classList.remove("show");
  if (!panel.classList.contains("open")) open();
  show("source", { text, blockText: text, src: c.textContent, where: c.closest("section[id]")?.querySelector("h2")?.textContent || kb?.title });
});

// Compare: highlight one thing, then another → side by side from every lecture (and a Claude table if AI is on)
let cmpA = null;
async function compareView(pair) {
  if (!pair) { show("ask"); return; }
  const { a, b } = pair;
  body.innerHTML = '<p class="muted">Gathering facts from every lecture…</p>';
  const idx = await ensureAll();
  const label = (h) => h.where.split(" · ").slice(-1)[0];
  const side = (x) => search(x.text + " " + x.text, 8, idx);
  const A = side(a), B = side(b);
  // use the words that DIFFER between the two (e.g., "competitive" vs "noncompetitive"), so a shared word doesn't match everything
  const ta0 = new Set(terms(a.text)), tb0 = new Set(terms(b.text));
  const ta = [...ta0].filter((w) => !tb0.has(w)), tb = [...tb0].filter((w) => !ta0.has(w));
  const both = idx.chunks.filter((ch) => { const t = new Set(terms(ch.text)); return (ta.length ? ta : [...ta0]).some((w) => t.has(w)) && (tb.length ? tb : [...tb0]).some((w) => t.has(w)); }).slice(0, 6);
  const groups = [...new Set([...A, ...B].map(label))];
  const cell = (hs, g) => hs.filter((h) => label(h) === g).slice(0, 2).map((h) => `<div class="cmp-fact">${tags(h)}${md(h.text)}${cite(h.src)}</div>`).join("") || '<span class="muted small">—</span>';
  body.innerHTML = `<h4>Compare</h4><div class="cmp-head"><span>${esc(a.text.slice(0, 60))}</span><span>vs</span><span>${esc(b.text.slice(0, 60))}</span></div>
    ${getKey() ? '<button class="btn" data-ai-cmp style="margin:6px 0 12px">✦ Build a comparison table with Claude</button>' : '<p class="small muted">Turn on AI chat in Ask for a ready-made comparison table.</p>'}
    ${both.length ? `<h4>Mentioned together</h4>${both.map((h) => `<div class="sk-hit"><div class="small muted">${esc(h.where)}</div>${tags(h)}${md(h.text)}${cite(h.src)} <a href="${esc(hitLink(h))}" data-go="${esc(h.anchor)}" class="small">Open →</a></div>`).join("")}` : ""}
    <h4>Side by side</h4><div class="cmp-table">${groups.map((g) => `<div class="cmp-row"><div class="cmp-label">${esc(g)}</div><div>${cell(A, g)}</div><div>${cell(B, g)}</div></div>`).join("") || '<p class="muted">Not covered in materials.</p>'}</div>`;
  wireGo(body);
  body.querySelector("[data-ai-cmp]")?.addEventListener("click", () => {
    scope = "all"; store.set("sk:scope", "all");
    askAI(`Compare "${a.text}" with "${b.text}" in a compact markdown-free table-like list: one line per feature (definition, mechanism, clinical use, examples, key exam trap), "A: … | B: …", using only the course sources and citing each fact. Say "Not covered in materials" for any gap.`, `Compare “${a.text.slice(0, 30)}” vs “${b.text.slice(0, 30)}”`);
  });
}

// ---------------------------------------------------------------- start
// The button appears right away; the study data (100-200 KB) loads only the first time Sidekick is actually used.
const LID = GLOBAL ? "ALL" : (location.pathname.match(/\/(L\d+)\//) || [])[1] || "";
const HOME = GLOBAL && ROOT === "", VER = document.documentElement.dataset.v || "";
let fab, loading;
function ensureKb() {
  if (kb) return Promise.resolve();
  if (fab) fab.classList.add("busy");
  return (loading ||= fetch(`${GLOBAL ? `${ROOT}sidekick.json` : "kb.json"}${VER ? `?v=${VER}` : ""}`).then((r) => r.json())
    .then((data) => { kb = data; buildIndex(); mount(); }).finally(() => fab?.classList.remove("busy")));
}
async function start(t) {
  try { await ensureKb(); } catch { return; }
  if (t && TABS.some(([id]) => id === t)) tab = t;
  open();
}
fab = document.createElement("button");
fab.className = "sk-fab noprint";
fab.innerHTML = `<span aria-hidden="true">${window.dpasIcon?.("sparkle", 17) || "✦"}</span><b class="sk-fab-l"> Sidekick</b>`;
fab.setAttribute("aria-label", "Sidekick");
fab.title = "Open Sidekick (press /)";
fab.addEventListener("click", () => (panel?.classList.contains("open") ? close() : start()));
document.body.append(fab);
// phones: the button tucks away while you scroll down to read and comes back when you scroll up
if (matchMedia("(max-width: 760px)").matches) {
  let lastY = scrollY;
  addEventListener("scroll", () => { const y = scrollY; if (Math.abs(y - lastY) > 6) { fab.classList.toggle("tuck", y > lastY && y > 200); lastY = y; } }, { passive: true });
}
if (HOME) {  // on the home page the button waits until you scroll past the first screen
  const upd = () => fab.classList.toggle("later", scrollY < innerHeight * 0.6 && !panel?.classList.contains("open"));
  addEventListener("scroll", upd, { passive: true }); upd();
}
document.addEventListener("keydown", (e) => {
  if (document.querySelector(".qm")) return;  // never during a full-screen quiz or timed exam
  if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); start(); }
  if (e.key === "Escape" && panel?.classList.contains("open")) close();
});
const want = new URLSearchParams(location.search).get("sk");  // e.g. ?sk=listen from the home page
if (want) start(want);
else if (store.get("sk:open", false) && !HOME) start();
if (!GLOBAL && LID) store.get(notesKey(), []).forEach(markOnPage);  // your saved highlights, without loading the study data
