"""Site-wide pieces: search index, whole-site Sidekick data, version stamping, Review hub, drug index."""
import html
import json
import re
from datetime import date
import sys
from urllib.parse import quote

from build_site import DOCS, ROOT, SITE_NAME, slug, page, SEARCH_ICON  # shared helpers
from sem import WORK, INPUTS, OUTPUTS, SHARED, UNIT, TAG, wording, ALL as SEMESTERS, S as SEM  # this semester's folders


# ---------------------------------------------------------------- site-wide search index
def stamp_versions():
    """Cache-busting: every page asks for assets/data with ?v=<content hash>, so a new build is fetched immediately
    instead of browsers reusing yesterday's copy."""
    import hashlib
    h = hashlib.sha1()
    others = [s["path"] for s in SEMESTERS if s["path"] and s["id"] != SEM["id"]]  # another semester's pages stay untouched
    mine = lambda f: not any(f.relative_to(DOCS).as_posix().startswith(p) for p in others)  # noqa: E731
    for f in sorted([*(DOCS / "assets").rglob("*.*"), *filter(mine, DOCS.rglob("*.json"))]):
        h.update(f.read_bytes())
    v = h.hexdigest()[:10]
    for page_ in filter(lambda f: mine(f) and "ekg" not in f.parts, DOCS.rglob("*.html")):  # the EKG trainer has its own versioned offline copy
        t = page_.read_text()
        t2 = re.sub(r'(assets/[\w\-/]+\.(?:css|js|mjs|svg))(\?v=\w+)?"', rf'\1?v={v}"', t)
        t2 = re.sub(r'<html lang="en"( data-v="\w+")?', f'<html lang="en" data-v="{v}"', t2, count=1)
        if t2 != t:
            page_.write_text(t2)
    return v


def global_kb(syl, sched, built, exams):
    """Sidekick for every non-lecture page: all lectures merged, plus the site's pages and the course calendar,
    so students can ask it things instead of searching. Links are relative to the site root."""
    kbs = {lid: json.loads((DOCS / lid / "kb.json").read_text()) for lid in built}
    g = {"lecture": "ALL", "title": "All lectures · whole site", "chunks": [], "cards": [], "quiz": [], "brief": [], "summary": [], "faq": [],
         "lectures": next(iter(kbs.values()))["lectures"] if kbs else [], "source": None, "global": True}
    for lid, k in kbs.items():
        g["chunks"] += [{**c, "lid": lid, "where": f"{lid} · {c['where']}"} for c in k["chunks"]]
        g["cards"] += [{**c, "lid": lid} for c in k["cards"]]
        g["quiz"] += [{**q, "id": f"{lid}:{q['id']}", "raw": q["id"], "lid": lid,
                       "link": ({**q["link"], "href": f"{lid}/index.html{q['link']['href']}"} if q.get("link") else None)} for q in k["quiz"]]
        g["brief"] += [{**b, "part": f"{lid} · {b['part']}"} for b in k["brief"]]
        g["summary"] += k["summary"][:3]
        g["faq"] += k["faq"][:4]
    g["pages"] = [{"t": x["t"], "u": x["u"]} for x in search_index(syl, sched, built, exams) if x.get("g") == "Pages"] + [
        {"t": "What you need on the final", "u": "syllabus/index.html#final"}]
    cal = [f"{c['date']}: class — {c['topic']}" for c in sched["classes"]] + [f"{d['date']}: {d['kind']} — {d['label']}" + (f" (note: {d['note']})" if d.get("note") else "") for d in sched["due"]]
    gr = sched["grading"]
    g["course"] = ("COURSE CALENDAR (from the syllabus):\n" + "\n".join(sorted(cal)) + "\n\nGRADING: " +
                   "; ".join(f"{i['label']} {i['weight']}% ({i['count']} × {round(i['points_each'], 2)} pts)" for i in gr["items"]) +
                   (f"; bonus: {gr['bonus']['rule']}" if gr.get("bonus") else "") + (f"\nNOTE: {gr['draft']}" if gr.get("draft") else "") + "\nSCALE: " + ", ".join(f"{L} ≥ {p / 10:g}%" for L, p, _ in gr["scale"] if p) +
                   "\nRULES: " + " ".join(gr["rules"]))
    return g


