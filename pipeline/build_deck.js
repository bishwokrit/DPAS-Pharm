// Turn a lecture's resolved content (work/<LEC>/content.resolved.json) into the study deck.
// Usage: node build_deck.js <content.resolved.json> <out.pptx> <light|dark>
// Every visual choice lives in templates/deck_style.json so all lectures look the same.
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const Fa = require("react-icons/fa");
const { applyTheme } = require("./apply_theme.js");

const [, , contentPath, outPath, themeName = "light"] = process.argv;
const content = JSON.parse(fs.readFileSync(contentPath, "utf8"));
const STYLE = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "templates", "deck_style.json"), "utf8"));
const T = STYLE.themes[themeName];
if (!T) throw new Error(`Unknown theme "${themeName}" — use light or dark`);
const F = { ...STYLE.fonts, bodyPt: 16 }; // three or four sections to a slide instead of two

const W = 13.333, H = 7.5, MX = 0.6;
const TOP = 1.3, BOTTOM = 6.95; // content band
// Must match TEMPLATES in content.py
const TEMPLATES = {
  drug_class: [
    ["overview", "Class", "FaLayerGroup"],
    ["prototype", "Prototype + other drugs named", "FaPills"],
    ["moa", "Mechanism of action", "FaCogs"],
    ["indications", "Indications", "FaCheckCircle"],
    ["adverse", "Adverse effects (boxed warnings first)", "FaExclamationTriangle"],
    ["contra", "Contraindications", "FaBan"],
    ["interactions", "Drug interactions", "FaExchangeAlt"],
    ["pk", "Pharmacokinetics", "FaRoute"],
    ["monitoring", "Monitoring", "FaHeartbeat"],
    ["pearls", "Clinical pearls / \"why\" hook", "FaLightbulb"],
  ],
  concept: [
    ["definitions", "Key definitions", "FaBookOpen"],
    ["how", "How it works", "FaCogs"],
    ["clinical", "Clinical relevance", "FaUserMd"],
    ["examples", "Drugs named as examples", "FaPills"],
    ["traps", "Exam traps", "FaExclamationTriangle"],
  ],
};
const sectionsFor = (c) => TEMPLATES[c.template || "drug_class"];
const unitName = (c) => (c.template === "concept" ? "Topic" : "Drug class");
const allConcept = content.classes.every((c) => c.template === "concept");
const figDir = path.join(path.dirname(contentPath), "figures");
const textbookPending = content.textbook_status !== "included";

// ---------- helpers ----------
const iconCache = {};
async function icon(name, color) {
  const key = name + color;
  if (!iconCache[key]) {
    const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Fa[name], { color: "#" + color, size: 256 }));
    const png = await sharp(Buffer.from(svg)).png().toBuffer();
    iconCache[key] = "image/png;base64," + png.toString("base64");
  }
  return iconCache[key];
}

// Exact word-wrap using real Calibri character widths (from measure.py), so text never
// depends on "shrink to fit" (PowerPoint ignores it until you edit the box).
const WIDTHS = JSON.parse(fs.readFileSync(path.join(path.dirname(contentPath), "char_widths.json"), "utf8"));
function textWidth(str, pt, bold) {
  const table = bold ? WIDTHS.bold : WIDTHS.regular;
  let em = 0;
  for (const ch of str) em += table[ch] ?? 0.6;
  return (em * pt) / 72;
}
// Lines needed for text with **bold** parts, wrapped at word boundaries within widthIn.
function lines(text, widthIn, pt, allBold = false) {
  let total = 0;
  for (const para of String(text).split("\n")) {
    const words = [];
    para.split(/(\*\*[^*]+\*\*)/).forEach((part) => {
      if (!part) return;
      const bold = allBold || (part.startsWith("**") && part.endsWith("**"));
      const clean = bold && part.startsWith("**") ? part.slice(2, -2) : part;
      clean.split(/(?<= )/).forEach((w) => w && words.push({ w, bold }));
    });
    let n = 1, cur = 0;
    for (const { w, bold } of words) {
      const ww = textWidth(w, pt, bold);
      if (cur > 0 && cur + textWidth(w.trimEnd(), pt, bold) > widthIn) { n++; cur = 0; }
      cur += ww;
      while (cur > widthIn) { n++; cur -= widthIn; } // a single word longer than the line
    }
    total += n;
  }
  return total;
}
const lineH = (pt) => (pt * 1.22) / 72;
// Largest font size (maxPt..minPt) that keeps text within maxLines.
function fitPt(text, widthIn, maxPt, minPt, bold, maxLines = 1) {
  for (let pt = maxPt; pt >= minPt; pt--) if (lines(text, widthIn, pt, bold) <= maxLines) return pt;
  return null;
}
function factLine(f) {
  return (f.tb ? "TB  " : "") + (f.sg ? "SG  " : "") + (typeof f === "string" ? f : f.text || "") + "  " + (f.src || "");
}
function bulletsHeight(facts, widthIn, pt) {
  return facts.reduce((h, f) => h + lines(factLine(f), widthIn - 0.3, pt, (String(f.text).match(/\*\*/g) || []).length > 1) * lineH(pt) + 0.12, 0);
}
const plain = (f) => (typeof f === "string" ? f : f.text || "").replace(/\*\*/g, "");

