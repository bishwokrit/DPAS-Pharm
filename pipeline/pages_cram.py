"""Exam cram page, one per unit (docs/cram/u<N>/): everything for the unit exam on one screen, in study order.

  1. Cram quiz      a fast mixed quiz from the unit's practice exams (quick 15, 30, or every question)
  2. Know it cold   each lecture's summary sentences and every part's high-yield box
  3. Cram sheet     every cram row from the unit's lectures, grouped by the part it belongs to; hide answers to self-test
  4. Tell them apart  every comparison table, grouped by part
  5. Traps          every trap the lectures name

Every fact is copied word for word from the lecture content (tests/content_kept.py checks the lecture pages; this page
only regroups the same text), with its citation."""
import html
import json

from build_site import ROOT, DOCS, SITE_NAME, md, cite, fact, table_html, slug, part_finder, page, viz_attrs
from sem import WEEKLY, WORK, INPUTS, OUTPUTS, SHARED, UNIT, TAG, lectures_in  # this semester's folders


def _lectures(u, built):
    out = []
    for lid, b in built.items():
        if str(b["unit"]) == str(u):
            out.append((lid, b, json.loads((WORK / lid / "content.json").read_text())))
    return sorted(out, key=lambda t: t[0])


def cram_page(u, syl, built, exams_built):
    lecs = _lectures(u, built)
    if not lecs:
        return None
    exam = next((e for e in syl.get("exams", []) if str(e.get("unit")) == str(u)), {})
    pools = [e["id"] for e in exams_built if str(e.get("unit")) == str(u)]
    name = syl["units"].get(str(u), "")
    A = "Quiz" if exam.get("kind") == "quiz" else "Exam"  # what closes this unit
    up = "../../"

    # 2. know it cold
    know = []
    for lid, b, c in lecs:
        summ = "".join(f"<li>{md(s['text'] if isinstance(s, dict) else s)}{cite(s.get('src', '') if isinstance(s, dict) else '')}</li>"
                       for s in c.get("guide", {}).get("summary", []))
        hy = "".join(f'<div class="cr-hy"><a class="cr-part" href="{up}{lid}/index.html#{slug(cl["name"])}">Part {i} · {html.escape(cl["name"])}</a>'
                     f'<ul>{"".join(fact(f) for f in cl.get("high_yield", []))}</ul></div>'
                     for i, cl in enumerate(c["classes"], 1) if cl.get("high_yield"))
        know.append(f'<div class="cr-lec"><h3><span class="cr-lid">{lid}</span>{html.escape(b["title"])}</h3>'
                    f'{f"<ol class=cr-sum>{summ}</ol>" if summ else ""}{hy}</div>')

    # 3. cram sheet, grouped by part
    groups, n_rows = [], 0
    for lid, b, c in lecs:
        find = part_finder(c)
        by = {}
        for r in c.get("guide", {}).get("cram", []):
            p = find(r["src"])
            by.setdefault(p[0] if p else 0, []).append(r)
        for pn in sorted(by):
            rows = by[pn]
            n_rows += len(rows)
            title = f'Part {pn} · {html.escape(c["classes"][pn - 1]["name"])}' if pn else "Across the lecture"
            groups.append(f'<div class="cr-grp"><h3 class="cr-gh"><span class="cr-lid">{lid}</span>{title}<span class="cr-n">{len(rows)}</span></h3>'
                          '<div class="table-wrap"><table class="cram cr-t"><thead><tr><th>Prompt</th><th>Answer</th></tr></thead><tbody>'
                          + "".join(f"<tr><td>{md(r['prompt'])}</td><td>{md(r['answer'])}{cite(r['src'])}</td></tr>" for r in rows)
                          + "</tbody></table></div></div>")

    # 4. tell them apart
    apart, n_tab = [], 0
    for lid, b, c in lecs:
        for i, cl in enumerate(c["classes"], 1):
            ts = cl.get("comparisons", [])
            if not ts:
                continue
            n_tab += len(ts)
            apart.append(f'<details class="cr-more"><summary><span class="cr-lid">{lid}</span>Part {i} · {html.escape(cl["name"])}<span class="cr-n">{len(ts)} table{"s" if len(ts) > 1 else ""}</span></summary>'
                         f'<div class="cr-more-in">{"".join(table_html(t, k) for k, t in enumerate(ts))}</div></details>')

    # 5. traps
    traps = []
    for lid, b, c in lecs:
        for i, cl in enumerate(c["classes"], 1):
            fs = cl.get("sections", {}).get("traps", [])
            if fs:
                traps.append(f'<div class="cr-hy"><a class="cr-part" href="{up}{lid}/index.html#{slug(cl["name"])}"><span class="cr-lid">{lid}</span>Part {i} · {html.escape(cl["name"])}</a>'
                             f'<ul>{"".join(fact(f) for f in fs)}</ul></div>')

    # every drug the unit teaches, one row each: the facts on its drug card that this unit's lectures cite, word for word
    import re as _re, sys as _sys
    _sys.path.insert(0, str(SHARED))
    import drugs as _DR
    lids = [lid for lid, _, _ in lecs]
    own = lambda f: bool(lectures_in(f.get("src", "")) & set(lids)) or (not TAG and f"SG U{u}-" in f.get("src", ""))
    first = lambda d, sec, n=1: [f for f in d["facts"] if f["sec"] == sec and own(f) and not f.get("tb")][:n]
    # a mechanism is the same in every unit: when this unit's lectures don't restate it, use the card's own cited one
    mech = lambda d: first(d, "moa") or [f for f in d["facts"] if f["sec"] == "moa" and not f.get("tb")][:1] or [f for f in d["facts"] if f["sec"] == "moa"][:1]
    cell = lambda fs: "".join(f'<div class="cr-dc">{"<span class=\'tag tb\'>TB</span>" if f.get("tb") else ""}{md(f["text"])}{cite(f["src"])}</div>' for f in fs) or '<span class="muted">—</span>'
    order = lambda d: min([lids.index(m) for f in d["facts"] for m in lids if m in lectures_in(f.get("src", ""))] or [99])
    dl = sorted([d for d in _DR.DRUGS if any(own(f) for f in d["facts"])], key=order)
    # boxed warnings get their own short table (one row per warning, the drugs that share it together), so the drug rows keep the everyday effects
    is_box = lambda f: f["text"].startswith("Boxed warning")
    boxes = {}
    for d in dl if WEEKLY else []:
        for f in d["facts"]:
            if is_box(f) and not f.get("tb"):
                m = _re.match(r"Boxed warning(?: \(([^)]*)\))?: (.*)", f["text"], _re.S)
                boxes.setdefault(m[2], []).append((d["name"], m[1], f["src"]))
    seen = {n for v in boxes.values() for n, _, _ in v}
    brows = "".join(f'<tr><td><strong>{", ".join(html.escape(n) + (f" <span class=\'muted\'>({html.escape(q)})</span>" if q else "") for n, q, _ in v)}</strong></td>'
                    f'<td>{md(t[:1].upper() + t[1:])}{cite("; ".join(dict.fromkeys(x for _, _, sr in v for x in sr.split("; ") if not lectures_in(x) or lectures_in(x) & set(lids))))}</td></tr>' for t, v in boxes.items())
    box_html = (f'<details class="cr-more" id="boxed" open><summary>Boxed warnings<span class="cr-n">{len(seen)} drugs</span></summary><div class="cr-more-in"><div class="table-wrap" tabindex="0" role="region" aria-label="Boxed warnings">'
                f'<table class="cr-box"><thead><tr><th>Drug</th><th>Boxed warning</th></tr></thead><tbody>{brows}</tbody></table></div></div></details>') if brows else ""
    watch = lambda d: ([f for f in d["facts"] if f["sec"] == "ae" and own(f) and not f.get("tb") and not (WEEKLY and is_box(f))] or first(d, "ae"))[:2]
    drows = "".join(f'<tr><td><strong>{html.escape(d["name"])}</strong><div class="cr-dcls">{html.escape(d.get("cls", ""))}</div></td>'
                    f'<td>{cell(mech(d))}</td><td>{cell(first(d, "ind"))}</td><td>{cell(watch(d))}</td><td>{cell(first(d, "contra") + first(d, "ix"))}</td></tr>' for d in dl)
    drugs_html = (f'<div class="table-wrap cr-dg" tabindex="0" role="region" aria-label="Every drug at a glance"><table class="cr-dt"><thead><tr><th>Drug</th><th>How it works</th><th>Use</th><th>Watch for</th><th>Avoid · interactions</th></tr></thead>'
                  f'<tbody>{drows}</tbody></table></div>') if dl else ""
    # 7. every diagram from the unit's lectures, interactive, in lecture order (the same figures the study guides show)
    from PIL import Image
    figs, n_fig = [], 0
    for lid, b, c in lecs:
        for i, cl in enumerate(c["classes"], 1):
            fs = cl.get("figures", [])
            if not fs:
                continue
            n_fig += len(fs)
            items = []
            for fig in fs:
                img = DOCS / lid / fig["image"]
                w, h = Image.open(img).size if img.exists() else (800, 500)
                items.append(f'<figure {viz_attrs(fig, lid)}><img src="{up}{lid}/{fig["image"]}" width="{w}" height="{h}" style="height:auto" alt="{html.escape(fig.get("title", ""))}" loading="lazy">'
                             f'<figcaption>{"<span class=\"tag tb\">TB</span>" if fig.get("tb") else ""}<strong>{md(fig.get("title", ""))}.</strong> {md(fig["caption"])}{cite(fig.get("src", ""))}</figcaption></figure>')
            figs.append(f'<h3 class="cr-gh"><span class="cr-lid">{lid}</span>Part {i} · {html.escape(cl["name"])}<span class="cr-n">{len(fs)}</span></h3>{"".join(items)}')
    when = ""
    if exam:
        from datetime import date
        d = date.fromisoformat(exam["date"])
        when = f'{d.strftime("%a, %b")} {d.day} · {html.escape(exam.get("time", ""))}'
    data = json.dumps({"pools": pools, "unit": str(u), "label": f"{A} {u}", **({"title": f"Period {u} recap"} if WEEKLY else {}), "exam": exam.get("date", ""), "time": exam.get("time", "")}).replace("</", "<\\/")
    # the 2-hour plan: test first, then active recall, then the tables, then test again (minutes from the start)
    PLAN = [(0, 10, "#crq", "Quick 15 quiz", "Cold, no notes. It shows you where the gaps are, so the next 100 minutes go to them."),
            (10, 30, "#know", "Know it cold", "Read each must-know once, cover it, say it out loud. Can't say it? Read it again."),
            (30, 55, "#sheet", "Cram sheet, two passes", "Hide the answers. Say each one, tap to check. Second pass: only the ones you missed."),
            (55, 75, "#drugs", "Every drug at a glance", "One row per drug. Cover the right side, name the mechanism and the side effect, then check."),
            (75, 88, "#apart", "Tell them apart", "Open the tables for the topics you missed in the quiz. Cover a column, recall it."),
            (88, 95, "#traps", "Traps", "These are where questions catch people. One read, out loud."),
            (95, 115, "#crq", "Cram 30 quiz", "Mixed again. Read every explanation, even the ones you got right."),
            (115, 120, "#know", "Last look, then stop", "Skim the must-knows one last time. Water, bathroom, walk in calm.")]
    plan = "".join(f'<li class="cr-pl" data-a="{a}" data-b="{b}"><a href="{href}"><span class="cr-pt">{a // 60}:{a % 60:02d}–{b // 60}:{b % 60:02d}</span>'
                   f'<span class="cr-pw"><strong>{t}</strong><small>{d}</small></span><span class="cr-pm">{b - a} min</span></a></li>' for a, b, href, t, d in PLAN)
    # a calm week (weekly-quiz semesters): a little at a time; the 2-hour plan only appears in the week of the midterm or final
    WEEK = [("After class", "#know", "Read the must-knows", "Ten minutes, while the lecture is still fresh."),
            ("Midweek", "#sheet", "Quiz yourself on the review sheet", "Hide the answers and say each one. Mark what you missed."),
            ("Two days before", "#apart", "Tell the look-alikes apart", "Open the tables for the drugs you mix up, then read the traps."),
            ("Night before", "#crq", "Quick 15", "A short mixed quiz. Fix the misses, then sleep.")]
    week = "".join(f'<li class="cr-pl"><a href="{h}"><span class="cr-pt">{w}</span><span class="cr-pw"><strong>{t}</strong><small>{d}</small></span><span class="cr-pm">→</span></a></li>' for w, h, t, d in WEEK)
    week_html = (f'<section class="section noprint when-calm" id="week"><div class="wrap"><p class="kicker">One week, a little at a time</p><h2>This week</h2>'
                 f'<p class="muted">Short sessions spread over the week stick better than one long night.</p><ol class="cr-plan">{week}</ol></div></section>\n') if WEEKLY else ""
    H = f'<span class="when-calm">Unit {u} recap</span><span class="when-cram">Unit {u} cram</span>' if WEEKLY else f"{A} {u} cram"
    TITLE, QUIZ = (f"Unit {u} recap", "Quick quiz") if WEEKLY else (f"{A} {u} cram", "Cram quiz")
    lede = ("The whole unit on one page: a short quiz to find the gaps, the must-knows, a review sheet you can hide and check, every drug in one table, the look-alikes, and the traps."
            if WEEKLY else f"The whole unit on one page, in the order to study it the day of the {A.lower()}: quiz first to find the gaps, then the must-knows, the cram sheet, the tables that tell drugs apart, and the traps.")
    nav = ('<a href="#week" class="when-calm">This week</a><a href="#plan" class="when-cram">2-hour plan</a>' if WEEKLY else '<a href="#plan">2-hour plan</a>') + f'<a href="#crq">{QUIZ}</a><a href="#know">Know it cold</a><a href="#sheet">Cram sheet</a><a href="#drugs">Every drug</a><a href="#apart">Tell them apart</a>' + ('<a href="#traps">Traps</a>' if traps else "") + '<a href="#figs">Diagrams</a>'
    body = f"""<header class="hero wrap cr-hero"><p class="eyebrow appear">Unit {u} · {html.escape(name)}{f" · {A.lower()} {when}" if when else ""}</p>
<h1 class="appear" style="--d:.05s">{H}</h1>
<p class="lede appear" style="--d:.1s">{lede}</p>
<div class="cr-steps appear" style="--d:.15s">
<a href="#crq"><b>1</b><span>{QUIZ}</span><small>find the gaps</small></a>
<a href="#know"><b>2</b><span>Know it cold</span><small>{sum(len(c.get("guide", {}).get("summary", [])) + sum(len(cl.get("high_yield", [])) for cl in c["classes"]) for _, _, c in lecs)} must-knows</small></a>
<a href="#sheet"><b>3</b><span>Cram sheet</span><small>{n_rows} rows</small></a>
<a href="#drugs"><b>4</b><span>Every drug</span><small>{len(dl)} drugs</small></a>
<a href="#apart"><b>5</b><span>Tell them apart</span><small>{n_tab} tables</small></a>
{f'<a href="#traps"><b>6</b><span>Traps</span><small>{sum(len(cl.get("sections", {}).get("traps", [])) for _, _, c in lecs for cl in c["classes"])} traps</small></a>' if traps else ""}
{f'<a href="#figs"><b>{7 if traps else 6}</b><span>Diagrams</span><small>{n_fig} figures</small></a>' if n_fig else ""}
</div></header>
{week_html}<section class="section noprint{" when-cram" if WEEKLY else ""}" id="plan"><div class="wrap"><p class="kicker">Two hours out</p><h2>The 2-hour plan</h2>
<p class="muted">Testing yourself beats re-reading, saying it out loud beats reading it silently, and finding gaps first means no minute is wasted on what you already know. Follow the blocks in order.</p>
<div class="cr-clock"><button class="btn" id="cr-start">Start the clock</button><span class="small muted">The timer stays at the bottom of the screen while you study.</span></div>
<details class="cr-more cr-plan-box" id="cr-plan-box" open><summary>The plan, block by block<span class="cr-n">{len(PLAN)} blocks · 2 hours</span></summary>
<div class="cr-more-in"><ol class="cr-plan" id="cr-plan">{plan}</ol></div></details></div></section>
<section class="section noprint" id="crq"><div class="wrap"><p class="kicker">1 · {QUIZ}</p><h2>Find the gaps first</h2>
<p class="muted">Mixed from every Unit {u} practice question, spread across topics. Feedback after each answer; every miss links to the part that teaches it.</p>
<div class="cr-quiz" id="cr-quiz"><button class="btn" data-n="15">Quick 15</button><button class="btn ghost" data-n="30">{"Mixed 30" if WEEKLY else "Cram 30"}</button><button class="btn ghost" data-n="0">Every question</button><span class="small muted" id="cr-qn"></span></div>
<p class="small muted cr-qmiss" id="cr-miss" hidden></p></div></section>
<script type="application/json" id="cr-data">{data}</script>
<section class="section" id="know"><div class="wrap"><p class="kicker">2 · Know it cold</p><h2>The must-knows</h2>
<p class="muted">Each lecture in a few sentences, then every part's high-yield points. Say each one out loud before moving on.</p>
<div class="cr-know">{"".join(know)}</div></div></section>
<section class="section" id="sheet"><div class="wrap"><p class="kicker">3 · Cram sheet</p><h2>Every row, grouped by topic</h2>
<p class="muted">Hide the answers, say each one, then tap to check. The counter tracks how many you have checked.</p>
<div class="cr-bar noprint"><button class="btn ghost" id="cr-hide">Hide answers (quiz yourself)</button><span class="small muted" id="cr-count"></span></div>
<div class="cr-sheet" id="cr-sheet">{"".join(groups)}</div></div></section>
<section class="section" id="drugs"><div class="wrap"><p class="kicker">4 · Every drug at a glance</p><h2>{len(dl)} drugs, one row each</h2>
<p class="muted">Straight from each drug card, only what this unit's lectures teach. Cover everything right of the name and recall it; open a drug's full card in <a href="{up}drugs/index.html">Drugs</a>.</p>
<div class="cr-bar noprint"><button class="btn ghost" id="cr-dhide">Cover the answers</button></div>
{drugs_html}{box_html}</div></section>
<section class="section" id="apart"><div class="wrap"><p class="kicker">5 · Tell them apart</p><h2>Discriminator tables</h2>
<p class="muted">The tables from each part, the fastest way to separate look-alike drugs. Open the ones you are shaky on.</p>
<div class="cr-apart">{"".join(apart)}</div></div></section>
{f'<section class="section" id="traps"><div class="wrap"><p class="kicker">6 · Traps</p><h2>Where exam questions catch people</h2><div class="cr-know">{"".join(traps)}</div></div></section>' if traps else ""}
<div class="cr-dock noprint" id="cr-dock" aria-live="polite"><span class="cr-cd" id="cr-cd"></span><span class="cr-now" id="cr-now"></span><a class="cr-dock-go" href="#plan" id="cr-dock-go">Plan</a></div>
{f'<section class="section" id="figs"><div class="wrap"><p class="kicker">{7 if traps else 6} · Diagrams</p><h2>Every diagram, {n_fig} in all</h2><p class="muted">The interactive figures{" from both lectures" if len(lecs) > 1 else ""}, in order. Add a drug to each and say what happens next before you look.</p>{"".join(figs)}</div></section>' if figs else ""}
<script src="{up}assets/cram.js"></script>"""
    return page(f"{TITLE} · {SITE_NAME}", body, depth=2, nav_links=nav, active="practice", subtitle=TITLE)


def cram_pages(syl, built, exams_built):
    made = []
    for u in syl["units"]:
        h = cram_page(u, syl, built, exams_built)
        if h:
            d = DOCS / "cram" / f"u{u}"
            d.mkdir(parents=True, exist_ok=True)
            (d / "index.html").write_text(h)
            made.append(u)
    print(f"  cram: exam cram pages for units {', '.join(made)}")
    return made