def search_index(syl, sched, built, exams):
    """Small entries for the ⌘K search: {t: text, g: group, u: url (from site root), s: citation}."""
    # "k": "go" marks the short list the search box offers before anything is typed
    out = [{"t": "Home", "g": "Pages", "u": "index.html"},
           {"t": "Drug library: every drug, with compare and flashcards", "g": "Pages", "u": "drugs/index.html", "k": "go"},
           {"t": "Prepare: practice quizzes, self-tests and recaps", "g": "Pages", "u": "practice/index.html", "k": "go"},
           {"t": "Insight: Daily 10, your misses and weakest topics", "g": "Pages", "u": "review/index.html", "k": "go"},
           {"t": "Anki deck builder", "g": "Pages", "u": "anki/index.html", "k": "go"},
           {"t": "Schedule and due dates", "g": "Pages", "u": "syllabus/index.html#schedule", "k": "go"},
           {"t": "Grade calculator", "g": "Pages", "u": "syllabus/index.html#calc", "k": "go"},
           {"t": "Syllabus", "g": "Pages", "u": "syllabus/index.html"}]
    for ex in exams:
        out.append({"t": ex["title"], "g": "Pages", "u": f"exams/{ex['id']}/index.html"})
    for lid, b in built.items():
        kb = json.loads((DOCS / lid / "kb.json").read_text())
        out.append({"t": f"{lid} study guide: {b['title']}", "g": "Pages", "u": f"{lid}/index.html"})
        for ch in kb["chunks"]:
            out.append({"t": ch["text"], "g": f"{lid} · {ch['where']}", "u": f"{lid}/index.html#{ch['anchor']}", "s": ch["src"]})
        for c in kb["cards"]:
            out.append({"t": f"{c['q']} — {c['a']}", "g": f"{lid} · {wording('Cram sheet')}", "u": f"{lid}/index.html#cram", "s": c["src"]})
        for q in kb["quiz"]:
            out.append({"t": q["stem"], "g": f"{lid} · Self-test", "u": f"{lid}/index.html#{q['id']}", "s": q.get("src", "")})
        for s in kb["summary"]:
            out.append({"t": s["text"], "g": f"{lid} · Summary", "u": f"{lid}/index.html#summary", "s": s["src"]})
    for l in syl["lectures"]:
        for o in l["objectives"]:
            if l["id"] in built:
                out.append({"t": f"{o['id']} {o['text']}", "g": f"{l['id']} · Objectives", "u": f"{l['id']}/index.html#objectives"})
    for ex in exams:
        res = DOCS / "exams" / ex["id"] / "questions.json"
        if res.exists():
            for q in json.loads(res.read_text()):
                out.append({"t": q["stem"], "g": f"{ex['title']}", "u": f"exams/{ex['id']}/index.html#q-{q['id']}", "s": q.get("src", "")})
    sys.path.insert(0, str(SHARED))
    import drugs as DR
    for d in DR.DRUGS:
        out.append({"t": (d['name'] if d['cls'].startswith('Not covered') else f"{d['name']}: {d['cls']}"), "k": "drug", "g": "Drug index", "u": f"drugs/index.html#{slug(d['name'])}"})
        for f in d["facts"]:
            out.append({"t": f"{d['name']}: {f['text']}", "g": "Drug index", "u": f"drugs/index.html#{slug(d['name'])}", "s": f["src"]})
    for d in sched["due"]:
        out.append({"t": f"{d['label']} — {date.fromisoformat(d['date']).strftime('%a, %b %-d')}", "g": "Schedule", "u": "syllabus/index.html#schedule"})
    for u, r in sched["readings"].items():
        out.append({"t": f"{UNIT} {u} reading: {r}", "g": "Syllabus", "u": "syllabus/index.html#" + ("schedule" if TAG else "units")})
    for r in sched["grading"]["rules"]:
        out.append({"t": r, "g": "Syllabus · rules", "u": "syllabus/index.html#grading"})
    return out