// "**bold**" -> text runs. Bold in content = emphasized in the lecture.
function richRuns(text, base) {
  const runs = [];
  String(text).split(/(\*\*[^*]+\*\*)/).forEach((part) => {
    if (!part) return;
    const bold = part.startsWith("**") && part.endsWith("**");
    runs.push({ text: bold ? part.slice(2, -2) : part, options: { ...base, bold: bold || base.bold } });
  });
  return runs;
}
function tbTag(pt) {
  return { text: " TB ", options: { fontSize: Math.max(10, pt - 4), bold: true, color: T.tbText, highlight: T.tb } };
}
function sgTag(pt) {
  return { text: " SG ", options: { fontSize: Math.max(10, pt - 4), bold: true, color: T.sgText, highlight: T.sg } };
}
function citeRun(src, pt) {
  return { text: `  ${src}`, options: { fontSize: Math.max(10, pt - 5), color: T.muted } };
}
// One bullet paragraph: [TB] text [citation]
function factRuns(f, pt, last) {
  const runs = [];
  if (f.tb) runs.push(tbTag(pt), { text: " ", options: { fontSize: pt } });
  if (f.sg) runs.push(sgTag(pt), { text: " ", options: { fontSize: pt } });
  runs.push(...richRuns(f.text, { fontSize: pt, color: T.text }));
  if (f.src) runs.push(citeRun(f.src, pt));
  runs[0].options = { ...runs[0].options, bullet: { indent: 18 }, paraSpaceAfter: 7 };
  if (!last) runs[runs.length - 1].options.breakLine = true;
  return runs;
}
function factsToRuns(facts, pt) {
  return facts.flatMap((f, i) => factRuns(f, pt, i === facts.length - 1));
}
function notCovered() {
  return [{ text: textbookPending ? "Not covered in slides · textbook pending" : "Not covered in materials", tb: false, src: "", _empty: true }];
}

// ---------- deck ----------
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.theme = { headFontFace: F.head, bodyFontFace: F.body };
pres.title = `${content.lecture.id} ${content.lecture.title}`;
let slideNo = 0;

function base(kicker, title, objectives) {
  const s = pres.addSlide();
  slideNo++;
  s.background = { color: T.bg };
  const titleW = objectives ? W - 2 * MX - 3.3 : W - 2 * MX;
  let kick = kicker ? kicker.toUpperCase() : "";
  const kickPt = kick ? fitPt(kick, titleW, 12, 9, true) || 9 : 12;
  while (kick && lines(kick, titleW, kickPt, true) > 1) kick = kick.slice(0, -2).trimEnd() + "…";
  if (kick) s.addText(kick, { x: MX, y: 0.32, w: titleW, h: 0.3, fontSize: kickPt, bold: true, color: T.accent, charSpacing: 1, margin: 0, isTextBox: true, objectName: "Kicker" });
  // one line from 30pt down to 20pt; otherwise two lines at up to 22pt (box holds both)
  const titlePt = fitPt(title, titleW, 30, 20, true) || fitPt(title, titleW, 22, 16, true, 2) || 16;
  s.addText(title, { x: MX, y: 0.62, w: titleW, h: 0.66, fontSize: titlePt, bold: true, color: T.text, fontFace: F.head, margin: 0, valign: "top", isTextBox: true, objectName: "Title" });
  if (objectives && objectives.length) {
    const chip = "Objectives: " + objectives.join(" · ");
    s.addText(chip, { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.15, x: W - MX - 3.0, y: 0.4, w: 3.0, h: 0.42, fontSize: fitPt(chip, 2.8, 12, 8, true) || 8, bold: true, color: T.chipText, fill: { color: T.chip }, align: "center", valign: "middle", margin: 2, objectName: "Objective chip" });
  }
  s.addText(`${content.lecture.id} · ${content.lecture.title}`, { x: MX, y: 7.02, w: 8, h: 0.3, fontSize: 10, color: T.muted, margin: 0, isTextBox: true, objectName: "Footer" });
  s.addText(String(slideNo), { x: W - MX - 1, y: 7.02, w: 1, h: 0.3, fontSize: 10, color: T.muted, align: "right", margin: 0, isTextBox: true, objectName: "Slide number" });
  return s;
}

