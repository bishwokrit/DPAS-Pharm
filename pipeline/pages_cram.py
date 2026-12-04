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

from build_site import ROOT, DOCS, SITE_NAME, md, cite, fact, table_html, slug, part_finder, page


def _lectures(u, built):
    out = []
    for lid, b in built.items():
        if str(b["unit"]) == str(u):
            out.append((lid, b, json.loads((ROOT / "work" / lid / "content.json").read_text())))
    return sorted(out, key=lambda t: t[0])


def cram_page(u, syl, built, exams_built):
    lecs = _lectures(u, built)
    if not lecs:
        return None
    exam = next((e for e in syl.get("exams", []) if str(e.get("unit")) == str(u)), {})
    pools = [e["id"] for e in exams_built if str(e.get("unit")) == str(u)]
    name = syl["units"].get(str(u), "")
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

    when = ""
    if exam:
        from datetime import date
        d = date.fromisoformat(exam["date"])
        when = f'{d.strftime("%a, %b")} {d.day} · {html.escape(exam.get("time", ""))}'
    data = json.dumps({"pools": pools, "unit": str(u), "exam": exam.get("date", "")}).replace("</", "<\\/")
    nav = '<a href="#crq">Cram quiz</a><a href="#know">Know it cold</a><a href="#sheet">Cram sheet</a><a href="#apart">Tell them apart</a>' + ('<a href="#traps">Traps</a>' if traps else "")
    body = f"""<header class="hero wrap cr-hero"><p class="eyebrow appear">Unit {u} · {html.escape(name)}{f" · exam {when}" if when else ""}</p>
<h1 class="appear" style="--d:.05s">Exam {u} cram</h1>
<p class="lede appear" style="--d:.1s">The whole unit on one page, in the order to study it the day of the exam: quiz first to find the gaps, then the must-knows, the cram sheet, the tables that tell drugs apart, and the traps.</p>
<div class="cr-steps appear" style="--d:.15s">
<a href="#crq"><b>1</b><span>Cram quiz</span><small>find the gaps</small></a>
<a href="#know"><b>2</b><span>Know it cold</span><small>{sum(len(c.get("guide", {}).get("summary", [])) + sum(len(cl.get("high_yield", [])) for cl in c["classes"]) for _, _, c in lecs)} must-knows</small></a>
<a href="#sheet"><b>3</b><span>Cram sheet</span><small>{n_rows} rows</small></a>
<a href="#apart"><b>4</b><span>Tell them apart</span><small>{n_tab} tables</small></a>
{f'<a href="#traps"><b>5</b><span>Traps</span><small>{sum(len(cl.get("sections", {}).get("traps", [])) for _, _, c in lecs for cl in c["classes"])} traps</small></a>' if traps else ""}
</div></header>
<section class="section noprint" id="crq"><div class="wrap"><p class="kicker">1 · Cram quiz</p><h2>Find the gaps first</h2>
<p class="muted">Mixed from every Unit {u} practice question, spread across topics. Feedback after each answer; every miss links to the part that teaches it.</p>
<div class="cr-quiz" id="cr-quiz"><button class="btn" data-n="15">Quick 15</button><button class="btn ghost" data-n="30">Cram 30</button><button class="btn ghost" data-n="0">Every question</button><span class="small muted" id="cr-qn"></span></div>
<p class="small muted cr-qmiss" id="cr-miss" hidden></p></div></section>
<script type="application/json" id="cr-data">{data}</script>
<section class="section" id="know"><div class="wrap"><p class="kicker">2 · Know it cold</p><h2>The must-knows</h2>
<p class="muted">Each lecture in a few sentences, then every part's high-yield points. Say each one out loud before moving on.</p>
<div class="cr-know">{"".join(know)}</div></div></section>
<section class="section" id="sheet"><div class="wrap"><p class="kicker">3 · Cram sheet</p><h2>Every row, grouped by topic</h2>
<p class="muted">Hide the answers, say each one, then tap to check. The counter tracks how many you have checked.</p>
<div class="cr-bar noprint"><button class="btn ghost" id="cr-hide">Hide answers (quiz yourself)</button><span class="small muted" id="cr-count"></span></div>
<div class="cr-sheet" id="cr-sheet">{"".join(groups)}</div></div></section>
<section class="section" id="apart"><div class="wrap"><p class="kicker">4 · Tell them apart</p><h2>Discriminator tables</h2>
<p class="muted">The tables from each part, the fastest way to separate look-alike drugs. Open the ones you are shaky on.</p>
<div class="cr-apart">{"".join(apart)}</div></div></section>
{f'<section class="section" id="traps"><div class="wrap"><p class="kicker">5 · Traps</p><h2>Where exam questions catch people</h2><div class="cr-know">{"".join(traps)}</div></div></section>' if traps else ""}
<script src="{up}assets/cram.js"></script>"""
    return page(f"Exam {u} cram · {SITE_NAME}", body, depth=2, nav_links=nav, active="practice", subtitle=f"Exam {u} cram")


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
