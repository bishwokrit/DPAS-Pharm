"""Sketch mode (hidden): the EKG trainer first, then an ECG question a day, then the games (head-to-head, Kahoot decks built from
each lecture's questions, Jeopardy). The tab only appears after Ctrl+Alt+S and the password.
The trainer itself lives in docs/sketch/ekg/ (pipeline/ekg.py); this page is its front door."""
import hashlib, html, json, re
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
from sem import WORK, INPUTS, OUTPUTS, SHARED, DOCS  # this semester's folders (semesters.json)
TEMPLATE = ROOT / "pipeline" / "templates" / "kahoot_template.xlsx"
SHORT = json.loads((ROOT / "pipeline" / "kahoot_stems.json").read_text())  # hand-shortened stems (Kahoot caps at 120 chars)
DECK_MAX = 300  # questions per lecture deck


def _h(s):
    return int(hashlib.sha1(s.encode()).hexdigest(), 16)


def _plain(t):
    return re.sub(r"\s+", " ", t.replace("**", "")).strip()


def _secs(stem, texts):
    calc = bool(re.search(r"\d", stem)) and len(stem) >= 90
    return 60 if calc else 20 if len(stem) < 80 and max(map(len, texts)) < 40 else 30


def kahoot_rows(q):
    """One multiple-choice question as a Kahoot row: stem ≤120, the answer plus 3 distractors (≤75 each), shuffled."""
    stem = _plain(SHORT.get(q["id"], q["stem"]))
    wrong = sorted((k for k in q["options"] if k != q["answer"]), key=lambda k: _h(q["id"] + k))[:3]
    opts = sorted([q["answer"], *wrong], key=lambda k: _h(q["id"] + "pos" + k))
    texts = [_plain(q["options"][k]) for k in opts]
    if len(stem) > 120 or any(len(t) > 75 for t in texts) or len(set(texts)) < 4:
        return None
    return [stem, *texts, _secs(stem, texts), str(opts.index(q["answer"]) + 1)]


def card_rows(cards, lid):
    """Flashcards as quick-fire rounds: the card's front, its own answer, and 3 other answers from the same lecture
    (closest in length, so the right one doesn't stand out)."""
    ok = [c for c in cards if len(_plain(c["a"])) <= 75 and len(_plain(c["q"])) <= 100]
    rows = []
    for c in ok:
        a = _plain(c["a"])
        others = sorted({_plain(o["a"]) for o in ok if _plain(o["a"]) != a}, key=lambda t: (abs(len(t) - len(a)), _h(lid + a + t)))[:3]
        if len(others) < 3:
            continue
        opts = sorted([a, *others], key=lambda t: _h(lid + c["q"] + t))
        stem = f"{_plain(c['q'])}: which is right?"
        rows.append([stem, *opts, 20 if len(a) < 40 else 30, str(opts.index(a) + 1)])
    return rows


def _write(rows, path):
    """Fill the Kahoot template (row 8 is its header); skip the write when nothing changed (xlsx stores a save time)."""
    if path.exists():
        old = openpyxl.load_workbook(path)["Sheet1"]
        if [[old[f"{c}{9 + i}"].value for c in "BCDEFGH"] for i in range(len(rows) + 1)] == [*rows, [None] * 7]:
            return
    wb = openpyxl.load_workbook(TEMPLATE)
    ws = wb["Sheet1"]
    for i in range(9, ws.max_row + 1):
        for col in "ABCDEFGH":
            ws[f"{col}{i}"] = None
    for i, r in enumerate(rows):
        ws[f"A{9 + i}"] = i + 1
        for col, v in zip("BCDEFGH", r):
            ws[f"{col}{9 + i}"] = v
    wb.save(path)