async function card(s, { x, y, w, h, label, iconName, color, facts, pt = F.bodyPt }) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: T.card }, line: { color: T.card }, objectName: `${label} card` });
  s.addShape(pres.shapes.OVAL, { x: x + 0.25, y: y + 0.17, w: 0.42, h: 0.42, fill: { color }, line: { color }, objectName: `${label} icon circle` });
  s.addImage({ data: await icon(iconName, "FFFFFF"), x: x + 0.35, y: y + 0.27, w: 0.22, h: 0.22, objectName: `${label} icon` });
  s.addText(label, { x: x + 0.8, y: y + 0.17, w: w - 1.0, h: 0.42, fontSize: 17, bold: true, color, valign: "middle", margin: 0, isTextBox: true, objectName: `${label} heading` });
  const empty = facts.length === 1 && facts[0]._empty;
  s.addText(empty ? [{ text: facts[0].text, options: { fontSize: pt, italic: true, color: T.muted } }] : factsToRuns(facts, pt),
    { x: x + 0.25, y: y + 0.7, w: w - 0.5, h: h - 0.78, valign: "top", margin: 0, isTextBox: true, objectName: `${label} body` });
}

// Split a list into chunks that fit a given height.
function paginate(items, fits) {
  const pages = [];
  let cur = [];
  for (const it of items) {
    if (cur.length && !fits([...cur, it])) { pages.push(cur); cur = []; }
    cur.push(it);
  }
  if (cur.length) pages.push(cur);
  if (pages.length < 2) return pages;
  // even out the split (e.g., 5+5 instead of 8+2) when the evened pages still fit
  const per = Math.ceil(items.length / pages.length);
  const even = [];
  for (let i = 0; i < items.length; i += per) even.push(items.slice(i, i + per));
  return even.length === pages.length && even.every((pg) => fits(pg)) ? even : pages;
}

// ---------- slide builders ----------
async function titleSlide() {
  const s = pres.addSlide();
  slideNo++;
  s.background = { color: T.bg };
  s.addText(content.lecture.id + (content.lecture.date ? ` · ${content.lecture.date}` : ""), { x: MX, y: 1.5, w: 10, h: 0.4, fontSize: 16, bold: true, color: T.accent, margin: 0, isTextBox: true });
  s.addText(content.lecture.title, { x: MX, y: 1.95, w: W - 2 * MX, h: 1.4, fontSize: fitPt(content.lecture.title, W - 2 * MX, 44, 32, true) || fitPt(content.lecture.title, W - 2 * MX, 38, 24, true, 2) || 24, bold: true, color: T.text, fontFace: F.head, margin: 0, valign: "top", isTextBox: true, objectName: "Title" });
  s.addText(`Pharmacology study deck · organized by ${allConcept ? "topic" : "drug class"}`, { x: MX, y: 3.35, w: 10, h: 0.4, fontSize: 18, color: T.muted, margin: 0, isTextBox: true });
  // legend
  const ly = 4.2;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: MX, y: ly, w: W - 2 * MX, h: 2.3, rectRadius: 0.12, fill: { color: T.card }, line: { color: T.card }, objectName: "Legend card" });
  s.addText("How to read this deck", { x: MX + 0.3, y: ly + 0.2, w: 6, h: 0.4, fontSize: 16, bold: true, color: T.text, margin: 0, isTextBox: true });
  const legend = [
    [{ text: " TB ", options: { bold: true, color: T.tbText, highlight: T.tb, fontSize: 14 } }, { text: "  = textbook only. More textbook detail sits in the notes under a slide", options: { fontSize: 14, color: T.text } }],
    [{ text: " SG ", options: { bold: true, color: T.sgText, highlight: T.sg, fontSize: 14 } }, { text: "  = course study guide only (not on the lecture slides)", options: { fontSize: 14, color: T.text } }],
    [{ text: "Bold", options: { bold: true, fontSize: 14, color: T.text } }, { text: " = emphasized on the lecture slides", options: { fontSize: 14, color: T.text } }],
    [{ text: "S12", options: { fontSize: 14, color: T.muted } }, { text: " = lecture slide 12   ·   ", options: { fontSize: 14, color: T.text } }, { text: "p. 245", options: { fontSize: 14, color: T.muted } }, { text: " = textbook page 245   ·   ", options: { fontSize: 14, color: T.text } }, { text: "SG U1-R3", options: { fontSize: 14, color: T.muted } }, { text: " = study guide item", options: { fontSize: 14, color: T.text } }],
  ];
  if (textbookPending) legend.push([{ text: "Textbook not added yet — this deck is built from the slides only.", options: { fontSize: 14, italic: true, color: T.warn } }]);
  const runs = legend.flatMap((row, i) => { row[row.length - 1].options.breakLine = i < legend.length - 1; row[0].options.paraSpaceAfter = 4; return row; });
  s.addText(runs, { x: MX + 0.3, y: ly + 0.6, w: W - 2 * MX - 0.6, h: 1.6, valign: "top", margin: 0, isTextBox: true, objectName: "Legend" });
  if ((content.about || []).length) s.addNotes("About this lecture:\n" + content.about.map((f) => `• ${plain(f)} (${f.src})`).join("\n"));
}

