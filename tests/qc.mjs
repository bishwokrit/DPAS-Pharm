// Deep quality check: every page on desktop and phone, light and dark, plus the main interactions.
// Fails on JS errors, failed requests, sideways overflow, broken images, duplicate ids, or visible "undefined"/"NaN".
// Used by ./run.sh check (after pages.mjs, which covers links and anchors).
import http from "http"; import fs from "fs"; import path from "path";
let chromium;
try { ({ chromium } = await import("playwright")); } catch { console.log("  qc: skipped (run `npm install` to enable browser checks)"); process.exit(0); }
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../docs");
const T = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml",
  ".jpg": "image/jpeg", ".png": "image/png", ".pdf": "application/pdf", ".wasm": "application/wasm", ".xlsx": "application/octet-stream" };
const srv = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(q.url.split("?")[0].split("#")[0])); if (f.endsWith("/")) f += "index.html";
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); r.end(d); } }); });
await new Promise((ok) => srv.listen(0, ok));
const base = `http://localhost:${srv.address().port}/`;
const pages = []; (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (f.endsWith(".html") && !fs.readFileSync(p, "utf8").includes('http-equiv="refresh"')) pages.push(path.relative(root, p)); } })(root);
// the EKG trainer is one page with many screens inside: check each of its main screens too
const EKG_SCREENS = ["path", "learn/hyperk", "axis", "twelve", "twelve/stemi", "calipers", "explore", "daily", "cases", "cases/brady", "rapid", "artifacts", "sheets", "progress", "about", "reentry", "reentry/avrt", "reentry/compare", "effects", "effects/drugs/tca", "effects/qtc"];
if (pages.includes("sketch/ekg/index.html")) pages.push(...EKG_SCREENS.map((s) => "sketch/ekg/index.html#/" + s));
const exe = ["/opt/pw-browsers/chromium"].find((p) => fs.existsSync(p));
const b = await chromium.launch(exe ? { executablePath: exe } : {});
const problems = {};
const add = (k, m) => (problems[k] ||= new Set()).add(m);

const VIEWS = [["desktop", { viewport: { width: 1280, height: 860 } }], ["phone", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]];
// the four size × theme passes are independent, so they run side by side
await Promise.all(VIEWS.flatMap((v) => ["light", "dark"].map((scheme) => [v, scheme])).map(async ([[vname, vopt], scheme]) => {
  const ctx = await b.newContext({ ...vopt, colorScheme: scheme });
  await ctx.addInitScript(() => { localStorage.setItem("tip:welcome", "true"); localStorage.setItem("sketch", "true"); localStorage.setItem("p2:sketch", "true"); });
  for (const u of pages) {
    const p = await ctx.newPage(), tag = `${u} [${vname}, ${scheme}]`;
    p.on("pageerror", (e) => add(tag, "JS error: " + e.message));
    p.on("console", (m) => { if (m.type() === "error" && !/favicon|ERR_FILE/.test(m.text())) add(tag, "console error: " + m.text().slice(0, 140)); });
    p.on("response", (r) => { if (r.status() >= 400 && r.url().startsWith(base) && !r.url().endsWith("favicon.ico")) add(tag, `missing file: ${r.url().slice(base.length)}`); });
    await p.goto(base + u); await p.waitForTimeout(500);
    // scroll through so lazy content renders and reveals run
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 25)); } scrollTo(0, 0); });
    await p.waitForTimeout(400);
    const r = await p.evaluate(() => {
      const out = [];
      const w = document.documentElement.scrollWidth, vw = innerWidth;
      if (w > vw + 1) out.push(`page scrolls sideways (${w}px wide in a ${vw}px window)`);
      document.querySelectorAll("img").forEach((i) => { if (i.complete && i.naturalWidth === 0 && i.getAttribute("src")) out.push("broken image: " + i.getAttribute("src")); });
      const ids = {}; document.querySelectorAll("[id]").forEach((e) => (ids[e.id] = (ids[e.id] || 0) + 1));
      Object.entries(ids).filter(([, n]) => n > 1).slice(0, 5).forEach(([id]) => out.push("duplicate id: " + id));
      const txt = document.body.innerText;
      const m = txt.match(/.{0,30}\b(undefined|NaN|\[object Object\])\b.{0,30}/);
      if (m) out.push("visible junk text: …" + m[0].replace(/\s+/g, " ") + "…");
      return out;
    });
    r.forEach((m) => add(tag, m));
    await p.close();
  }
  await ctx.close();
}));