def build_kahoots():
    """docs/sketch/kahoot/unit<N>_<lecture>.xlsx: one deck per lecture (practice-exam questions written for that
    lecture, its self-test questions that fit Kahoot's limits, then its flashcards), grouped by unit."""
    out_dir = DOCS / "sketch" / "kahoot"
    out_dir.mkdir(parents=True, exist_ok=True)
    syl = json.loads((WORK / "syllabus.json").read_text())
    exam_qs = []
    for meta in sorted((DOCS / "exams").glob("*/meta.json")):
        exam_qs += json.loads((meta.parent / "quiz.json").read_text())
    keep, units, skipped, all_rows = set(), {}, 0, {}
    for lec in syl["lectures"]:
        lid, kbp = lec["id"], DOCS / lec["id"] / "kb.json"
        if not kbp.exists():
            continue
        kb = json.loads(kbp.read_text())
        mine = [q for q in exam_qs if ((q.get("link") or {}).get("href", "").split("/")[2:3] == [lid]) or q.get("src", "").startswith(lid + " ")]
        rows, seen = [], set()
        for q in sorted(mine, key=lambda q: _h("mix" + q["id"])) + [{**q, "id": f"{lid}:{q['id']}"} for q in kb["quiz"]]:
            r = kahoot_rows(q)
            if r and r[0] not in seen:
                rows.append(r); seen.add(r[0])
            skipped += r is None and "Figure" not in q["stem"]  # figure questions need the picture, so never fit Kahoot
        rows += [r for r in card_rows(kb["cards"], lid) if r[0] not in seen]
        rows = rows[:DECK_MAX]
        all_rows[lid] = rows
        name = f"unit{lec['unit']}_{lid}.xlsx"
        keep.add(name)
        _write(rows, out_dir / name)
        units.setdefault(lec["unit"], []).append({"lid": lid, "title": kb["title"], "name": name, "n": len(rows)})
    keep.add("template.xlsx")
    for old in out_dir.glob("*.xlsx"):
        (old.unlink() if old.name not in keep else None)
    # the game-night builder mixes these rows in the browser and fills the same template
    if not (out_dir / "template.xlsx").exists() or (out_dir / "template.xlsx").read_bytes() != TEMPLATE.read_bytes():
        (out_dir / "template.xlsx").write_bytes(TEMPLATE.read_bytes())
    (out_dir / "rows.json").write_text(json.dumps(all_rows, ensure_ascii=False))
    if skipped:
        print(f"  sketch: {skipped} questions too long for Kahoot (fine to leave; to include one, add a short stem in pipeline/kahoot_stems.json)")
    return [{"unit": u, "name": syl["units"].get(str(u), ""), "decks": d, "total": sum(x["n"] for x in d)} for u, d in sorted(units.items())]