# ---------------------------------------------------------------- exam-week review dashboard
def review_page(syl, built, exams):
    cfg = json.dumps({"lectures": [{"id": lid, "title": b["title"], "unit": int(b["unit"]), "parts": [{"n": i, "name": n, "anchor": an} for i, n, an in b["parts"]]} for lid, b in built.items()],
                      "exams": [{"id": e["id"], "title": e["title"], "unit": int(e.get("unit") or 0)} for e in exams],
                      "units": syl["units"], "assess": "quiz" if any(e.get("kind") == "quiz" for e in syl.get("exams", [])) else "exam",
                      "upcoming": [{"label": e["label"], "date": e["date"], "time": e["time"], "unit": e["unit"]} for e in syl.get("exams", [])]}).replace("</", "<\\/")
    sci = [("Testing beats rereading", "61% vs 40%", "remembered a week later by students who tested themselves, against students who only reread.", "Every session here is questions, not reading.", "Roediger & Karpicke, 2006", "https://pubmed.ncbi.nlm.nih.gov/16507066/"),
           ("Gaps make it stick", "20–40%", "of the time left is about the best gap when the test is a week out. For a test a year away it is 5–10%.", "That is why parts come back days later, not minutes later.", "Cepeda et al., 2008", "https://pubmed.ncbi.nlm.nih.gov/19076480/"),
           ("Mix the topics", "61% vs 38%", "on a surprise test a month later, mixed practice against one topic at a time. These were math classes.", "Best next 10 shuffles three parts together.", "Rohrer et al., 2020", "https://ies.ed.gov/ncee/wwc/Study/89950"),
           ("Forgetting is a curve", "90%", "is the recall level schedulers use to time a review. Each well-spaced review makes the curve flatter.", "The level chart above uses the same kind of curve.", "How FSRS, Anki’s scheduler, works", "https://expertium.github.io/Algorithm.html")]
    sci = "".join(f'<li><b>{h}.</b> {n} {t} {w} <a href="{u}" target="_blank" rel="noopener">{src}</a></li>' for h, n, t, w, src, u in sci)
    head = lambda k, h, note="", right="": f'<div class="bar-head"><div><p class="kicker">{k}</p><h2>{h}</h2></div><div class="bar-note">{f"<p class=muted>{note}</p>" if note else ""}{right}</div></div>'
    body = f"""<header class="hero wrap in-hero"><div class="in-l"><p class="eyebrow">Insight</p><h1>Read the levels. Skip the guesswork.</h1>
<div class="in-now" id="in-now"></div>
<div class="rv-scope seg" id="rv-scope" role="group" aria-label="What to review"></div><p class="rv-scope-sub" id="rv-scope-sub"></p></div>
<div class="in-card"><div class="in-top"><h2>What you will still know</h2><div class="rv-count" id="rv-count" hidden></div></div>
<div class="in-fc" id="in-fc"></div><div class="in-key" id="in-key"></div><p class="in-note" id="in-note"></p></div></header>
<section class="section barred rv-sec" id="practice"><div class="wrap">{head("Next", "What to study next", "Ranked by what one short session adds by the date above. The tick is where a part lands if you leave it alone.")}
<div class="nx-grid"><ol class="nx" id="next"></ol><div class="nx-side"><div class="goal" id="goal"></div><div class="refill" id="refill"></div></div></div>
<div class="rv-acts" id="act"></div></div></section>
<section class="section barred rv-sec" id="progress"><div class="wrap">{head("Progress", "How you&#x27;re doing", "Every answer on the site counts: self-tests, quizzes, flash sessions.", '<button type="button" class="btn ghost small" id="csv" hidden>Download my data</button>')}
<div class="rv-stats" id="stats"></div><div id="streak"></div><div id="units"></div></div></section>
<section class="section barred rv-sec" id="coverage"><div class="wrap">{head("Coverage", "The map", "Every part of every lecture, shaded by how much of it you have answered and how well. Pick a part to practice it.")}<div id="cover"></div></div></section>
<section class="section barred rv-sec" id="patterns"><div class="wrap">{head("Patterns", "How you remember, and how you miss", "Drawn from your own answers. Each chart opens once there is enough to be worth reading.")}
<div class="mem-grid" id="mem"></div><div id="pat"></div><h3 class="rv-h3">Weakest topics</h3><div id="topics"></div></div></section>
<section class="section barred rv-sec" id="saved"><div class="wrap">{head("Saved", "Your collections")}
<div class="seg rv-tabs" id="rv-tabs"></div><div class="rv-panel" id="rv-panel"></div></div></section>
<div class="wrap rv-new" id="rv-new"><p><b>The rest of this page is waiting for you.</b> Answer your first questions and it adds your streak, weekly trend, repeat mix-ups, weakest topics and saved questions.</p></div>
<div class="wrap"><details class="sci" id="science"><summary>Research behind this page</summary><ul>{sci}</ul></details></div>
<script type="application/json" id="review-data">{cfg}</script>
<script src="../assets/review.js"></script>"""
    return page(f"Insight · {SITE_NAME}", body, depth=1, active="review", subtitle="Insight", nav_links='<a href="#practice">Next</a><a href="#progress">Progress</a><a href="#coverage">Map</a><a href="#patterns">Patterns</a><a href="#saved">Saved</a>')