function objectiveCoverage() {
  return content.objectives.map((o) => {
    const classes = content.classes.filter((c) => (c.objectives || []).includes(o.id));
    const facts = classes.reduce((n, c) => n + Object.values(c.sections).flat().length, 0);
    const thin = classes.length === 0 || facts < STYLE.thin_coverage_min_facts || !!o.thin_note;
    return { ...o, classes, thin };
  });
}

async function objectivesSlides() {
  const cov = objectiveCoverage();
  const note = (o) => (o.thin ? "⚠ Thin coverage: " : "") + (o.thin_note ? o.thin_note + " · " : "") + (o.classes.length === content.classes.length ? "Every part" : o.classes.length > 6 ? `${o.classes.length} of the ${content.classes.length} parts` : o.classes.length ? o.classes.map((c) => c.name).join(", ") : "No section covers this");
  const rowH = (o) => Math.max(0.62, lines(o.text, 6.8, 16) * lineH(16) + 0.3, lines(note(o), 3.9, 12) * lineH(12) + 0.25);
  const pages = paginate(cov, (arr) => arr.reduce((h, o) => h + rowH(o) + 0.12, 0) <= BOTTOM - TOP);
  for (const [pi, page] of pages.entries()) {
    const s = base("Start here", "Learning objectives" + (pi ? " (cont.)" : ""));
    let y = TOP;
    for (const o of page) {
      const h = rowH(o);
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: MX, y, w: W - 2 * MX, h, rectRadius: 0.1, fill: { color: o.thin ? T.warnBg : T.card }, line: { color: o.thin ? T.warnBg : T.card }, objectName: `Objective ${o.id}` });
      s.addText(o.id, { x: MX + 0.2, y, w: 0.8, h, fontSize: 16, bold: true, color: T.accent, valign: "middle", margin: 0, isTextBox: true });
      s.addText(richRuns(o.text, { fontSize: 16, color: T.text }), { x: MX + 1.0, y, w: 6.8, h, valign: "middle", margin: 0, isTextBox: true });
      s.addText([{ text: o.thin ? "⚠ Thin coverage\n" : "", options: { bold: true, color: T.warn, fontSize: 12 } }, { text: note(o).replace("⚠ Thin coverage: ", ""), options: { color: T.muted, fontSize: 12 } }],
        { x: MX + 8.0, y, w: W - 2 * MX - 8.2, h, valign: "middle", margin: 0, isTextBox: true });
      y += h + 0.12;
    }
  }
}

async function roadmapSlide() {
  const s = base("Roadmap", allConcept ? "Topics in this lecture" : "Drug classes in this lecture");
  const n = content.classes.length, cols = n > 4 ? 2 : 1;
  const per = Math.ceil(n / cols), colW = (W - 2 * MX - (cols - 1) * 0.4) / cols;
  const rowH = Math.min(1.0, (BOTTOM - TOP - (per - 1) * 0.15) / per);
  content.classes.forEach((c, i) => {
    const x = MX + Math.floor(i / per) * (colW + 0.4), y = TOP + (i % per) * (rowH + 0.15);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: colW, h: rowH, rectRadius: 0.1, fill: { color: T.card }, line: { color: T.card } });
    s.addShape(pres.shapes.OVAL, { x: x + 0.2, y: y + rowH / 2 - 0.25, w: 0.5, h: 0.5, fill: { color: T.accent }, line: { color: T.accent } });
    s.addText(String(i + 1), { x: x + 0.2, y: y + rowH / 2 - 0.25, w: 0.5, h: 0.5, fontSize: 16, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0, isTextBox: true });
    s.addText([{ text: c.name, options: { fontSize: fitPt(c.name, colW - 1.1, 18, 13, true, 2) || 13, bold: true, color: T.text, breakLine: true } }, { text: "Objectives: " + ((c.objectives || []).join(", ") || "—"), options: { fontSize: 12, color: T.muted } }],
      { x: x + 0.9, y, w: colW - 1.1, h: rowH, valign: "middle", margin: 0, isTextBox: true });
  });
}