# ---- the EKG section: every card opens a page of the trainer (docs/sketch/ekg/). Wording and doses come from the trainer's
# own explainers, cases and cheat sheets, never from anywhere else.
EKG = [
    ("learn", "Learn", [
        ("beat", "Follow the beat", "One beat in slow motion: the heart, the strip and six steps, in eight rhythms."),
        ("path", "Learning path", "Ten units from the P wave to the 12-lead: watch, try it, then a short check."),
        ("learn", "Quick explainers", "One idea in about 20 seconds: the strip and the heart move together."),
        ("axis", "Leads & electrodes", "Where the ten stickers go on a real chest, and what each lead sees."),
        ("explore", "Simulator", "47 rhythms and real recordings. Slow them down, freeze them, step through a beat."),
        ("calipers", "Caliper drill", "Measure PR, QRS and QT until it is quick.")]),
    ("practice", "Practice", [
        ("practice", "Endless practice", "An ECG, the numbers a machine prints, four choices. Then the next one."),
        ("daily", "Daily 10", "Ten questions a day. What you miss comes back until it sticks."),
        ("cases", "Case runs", "Six patients. Read the rhythm, choose the treatment, see what happens next."),
        ("rapid", "Rapid fire", "Name the rhythm fast. Good for the five minutes before class."),
        ("artifacts/quiz", "Artifact or arrhythmia?", "Tell a shaking patient from a dangerous rhythm."),
        ("progress", "My progress", "Accuracy, streak and what is due. Saved in this browser only.")]),
    ("twelve", "12-lead", [
        ("twelve", "Read a real 12-lead", "Rate, rhythm, axis, intervals, hypertrophy, ST. Every step is graded on its own."),
        ("twelve/stemi", "STEMI territories", "Which wall, which artery, which leads, and the look-alikes."),
        ("axis", "Axis practice", "Turn the axis and watch every lead change.")]),
    ("drugs", "Drugs & the EKG", None),
    ("sheets", "Sheets", [
        ("sheets/cram", "Cram the whole course", "Every number, every rhythm with its strip, and the first move."),
        ("sheets/pocket", "Pocket sheet", "One printed page to carry on your first day."),
        ("sheets/normals", "Normal values & measuring", "One topic, one page."),
        ("sheets/avblock", "AV block: which degree?", "One topic, one page."),
        ("sheets/tachy", "Tachycardia: narrow or wide?", "One topic, one page."),
        ("sheets/stemi", "STEMI: criteria, territories, mimics", "One topic, one page."),
        ("sheets/lytes", "Electrolytes, drugs and the QT", "One topic, one page."),
        ("sheets/acls", "ACLS doses at a glance", "One topic, one page.")]),
]
# (drugs as named in our library, or plain text) · when · how · watch · (trainer page, link text)
EKG_DRUGS = [
    (["Atropine"], "Bradycardia with poor perfusion", "1 mg every 3–5 min, up to 3 mg", "Often fails when the block is below the AV node. Do not let it delay pacing.", ("cases/brady", "Slow pulse case")),
    (["Adenosine"], "Stable, regular, narrow tachycardia, after vagal maneuvers", "6 mg rapid push and flush, then 12 mg", "Never in AF with WPW.", ("cases/svt", "SVT case")),
    (["Diltiazem", "Verapamil", "Beta-blockers"], "Stable AF with a fast ventricular rate", "Rate control", "Never in AF with WPW: they can push conduction down the pathway and set off VF.", ("learn/afwpw", "AF with WPW")),
    (["Procainamide"], "Stable AF with WPW; stable wide tachycardia", "20–50 mg/min", "Avoid with a long QT or heart failure.", ("learn/afwpw", "AF with WPW")),
    (["Amiodarone"], "Stable VT; VF after the third shock", "150 mg over 10 min; in arrest 300 mg, then 150 mg", "Prolongs the QT. Wrong for torsades and for AF with WPW.", ("cases/vt", "VT case")),
    (["Epinephrine"], "Asystole or PEA at once; VF after the second shock", "1 mg every 3–5 min", "Asystole is not shockable, and atropine does not help in arrest.", ("cases/asys", "Arrest case")),
    (["Magnesium (IV)"], "Torsades de pointes", "1–2 g IV", "Works even when the blood level is normal. No pulse: defibrillate.", ("learn/tdp", "Torsades")),
    (["Calcium (IV)", "Insulin", "Albuterol"], "Hyperkalemia with EKG changes", "Calcium first, then insulin with glucose, and albuterol", "Calcium protects the heart but does not lower potassium.", ("learn/hyperk", "Peaked T waves")),
    (["Digoxin"], "What it does to the strip", "Sagging ST segment, short QT", "Toxicity can cause almost any arrhythmia, classically atrial tachycardia with block.", ("sheets/lytes", "Drug effects sheet")),
    (["Methadone", "Ondansetron", "Macrolides", "Fluoroquinolones", "Antipsychotics"], "What they do to the strip", "Prolong the QT", "Check the QTc before and after starting them. A long QT can lead to torsades.", ("learn/longqt", "Long QT")),
]


