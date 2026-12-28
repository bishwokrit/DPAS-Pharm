// The visit counter (site.json): what it sends, and where it must stay silent. Loads the built pages as if from github.io; nothing leaves this computer.
// With no code in site.json, proves that no page counts anything. Usage: node tests/visits.mjs
import { createRequire } from "module"; import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
let chromium; try { ({ chromium } = await import("playwright")); } catch { ({ chromium } = createRequire(import.meta.url)("playwright")); }
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), DOCS = path.join(ROOT, "docs"), SITE = "https://student.github.io/rx/";
const code = JSON.parse(fs.readFileSync(path.join(ROOT, "site.json"), "utf8")).visit_counter, bad = [];
const TYPE = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg" };
const exe = ["/opt/pw-browsers/chromium"].find((x) => fs.existsSync(x)), b = await chromium.launch(exe ? { executablePath: exe } : {});
async function visit(name, url, want, o = {}) {
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" }), hits = [];
  await c.addInitScript((o) => {
    if (!o.robot) Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false });
    if (o.gpc) Object.defineProperty(Navigator.prototype, "globalPrivacyControl", { get: () => true });
    if (o.sketch) { localStorage.setItem("sketch", "true"); localStorage.setItem("p2:sketch", "true"); }
    localStorage.setItem("tip:welcome", "true");
  }, o);
  await c.route("**/*", (r) => {
    const u = r.request().url();
    if (u.startsWith(SITE)) {
      let f = path.join(DOCS, decodeURIComponent(u.slice(SITE.length).split(/[?#]/)[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
      return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: TYPE[path.extname(f)] || "application/octet-stream" }) : r.fulfill({ status: 404, body: "" });
    }
    if (/goatcounter/.test(u)) { hits.push(new URL(u)); return r.fulfill({ status: 200, body: "" }); }
    return r.abort();
  });
  const p = await c.newPage(); await p.goto(SITE + url, o.from ? { referer: o.from } : {}); await p.waitForTimeout(900);
  if (o.sketch && !p.url().includes("/sketch/")) bad.push(`${name}: the page did not open, so nothing was tested`);
  if (hits.length !== want) bad.push(`${name}: ${hits.length} counts sent, expected ${want}`);
  for (const h of hits) for (const [k, v] of h.searchParams) if (!["p", "t", "rnd", "r"].includes(k) || /[?#]|secret/.test(v)) bad.push(`${name}: sends more than it should (${k}=${v})`);
  if (o.then) await o.then(p, hits);
  await c.close();
}
const n = code ? 1 : 0;
await Promise.all([
  visit("home", "index.html", n), visit("study guide", "L05/index.html", n), visit("link from another site", "drugs/index.html?x=1#secret", n, { from: "https://example.org/secret?q=1" }),
  visit("asked not to be tracked", "index.html", 0, { gpc: true }), visit("robot", "index.html", 0, { robot: true }),
  visit("sketch page", "sketch/index.html", 0, { sketch: true }), visit("EKG trainer", "sketch/ekg/index.html", 0, { sketch: true }), visit("last semester", "pharm-1/index.html", 0),
  visit("settings switch", "index.html", n, { then: async (p, hits) => {
    await p.click(".set-btn"); await p.waitForTimeout(300); const t = p.locator("[data-t=visits]");
    if ((await t.count()) !== n) return bad.push("settings: the visit switch should show only while the counter is on");
    if (!n) return;
    await t.evaluate((e) => e.click()); hits.length = 0; await p.reload(); await p.waitForTimeout(900); if (hits.length) bad.push("settings: still counting after switching off");
    await p.click(".set-btn"); await p.waitForTimeout(300); if (await t.isChecked()) bad.push("settings: the switch forgets that it is off");
    await t.evaluate((e) => e.click()); hits.length = 0; await p.reload(); await p.waitForTimeout(900); if (hits.length !== 1) bad.push("settings: does not count again after switching on");
  } }),
  visit("privacy page", "legal/index.html", n, { then: async (p) => { if (/goatcounter/i.test(await p.locator("#main").innerText()) !== !!n) bad.push("the privacy page does not match the counter switch"); } }),
]);
await b.close();
bad.forEach((x) => console.log("  ✗", x)); console.log(`  visits: counter ${code ? "on" : "off"}, ${bad.length} problems`); process.exit(bad.length ? 1 : 0);