// Each part opens on what to know cold: its high-yield points. The details follow, and are not repeated afterwards.
async function openerSlide(c, idx) {
  const s = pres.addSlide(), full = W - 2 * MX, hy = c.high_yield || [];
  slideNo++;
  s.background = { color: T.accentDark };
  s.addText(`${unitName(c)} ${idx + 1} of ${content.classes.length}`, { x: MX, y: 0.7, w: 8, h: 0.4, fontSize: 16, bold: true, color: T.onAccentMuted, margin: 0, isTextBox: true });
  const one = fitPt(c.name, full, 40, 28, true), pt = one || fitPt(c.name, full, 34, 22, true, 2) || 22;
  s.addText(c.name, { x: MX, y: 1.1, w: full, h: one ? 0.8 : 1.3, fontSize: pt, bold: true, color: "FFFFFF", fontFace: F.head, margin: 0, valign: "top", isTextBox: true, objectName: "Title" });
  const y = one ? 2.35 : 2.75, room = 6.75 - y - 0.5;
  s.addText("KNOW THIS COLD", { x: MX, y, w: 6, h: 0.35, fontSize: 13, bold: true, charSpacing: 2, color: T.onAccentMuted, margin: 0, isTextBox: true });
  let fpt = 22; while (fpt > 14 && bulletsHeight(hy, full, fpt) + hy.length * 0.08 > room) fpt--;
  const runs = hy.flatMap((f, i) => {
    const out = [...richRuns(f.text, { fontSize: fpt, color: "FFFFFF" }), { text: `  ${f.src || ""}`, options: { fontSize: Math.max(10, fpt - 8), color: T.onAccentMuted } }];
    out[0].options = { ...out[0].options, bullet: { indent: 20 }, paraSpaceAfter: 12 };
    if (i < hy.length - 1) out[out.length - 1].options.breakLine = true;
    return out;
  });
  if (runs.length) s.addText(runs, { x: MX, y: y + 0.45, w: full, h: room, valign: "top", margin: 0, isTextBox: true, objectName: "Know this cold" });
  s.addText(String(slideNo), { x: W - MX - 1, y: 7.02, w: 1, h: 0.3, fontSize: 10, color: T.onAccentMuted, align: "right", margin: 0, isTextBox: true });
}

// Textbook-only extras live in the notes under the slide, so the slide shows what the lecture taught. Safety facts stay on it.
const SAFETY = /boxed|death|fatal|contraindicat|never|avoid|emergenc|life-threat|do not|stop /i;
const inNotes = (f) => f.tb && !SAFETY.test(f.text);
const notesText = (facts) => "Also in the textbook:\n" + facts.map((f) => `• ${plain(f)} (${f.src})`).join("\n");

const CARD_HEAD = 0.78;
const cardH = (facts, w) => CARD_HEAD + bulletsHeight(facts, w - 0.5, F.bodyPt) + (facts.some((f) => (String(f.text).match(/\*\*/g) || []).length > 3) ? 0.28 : 0.12); // bold letters inside words wrap a little early

async function sectionSlides(c) {
  // Each slide takes as many of the next cards as fit, in reading order: either two half-width columns (down the left, then
  // the right) or full-width cards stacked. A section with no facts gets no card.
  const band = BOTTOM - TOP, gap = 0.2;
  const full = W - 2 * MX, half = (full - gap) / 2;
  const all = sectionsFor(c).filter(([key]) => (c.sections[key] || []).length).map(([key, label, ic]) => ({ label, ic, facts: c.sections[key].filter((f) => !inNotes(f)), extra: c.sections[key].filter(inNotes), color: T.section[key] }));
  for (const [mn, label, ic, color] of [[false, "Why it happens", "FaLightbulb", T.why], [true, "Memory aid", "FaBrain", T.mnemonic]]) {
    const facts = (c.hooks || []).filter((x) => (x.kind === "mnemonic") === mn);
    if (facts.length) all.push({ label, ic, facts, extra: [], color, hook: true });
  }
  const secs = all.filter((x) => x.facts.length);
  let noted = 0; // extras of every section up to the last one on this slide, each once
  const addExtras = (s, last) => { const to = last === secs.length - 1 ? all.length : all.indexOf(secs[last]) + 1, ex = all.slice(noted, to).flatMap((x) => x.extra); noted = Math.max(noted, to); if (ex.length) s.addNotes(notesText(ex)); };
  const flow = (from) => { // two columns: each card goes under the shorter one, so a slide fills evenly
    const cols = [[], []], used = [0, 0]; let n = 0;
    for (const x of secs.slice(from)) {
      const h = cardH(x.facts, half), short = used[1] < used[0] ? 1 : 0, col = [short, 1 - short].find((k) => used[k] + h <= band);
      if (col === undefined) break;
      cols[col].push(x); used[col] += h + gap; n++;
    }
    return { cols, n, w: half };
  };
  const stack = (from) => { // one column
    const list = []; let used = 0;
    for (const x of secs.slice(from)) {
      const h = cardH(x.facts, full);
      if (used + h > band) break;
      list.push(x); used += h + gap;
    }
    return { cols: [list, []], n: list.length, w: full };
  };
  for (let i = 0; i < secs.length;) {
    if (i && (c.comparisons || []).length && secs.slice(i).every((x) => x.hook)) return secs.slice(i); // only the "why" cards are left: they go under the table
    const a = flow(i), b = stack(i), pick = a.cols[1].length && a.n >= b.n ? a : b;
    if (!pick.n) { // one very long section: its own full-width slides
      const x = secs[i++], pages = paginate(x.facts, (arr) => cardH(arr, full) <= band);
      for (const [pi, page] of pages.entries()) {
        const s = base(c.name, x.label + (pi ? " (cont.)" : ""));
        if (!pi) addExtras(s, i - 1);
        await card(s, { x: MX, y: TOP, w: full, h: Math.max(cardH(page, full), 2.2), label: x.label + ` (${pi + 1}/${pages.length})`, iconName: x.ic, color: x.color, facts: page });
      }
      continue;
    }
    const shown = secs.slice(i, i + pick.n);
    const s = base(c.name, shown.length < 3 ? shown.map((x) => x.label.replace(/ \(.*\)| \/ .*| \+ .*/, "")).join(" · ") : `${shown[0].label.replace(/ \(.*\)| \/ .*| \+ .*/, "")} to ${shown[shown.length - 1].label.toLowerCase().replace(/ \(.*\)| \/ .*/, "")}`);
    addExtras(s, i + pick.n - 1);
    for (const [ci, list] of pick.cols.entries()) {
      let y = TOP;
      for (const x of list) {
        const h = cardH(x.facts, pick.w);
        await card(s, { x: MX + ci * (half + gap), y, w: pick.w, h, label: x.label, iconName: x.ic, color: x.color, facts: x.facts });
        y += h + gap;
      }
    }
    i += pick.n;
  }
  return [];
}