def ekg_section(drug_names):
    e = html.escape
    slug = lambda n: re.sub(r"[^a-z0-9]+", "-", n.lower()).strip("-")
    cards = lambda rows: '<div class="ek-cards n%d">' % len(rows) + "".join(f'<a class="ek-card" href="ekg/index.html#/{h}"><strong>{e(t)}</strong><span>{e(d)}</span></a>' for h, t, d in rows) + "</div>"
    name = lambda n: f'<a href="../drugs/index.html#{slug(n)}">{e(n)}</a>' if n in drug_names else e(n)
    table = ('<div class="ek-tablewrap"><table class="ek-table"><thead><tr><th>Drug</th><th>When</th><th>How, or what you see</th><th>Watch for</th><th>See it</th></tr></thead><tbody>'
             + "".join(f'<tr><th scope="row">{"<br>".join(name(n) for n in ds)}</th><td>{e(w)}</td><td>{e(h)}</td><td>{e(x)}</td><td><a href="ekg/index.html#/{l[0]}">{e(l[1])} →</a></td></tr>' for ds, w, h, x, l in EKG_DRUGS)
             + '</tbody></table></div><p class="small muted ek-src">Adult doses, from the trainer’s own ACLS and electrolyte sheets (based on the AHA adult algorithms). For studying only: follow current guidelines and local protocols. Linked names open the drug sheet.</p>')
    tabs = "".join(f'<button type="button" role="tab" id="ekt-{k}" aria-controls="ekp-{k}" aria-selected="{"true" if i == 0 else "false"}"{"" if i == 0 else " tabindex=-1"}>{e(t)}</button>' for i, (k, t, _) in enumerate(EKG))
    panes = "".join(f'<div class="ek-pane" role="tabpanel" id="ekp-{k}" aria-labelledby="ekt-{k}"{"" if i == 0 else " hidden"}>{cards(rows) if rows else table}</div>' for i, (k, _, rows) in enumerate(EKG))
    return f"""<section class="section sx-sec" id="ekg"><div class="wrap">
<div class="ek-hero"><div class="ek-text"><p class="kicker">EKG trainer</p><h2>See every beat from the inside out.</h2>
<p>Read ECG after ECG with the numbers a real machine prints. Then watch the same beat cross a real human heart you can turn and look inside.</p>
<div class="btns"><a class="btn" href="ekg/index.html#/beat">Follow the beat</a><a class="btn ghost" href="ekg/index.html#/practice">Practice ECGs</a><a class="btn ghost" href="ekg/index.html#/daily" id="ek-go">Today’s Daily 10</a></div>
<p class="small muted" id="ek-stat"></p></div>
<a class="ek-pic" href="ekg/index.html#/beat" aria-label="Follow the beat in the EKG trainer"><img src="ekg/assets/heart3d.webp" alt="A 3D human heart with a gold impulse running down the bundle branches" width="900" height="900" loading="lazy"></a></div>
<p class="small muted ek-credit">Heart model adapted from BodyParts3D, © The Database Center for Life Science, <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en" target="_blank" rel="noopener">CC Attribution-Share Alike 2.1 Japan</a>.</p>
<div class="ek-tabs" role="tablist" aria-label="EKG trainer">{tabs}</div>{panes}</div></section>"""