# ---------------------------------------------------------------- cumulative drug index
def drug_data(built):
    """work/drugs.py entries + every place each drug is mentioned in the study guides (auto-collected)."""
    sys.path.insert(0, str(SHARED))
    import drugs as DR
    kbs = {lid: json.loads((DOCS / lid / "kb.json").read_text()) for lid in built}
    sgp = WORK / "study_guide.json"
    sg = json.loads(sgp.read_text()) if sgp.exists() else {}
    out = []
    for d in DR.DRUGS:
        names = [d["name"]] + d["aliases"]
        pat = re.compile(r"\b(" + "|".join(re.escape(n) for n in names) + r")\b", re.I)
        mentions, seen = [], set()
        for lid, kb in kbs.items():
            for ch in kb["chunks"]:
                key = ch["text"][:80]
                if pat.search(ch["text"]) and key not in seen:
                    seen.add(key)
                    mentions.append({"lid": lid, "where": ch["where"], "text": ch["text"], "src": ch["src"], "tb": ch.get("tb", False), "href": f"../{lid}/index.html#{ch['anchor']}"})
        # UpToDate: a search link built from the name, so every drug (including ones added later) gets one automatically;
        # set "utd" on an entry in work/drugs.py to point at a specific monograph instead.
        utd = d.get("utd") or "https://www.uptodate.com/contents/search?search=" + quote(d["name"]) + "&searchType=PLAIN_TEXT"
        # which items of the course's cumulative study guide name this drug (the "study-guide drugs" filter)
        sg_ids = [k for k, v in sg.items() if pat.search(v["question"] + " " + v["answer"])]
        out.append({**d, "utd": utd, "sg": sg_ids, "mentions": mentions[:12], "n_mentions": len(mentions), "pattern": "|".join(re.escape(n) for n in names)})
    return out


