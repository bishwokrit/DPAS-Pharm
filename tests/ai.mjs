// End-to-end test of Sidekick's AI chat + podcast against a fake Anthropic API (same streaming format as the real one).
// Runs on this semester and on the archive, which keeps its own older copy of Sidekick.
// Checks the request shape (own key, fallbacks, structured output) and that bad citations get flagged. Used by ./run.sh check.
let chromium;
try { ({ chromium } = await import("playwright")); } catch { console.log("  ai: skipped (run `npm install`)"); process.exit(0); } import http from "http"; import fs from "fs"; import path from "path";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../docs");
const T = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".md": "text/plain", ".svg": "image/svg+xml", ".jpg": "image/jpeg" };
const srv = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": T[path.extname(f)] || "x" }); r.end(d); } }); });
await new Promise((ok) => srv.listen(0, ok)); const base = `http://localhost:${srv.address().port}/`;
const sse = (text) => {
  const ev = (type, data) => `event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`;
  const chunks = text.match(/[\s\S]{1,40}/g) || [];
  return ev("message_start", { message: { id: "msg_x", type: "message", role: "assistant", model: "claude-opus-5-5", content: [], stop_reason: null, usage: { input_tokens: 10, output_tokens: 1 } } })
    + ev("content_block_start", { index: 0, content_block: { type: "text", text: "" } })
    + chunks.map((c) => ev("content_block_delta", { index: 0, delta: { type: "text_delta", text: c } })).join("")
    + ev("content_block_stop", { index: 0 }) + ev("message_delta", { delta: { stop_reason: "end_turn" }, usage: { output_tokens: 50 } }) + ev("message_stop", {});
};
const reply = (body) => {
  const fmt = body.output_config?.format?.schema;
  if (!fmt) return "Albuterol activates β2 receptors and raises cAMP, relaxing bronchial smooth muscle (S26). Made-up claim (S999). See [Grade calculator](syllabus/index.html#calc).";
  const p = fmt.properties;
  if (p.questions) return JSON.stringify({ note: "Great pick.", questions: [{ q: "How deep should we go?", options: ["Exam-level", "First pass"] }, { q: "What confuses you most?", options: ["Potency vs efficacy", "Agonists vs antagonists"] }] });
  if (p.segments) return JSON.stringify({ title: "Receptors, fast", segments: [{ title: "Hook", points: ["Why receptors matter"], recall: 0 }, { title: "Rapid recall", points: ["Competitive vs noncompetitive"], recall: 3 }] });
  return JSON.stringify({ title: "Receptors, fast", script: [
    { who: "A", kind: "talk", say: "This episode is built from your course study guides.", src: "", pause: 0 },
    { who: "B", kind: "talk", say: "Albuterol activates beta-2 receptors.", src: "S26", pause: 0 },
    { who: "A", kind: "recall", say: "Which way does a competitive antagonist shift the curve? Pause and answer.", src: "", pause: 3 },
    { who: "B", kind: "answer", say: "To the right, same maximum.", src: "S999", pause: 0 }] });
};
const exe = ["/opt/pw-browsers/chromium"].find((x) => fs.existsSync(x));
const b = await chromium.launch(exe ? { executablePath: exe } : {});
const run = async (page, current) => {
  const reqs = [], errs = [], fail = []; let broken = false;
  const ctx = await b.newContext({ colorScheme: "dark" });
  await ctx.route("https://api.anthropic.com/**", async (route) => {
    const body = JSON.parse(route.request().postData()); reqs.push({ headers: route.request().headers(), body });
    const out = broken ? sse('{"note":"half').replace("end_turn", "schema_enforcement_failed") : sse(reply(body));
    await route.fulfill({ status: 200, headers: { "content-type": "text/event-stream", "access-control-allow-origin": "*" }, body: out });
  });
  const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  await p.addInitScript(() => { localStorage.setItem("tip:welcome", "true"); });
  await p.goto(base + page); await p.waitForTimeout(600);
  const ask = async (q) => { await p.evaluate((q) => { const f = document.querySelector(".sk-panel form"); f.q.value = q; f.requestSubmit(); }, q); await p.waitForTimeout(2500); };
  if (current) {  // no key: a cited answer from the guides, and nothing leaves the browser
    await p.click(".sk-fab"); await p.waitForSelector(".sk-ask input"); await ask("albuterol side effects");
    if (!/hypokalemia/i.test(await p.locator(".sk-msg.ai").last().innerText())) fail.push("without a key, no answer from the guides");
    if (reqs.length) fail.push("a question without a key was sent to the API");
    // then the student turns AI chat on, with the model they saved before it was replaced
    await p.evaluate(() => localStorage.setItem("sk:model", JSON.stringify("claude-opus-5-5")));
    await p.click("[data-ai]"); await p.fill('.sk-panel [name="key"]', "sk-ant-test-key"); await p.click(".sk-panel [data-save]"); await p.waitForTimeout(500);
  } else { await p.evaluate(() => localStorage.setItem("sk:key", JSON.stringify("sk-ant-test-key"))); await p.reload(); await p.waitForTimeout(600); await p.click(".sk-fab"); await p.waitForTimeout(800); }
  await ask("albuterol");
  const chat = await p.evaluate(() => { const m = [...document.querySelectorAll(".sk-msg.ai")].pop(); return { badCites: [...m.querySelectorAll(".cite-bad")].map((x) => x.textContent), warn: !!m.querySelector(".cite-warn"), link: m.querySelector("a")?.getAttribute("href") }; });
  if (current) {
    const c = reqs[0]?.body || {};
    if (c.model !== "claude-opus-5-6" || c.output_config?.effort !== "medium") fail.push(`chat went to ${c.model} at effort ${c.output_config?.effort}`);
    if (c.messages?.length !== 1 || c.messages[0].content !== "albuterol") fail.push("answers from the guides were sent along with the first AI question");
    if (!JSON.stringify(c.system).includes("at most 200 words")) fail.push("chat has no length limit");
  }

  // podcast
  await p.click('.sk-tabs [data-group="listen"]'); await p.waitForTimeout(300);
  await p.click('.sk-sub [data-tab="pod"]'); await p.waitForTimeout(800);
  await p.click(".pod-chip");
  if (current) {
    broken = true; await p.click("[data-plan]"); await p.waitForTimeout(1500); broken = false;
    if (!/nothing was saved/.test(await p.locator(".sk-panel").innerText())) fail.push("a reply that broke its format did not show a clear message");
    await p.click("#pod-q [data-back], .sk-panel [data-back]"); await p.waitForTimeout(500);
  }
  await p.click("[data-plan]"); await p.waitForTimeout(2000);
  await p.click(".pod-qq .pod-chip"); await p.click("[data-outline]"); await p.waitForTimeout(2000);
  await p.click("[data-write]"); await p.waitForTimeout(2500);

  // what was sent to the API
  if (!chat.badCites?.length || !chat.warn) fail.push("chat did not flag the made-up citation");
  if (!chat.link?.includes("syllabus/index.html#calc")) fail.push("chat page link not rendered");
  if (reqs.some((r) => !r.headers["x-api-key"]?.startsWith("sk-ant-"))) fail.push("a request did not use the student's own key");
  if (reqs.slice(1).some((r) => !r.body.output_config?.format)) fail.push("podcast step without structured output");
  if (reqs.length < 4) fail.push(`only ${reqs.length} API calls`);
  if (errs.length) fail.push("page errors: " + errs.join("; "));
  await ctx.close(); return { n: reqs.length, fail: fail.map((x) => `${page}: ${x}`) };
};
const done = await Promise.all([run("L01/index.html", true), run("pharm-1/L01/index.html", false)]), fail = done.flatMap((d) => d.fail), n = done.reduce((s, d) => s + d.n, 0);
console.log(fail.length ? "  ai: ✗ " + fail.join("\n  ai: ✗ ") : `  ai: chat + podcast flow OK (this semester and the archive, ${n} API calls, citations checked)`);
process.exitCode = fail.length ? 1 : 0;
await b.close(); srv.close();
