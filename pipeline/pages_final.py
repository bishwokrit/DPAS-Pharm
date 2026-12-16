"""Final prep page (docs/cram/final/): a countdown, what the final will likely look like, a day-by-day plan to exam day,
a predicted mock drawn from the lectures' own quick checks and every unit's practice questions, and a pass-level study
guide (each lecture's summary and the course study-guide items with their answer key), unit by unit.

The prediction is built from how this instructor's quizzes and exams have been written so far (private analysis in
dpas-textbook/quizzes/STYLE.md). Only the pattern is published: no instructor question is copied."""
import html
import json
import re
from datetime import date, timedelta

from build_site import ROOT, DOCS, SITE_NAME, md, cite, page
from sem import WORK, INPUTS, OUTPUTS, SHARED  # this semester's folders

FIGURE_REF = re.compile(r"\b(figure|chart|graph|shown|pictured|diagram|image)\b", re.I)


def _pool(syl, built, exams_built):
    """Every question a predicted final draws from: the lectures' quick checks (her favourite source) and every unit's practice exam."""
    out = []
    for lid, b in sorted(built.items()):
        kb = DOCS / lid / "kb.json"
        if not kb.exists():
            continue
        for q in json.loads(kb.read_text()).get("quiz", []):
            if not q["id"].startswith("c") or FIGURE_REF.search(q["stem"]):  # quick checks only, and none that need the figure beside them
                continue
            link = q.get("link") or {}
            out.append({**q, "id": f"{lid}-{q['id']}", "unit": str(b["unit"]), "src": f"{lid} {q.get('src', '')}", "qc": 1, "topic": f"Unit {b['unit']} · {q.get('topic', '')}",
                        "link": {"href": f"../../{lid}/index.html{link.get('href', '')}", "label": f"Study this: {lid} →"} if link.get("href", "").startswith("#") else link})
    for e in exams_built:
        u = str(e.get("unit") or "")
        f = DOCS / "exams" / e["id"] / "quiz.json"
        if not u or u == "0" or not f.exists():
            continue
        for q in json.loads(f.read_text()):
            out.append({**q, "id": f"{e['id']}-{q['id']}", "unit": u, "topic": f"Unit {u} · {q.get('topic', '')}"})
    seen, uniq = set(), []
    for q in out:
        k = re.sub(r"\W+", "", q["stem"].lower())[:90]
        if k not in seen:
            seen.add(k)
            uniq.append(q)
    return uniq