async function figureSlides(c) {
  for (const fig of c.figures || []) {
    const file = path.join(figDir, fig.image);
    if (!fs.existsSync(file)) throw new Error(`figure not found: ${file}`);
    const meta = await sharp(file).metadata();
    const s = base(c.name, fig.title || "Figure");
    const capH = lines(fig.caption + " " + (fig.src || ""), W - 2 * MX, 16) * lineH(16) + 0.1;
    const boxW = W - 2 * MX, boxH = BOTTOM - TOP - capH - 0.2;
    const scale = Math.min(boxW / meta.width, boxH / meta.height);
    const w = meta.width * scale, h = meta.height * scale;
    s.addImage({ path: file, x: (W - w) / 2, y: TOP, w, h, objectName: `Figure ${fig.image}` });
    s.addText([...richRuns(fig.caption, { fontSize: 16, color: T.text }), citeRun(fig.src || "", 16)],
      { x: MX, y: TOP + h + 0.2, w: boxW, h: capH, valign: "top", margin: 0, isTextBox: true, objectName: "Figure caption" });
  }
}

async function conflictSlides(c) {
  if (!(c.conflicts || []).length) return;
  for (const cf of c.conflicts) {
    const s = base(c.name, "⚠ Sources disagree: " + cf.topic);
    const colW = (W - 2 * MX - 0.4) / 2;
    const ch = Math.max(2.2, cardH([{ text: cf.slides.text, src: cf.slides.src }], colW), cardH([{ text: cf.textbook.text, src: cf.textbook.src, tb: true }], colW));
    await card(s, { x: MX, y: TOP, w: colW, h: ch, label: "Lecture slides say", iconName: "FaChalkboardTeacher", color: T.accent, facts: [{ text: cf.slides.text, src: cf.slides.src }] });
    await card(s, { x: MX + colW + 0.4, y: TOP, w: colW, h: ch, label: "Textbook says", iconName: "FaBook", color: T.tbHeading, facts: [{ text: cf.textbook.text, src: cf.textbook.src, tb: true }] });
  }
}

