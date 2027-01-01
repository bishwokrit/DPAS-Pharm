// Drug index: search + tag filters, a detail sheet per drug (the drug card — name, class, mechanism, indications,
// contraindications, adverse effects, interactions, patient factors, extra — plus every lecture mention,
// a quiz built from questions that mention it) and side-by-side compare. Flashcards live on drugs/flashcards.html.
(function () {
  const CFG = JSON.parse(document.getElementById("drug-data").textContent), DR = CFG.drugs;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const cite = (s) => (s ? ` <span class="cite">${esc(s)}</span>` : "");
  const tb = (f) => (f.tb && f.src !== "FDA label" ? '<span class="tag tb">TB</span>' : "");
  const $ = (id) => document.getElementById(id);
  let tag = "", q = "", picked = [];
  // every card has the same fields, in this order (work/drugs.py SECTIONS)
  const SECS = [["moa", "Mechanism of action"], ["ind", "Indications"], ["contra", "Contraindications"], ["ae", "Adverse effects"],
    ["ix", "Clinically significant interactions"], ["pt", "Distinguishing characteristics / patient-specific factors"], ["extra", "Extra information"]];
  // EKG trainer pages (docs/sketch/ekg/) shown on these drugs' sheets while Sketch mode is on
  const NODE = [["effects/drugs/node", "Watch it slow the strip"], ["learn/afrvr", "AF with a fast rate"], ["learn/afwpw", "Why never in AF with WPW"]];
  const LONGQT = [["effects/drugs/qt", "Watch the QT stretch"], ["effects/qtc", "QTc calculator"], ["learn/tdp", "Torsades"]], TCA = [["effects/drugs/tca", "What an overdose does to the QRS"]], SHIFT = [["effects", "Drag potassium up and down"], ["learn/hyperk", "Hyperkalemia: peaked T waves"]];
  const EKG = {
    Atropine: [["cases/brady", "Slow pulse case"], ["learn/avb3", "Complete heart block"]],
    Epinephrine: [["cases/vf", "VF arrest case"], ["cases/asys", "Asystole case"]],
    Diltiazem: NODE, Verapamil: NODE, Metoprolol: NODE, Esmolol: NODE, Atenolol: NODE, Propranolol: NODE,
    Digoxin: [["effects/drugs/dig", "Watch the ST segment sag"], ["sheets/lytes", "Digoxin effect and toxicity"], ["learn/afwpw", "Why never in AF with WPW"]],
    Insulin: SHIFT, "Regular insulin": SHIFT, Albuterol: SHIFT,
    Amitriptyline: TCA, Nortriptyline: TCA, Imipramine: TCA, Clomipramine: TCA,
    Methadone: LONGQT, Ondansetron: LONGQT, Haloperidol: LONGQT, Chlorpromazine: LONGQT, Clarithromycin: LONGQT, Moxifloxacin: LONGQT,
  };
  const NONE = '<p class="dx-none">Not covered in the lectures or assigned reading yet.</p>';
  const clsLine = (d) => (d.cls === "Not covered in materials" ? '<span class="muted">Not covered in our course sources</span>' : `${esc(d.cls)}${cite(d.cls_src)}`);
  const secFacts = (d, k) => d.facts.filter((f) => (f.sec || "extra") === k && (showTb || !f.tb));  // textbook facts only when "Include textbook" is on
  const lis = (fs) => (fs.length ? `<ul>${fs.map((f) => `<li>${tb(f)}${md(f.text).replace(/^Boxed warning( \([^)]*\))?:/, '<strong class="dx-boxed">$&</strong>')}${cite(f.src)}</li>`).join("")}</ul>` : NONE);
  // the drug card: generic name (and brand names) · class · then each field
  const card = (d) => `<dl class="dx-card">
      <div class="dx-row"><dt>Generic name</dt><dd><strong>${esc(d.name)}</strong>${d.aliases.filter((a) => /^[A-Z]/.test(a) && a !== d.name && !/^NAPQI$/.test(a)).length ? ` <span class="muted">(${d.aliases.filter((a) => /^[A-Z]/.test(a) && !/^NAPQI$/.test(a)).map(esc).join(", ")})</span>` : ""}</dd></div>
      <div class="dx-row"><dt>Drug class</dt><dd>${clsLine(d)}</dd></div>
      ${(d.sg || []).length ? `<div class="dx-row"><dt>In the study guide</dt><dd>${d.sg.map((k) => `<span class="cite">SG ${esc(k)}</span>`).join(" ")}</dd></div>` : ""}
      ${SECS.map(([k, label]) => `<div class="dx-row${secFacts(d, k).length ? "" : " is-none"}"><dt>${label}</dt><dd>${lis(secFacts(d, k))}</dd></div>`).join("")}
      ${SECS.some(([k]) => !secFacts(d, k).length) ? `<div class="dx-row dx-nonesum"><dt>Not covered</dt><dd><p class="dx-none">${SECS.filter(([k]) => !secFacts(d, k).length).map(([, l]) => l.toLowerCase().replace(/ \/ .*/, "")).join(" · ")}</p></dd></div>` : ""}
    </dl>`;

  // ---- sorting: A–Z, Z–A, by drug class (grouped), by period (grouped), most mentioned, most complete card; remembered per browser
  const sto = { get: (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* */ } } };
  let sort = sto.get("dx:sort2", "unit");  // unit order is the default
  // textbook-only drugs: every fact comes from the assigned reading, none from a slide or the study guide
  const tbOnly = (d) => d.facts.length > 0 && d.facts.every((f) => f.tb);
  let showTb = sto.get("dx:tb2", "0") === "1";  // lecture drugs and facts by default; textbook ones on request
  $("dx-tbonly").checked = showTb;
  $("dx-tbn").textContent = `(${DR.filter(tbOnly).length})`;
  // study-guide drugs: named in the course's cumulative study guide & worksheet
  const inSg = (d) => (d.sg || []).length > 0;
  const hasSg = DR.some(inSg);  // the switch is remembered across semesters, but only means something where there is a study guide
  if (!hasSg) $("dx-sgonly").closest("label").hidden = true;
  let sgOnly = hasSg && sto.get("dx:sgonly", "0") === "1";
  $("dx-sgonly").checked = sgOnly;
  $("dx-sgn").textContent = `(${DR.filter(inSg).length})`;
  $("dx-sgonly").addEventListener("change", (e) => { sgOnly = e.target.checked; sto.set("dx:sgonly", sgOnly ? "1" : "0"); draw(); });
  $("dx-tbonly").addEventListener("change", (e) => { showTb = e.target.checked; sto.set("dx:tb2", showTb ? "1" : "0"); draw(); });
  // a short family name for grouping (the full class stays on each card)
  const family = (d) => {
    const c = d.cls;
    if (c === "Not covered in materials") return "Class not in our sources";
    if (/Biologic DMARD/.test(c)) return "Biologic DMARDs";
    if (/DMARD/.test(c)) return "Conventional & targeted DMARDs";
    if (/NSAID/.test(c) && !/not an NSAID/.test(c)) return "NSAIDs";
    if (/analgesic|opioid|antipyretic/i.test(c)) return "Analgesics & opioids";
    if (/CYP|inducer|inhibitor/.test(c)) return "CYP inducers & inhibitors";
    if (/Anticoagulant|Antiplatelet|reversal/i.test(c)) return "Anticoagulants, antiplatelets & reversal";
    if (/agonist|antagonist/i.test(c)) return "Receptor agonists & antagonists";
    if (/Antidote/.test(c)) return "Antidotes";
    return c;
  };
  const filled = (d) => SECS.filter(([k]) => secFacts(d, k).length).length + (d.cls === "Not covered in materials" ? 0 : 1);
  const byName = (a, b) => a.name.localeCompare(b.name);
  const SORTS = {
    az: [byName, null], za: [(a, b) => b.name.localeCompare(a.name), null],
    class: [(a, b) => (family(a) === "Class not in our sources") - (family(b) === "Class not in our sources") || family(a).localeCompare(family(b)) || byName(a, b), family],
    unit: [(a, b) => (a.unit || 99) - (b.unit || 99) || byName(a, b), (d) => d.group || `Period ${d.unit}`],
    mentions: [(a, b) => b.n_mentions - a.n_mentions || byName(a, b), null],
    complete: [(a, b) => filled(b) - filled(a) || byName(a, b), null],
  };
  if (!SORTS[sort]) sort = "unit";
  $("dx-sort").value = sort;
  $("dx-sort").addEventListener("change", (e) => { sort = e.target.value; sto.set("dx:sort2", sort); draw(); });

  // ---- grid: every tile is built once; searching and filtering only show, hide or reorder them, so typing never stalls
  const grid = $("dx-grid"), T = new Map(), H = new Map();
  const metaOf = (d) => `${filled(d)} of 8 fields · ${d.n_mentions} mention${d.n_mentions === 1 ? "" : "s"} in lectures`;
  let order = "", metaTb = showTb;
  function build() {
    grid.innerHTML = DR.map((d, i) => `<button class="dx-tile appear in" data-i="${i}" data-name="${esc(d.name)}" id="${slug(d.name)}" hidden>
      <span class="dx-pick" data-pick title="Add to compare">+</span>
      <span class="dx-unit">${d.group || `Period ${d.unit}`}${tbOnly(d) ? ' <span class="tag tb" title="Textbook-only drug: from the assigned reading, not the slides">TB</span>' : ""}</span><span class="dx-name">${esc(d.name)}</span><span class="dx-cls">${d.cls === "Not covered in materials" ? "" : esc(d.cls)}</span>
      <span class="dx-tags-mini">${d.tags.slice(0, 3).map((t) => `<i>${esc(t)}</i>`).join("")}</span>
      <span class="dx-meta">${metaOf(d)}</span></button>`).join("");
    [...grid.children].forEach((el) => { const d = DR[+el.dataset.i]; T.set(d.name, { el, hay: (d.name + " " + d.cls + " " + d.aliases.join(" ") + " " + d.tags.join(" ") + " " + d.facts.map((f) => f.text).join(" ")).toLowerCase() }); });
    grid.addEventListener("click", (e) => {
      const b = e.target.closest(".dx-tile"); if (!b) return;
      e.target.closest("[data-pick]") ? togglePick(b.dataset.name) : open(b.dataset.name, b);
    });
  }
  function draw() {
    if (!T.size) build();
    pills();
    const qq = q.toLowerCase(), [cmp, group] = SORTS[sort], n = new Map(), show = new Set();
    const sorted = [...DR].sort(cmp);
    sorted.forEach((d) => {
      if ((showTb || !tbOnly(d)) && (!sgOnly || inSg(d)) && (!tag || d.tags.includes(tag)) && (!qq || T.get(d.name).hay.includes(qq))) { show.add(d.name); if (group) n.set(group(d), (n.get(group(d)) || 0) + 1); }
    });
    const key = sort + (showTb ? "+" : "");
    if (order !== key) {  // a new sort: put the same tiles (and their group headings) in the new order
      order = key; H.clear();
      const f = document.createDocumentFragment(); let last = null;
      sorted.forEach((d) => {
        const g = group ? group(d) : null;
        if (g && g !== last) { const h = document.createElement("h2"); h.className = "dx-group"; h.append(g + " ", document.createElement("span")); H.set(g, h); f.append(h); }
        last = g; f.append(T.get(d.name).el);
      });
      grid.replaceChildren(f);
    }
    if (metaTb !== showTb) { metaTb = showTb; DR.forEach((d) => (T.get(d.name).el.querySelector(".dx-meta").textContent = metaOf(d))); }
    DR.forEach((d) => { const el = T.get(d.name).el, off = !show.has(d.name); if (el.hidden !== off) el.hidden = off; });
    H.forEach((h, g) => { const c = n.get(g) || 0; h.hidden = !c; h.lastChild.textContent = c; });
    // one tap to any group (course order only); the badge on each card repeats the heading, so it shows only in the other orders
    grid.dataset.sort = sort;
    $("dx-jump").hidden = sort !== "unit" || n.size < 2;
    $("dx-jump").innerHTML = sort === "unit" ? [...H].filter(([g]) => n.get(g)).map(([g], i) => `<button type="button" data-g="${esc(g)}">${esc(g.replace(/^From /, ""))}<span>${n.get(g)}</span></button>`).join("") : "";
    paintPicks();
    $("dx-empty").hidden = show.size > 0;
  }
  $("dx-jump").addEventListener("click", (e) => { const b = e.target.closest("button"), h = b && H.get(b.dataset.g); if (h) window.dpasGo(h); });
  function paintPicks() {
    grid.querySelectorAll(".dx-pick.on").forEach((x) => { x.classList.remove("on"); x.textContent = "+"; });
    picked.forEach((name) => { const x = T.get(name)?.el.querySelector(".dx-pick"); if (x) { x.classList.add("on"); x.textContent = "✓"; } });
  }
  $("dx-q").addEventListener("input", (e) => { q = e.target.value; draw(); });
  // tag filters live in a panel that opens from the Filter button; the active filter shows as a removable pill
  const panel = (open) => { $("dx-tags-wrap").classList.toggle("open", open); $("dx-filter").setAttribute("aria-expanded", open); $("dx-filter").classList.toggle("on", open); };
  $("dx-filter").addEventListener("click", () => panel(!$("dx-tags-wrap").classList.contains("open")));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && $("dx-tags-wrap").classList.contains("open") && $("dx-sheet").hidden) panel(false); });
  const setTag = (t) => {
    tag = t;
    document.querySelectorAll("#dx-tags [data-tag]").forEach((x) => x.classList.toggle("on", x.dataset.tag === t));
    draw();
  };
  // the active filters as removable pills next to the Filter button (tag, study-guide only, textbook-only hidden)
  function pills() {
    const P = [];
    if (tag) P.push([tag, "Clear filter", () => setTag("")]);
    if (sgOnly) P.push(["Study guide only", "Show all drugs", () => { $("dx-sgonly").click(); }]);
    if (!showTb) P.push(["Lecture drugs only", "Include textbook drugs", () => { $("dx-tbonly").click(); }]);
    $("dx-active").innerHTML = P.map(([t, h]) => `<button class="dx-pill" title="${esc(h)}" aria-label="${esc(h)}">${esc(t)}<span aria-hidden="true">×</span></button>`).join("");
    $("dx-active").querySelectorAll("button").forEach((b, i) => b.addEventListener("click", P[i][2]));
  }
  document.querySelectorAll("#dx-tags [data-tag]").forEach((b) => b.addEventListener("click", () => {
    setTag(b.dataset.tag); if (b.dataset.tag) setTimeout(() => panel(false), 220);
  }));

  // ---- compare (pick two): a floating tray shows your picks
  const tray = document.createElement("div");
  tray.className = "dx-tray"; tray.setAttribute("role", "region"); tray.setAttribute("aria-label", "Compare drugs"); document.body.append(tray);
  function paintTray() {
    tray.classList.toggle("on", picked.length > 0);
    tray.innerHTML = `<span class="dx-tray-l">Compare</span>${picked.map((n) => `<span class="dx-chip">${esc(n)}<button data-un="${esc(n)}" aria-label="Remove">×</button></span>`).join("")}
      ${picked.length < 2 ? '<span class="dx-tray-hint">Pick one more</span>' : ""}<button class="btn small" data-go ${picked.length < 2 ? "disabled" : ""}>Compare →</button>`;
    tray.querySelectorAll("[data-un]").forEach((x) => x.onclick = () => togglePick(x.dataset.un));
    tray.querySelector("[data-go]").onclick = () => compare();
  }
  function togglePick(name) {
    picked = picked.includes(name) ? picked.filter((n) => n !== name) : [...picked, name].slice(-2);
    $("dx-cmp").hidden = picked.length < 2;
    paintTray(); paintPicks();
  }
  $("dx-cmp").addEventListener("click", () => compare());
  function compare() {
    const [a, b] = picked.map((n) => DR.find((d) => d.name === n));
    if (!a || !b) return;
    const tags = [...new Set([...a.tags, ...b.tags])].sort((x, y) => (b.tags.includes(y) && a.tags.includes(y)) - (b.tags.includes(x) && a.tags.includes(x)));
    const mark = (d, t) => d.tags.includes(t) ? '<span class="dx-yes">●</span>' : '<span class="dx-no">—</span>';
    // field by field, side by side: the same row for both drugs
    const fieldRows = [["Drug class", (d) => clsLine(d)], ...SECS.map(([k, label]) => [label, (d) => lis(secFacts(d, k))])]
      .map(([label, f]) => `<div class="dx-cmp-row"><div class="dx-cmp-k">${label}</div><div class="dx-cmp-v">${f(a)}</div><div class="dx-cmp-v">${f(b)}</div></div>`).join("");
    sheet(`<div class="dx-sh-top"><div><div class="kicker">Compare</div><h2>${esc(a.name)} <span class="dx-vs">vs</span> ${esc(b.name)}</h2></div><span class="dx-ctl"><button class="sk-x" data-expand aria-label="Expand to full screen" title="Full screen">⤢</button><button class="sk-x" data-close aria-label="Close">✕</button></span></div>
      <div class="dx-swap">${[a, b].map((d, i) => `<label><span class="small muted">${i ? "Against" : "Drug"}</span><select data-swap="${i}" aria-label="${i ? "Second" : "First"} drug in the comparison">${DR.filter((x) => x.name !== (i ? a : b).name).map((x) => `<option ${x.name === d.name ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select></label>`).join('<span class="dx-vs">vs</span>')}</div>
      <table class="dx-matrix"><thead><tr><th></th><th>${esc(a.name)}</th><th>${esc(b.name)}</th></tr></thead><tbody>
        ${tags.map((t) => `<tr class="${a.tags.includes(t) && b.tags.includes(t) ? "both" : ""}"><td>${esc(t)}</td><td>${mark(a, t)}</td><td>${mark(b, t)}</td></tr>`).join("")}
        <tr><td>Lecture mentions</td><td>${a.n_mentions}</td><td>${b.n_mentions}</td></tr></tbody></table>
      <div class="dx-acts"><button class="btn small" data-qboth>Quiz me on both</button></div>
      <h4>Field by field</h4><div class="dx-cmp-fields"><div class="dx-cmp-row dx-cmp-head"><div></div><div>${esc(a.name)} <a class="dx-utd-s" href="${esc(a.utd)}" target="_blank" rel="noopener noreferrer">UpToDate ↗<span class="sr-only"> (opens an outside site)</span></a></div><div>${esc(b.name)} <a class="dx-utd-s" href="${esc(b.utd)}" target="_blank" rel="noopener noreferrer">UpToDate ↗<span class="sr-only"> (opens an outside site)</span></a></div></div>${fieldRows}</div>`);
    $("dx-sheet-in").querySelector("[data-qboth]").onclick = () => quizFor({ name: `${a.name} + ${b.name}`, pattern: `${a.pattern}|${b.pattern}` });
    // swap either drug in place: no need to close the comparison and start over
    $("dx-sheet-in").querySelectorAll("[data-swap]").forEach((sel) => sel.addEventListener("change", () => {
      picked[+sel.dataset.swap] = sel.value; paintTray(); paintPicks(); compare();
    }));
  }

  // ---- detail sheet
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let closing = 0, molKill = null;  // the drug's structure, faint in the panel's top-right corner
  function sheet(htmlStr, from) {
    molKill?.(); molKill = null;
    const sh = $("dx-sheet"), wasOpen = sh.classList.contains("open");
    $("dx-sheet-in").innerHTML = htmlStr; sh.hidden = false; $("dx-scrim").hidden = false; sh.scrollTop = 0; clearTimeout(closing);
    if (from && !calm && !wasOpen && sh.animate) {
      // the card flips over and grows into the side panel
      sh.style.transition = "none"; sh.classList.add("open");
      const a = from.getBoundingClientRect(), z = sh.getBoundingClientRect();
      const dx = a.left + a.width / 2 - (z.left + z.width / 2), dy = a.top + a.height / 2 - (z.top + z.height / 2);
      sh.animate([
        { transform: `perspective(1400px) translate(${dx}px, ${dy}px) scale(${a.width / z.width}, ${a.height / z.height}) rotateY(-100deg)`, opacity: 0, borderRadius: "18px" },
        { transform: `perspective(1400px) translate(${dx * 0.35}px, ${dy * 0.35}px) scale(${0.6 + 0.4 * a.width / z.width}, ${0.75 + 0.25 * a.height / z.height}) rotateY(-40deg)`, opacity: 1, offset: 0.45 },
        { transform: "none", opacity: 1, borderRadius: "0px" }], { duration: 620, easing: "cubic-bezier(.2,.8,.2,1)" }).onfinish = () => (sh.style.transition = "");
      from.animate([{ transform: "perspective(900px) rotateY(0)" }, { transform: "perspective(900px) rotateY(90deg)", opacity: 0, offset: 0.5 }, { transform: "perspective(900px) rotateY(0)", opacity: 1 }], { duration: 700, easing: "ease-in-out" });
      $("dx-scrim").classList.add("open");
    } else requestAnimationFrame(() => { sh.classList.add("open"); $("dx-scrim").classList.add("open"); });
    document.documentElement.style.overflow = "hidden";
    $("dx-sheet-in").querySelectorAll("[data-close]").forEach((x) => x.addEventListener("click", close));
    // expand: the panel fills the screen (remembered); tap again to go back to the side panel
    const full = (on) => { sh.classList.toggle("full", on); try { localStorage.setItem("dx:full", on ? "1" : ""); } catch { /* */ }
      $("dx-sheet-in").querySelectorAll("[data-expand]").forEach((x) => { x.textContent = on ? "⤡" : "⤢"; x.title = on ? "Back to side panel" : "Full screen"; x.setAttribute("aria-label", x.title); }); };
    $("dx-sheet-in").querySelectorAll("[data-expand]").forEach((x) => x.addEventListener("click", () => full(!sh.classList.contains("full"))));
    full((() => { try { return !!localStorage.getItem("dx:full"); } catch { return false; } })());
  }
  function close() {
    molKill?.(); molKill = null;
    $("dx-sheet").classList.remove("open"); $("dx-scrim").classList.remove("open");
    closing = setTimeout(() => { $("dx-sheet").hidden = true; $("dx-scrim").hidden = true; }, 280);
    document.documentElement.style.overflow = "";
    if (location.hash) history.replaceState(null, "", location.pathname);
  }
  $("dx-scrim").addEventListener("click", close);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("dx-sheet").hidden) close(); });

  function open(name, from) {
    const d = DR.find((x) => x.name === name);
    if (!d) return;
    history.replaceState(null, "", "#" + slug(d.name));
    sheet(`<div class="dx-sh-top"><div><div class="kicker">${d.group || `Period ${d.unit}`}</div><h2>${esc(d.name)}</h2>
      ${d.cls === "Not covered in materials" ? '<div class="muted small">Drug class: not covered in our course sources</div>' : `<div class="muted">${esc(d.cls)}${cite(d.cls_src)}</div>`}</div><span class="dx-ctl"><button class="sk-x" data-expand aria-label="Expand to full screen" title="Full screen">⤢</button><button class="sk-x" data-close aria-label="Close">✕</button></span></div>
      <div class="dx-tags-mini" style="margin:12px 0 4px">${d.tags.map((t) => `<i>${esc(t)}</i>`).join("")}</div>
      <div class="dx-acts"><button class="btn small" data-quiz>Quiz me on ${esc(d.name)}</button><a class="btn ghost small dx-utd" href="${esc(d.utd)}" target="_blank" rel="noopener noreferrer" title="Opens UpToDate in a new tab (needs your school or personal subscription)">UpToDate ↗</a><select data-vs aria-label="Compare with another drug"><option value="">Compare with…</option>${DR.filter((x) => x.name !== d.name).map((x) => `<option>${esc(x.name)}</option>`).join("")}</select></div>
      <h4>Drug card</h4><div class="dx-facts">${card(d)}</div>
      <h4>In your lectures (${d.n_mentions})</h4>${d.mentions.length ? `<ul class="dx-ment">${d.mentions.filter((m) => showTb || !m.tb).map((m) => `<li><span class="small muted">${esc(m.lid)} · ${esc(m.where)}</span><div>${m.tb ? '<span class="tag tb">TB</span>' : ""}${md(m.text)}${cite(m.src)}</div><a class="jump" href="${esc(m.href)}">Open →</a></li>`).join("")}</ul>` : `<p class="muted small">${!tbOnly(d) ? "No study guide mentions it by name yet." : "Only in the assigned reading so far."}</p>`}
      <p class="small muted" style="margin-top:16px">Every field comes from the lecture slides, the course drug guide, or the assigned textbook pages (<span class="tag tb">TB</span> = textbook only). Pharmacology 2 boxed warnings were checked against FDA labels in January 2027. Fields fill in as later periods teach the drug.</p><p class="dx-med"><strong>For studying only, not medical advice.</strong> Doses and warnings here are simplified for the exam; confirm with current official prescribing information before any clinical use. <a href="../legal/index.html#medical">Medical disclaimer</a></p>`, from);
    const s = $("dx-sheet-in");
    setTimeout(() => window.dpasMolData?.("../").then((M) => { if (!$("dx-sheet").hidden && M[d.name] && s.querySelector("h2")?.textContent === d.name && !molKill) molKill = window.dpasMol3d($("dx-sheet"), $("dx-sheet"), M[d.name], { size: innerWidth < 700 ? 180 : 260 }); }), calm ? 0 : 660);
    // Sketch mode only: the EKG trainer pages that show this drug at work
    const sk = (() => { try { return JSON.parse(localStorage.getItem("sketch")) === true; } catch { return false; } })();
    if (sk && EKG[d.name]) s.querySelector(".dx-facts").insertAdjacentHTML("afterend", `<div class="dx-ekg"><span class="dx-ekg-k">On the EKG</span>${EKG[d.name].map(([h, t]) => `<a href="../sketch/ekg/index.html#/${h}">${esc(t)} →</a>`).join("")}</div>`);
    s.querySelector("[data-quiz]").addEventListener("click", () => quizFor(d));
    s.querySelector("[data-vs]").addEventListener("change", (e) => { if (e.target.value) { picked = [d.name, e.target.value]; paintTray(); paintPicks(); compare(); } });
  }

  // ---- quiz: every self-test and exam question that mentions this drug
  let bank = null;
  async function loadBank() {
    if (bank) return bank;
    bank = [];
    await Promise.all(CFG.lectures.map((lid) => fetch(`../${lid}/kb.json${document.documentElement.dataset.v ? "?v=" + document.documentElement.dataset.v : ""}`).then((r) => r.json()).then((kb) =>
      kb.quiz.forEach((x) => bank.push({ ...x, id: `${lid}:${x.id}`, link: x.link ? { ...x.link, href: `../${lid}/index.html${x.link.href}` } : null }))).catch(() => {})));
    await Promise.all(CFG.exams.map((e) => fetch(`../exams/${e}/quiz.json${document.documentElement.dataset.v ? "?v=" + document.documentElement.dataset.v : ""}`).then((r) => r.json()).then((qs) =>
      qs.forEach((x) => bank.push({ ...x, link: x.link ? { ...x.link, href: x.link.href.replace(/^\.\.\/\.\.\//, "../") } : null }))).catch(() => {})));
    return bank;
  }
  async function quizFor(d) {
    const re = new RegExp(`\\b(${d.pattern})\\b`, "i");
    const qs = (await loadBank()).filter((x) => re.test(x.stem + " " + Object.values(x.options).join(" ") + " " + (x.why || "")));
    if (!qs.length) { alert(`No practice questions mention ${d.name} yet.`); return; }
    close();
    window.dpasQuiz?.start(qs.sort(() => Math.random() - 0.5).slice(0, 15), { title: `${d.name} · ${qs.length} question${qs.length > 1 ? "s" : ""}` });
  }

  draw(); paintTray();
  const want = location.hash.slice(1), hit = DR.find((d) => slug(d.name) === want);
  if (hit) open(hit.name);
  addEventListener("hashchange", () => { const d = DR.find((x) => slug(x.name) === location.hash.slice(1)); if (d) open(d.name); });  // site search jumps here
})();