def final_page(syl, built, exams_built):
    fin = next((e for e in syl.get("exams", []) if e.get("unit") == 0), None)
    if not fin:
        return None
    up = "../../"
    d = date.fromisoformat(fin["date"])
    when = f'{d.strftime("%A, %B")} {d.day} · {fin.get("time", "").split("–")[0]} ET'
    units = [u for u in syl["units"] if any(str(b["unit"]) == u for b in built.values())]
    sg = json.loads((WORK / "study_guide.json").read_text())
    pool = _pool(syl, built, exams_built)
    n_qc = sum(1 for q in pool if q.get("qc"))
    (DOCS / "cram" / "final").mkdir(parents=True, exist_ok=True)
    (DOCS / "cram" / "final" / "pool.json").write_text(json.dumps(pool, ensure_ascii=False))

    # day-by-day plan: today through exam morning, units paired so every unit gets one focused pass, then a full mock
    today = date(2026, 12, 6)
    days = [(today + timedelta(n)) for n in range((d - today).days)]
    blocks = [("Units 1 & 2", ["1", "2"], "Unit 1 principles (CYP, genes, kidney and liver dosing, routes) show up on every drug in every unit. Nail them first."),
              ("Units 3 & 4", ["3", "4"], "GI and endocrine: acid, antiemetics, bowel, thyroid, steroids, diabetes."),
              ("Units 5 & 6", ["5", "6"], "Renal, cardiorenal and GU: diuretics, RAAS, the triple whammy, hormones, bladder, PDE5."),
              ("Predicted final, timed", [], "Take the 50-question mock under exam time. Then redo only the misses and read their study-guide items.")]
    tonight = today - timedelta(1)
    plan = [f'<li class="fp-day" data-date="{tonight.isoformat()}"><div class="fp-d"><strong>{tonight.strftime("%a")}</strong><span>{tonight.strftime("%b")} {tonight.day}</span></div>'
            '<div class="fp-w"><strong>Tonight, if you have 10 minutes</strong><small>Take the Quick 15 cold. It tells you which units need the most time this week.</small>'
            '<div class="fp-links"><a href="#mock" data-mock="quick">Quick 15</a></div></div><span class="fp-tm">10 min</span></li>']
    for i, dd in enumerate(days):
        t, us, why = blocks[min(i, len(blocks) - 1)] if i < len(blocks) else blocks[-1]
        steps = ("".join(f'<a href="{up}cram/u{u}/index.html">Unit {u} cram page</a>' for u in us) + '<a href="#units">Study-guide items</a><a href="#mock" data-mock="qc">Quick checks</a>') if us else '<a href="#mock" data-mock="final">Start the mock</a><a href="#units">Study-guide items for misses</a>'
        plan.append(f'<li class="fp-day" data-date="{dd.isoformat()}"><div class="fp-d"><strong>{dd.strftime("%a")}</strong><span>{dd.strftime("%b")} {dd.day}</span></div>'
                    f'<div class="fp-w"><strong>{t}</strong><small>{why}</small><div class="fp-links">{steps}</div></div><span class="fp-tm">60–90 min</span></li>')
    plan.append(f'<li class="fp-day fp-exam" data-date="{d.isoformat()}"><div class="fp-d"><strong>{d.strftime("%a")}</strong><span>{d.strftime("%b")} {d.day}</span></div>'
                f'<div class="fp-w"><strong>Exam morning</strong><small>Skim the must-knows for each unit once (not the details), eat, and walk in early. The exam is at {fin.get("time", "").split("–")[0]}.</small>'
                f'<div class="fp-links"><a href="morning/index.html">Morning sweep</a><a href="#units">Must-knows</a></div></div><span class="fp-tm">15 min</span></li>')

    # pass-level study guide, unit by unit: lecture summaries + the course study-guide items (question and answer key)
    secs = []
    for u in units:
        lecs = sorted(((lid, b) for lid, b in built.items() if str(b["unit"]) == u), key=lambda t: t[0])
        summ = ""
        for lid, b in lecs:
            c = json.loads((WORK / lid / "content.json").read_text())
            items = "".join(f"<li>{md(s['text'] if isinstance(s, dict) else s)}{cite(s.get('src', '') if isinstance(s, dict) else '')}</li>" for s in c.get("guide", {}).get("summary", []))
            summ += f'<div class="fp-lec"><a class="cr-part" href="{up}{lid}/index.html"><span class="cr-lid">{lid}</span>{html.escape(b["title"])}</a><ol class="cr-sum">{items}</ol></div>'
        items = [(k, v) for k, v in sg.items() if str(v.get("unit")) == u]
        rows = "".join(f'<tr><td><span class="fp-sgid">SG {html.escape(k)}</span>{md(v["question"])}</td><td>{md(v["answer"])}</td></tr>' for k, v in items)
        secs.append(f'<details class="cr-more fp-unit" id="u{u}"><summary><span class="cr-lid">Unit {u}</span>{html.escape(syl["units"][u])}'
                    f'<span class="cr-n">{len(lecs)} lecture{"s" if len(lecs) > 1 else ""} · {len(items)} study-guide items</span></summary><div class="cr-more-in">'
                    f'<h4 class="fp-h">Must-knows</h4>{summ}'
                    f'<h4 class="fp-h">Course study-guide items <button class="btn ghost fp-sghide" type="button">Hide answers</button></h4>'
                    f'<div class="table-wrap" tabindex="0" role="region" aria-label="Unit {u} study-guide items"><table class="cram fp-sg"><thead><tr><th>Question</th><th>Answer key</th></tr></thead><tbody>{rows}</tbody></table></div>'
                    f'<p class="fp-more"><a class="btn ghost" href="{up}cram/u{u}/index.html">Unit {u} cram page: cram sheet, every drug, tables, traps, diagrams →</a></p></div></details>')

    data = json.dumps({"exam": fin["date"], "time": fin.get("time", ""), "units": units}).replace("</", "<\\/")
    nav = '<a href="#expect">What to expect</a><a href="#days">Plan</a><a href="#mock">Predicted final</a><a href="#units">Study guide</a>'
    body = f"""<header class="hero wrap fp-hero"><p class="eyebrow appear">Comprehensive final · {html.escape(when)}</p>
<h1 class="appear" style="--d:.05s">The last boss.</h1>
<p class="lede appear" style="--d:.1s">One hour, six units, and one rule that matters: <strong>75% on the final to pass the course</strong>. You don't need to ace it. You need to clear it without drama. Here is the shortest path.</p>
<div class="fp-doom appear" style="--d:.15s" id="fp-doom" aria-live="off"><div><b data-k="d">–</b><span>days</span></div><div><b data-k="h">–</b><span>hours</span></div><div><b data-k="m">–</b><span>minutes</span></div><div><b data-k="s">–</b><span>seconds</span></div></div>
<p class="small muted appear" style="--d:.2s" id="fp-doom-t">until the final</p>
<p class="appear" style="--d:.25s"><a class="btn" href="morning/index.html">Exam morning? Do the 15-minute sweep →</a></p></header>
<section class="section" id="expect"><div class="wrap"><p class="kicker">What to expect</p><h2>The final, predicted</h2>
<p class="muted">From how every quiz, checkpoint and unit exam this semester has been written. An estimate, not an announcement; it will be updated if the course says more.</p>
<div class="fp-cards">
<div class="fp-card"><h3>Format</h3><p>One hour, single best answer with four options, like the unit exams. Expect roughly 50 questions, every unit represented.</p></div>
<div class="fp-card"><h3>Where questions come from</h3><p>The <strong>lecture quick-check slides</strong>, lightly reworded, have been the single best predictor. Next: the <strong>course study-guide items</strong>. Both are below.</p></div>
<div class="fp-card"><h3>What they look like</h3><p>About 1 in 10 are straight definitions; the rest are short patient decisions: "what should you anticipate", "what is the best next step".</p></div>
<div class="fp-card"><h3>Unit 1 never leaves</h3><p>CYP inhibitors and inducers, genes, kidney and liver dosing, and routes get applied to drugs from every later unit.</p></div>
<div class="fp-card"><h3>Traps to expect</h3><p>Reversed pairs (inhibitor vs inducer, potency vs efficacy), absolutes ("only", "always", "never"), and a real term used in the wrong place.</p></div>
<div class="fp-card fp-need"><h3>What you need</h3><p><strong>75% on the final</strong> is required to pass, whatever your overall grade. On 50 questions that is <strong>38 right</strong>. To see what keeps your letter grade, use the final slider in the <a href="{up}syllabus/index.html#final">grade calculator</a>.</p></div>
</div></div></section>
<section class="section" id="days"><div class="wrap"><p class="kicker">The plan</p><h2>Day by day to the final</h2>
<p class="muted">About an hour a day is enough to pass. Each day: one quick-check run for the units, then their study-guide items with the answers hidden.</p>
<ol class="fp-days">{"".join(plan)}</ol></div></section>
<section class="section noprint" id="mock"><div class="wrap"><p class="kicker">Predicted final</p><h2>Take it before it takes you</h2>
<p class="muted">Built the way the unit exams have been built: weighted to the lectures' own quick checks, then every unit's practice questions, spread evenly across all six units. {len(pool)} questions in the pool, {n_qc} of them quick checks.</p>
<div class="fp-mock" id="fp-mock">
<button class="tile fp-m" data-mock="final"><span class="tile-k">Exam conditions · 60 min</span><h3>Predicted final · 50 Q</h3><p>Timed, answers at the end, like the real thing.</p><span class="tile-go">Start →</span></button>
<button class="tile fp-m" data-mock="qc"><span class="tile-k">The best predictor</span><h3>Every quick check</h3><p>All {n_qc} lecture quick checks, feedback after each.</p><span class="tile-go">Start →</span></button>
<button class="tile fp-m" data-mock="quick"><span class="tile-k">10 minutes</span><h3>Quick 15</h3><p>A fast mixed set from all six units.</p><span class="tile-go">Start →</span></button>
<a class="tile fp-m" href="{up}exams/final/index.html"><span class="tile-k">The long version · 100 min</span><h3>Comprehensive mock · 100 Q</h3><p>The full cumulative practice exam.</p><span class="tile-go">Open →</span></a>
</div></div></section>
<section class="section" id="units"><div class="wrap"><p class="kicker">Study guide</p><h2>Pass-level study guide, unit by unit</h2>
<p class="muted">Each lecture in a few sentences, then the course's own study-guide items with their answer key. Hide the answers and say each one out loud. Everything deeper is one tap away on the unit's cram page.</p>
<div class="fp-units">{"".join(secs)}</div></div></section>
<script type="application/json" id="fp-data">{data}</script>
<script src="{up}assets/final.js"></script>"""
    return page(f"Final prep · {SITE_NAME}", body, depth=2, nav_links=nav, active="practice", subtitle="Final prep")