const TPT = 15;
async function compareSlides(c, whys) {
  const full = W - 2 * MX, band = BOTTOM - TOP, CAP = 0.35, HEAD = 0.42, GAP = 0.2;
  const plan = (c.comparisons || []).map((tbl) => {
    const nCol = tbl.columns.length;
    const firstW = Math.min(2.6, full / nCol), restW = (full - firstW) / (nCol - 1);
    const colW = [firstW, ...Array(nCol - 1).fill(restW)];
    // 16pt by default; drop to 14pt if that keeps the table on one slide
    let pt, rowH, headH, pages;
    for (pt of [TPT, 14]) {
      rowH = (row, head = false) => Math.max(...row.map((cell, j) => lines(String(cell), colW[j] - 0.25, pt, head || j === 0))) * lineH(pt) + 0.14;
      headH = rowH(tbl.columns, true);
      pages = paginate(tbl.rows, (rows) => headH + rows.reduce((h, r) => h + rowH(r), 0) <= band - CAP);
      if (pages.length === 1) break;
    }
    const height = (rows) => headH + rows.reduce((h, r) => h + rowH(r), 0);
    return { tbl, colW, pt, pages, height };
  });
  const draw = (s, t, rows, y) => {
    const { tbl, colW, pt } = t;
    const header = tbl.columns.map((h) => ({ text: h, options: { bold: true, color: "FFFFFF", fill: { color: T.accent }, fontSize: pt } }));
    const body = rows.map((r, ri) => r.map((cell, j) => ({ text: richRuns(String(cell), { fontSize: pt, color: T.text, ...(j === 0 ? { bold: true } : {}) }), options: { fill: { color: ri % 2 ? T.bg : T.card } } })));
    s.addTable([header, ...body], { x: MX, y, w: full, colW, border: { type: "solid", pt: 0.75, color: T.rule }, valign: "middle", margin: [4, 6, 4, 6], objectName: "Comparison table" });
    const cap = [];
    if (tbl.tb) cap.push(tbTag(14), { text: "  ", options: {} });
    cap.push({ text: "Focus: what tells these apart.  Sources: " + (tbl.src || ""), options: { fontSize: 11, color: T.muted } });
    s.addText(cap, { x: MX, y: Math.min(y + t.height(rows) + 0.07, BOTTOM - 0.25), w: full, h: 0.25, margin: 0, isTextBox: true, objectName: "Table sources" });
  };
  // short tables, memory hooks and the high-yield card stack on shared slides, in that order
  const blocks = [];
  for (const t of plan) {
    if (t.pages.length > 1) { blocks.push({ own: async () => { for (const [pi, rows] of t.pages.entries()) draw(base(c.name, "Compare: " + t.tbl.title + (pi ? " (cont.)" : "")), t, rows, TOP); } }); continue; }
    blocks.push({ head: HEAD, title: "Compare: " + t.tbl.title, h: HEAD + t.height(t.tbl.rows) + CAP, draw: async (s, y, alone) => {
      if (y > TOP) s.addText(t.tbl.title, { x: MX, y, w: full, h: 0.36, fontSize: 16, bold: true, color: T.text, margin: 0, isTextBox: true });
      draw(s, t, t.tbl.rows, y > TOP ? y + HEAD : y);
    } });
  }
  if (whys.length) { // side by side when there are two
    const w = whys.length > 1 ? (full - 0.3) / 2 : full, h = Math.max(...whys.map((x) => cardH(x.facts, w)));
    blocks.push({ title: whys.map((x) => x.label).join(" · "), h, draw: async (s, y) => { for (const [i, x] of whys.entries()) await card(s, { x: MX + i * (w + 0.3), y, w, h, label: x.label, iconName: x.ic, color: x.color, facts: x.facts }); } });
  }
  let cur = [];
  const flush = async () => {
    if (!cur.length) return;
    const alone = cur.length === 1;
    const s = base(c.name, cur[0].title);
    let y = TOP;
    for (const b of cur) { await b.draw(s, y, alone); y += b.h - (y === TOP ? b.head || 0 : 0) + GAP; }
    cur = [];
  };
  for (const b of blocks) {
    if (b.own) { await flush(); await b.own(); continue; }
    if (cur.length && cur.reduce((h, x) => h + x.h + GAP, 0) - (cur[0].head || 0) + b.h > band) await flush();
    cur.push(b);
  }
  await flush();
}

// The deck stays lean: every lecture quick check, plus one new question per part (a vignette when there is one).
// The full question set lives in the web guide's self-test and the practice exams.
function deckQuestions(c) {
  const qs = c.questions || [];
  const extra = qs.filter((q) => !q.from_slides).sort((a, b) => (b.kind === "vignette") - (a.kind === "vignette"))[0];
  return qs.filter((q) => q.from_slides || q === extra);
}