def sketch_page(page, SITE_NAME):
    kahoots = build_kahoots()
    file = lambda d: (f'<a class="sx-file" href="kahoot/{d["name"]}" download><span>{d["lid"]}</span><em>{html.escape(d["title"])}</em><small>{d["n"]} questions · .xlsx</small></a>')
    if all(len(u["decks"]) == 1 for u in kahoots):  # one lecture per block: one tidy grid, not one row each
        cards = f'<div class="sx-files flat">{"".join(file(u["decks"][0]) for u in kahoots)}</div>'
    else:
        cards = "".join(
            f'<div class="sx-unit"><div class="sx-unit-h"><strong>Unit {u["unit"]} <span>· {html.escape(u["name"])}</span></strong><span>{u["total"]} questions · {len(u["decks"])} deck{"s" if len(u["decks"]) != 1 else ""}</span></div>'
            f'<div class="sx-files">{"".join(file(d) for d in u["decks"])}</div></div>' for u in kahoots)
    import sys
    sys.path.insert(0, str(SHARED))
    import drugs as DR
    import ekg
    from build_site import SECURITY_META
    from sem import ALL, ARCHIVE
    has_ekg = not ARCHIVE and ekg.build(DOCS, ALL, SECURITY_META)
    syl = json.loads((WORK / "syllabus.json").read_text())
    built = {l["id"] for l in syl["lectures"] if (DOCS / l["id"] / "kb.json").exists()}
    cfg = {"units": syl["units"], "exams": syl.get("exams", []),
           "lectures": [{"id": l["id"], "unit": l["unit"], "date": l["date"], "title": json.loads((DOCS / l["id"] / "kb.json").read_text())["title"]} for l in syl["lectures"] if l["id"] in built],
           "quizzes": [p.parent.name for p in sorted((DOCS / "exams").glob("*/quiz.json"))]}
    cfg_json = json.dumps(cfg, ensure_ascii=False).replace("</", "<\\/")
    gtabs = "".join(f'<button type="button" role="tab" id="gmt-{k}" aria-controls="{k}" aria-selected="{"true" if k == "h2h" else "false"}"{"" if k == "h2h" else " tabindex=-1"}>{t}</button>' for k, t in (("h2h", "Head-to-head"), ("jeo", "Jeopardy"), ("kahoot", "Kahoot")))
    # the trainer's own daily question, in a frame so its styles and scripts stay apart from the site's
    QOTD = '<section class="section sx-sec" id="qotd"><div class="wrap"><p class="kicker">One strip, one try</p><h2>Question of the day</h2><iframe id="qotd-frame" class="qotd-frame" title="ECG question of the day" data-src="ekg/index.html?embed#/today"></iframe></div></section>'
    nav = ('<a href="#ekg">EKG trainer</a><a href="#qotd">Question of the day</a>' if has_ekg else "") + '<a href="#games">Games</a>'
    body = f"""<header class="hero wrap sx-hero"><div><p class="eyebrow">Sketch</p><h1>Sketch mode</h1>
<p class="lede">EKGs from the inside out, one question a day, and games for study night.</p></div>
<button class="btn ghost small" id="sx-lock" type="button">Lock Sketch mode</button></header>
{ekg_section({d["name"] for d in DR.DRUGS}) if has_ekg else ""}
{QOTD if has_ekg else ""}
<section class="section sx-sec" id="games"><div class="wrap"><p class="kicker">Games</p><h2>Study night</h2>
<div class="ek-tabs" id="gm-tabs" role="tablist" aria-label="Games">{gtabs}</div>
<div role="tabpanel" id="h2h" aria-labelledby="gmt-h2h"><p class="sx-how">2–4 players on one screen. Pick the lectures and the rules.</p><div id="h2h-app"></div></div>
<div role="tabpanel" id="kahoot" aria-labelledby="gmt-kahoot" hidden>
<p class="sx-how">In Kahoot: <b>Create</b> → <b>Kahoot</b> → <b>Add question</b> → <b>Import spreadsheet</b>, then drop in a deck. Each deck holds that lecture's practice-exam and self-test questions, then quick-fire flashcard rounds.</p>
<div class="sx-units">{cards}</div><h3 class="sx-h3">Game-night builder</h3><div id="kahoot-app"></div></div>
<div role="tabpanel" id="jeo" aria-labelledby="gmt-jeo" hidden><p class="sx-how">Two teams or more. Choose the lectures, the categories and the size of the board.</p><div id="jeo-app"></div></div></div></section>
<script type="application/json" id="sketch-data">{cfg_json}</script>
<script>if(!(function(){{try{{return JSON.parse(localStorage.getItem("sketch"))}}catch(e){{}}}})())location.replace("../index.html");
document.getElementById("sx-lock").onclick=function(){{window.dpasSketchLock?window.dpasSketchLock():(localStorage.removeItem("sketch"),location.href="../index.html")}};</script>
<script src="../assets/sketch.js"></script>"""
    out = DOCS / "sketch"
    out.mkdir(exist_ok=True)
    (out / "index.html").write_text(page(f"Sketch · {SITE_NAME}", body, depth=1, nav_links=nav, active="sketch", subtitle="Sketch mode"))
    print(f"  sketch: {sum(len(u['decks']) for u in kahoots)} Kahoot decks ({sum(u['total'] for u in kahoots)} questions)")