def final_pages(syl, built, exams_built):
    h = final_page(syl, built, exams_built)
    if h:
        (DOCS / "cram" / "final" / "index.html").write_text(h)
        print("  final: final prep page -> docs/cram/final/")
    m = morning_page(syl, built)
    if m:
        (DOCS / "cram" / "final" / "morning").mkdir(parents=True, exist_ok=True)
        (DOCS / "cram" / "final" / "morning" / "index.html").write_text(m)
        print("  final: morning sweep -> docs/cram/final/morning/")


def morning_page(syl, built):
    """Exam-morning sweep (docs/cram/final/morning/): every part's high-yield box, every lecture, in course order. Nothing
    new is written here: each line is the lecture guide's own cited high-yield point, so the sweep matches what was studied."""
    from build_site import fact, slug
    fin = next((e for e in syl.get("exams", []) if e.get("unit") == 0), None)
    if not fin:
        return None
    up = "../../../"
    d = date.fromisoformat(fin["date"])
    t0 = fin.get("time", "").split("–")[0]
    units = [u for u in syl["units"] if any(str(b["unit"]) == u for b in built.values())]
    secs, chips, n_pts, n_lec = [], [], 0, 0
    for u in units:
        lecs = sorted(((lid, b) for lid, b in built.items() if str(b["unit"]) == u), key=lambda t: t[0])
        cards = []
        for lid, b in lecs:
            c = json.loads((WORK / lid / "content.json").read_text())
            parts = [(i, cl) for i, cl in enumerate(c["classes"], 1) if cl.get("high_yield")]
            if not parts:
                continue
            n = sum(len(cl["high_yield"]) for _, cl in parts)
            n_pts += n
            n_lec += 1
            body = "".join(f'<div class="ms-part"><a class="ms-pn" href="{up}{lid}/index.html#{slug(cl["name"])}">{html.escape(cl["name"])}</a>'
                           f'<ul>{"".join(fact(f) for f in cl["high_yield"])}</ul></div>' for _, cl in parts)
            cards.append(f'<article class="ms-lec" data-lec="{lid}"><header><span class="cr-lid">{lid}</span><h3>{html.escape(b["title"])}</h3>'
                         f'<button type="button" class="ms-done" aria-pressed="false" data-lec="{lid}"><span class="ms-tick" aria-hidden="true"></span><span class="ms-dl">Swept</span></button></header>{body}</article>')
        if cards:
            chips.append(f'<a href="#mu{u}" data-u="{u}" aria-label="Unit {u}"><span class="ms-cl">Unit </span>{u}</a>')
            secs.append(f'<section class="ms-unit" id="mu{u}"><h2><span class="cr-lid">Unit {u}</span>{html.escape(syl["units"][u])}</h2>{"".join(cards)}</section>')
    mins = max(10, round(n_pts * 22 / 200))  # ~22 words a line at ~200 words a minute
    script = """(function(){var K="final:swept",S={};try{S=JSON.parse(localStorage.getItem(K)||"{}")}catch(e){}
var bs=[].slice.call(document.querySelectorAll(".ms-done")),out=document.getElementById("ms-count"),tot=bs.length;
function draw(){var n=0;bs.forEach(function(b){var on=!!S[b.dataset.lec];if(on)n++;b.setAttribute("aria-pressed",on);b.closest(".ms-lec").classList.toggle("is-done",on)});
if(out)out.textContent=n+"/"+tot+" swept";document.querySelectorAll(".ms-chips a[data-u]").forEach(function(a){var sec=document.getElementById("mu"+a.dataset.u);
a.classList.toggle("is-done",!!sec&&!sec.querySelector(".ms-done[aria-pressed=false]"))});var end=document.getElementById("ms-end");if(end)end.classList.toggle("is-all",n===tot)}
bs.forEach(function(b){b.addEventListener("click",function(){S[b.dataset.lec]=!S[b.dataset.lec];try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}draw();
if(S[b.dataset.lec]){var nx=b.closest(".ms-lec");do{nx=nx.nextElementSibling||(nx.parentNode.nextElementSibling&&nx.parentNode.nextElementSibling.querySelector(".ms-lec"))}while(nx&&!nx.classList.contains("ms-lec"));
if(nx)nx.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"})}})});
var r=document.getElementById("ms-reset");if(r)r.addEventListener("click",function(){S={};try{localStorage.removeItem(K)}catch(e){}draw()});draw()})();"""
    body = f"""<header class="hero wrap ms-hero"><p class="eyebrow appear">Exam morning · {d.strftime("%A, %B")} {d.day} · {html.escape(t0)} ET</p>
<h1 class="appear" style="--d:.05s">One last sweep.</h1>
<p class="lede appear" style="--d:.1s">Every lecture's high-yield points, start to finish: {n_pts} lines across {n_lec} lectures, about <strong>{mins} minutes</strong>. Read, don't study. Nothing new here, just what you already know, back on top of your mind.</p></header>
<section class="section ms-top"><div class="wrap">
<div class="ms-rules">
<div><b>38 of 50</b><span>75% on the final passes the course. You don't need perfect.</span></div>
<div><b>Read every word</b><span>Watch reversed pairs (inhibitor vs inducer, potency vs efficacy) and absolutes: only, always, never.</span></div>
<div><b>Unit 1 is everywhere</b><span>CYP inhibitors and inducers, kidney and liver dosing, and routes get applied to every unit's drugs.</span></div>
<div><b>Don't get stuck</b><span>About a minute a question. Flag it, move on, come back.</span></div>
</div>
<nav class="ms-chips noprint" aria-label="Jump to a unit">{"".join(chips)}<span class="ms-count" id="ms-count" aria-live="polite"></span></nav>
{"".join(secs)}
<div class="ms-end" id="ms-end"><h2>That's the whole semester.</h2><p>Close the laptop. Eat something, drink water, and walk in early. You've done this six times already; this is the seventh.</p>
<p class="noprint"><a class="btn ghost" href="../index.html">Back to final prep</a> <button type="button" class="btn ghost" id="ms-reset">Clear my ticks</button></p></div>
</div></section>
<script>{script}</script>"""
    return page(f"Morning sweep · {SITE_NAME}", body, depth=3, active="practice", subtitle="Morning sweep")