def drugs_page(built, exams):
    data = drug_data(built)
    tags = sorted({t for d in data for t in d["tags"]})
    if TAG:  # cards only last semester taught are grouped under that course
        prev = next(s["name"] for s in SEMESTERS if s["status"] == "archive")
        for d in data:
            d["group"] = f'{UNIT} {d["unit"]}' if d["unit"] else f"From {prev}"
    cfg = json.dumps({"drugs": data, "lectures": list(built), "exams": [e["id"] for e in exams]}, ensure_ascii=False).replace("</", "<\\/")
    body = f"""<header class="hero wrap"><p class="eyebrow appear">Drug index · cumulative</p>
<h1 class="appear" style="--d:.05s">Every drug, <span class="accent-text">one place.</span></h1>
<p class="lede appear" style="--d:.12s">{sum(1 for d in data if any(not f.get("tb") for f in d["facts"]))} drugs from the lectures, each fact cited and every mention linked back to its lecture. Textbook-only drugs and facts are one switch away under Filter.</p></header>
<section class="section" style="border-top:0;padding-top:0"><div class="wrap">
<div class="dx-top"><div class="dx-bar"><div class="dx-search">{SEARCH_ICON}<input id="dx-q" type="search" placeholder="Search drugs, classes, or facts…" autocomplete="off"></div>
<div class="dx-tools"><button class="btn ghost small dx-filter" id="dx-filter" aria-expanded="false" aria-controls="dx-tags-wrap"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Filter</button><span id="dx-active"></span><label class="dx-sort"><span>Sort</span><select id="dx-sort" aria-label="Sort drugs">
<option value="unit">Unit (course order)</option><option value="az">A–Z</option><option value="za">Z–A</option><option value="class">Drug class</option>
<option value="mentions">Most mentioned in lectures</option><option value="complete">Most complete card</option></select></label><a class="btn ghost small" id="dx-drill" href="flashcards.html">Flashcards</a><button class="btn ghost small" id="dx-cmp" hidden>Compare</button></div></div>
<nav class="dx-jump" id="dx-jump" aria-label="Jump to a group"></nav></div>
<div class="dx-tags-wrap" id="dx-tags-wrap"><div class="dx-tags-in"><div class="dx-opts"><label class="dx-check" title="Only drugs named in the course's Units 1–6 Cumulative Study Guide &amp; Worksheet"><input type="checkbox" id="dx-sgonly"><span>Study-guide drugs only <em id="dx-sgn"></em></span></label><label class="dx-check" title="Off: only drugs and facts from the lecture slides. On: also the drugs and facts that come only from the assigned textbook reading."><input type="checkbox" id="dx-tbonly"><span>Include textbook drugs &amp; facts <em id="dx-tbn"></em></span></label></div><div class="dx-tags" id="dx-tags"><button class="sch-chip on" data-tag="">All</button>{"".join(f'<button class="sch-chip" data-tag="{html.escape(t)}">{html.escape(t)}</button>' for t in tags)}</div></div></div>
<div class="dx-grid" id="dx-grid"></div><p class="muted" id="dx-empty" hidden>No drugs match. It may be <strong>not covered in materials</strong> yet.</p>
</div></section>
<aside class="dx-sheet" id="dx-sheet" aria-label="Drug details" hidden><div class="dx-sheet-in" id="dx-sheet-in"></div></aside><div class="dx-scrim" id="dx-scrim" hidden></div>
<script type="application/json" id="drug-data">{cfg}</script>
<script src="../assets/mol3d.js"></script><script src="../assets/drugs.js"></script>"""
    return page(f"Drug index · {SITE_NAME}", body, depth=1, active="drugs", desc="Every drug from the lectures on one page: class, mechanism, uses, adverse effects and interactions, each fact cited.")