const A = "pharm-1/";  // the archived semester has the full set of pages; hard-coded checks run there
// interactions: drug sheet, a quiz, an interactive figure, Sidekick, Anki build, Insight
const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, acceptDownloads: true });
await ctx.addInitScript(() => localStorage.setItem("tip:welcome", "true"));
const p = await ctx.newPage(); const tag = "interactions";
p.on("pageerror", (e) => add(tag, "JS error: " + e.message));
try {
  await p.goto(base + A + "drugs/index.html"); await p.waitForTimeout(500);
  await p.locator(".dx-tile").first().click(); await p.waitForTimeout(900);
  if (!(await p.locator("#dx-sheet.open").count())) add(tag, "drug sheet did not open");
  await p.goto(base + A + "L01/index.html"); await p.waitForTimeout(500);
  const fig = p.locator("figure[data-viz]").first(); await fig.scrollIntoViewIfNeeded(); await p.waitForTimeout(600);
  if (!(await fig.locator(".viz svg *").count())) add(tag, "interactive figure did not render");
  else { await fig.locator("[data-step]").first().click(); await p.waitForTimeout(1100); }
  await p.locator(".q .opt").first().click(); await p.waitForTimeout(200);
  if (!(await p.locator(".q.answered").count())) add(tag, "self-test answer did not register");
  await p.locator(".sk-fab").click(); await p.waitForTimeout(700);
  if (!(await p.locator(".sk-panel.open").count())) add(tag, "Sidekick did not open");
  await p.goto(base + A + "anki/index.html"); await p.waitForTimeout(1200);
  const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 20000 }), p.locator("[data-go]").click()]);
  const f = await dl.path(); if (!f || fs.statSync(f).size < 5000) add(tag, "Anki package looks empty");
  await p.goto(base + A + "review/index.html"); await p.waitForTimeout(1200);
  for (const id of ["act", "stats", "cover", "fade", "pat", "streak"]) if (!(await p.locator("#" + id).innerHTML()).trim()) add(tag, `Insight section #${id} is empty`);
  await p.goto(base + A + "index.html"); await p.waitForTimeout(1200);
  if (await p.locator("#dotd[hidden]").count()) add(tag, "Drug of the day did not appear");
  // the current semester's own controls: contents menu, folded notes, part practice, drug groups, game tabs, a quiet Insight for new students
  // Sidekick without an AI key answers questions, it doesn't just list matches; and it never claims a warning isn't there
  const say = async (page, qs) => { await p.goto(base + page); await p.waitForTimeout(500); if (!(await p.locator(".sk-panel.open").count())) await p.keyboard.press("/"); await p.waitForSelector(".sk-ask input"); for (const [q, want] of qs) { await p.fill(".sk-ask input", q); await p.press(".sk-ask input", "Enter"); await p.waitForTimeout(900); const a = await p.locator(".sk-msg.ai").last().innerText(); if (!want.every((w) => w.test(a))) add(tag, `Sidekick: “${q}” → ${a.slice(0, 120).replace(/\n/g, " ")}`); } };
  await say("L05/index.html", [["Why does valproate cause problems in pregnancy, and what would I use instead?", [/contraindicated/, /Lamotrigine/i]], ["what interacts with it", [/amotrigine exposure increases/]]]);
  await say("index.html", [["What do I need on the final to get an A", [/90%/, /calculator/i]], ["can I give an MAOI with an SSRI", [/no monoamine oxidase/]], ["how do I treat opioid overdose", [/^Naloxone/]], ["what reverses benzodiazepines", [/^Flumazenil/, /Does not reverse: Barbiturates/]], ["can you take lithium with ibuprofen", [/NSAIDs/]], ["who won the super bowl", [/couldn’t find/]]]);
  await p.evaluate(() => localStorage.setItem("sk:open", "false"));
  await p.goto(base + "L01/index.html"); await p.waitForTimeout(700);
  await p.locator(".toc-dd summary").click(); await p.locator(".toc-menu a").nth(3).click(); await p.waitForTimeout(1300);
  if (!/Part 2 of/.test(await p.locator(".toc-now").innerText())) add(tag, "contents menu does not name the part it jumped to");
  await p.locator('.toc-step[data-step="1"]').click(); await p.waitForTimeout(1300);
  if (!/Part 3 of/.test(await p.locator(".toc-now").innerText())) add(tag, "next-part arrow did not move on");
  await p.evaluate(() => dpasGo(document.getElementById("objectives"))); await p.waitForTimeout(300);
  if (!(await p.locator("#objectives[open]").count())) add(tag, "a jump into a folded note did not open it");
  await p.locator("[data-part-quiz]").first().click(); await p.waitForTimeout(500);
  if (!(await p.locator(".qm").count())) add(tag, "part practice did not start");
  await p.goto(base + "drugs/index.html"); await p.waitForTimeout(700);
  await p.locator(".dx-jump button").nth(2).click(); await p.waitForTimeout(1500);
  const gap = await p.evaluate(() => document.querySelectorAll(".dx-group")[2].getBoundingClientRect().top - document.querySelector(".dx-top").getBoundingClientRect().bottom);
  if (gap < 0 || gap > 200) add(tag, `drug group heading lands ${Math.round(gap)} px from the toolbar`);
  await p.goto(base + "review/index.html"); await p.waitForTimeout(1200);
  if (!(await p.locator("body.rv-fresh").count()) || !(await p.locator("#rv-new").isVisible())) add(tag, "Insight shows empty charts to a new student");
  await p.evaluate(() => localStorage.setItem("act:log", JSON.stringify([{ k: "x", t: Date.now(), ok: 1, s: 20 }]))); await p.reload(); await p.waitForTimeout(1200);
  if (!(await p.locator("#progress").isVisible()) || !(await p.locator("#saved").isVisible())) add(tag, "Insight stays trimmed after the first answer");
  await p.evaluate(() => { localStorage.setItem("p2:sketch", "true"); localStorage.setItem("sketch", "true"); });
  await p.goto(base + "sketch/index.html#jeo"); await p.waitForTimeout(1200);
  if (!(await p.locator("#jeo").isVisible()) || (await p.locator("#h2h").isVisible())) add(tag, "a link to Jeopardy did not open its tab");
  // finishing touches: link previews exist (and sketch mode has none), the search ring shows, phones never scroll a strip sideways
  await p.goto(base + "L01/index.html");
  const og = await p.getAttribute('meta[property="og:image"]', "content"), pic = og && await p.request.get(base + og.split("/DPAS-Pharm/")[1]);
  if (!pic || pic.status() !== 200) add(tag, "link preview picture is missing");
  await p.goto(base + "sketch/index.html"); if (await p.locator('meta[property^="og:"], meta[name="description"]').count()) add(tag, "sketch mode announces itself in link previews");
  await p.waitForTimeout(500); if ((await p.locator(".sx-lockbtn").count()) !== 1 || !(await p.locator(".subnav-tools .sx-lockbtn").isVisible())) add(tag, "the Sketch page needs exactly one lock, in the section bar");
  await p.goto(base + "drugs/index.html"); await p.locator("#dx-q").focus();
  if ((await p.evaluate(() => getComputedStyle(document.querySelector(".dx-search")).outlineStyle)) === "none") add(tag, "drug search has no focus ring");
  await p.setViewportSize({ width: 390, height: 844 });
  for (const u of ["index.html", "L01/index.html", "L04/index.html", "drugs/index.html", "syllabus/index.html", "sketch/index.html"]) {
    await p.goto(base + u); await p.waitForTimeout(900);
    const s = await p.evaluate(() => [...document.querySelectorAll("header *, main *")].filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowX) && e.clientWidth && e.scrollWidth - e.clientWidth > 2).map((e) => e.className || e.tagName));
    if (s.length) add(tag, `${u} on a phone scrolls sideways: ${[...new Set(s)].slice(0, 4).join(", ")}`);
  }
} catch (e) { add(tag, "interaction failed: " + e.message.split("\n")[0]); }

await b.close(); srv.close();
const n = Object.keys(problems).length;
for (const [k, v] of Object.entries(problems)) console.log(`  ✗ ${k}\n    ${[...v].slice(0, 6).join("\n    ")}`);
console.log(`  qc: ${pages.length} pages × 2 sizes × 2 themes + interactions, ${n} with problems`);
process.exit(n ? 1 : 0);