async function questionSlides() {
  const qs = content.classes.flatMap(deckQuestions), gap = 0.4, full = W - 2 * MX, half = (full - gap) / 2, band = BOTTOM - TOP;
  const height = (q, w, p) => lines(q.stem, w - 0.5, p) * lineH(p) + 0.3 + Object.values(q.options).reduce((h, o) => h + Math.max(0.44, lines(o.text, w - 0.65, p) * lineH(p) + 0.1) + 0.06, 0.45);
  const why = (q) => `Q${q.number}. Answer: ${q.answer}. ${plain(q.options[q.answer])}\n${plain(q.options[q.answer].why)}\nWhy not the others:\n` + Object.entries(q.options).filter(([, o]) => !o.correct).map(([L, o]) => `${L}. ${plain(o)}: ${plain(o.why)}`).join("\n") + `\nSource: ${q.src || ""}`;
  for (let i = 0; i < qs.length;) {
    const two = qs[i + 1] && Math.max(height(qs[i], half, 15), height(qs[i + 1], half, 15)) <= band, page = two ? [qs[i], qs[i + 1]] : [qs[i]], w = two ? half : full;
    i += page.length;
    let pt = 17; while (pt > 14 && Math.max(...page.map((q) => height(q, w, pt))) > band) pt--;
    const s = base("Check yourself", page.length > 1 ? `Questions ${page[0].number} and ${page[1].number}` : `Question ${page[0].number}`);
    for (const [ci, q] of page.entries()) {
      const x = MX + ci * (half + gap), stemH = lines(q.stem, w - 0.5, pt) * lineH(pt) + 0.3; let y = TOP;
      s.addText(`Q${q.number}`, { x, y, w: 2, h: 0.35, fontSize: 14, bold: true, color: T.accent, margin: 0, isTextBox: true }); y += 0.4;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: stemH, rectRadius: 0.1, fill: { color: T.card }, line: { color: T.card }, objectName: `Question ${q.number} card` });
      s.addText(richRuns(q.stem, { fontSize: pt, color: T.text }), { x: x + 0.25, y, w: w - 0.5, h: stemH, valign: "middle", margin: 0, isTextBox: true, objectName: `Question ${q.number} stem` });
      y += stemH + 0.12;
      for (const [L, o] of Object.entries(q.options)) {
        const oh = Math.max(0.44, lines(o.text, w - 0.65, pt) * lineH(pt) + 0.1);
        s.addText(L, { x, y, w: 0.4, h: oh, fontSize: pt, bold: true, color: T.accent, align: "center", valign: "middle", margin: 0, isTextBox: true });
        s.addText(o.text, { x: x + 0.5, y, w: w - 0.55, h: oh, fontSize: pt, color: T.text, valign: "middle", margin: 0, isTextBox: true, objectName: `Q${q.number} option ${L}` });
        y += oh + 0.06;
      }
      asked.push(q);
    }
    s.addNotes(page.map(why).join("\n\n"));
  }
}

// The answer key closes the deck; why each other choice is wrong is in the notes under its question.
const asked = [];
async function answerSlides() {
  const full = W - 2 * MX, pt = 15, ansT = (q) => `${q.answer}. ${plain(q.options[q.answer])}`, whyT = (q) => plain(q.options[q.answer].why) + "  " + (q.src || "");
  const h = (q) => lines(ansT(q), full - 1.3, 16, true) * lineH(16) + lines(whyT(q), full - 1.3, pt) * lineH(pt) + 0.32;
  for (const [pi, page] of paginate(asked, (arr) => arr.reduce((a, q) => a + h(q) + 0.12, 0) <= BOTTOM - TOP).entries()) {
    const s = base("Check yourself", "Answers" + (pi ? " (cont.)" : ""));
    let y = TOP;
    for (const q of page) {
      const qh = h(q);
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: MX, y, w: full, h: qh, rectRadius: 0.1, fill: { color: T.card }, line: { color: T.card }, objectName: `Answer ${q.number} card` });
      s.addText(`Q${q.number}`, { x: MX + 0.2, y, w: 0.8, h: qh, fontSize: 16, bold: true, color: T.accent, valign: "middle", margin: 0, isTextBox: true });
      s.addText([{ text: ansT(q), options: { fontSize: 16, bold: true, color: T.text, breakLine: true } }, ...richRuns(q.options[q.answer].why, { fontSize: pt, color: T.text }), citeRun(q.src || "", pt)],
        { x: MX + 1.05, y: y + 0.08, w: full - 1.3, h: qh - 0.16, valign: "middle", margin: 0, isTextBox: true, objectName: `Answer ${q.number}` });
      y += qh + 0.12;
    }
  }
}

// pptxgenjs writes a paragraph-settings tag before every run of a multi-run paragraph; viewers
// then apply the last one (no bullet). Keep only the first, which is where it belongs.
async function fixParagraphs(file) {
  const JSZip = require(require.resolve("jszip", { paths: [require.resolve("pptxgenjs")] }));
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  for (const name of Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))) {
    const xml = await zip.file(name).async("string");
    const fixed = xml.replace(/<a:p>([\s\S]*?)<\/a:p>/g, (para, inner) => {
      let seen = false;
      return "<a:p>" + inner.replace(/<a:pPr\b[^>]*\/>|<a:pPr\b[\s\S]*?<\/a:pPr>/g, (m) => (seen ? "" : ((seen = true), m))) + "</a:p>";
    });
    zip.file(name, fixed);
  }
  fs.writeFileSync(file, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

(async () => {
  await titleSlide();
  await objectivesSlides();
  await roadmapSlide();
  for (const [i, c] of content.classes.entries()) {
    await openerSlide(c, i);
    const whys = await sectionSlides(c);
    await figureSlides(c);
    await conflictSlides(c);
    await compareSlides(c, whys);
  }
  await questionSlides();
  await answerSlides();
  await pres.writeFile({ fileName: outPath });
  await fixParagraphs(outPath);
  await applyTheme(outPath, { name: `Study deck ${themeName}`, colors: T.officeTheme });
  console.log(`  deck: ${slideNo} slides -> ${outPath}`);
})().catch((e) => { console.error(e); process.exit(1); });