# ---------------------------------------------------------------- drug of the day
def dotd_data(built, exams, data):
    """docs/drugs/dotd.json: for every drug already taught in a lecture, a short study card and 5 questions —
    real self-test/exam questions that mention it first, then "which drug?" and "which class?" items built from
    its own cited facts. The page picks one drug per day from the ones taught by that date."""
    import hashlib
    h = lambda s: int(hashlib.sha1(s.encode()).hexdigest(), 16)  # noqa: E731 (stable shuffles, same every build)
    bank = []
    for lid in built:
        for x in json.loads((DOCS / lid / "kb.json").read_text())["quiz"]:
            bank.append({**x, "id": f"{lid}:{x['id']}", "lid": lid, "raw": x["id"], "link": {**x["link"], "href": f"{lid}/index.html{x['link']['href']}"} if x.get("link") else None})
    for e in exams:
        for x in json.loads((DOCS / "exams" / e["id"] / "quiz.json").read_text()):
            bank.append({**x, "link": {**x["link"], "href": x["link"]["href"].replace("../../", "")} if x.get("link") else None})
    pool = [d for d in data if d["mentions"]]
    generic = re.compile(r"first-pass|renal|CYP|P-glycoprotein|protein-bound|narrow|therapeutic index|prodrug|subcutaneous|inhal|sublingual|\bVd\b|half-life|generic name|the lecture", re.I)
    named = re.compile(r"\b(" + "|".join(x["pattern"] for x in data) + r")\b", re.I)
    pats = {o["name"]: re.compile(r"\b(" + o["pattern"] + r")\b", re.I) for o in pool}
    plain = {o["name"]: [f for f in o["facts"] if len(f["text"]) < 160 and not generic.search(f["text"]) and not named.search(f["text"])] for o in pool}  # facts that name no drug
    out = []
    for d in pool:
        pat = re.compile(r"\b(" + d["pattern"] + r")\b", re.I)
        # real questions: the drug in the stem or the right answer beats a passing mention in a wrong option
        real = [x for x in bank if pat.search(x["stem"] + " " + " ".join(x["options"].values()) + " " + (x.get("why") or ""))]
        real.sort(key=lambda x: (not pat.search(x["stem"] + " " + x["options"][x["answer"]]), h(d["name"] + x["id"])))
        made = []
        others = [o for o in pool if o["name"] != d["name"]]
        for i, f in enumerate(d["facts"]):
            text = pat.sub("_____", f["text"].replace("**", ""))
            if len(text) < 40 or "_____" in text[:1] or generic.search(f["text"]):
                continue
            # distractors: drugs that share none of its tags (so the fact can't also be true of them) and aren't named in it
            safe = [o for o in others if not set(o["tags"]) & set(d["tags"]) and not pats[o["name"]].search(f["text"])] or others
            opts = sorted([d["name"], *sorted((o["name"] for o in safe), key=lambda n: h(d["name"] + n + str(i)))[:3]], key=lambda n: h(n + f["text"]))
            made.append({"id": f"dotd:{slug(d['name'])}:f{i}", "stem": f"Which drug fits this fact? “{text}”", "options": dict(zip("ABCD", opts)),
                         "answer": "ABCD"[opts.index(d["name"])], "why": f"{d['name']}: {f['text'].replace('**', '')}", "src": f["src"], "topic": "Drug of the day"})
        if d["cls"] != "Not covered in materials":
            classes = sorted({o["cls"] for o in others if o["cls"] not in ("Not covered in materials", d["cls"])}, key=lambda c: h(d["name"] + c))[:3]
            if len(classes) == 3:
                opts = sorted([d["cls"], *classes], key=lambda c: h(c + d["name"]))
                made.append({"id": f"dotd:{slug(d['name'])}:cls", "stem": f"Which class does {d['name']} belong to?", "options": dict(zip("ABCD", opts)),
                             "answer": "ABCD"[opts.index(d["cls"])], "why": f"{d['name']} is a {d['cls']}.", "src": d.get("cls_src", ""), "topic": "Drug of the day"})
        # "which statement is true of it?": its own fact against other drugs' facts that name no drug and share no tag
        foreign = [(o, f) for o in others if not set(o["tags"]) & set(d["tags"]) for f in plain[o["name"]]]
        for i, f in enumerate(d["facts"]):
            if len(made) >= 4 or len(foreign) < 3 or len(f["text"]) > 160:
                break
            wrong, seen = [], {f["text"][:22].lower()}
            for of in sorted(foreign, key=lambda of: h(d["name"] + of[1]["text"] + str(i))):  # no near-duplicate options
                if of[1]["text"][:22].lower() not in seen and len(wrong) < 3:
                    wrong.append(of); seen.add(of[1]["text"][:22].lower())
            if len(wrong) < 3:
                break
            texts = [f["text"].replace("**", ""), *(of[1]["text"].replace("**", "") for of in wrong)]
            opts = sorted(texts, key=lambda t: h(t + d["name"]))
            made.append({"id": f"dotd:{slug(d['name'])}:t{i}", "stem": f"Which statement about {d['name']} is true, per the course?", "options": dict(zip("ABCD", opts)),
                         "answer": "ABCD"[opts.index(texts[0])], "why": f"{d['name']}: {texts[0]}", "src": f["src"], "topic": "Drug of the day",
                         "whys": {"ABCD"[opts.index(of[1]["text"].replace("**", ""))]: f"That describes {of[0]['name']}." for of in wrong}})
        on_topic = [x for x in real if pat.search(x["stem"] + " " + x["options"][x["answer"]])]
        qs = (on_topic[:5] + made + [x for x in real if x not in on_topic])[:5]
        if len(qs) < 3:
            continue
        taught = min(built[m["lid"]]["date"] for m in d["mentions"])
        out.append({"name": d["name"], "cls": d["cls"], "unit": d["unit"], "taught": taught, "facts": d["facts"][:4], "qs": qs,
                    "lectures": [{"text": m["text"], "src": m["src"], "where": f'{m["lid"]} · {m["where"]}'} for m in d["mentions"][:2]]})
    return out


