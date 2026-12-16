import { chromium } from "playwright";
import http from "http"; import fs from "fs"; import path from "path";
const root = path.resolve("docs");
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".png": "image/png" };
const srv = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); r.end(d); } }); }).listen(8766);
const base = "http://localhost:8766/";
const pages = []; (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (f.endsWith(".html") && !fs.readFileSync(p, "utf8").includes('http-equiv="refresh"')) pages.push(path.relative(root, p)); } })(root);
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const axePath = path.resolve("node_modules/axe-core/axe.min.js");
const out = {};
const add = (k, v) => ((out[k] ||= new Set()).add(v));
for (const u of pages) {
  // 1. reflow at 320 px (= 400% zoom on a 1280 screen): no sideways scrolling
  const p = await b.newPage({ viewport: { width: 320, height: 700 }, reducedMotion: "reduce" });
  await p.addInitScript(() => { localStorage.setItem("tip:welcome", "true"); });
  await p.goto(base + u); await p.waitForTimeout(500);
  const sw = await p.evaluate(() => { const w = document.documentElement.clientWidth; const wide = [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.right > w + 2 && r.width > 0 && getComputedStyle(e).position !== "fixed" && !e.closest(".table-wrap, pre, .scroll-x, [style*=overflow], .dx-strip, table") }).slice(0, 3).map((e) => e.tagName.toLowerCase() + "." + [...e.classList].join(".")); return { sw: document.documentElement.scrollWidth, w, wide }; });
  if (sw.sw > sw.w + 2) add("reflow-320", u + " (" + sw.sw + "px) " + sw.wide.join(", "));
  await p.close();
  // 2. keyboard: first Tab lands on the skip link; every focused thing shows a visible focus indicator
  const k = await b.newPage({ viewport: { width: 1280, height: 860 }, reducedMotion: "reduce" });
  await k.addInitScript(() => { localStorage.setItem("tip:welcome", "true"); });
  await k.goto(base + u); await k.waitForTimeout(500);
  await k.keyboard.press("Tab");
  const first = await k.evaluate(() => document.activeElement?.className);
  if (first !== "skip-link") add("skip-link-first", u + " -> " + first);
  for (let i = 0; i < 30; i++) {
    const r = await k.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const cs = getComputedStyle(e), r = e.getBoundingClientRect();
      const vis = (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0) || (cs.boxShadow && cs.boxShadow !== "none") || e.matches(":focus-visible") && (cs.textDecorationLine.includes("underline"));
      return { vis, d: e.tagName.toLowerCase() + "." + [...e.classList].join(".") + (e.getAttribute("aria-label") ? "[" + e.getAttribute("aria-label") + "]" : ""), w: r.width, h: r.height }; });
    if (r && !r.vis) add("focus-not-visible", r.d);
    await k.keyboard.press("Tab");
  }
  // 3. WCAG 2.2 AA axe rules (adds target size, etc.)
  await k.addScriptTag({ path: axePath });
  const v = await k.evaluate(async () => (await axe.run(document, { runOnly: ["wcag22aa", "wcag21aa", "best-practice"] })).violations.map((v) => ({ id: v.id, n: v.nodes.slice(0, 3).map((n) => n.target.join(" ")) })));
  v.forEach((x) => x.n.forEach((n) => add("axe:" + x.id, u + " :: " + n)));
  await k.close();
}
for (const [k, s] of Object.entries(out)) { console.log(k, s.size); [...s].slice(0, 40).forEach((x) => console.log("   ", x)); }
await b.close(); srv.close();
