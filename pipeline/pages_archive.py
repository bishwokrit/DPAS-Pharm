"""Home page of an archived semester: a finished class kept as a reference. No "latest lecture", countdowns or due dates;
instead, ways back in: refresh the foundations, revisit the last unit, look up a drug, a quick mixed review, and the whole
course unit by unit."""
import html
import re

from build_site import SITE_NAME, COURSE, md, page
from pages_course import icon
from sem import S as SEM


def _tile(href, ic, k, title, text, go, d=0.0):
    return (f'<a class="tile appear" style="--d:{d:.2f}s" href="{href}"><span class="tile-ic">{icon(ic)}</span><div><div class="tile-k">{k}</div>'
            f'<h3>{title}</h3><p>{text}</p></div><span class="tile-go">{go} →</span></a>')


def archive_home(syl, built, exams_built):
    units = syl["units"]
    first_u, last_u = next(iter(units)), list(units)[-1]
    last_name = html.escape(units[last_u])
    term = SEM.get("term", "")

    hero = f"""<section class="first-screen ar-first">
<header class="hero home-hero wrap">
<p class="eyebrow appear">{html.escape(SEM["name"])}{f" · {html.escape(term)}" if term else ""} · Class archive</p>
<h1 class="hero-title"><span class="line">The whole course,</span><span class="line accent-text">right where you left it.</span></h1>
<p class="lede appear" style="--d:.1s">Every study guide, practice exam and cram sheet from {html.escape(SEM["name"])}, kept as it was.
Come back to shore up the foundations, look up a drug, or revisit a unit before it comes up again.</p>
<div class="btns appear" style="--d:.18s"><a class="btn" href="#start">Find a place to start</a><a class="btn ghost" href="#study">Browse by unit</a></div>
</header></section>"""

    start = f"""<section class="section" id="start"><div class="wrap">
<p class="kicker appear">Ways back in</p><h2 class="appear">What brings you back?</h2>
<div class="bento">
{_tile(f"cram/u{first_u}/index.html", "book", f"Unit {first_u} · {html.escape(units[first_u])}", "Refresh the foundations",
       "Pharmacokinetics, pharmacodynamics, dosing and interactions: the ideas every later unit builds on, on one page.", "Refresh")}
{_tile(f"cram/u{last_u}/index.html", "check", f"Unit {last_u} · the last unit", f"Revisit {last_name}",
       "The final unit's must-knows, cram sheet, tell-them-apart tables and traps.", "Revisit", .04)}
{_tile("drugs/index.html", "pill", "Drug library", "Look up a drug",
       "Mechanism, uses, adverse effects and interactions for every drug from the lectures.", "Search", .08)}
{_tile("review/index.html?scope=all", "review", "About 10 minutes", "Quick mixed review",
       "Ten questions from across the course, weighted to what you missed before.", "Start", .12)}
{_tile("cram/final/morning/index.html", "timer", "About 15 minutes", "The whole course in one pass",
       "Every lecture's high-yield points, start to finish. The fastest full refresher there is.", "Read", .16)}
{_tile("drugs/flashcards.html", "card", "Drug flashcards", "Keep the drugs fresh",
       "Spaced flashcards for the course's drugs. Your progress here carries into every semester.", "Practice", .2)}
</div>
<div class="dotd appear" id="dotd" hidden></div>
</div></section>"""

    # the foundations, stated: Unit 1's high-yield points, each linked to the part that teaches it
    found = []
    for lid, b in built.items():
        if str(b["unit"]) != str(first_u):
            continue
        items = "".join(f'<li><a href="{lid}/index.html#{a}">{md(t)}</a></li>' for i, a, t in b["hy"])
        chips = "".join(f'<a class="topic-chip" href="{lid}/index.html#{a}"><span>{i}</span>{html.escape(n)}</a>' for i, n, a in b["parts"])
        found.append(f'<div class="card ar-found appear"><div class="small muted">{lid}</div><h3><a href="{lid}/index.html">{html.escape(b["title"])}</a></h3>'
                     f'<ul class="ar-hy">{items}</ul><div class="topic-chips">{chips}</div></div>')
    foundations = (f'<section class="section" id="foundations"><div class="wrap"><p class="kicker appear">Foundations</p>'
                   f'<h2 class="appear">The ideas that never stop mattering.</h2>'
                   f'<p class="pr-sub appear">The high-yield points from Unit {first_u}. Tap any one to jump to the part that teaches it.</p>'
                   f'<div class="ar-found-grid">{"".join(found)}</div></div></section>') if found else ""

    # the course, unit by unit: no dates or "current" badges; each unit opens to its lectures, its recap and its exams
    rows = []
    for k, (u, name) in enumerate(units.items()):
        lecs = [(lid, b) for lid, b in built.items() if str(b["unit"]) == u]
        if not lecs:
            continue
        cards = "".join(
            f'<div class="card lec" data-progress="lecture" data-lid="{lid}" data-objs="{b["objs"]}" data-cards="{b["cards"]}" data-qs="{b["qs"]}">'
            f'<div class="small muted">{lid} · Session {b["session"]}</div><h3 style="margin:2px 0"><a class="stretch" href="{lid}/index.html" style="color:inherit">{html.escape(b["title"])}</a></h3>'
            f'<div class="meta">{b["meta"]}</div><div class="progress"></div><div class="links">{"".join(f"<a href={chr(34)}{h}{chr(34)}>{l}</a>" for l, h in b["links"])}</div></div>'
            for lid, b in lecs)
        exs = [e for e in exams_built if str(e.get("unit")) == u]
        more = [(f"cram/u{u}/index.html", f"Unit {u} recap")] + [(f'exams/{e["id"]}/index.html', re.sub(r"^Unit \d+ ", "", e["title"].split(" (")[0])) for e in exs]
        links = "".join(f'<a href="{h}">{html.escape(t)}</a>' for h, t in more)
        n_parts = sum(len(b["parts"]) for _, b in lecs)
        rows.append(f'<details class="unit-row appear" style="--d:{.05 * k:.2f}s">'
                    f'<summary><span class="unit-num">{u}</span><span class="unit-name"><strong>{html.escape(name)}</strong>'
                    f'<span class="small muted">{len(lecs)} lecture{"s" if len(lecs) != 1 else ""} · {n_parts} parts</span></span>'
                    f'<span class="unit-chev" aria-hidden="true"></span></summary>'
                    f'<div class="ar-unit-links">{links}</div><div class="grid unit-cards">{cards}</div></details>')
    course = (f'<section class="section" id="study"><div class="wrap"><p class="kicker appear">The course</p>'
              f'<h2 class="appear">Every unit, whenever you need it.</h2><div class="roadmap">{"".join(rows)}</div>'
              f'<p class="ar-more appear"><a href="practice/index.html">All practice exams and self-tests →</a> <a href="syllabus/index.html">How the course was run →</a></p></div></section>')

    return page(f"{SITE_NAME} · {SEM['name']} archive", hero + start + foundations + course
                + '<script src="assets/mol3d.js"></script><script src="assets/dotd.js"></script>')