# ---------------------------------------------------------------- drug flashcards (Anki-style, in the browser)
def flashcards_page(built, data):
    """docs/drugs/flashcards.html: pick drugs (unit, lecture, class, study guide) and what goes on each card, then study them
    with Anki-style spaced repetition (Again / Hard / Good / Easy). Works with keyboards, clickers and Bluetooth
    remote rings (page-turn, scroll/TikTok, tap or media modes). Progress stays in this browser."""
    syl = json.loads((WORK / "syllabus.json").read_text())
    kbs = {lid: json.loads((DOCS / lid / "kb.json").read_text()) for lid in built}
    lectures = [{"id": l["id"], "unit": int(l["unit"]), "title": json.loads((WORK / l["id"] / "content.resolved.json").read_text())["lecture"]["title"]}
                for l in syl["lectures"] if l["id"] in built]
    drugs = []
    for d in data:
        pat = re.compile(r"\b(" + d["pattern"] + r")\b", re.I)
        lids = [lid for lid, kb in kbs.items() if any(pat.search(ch["text"]) for ch in kb["chunks"])]
        drugs.append({"n": d["name"], "c": d["cls"], "cs": d.get("cls_src", ""), "a": d["aliases"], "u": int(d["unit"]), "t": d["tags"], "l": lids,
                      "sg": bool(d["sg"]), "f": [[f.get("sec") or "extra", f["text"], f.get("src", ""), bool(f.get("tb"))] for f in d["facts"]]})
    cfg = json.dumps({"drugs": drugs, "lectures": lectures, "units": {**({"0": "From Pharmacology 1"} if TAG else {}), **syl["units"]}}, ensure_ascii=False).replace("</", "<\\/")
    body = f"""<header class="hero wrap fc-hero"><p class="eyebrow appear"><a href="index.html">Drugs</a> · Flashcards</p>
<h1 class="appear" style="--d:.05s">Drug flashcards, <span class="accent-text">Anki-style.</span></h1>
<p class="lede appear" style="--d:.12s">Choose the drugs and exactly what each card asks. Grade yourself Again, Hard, Good or Easy and the cards come back just before you'd forget them. Works hands-free with a Bluetooth remote ring.</p></header>
<section class="section fc-sec"><div class="wrap"><div id="fc-app" class="fc-app"><p class="muted">Loading {len(drugs)} drugs…</p></div></div></section>
<script type="application/json" id="fc-data">{cfg}</script>
<script src="../assets/mol3d.js"></script><script src="../assets/flash.js"></script>"""
    return page(f"Drug flashcards · {SITE_NAME}", body, depth=1, active="drugs")
