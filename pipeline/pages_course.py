"""Home page and syllabus page (schedule, grading, grade calculator, class stats)."""
import html
import json
import re
from datetime import date

from build_site import ROOT, DOCS, SITE_NAME, COURSE, md, page  # shared helpers
import home_hero
from sem import WEEKLY, WORK, INPUTS, OUTPUTS, SHARED, S as SEM, UNIT, FINAL_PREP  # this semester's folders
_SEM_LABEL = COURSE + (" · " + SEM["term"] if SEM.get("term") else "")


# ---------------------------------------------------------------- home
ICONS = {  # simple line icons (inherit currentColor)
    "card": '<rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7 10h10M7 14h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    "check": '<rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 12l3 3 5-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    "review": '<path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    "exam": '<rect x="5" y="3" width="14" height="18" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 8h6M9 12h6M9 16h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    "timer": '<circle cx="12" cy="13" r="7.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 9v4l2.5 2M10 2.5h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    "book": '<path d="M3 5.5c3-1.4 6-1.4 9 .6 3-2 6-2 9-.6V19c-3-1.4-6-1.4-9 .6-3-2-6-2-9-.6zM12 6.1v13.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    "pill": '<g transform="rotate(-35 12 12)"><rect x="3" y="8.3" width="18" height="7.4" rx="3.7" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 8.3v7.4" stroke="currentColor" stroke-width="1.8"/></g>',
    "calendar": '<rect x="3.5" y="5" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
}


def icon(name):
    return f'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">{ICONS[name]}</svg>'


def final_tile(up):
    if WEEKLY and not FINAL_PREP:
        return (f'<a class="tile appear" href="{up}review/index.html?scope=all"><span class="tile-ic">{icon("review")}</span><div><div class="tile-k">Cumulative</div>'
                '<h3>Everything so far</h3><p>Scores by period, your misses, and a mixed set, so earlier periods stay fresh.</p></div><span class="tile-go">Open →</span></a>')
    return (f'<a class="tile appear" href="{up}review/index.html?scope=all"><span class="tile-ic">{icon("review")}</span><div><div class="tile-k">Cumulative</div>'
            '<h3>Final prep</h3><p>Every unit so far: by-unit scores, your misses, and a timed final mock.</p></div><span class="tile-go">Open →</span></a>')


def assess(syl, u):
    """What closes this unit: "Exam" (Pharm 1) or "Quiz" (a weekly quiz), and its date entry."""
    e = next((e for e in syl.get("exams", []) if str(e.get("unit")) == str(u)), None)
    return ("Quiz" if e and e.get("kind") == "quiz" else "Exam"), e


def final_exam_tile(up):
    if not (DOCS / "exams" / "final" / "index.html").exists():
        return ""
    return (f'<a class="tile appear" style="--d:.06s" href="{up}exams/final/index.html"><span class="tile-ic">{icon("timer")}</span><div><div class="tile-k">100 questions · 100 minutes</div>'
            '<h3>Comprehensive final mock</h3><p>A fixed exam across all six units, in your exam’s decision style, with a debrief at the end.</p></div><span class="tile-go">Start →</span></a>')


def midterm_tile(up, second=False):
    """The cumulative midterm mocks (work/exams/MID and MIDB), on the practice page of a weekly-quiz semester; the first is also in the exam-week panel."""
    slug = "midterm2" if second else "midterm"
    f = DOCS / "exams" / slug / "meta.json"
    if not f.exists():
        return ""
    m = json.loads(f.read_text())
    name, about = (("Midterm practice exam 2", "Periods 1–7 again, with 70 different questions. Best a few days after the first.") if second
                   else ("Midterm practice exam", "Periods 1–7 together, with questions that need two periods to answer."))
    return (f'<a class="tile appear" style="--d:.06s" href="{up}exams/{slug}/index.html" data-progress="exam" data-slug="{slug}" data-total="{m["count"]}"><span class="tile-ic">{icon("timer")}</span><div><div class="tile-k">{m["count"]} questions · {m["minutes"]} minutes</div>'
            f'<h3>{name}</h3><p>{about}</p><div class="progress"></div></div><span class="tile-go">Start →</span></a>')


def unit_tiles(u, syl, built, exams_built, up="", full=False):
    """A unit's practice. Home (full=False): its review + the main practice exam. Practice page (full=True):
    every practice exam, every lecture self-test, and the cumulative card."""
    lecs = [(lid, b) for lid, b in built.items() if str(b["unit"]) == u]
    exs = [e for e in exams_built if str(e.get("unit")) == u]
    tiles, A = [], assess(syl, u)[0]
    recap = (f'<a class="tile appear" style="--d:.12s" href="{up}cram/u{u}/index.html"><span class="tile-ic">{icon("book")}</span><div><div class="tile-k">Unit {u} · on one page</div>'
             f'<h3>Unit {u} recap</h3><p>The must-knows, every drug in one table, look-alikes told apart, and the common traps.</p></div><span class="tile-go">Open →</span></a>')
    if lecs and not WEEKLY:
        tiles.append(f'<a class="tile appear" href="{up}cram/u{u}/index.html"><span class="tile-ic">{icon("check")}</span><div><div class="tile-k">Unit {u} · {A.lower()} day</div>'
                     f'<h3>{A} {u} cram</h3><p>Cram quiz, must-knows, the cram sheet, tell-them-apart tables and traps, on one page.</p></div><span class="tile-go">Cram →</span></a>')
    if lecs or exs:
        tiles.append(f'<a class="tile appear" href="{up}review/index.html?scope=unit"><span class="tile-ic">{icon("review")}</span><div><div class="tile-k">Unit {u} · everything in one place</div>'
                     f'<h3>Unit {u} review</h3><p>Daily 10, your misses, and a timed mix, from Unit {u} only.</p></div><span class="tile-go">Open →</span></a>')
    for i, ex in enumerate(exs if full else exs[:1]):
        timed = f' · {ex["minutes"]} min' if ex.get("minutes") else ""
        tiles.append(f'<a class="tile appear" style="--d:{.06 * (i + 1):.2f}s" href="{up}exams/{ex["id"]}/index.html" data-progress="exam" data-slug="{ex["id"]}" data-total="{ex["count"]}">'
                     f'<span class="tile-ic">{icon("timer" if ex.get("minutes") else "exam")}</span><div><div class="tile-k">Practice exam · {ex["count"]} Q{timed}</div>'
                     f'<h3>{html.escape(ex["title"].split(" (")[0])}</h3><p>Study or timed mode, a debrief at the end, and a log of what you miss.</p><div class="progress"></div></div><span class="tile-go">Start →</span></a>')
    if lecs and WEEKLY:  # a quiz every week: practice first, the one-page recap last
        tiles.append(recap)
    if full:
        for i, (lid, b) in enumerate(lecs):
            tiles.append(f'<a class="tile appear" style="--d:{.06 * (len(exs) + i + 1):.2f}s" href="{up}{lid}/index.html?quiz=1"><span class="tile-ic">{icon("check")}</span><div><div class="tile-k">{lid} self-test · {b["qs"]} Q</div>'
                         f'<h3>{html.escape(b["title"])}</h3><p>One question at a time, with the why behind every answer.</p></div><span class="tile-go">Start →</span></a>')
    if full and WEEKLY:
        def row(href, ic_, k, h, p, go, extra=""):
            return (f'<a class="tile appear" style="--d:{.05 * len(out):.2f}s" href="{up}{href}"{extra}><span class="tile-ic">{icon(ic_)}</span><div><div class="tile-k">{k}</div><h3>{h}</h3><p>{p}</p>'
                    + ('<div class="progress"></div>' if extra else "") + f'</div><span class="tile-go">{go} →</span></a>')
        out = []
        out.append(row(f"cram/u{u}/index.html", "book", "One page", "Recap", "Must-knows, every drug in one table, look-alikes and traps.", "Open"))
        for lid, b in lecs:
            out.append(row(f"{lid}/index.html?quiz=1", "check", f'{b["qs"]} questions', "Self-test", "One at a time, with the why behind every answer.", "Start"))
        for ex in exs:
            hard = ex["id"].endswith("b")
            out.append(row(f'exams/{ex["id"]}/index.html', "timer", f'{ex["count"]} questions · {ex.get("minutes") or ex["count"]} min', "Harder quiz" if hard else "Practice quiz",
                           "Longer cases where every option is a real drug." if hard else "Quiz-style questions, studied or timed, with a debrief.", "Start",
                           f' data-progress="exam" data-slug="{ex["id"]}" data-total="{ex["count"]}"'))
        out.append(row("review/index.html?scope=unit", "review", "Adapts to you", "Review", f"Daily 10, your misses and a timed mix, Unit {u} only.", "Open"))
        if lecs:
            return out
    if not tiles:
        tiles.append(f'<div class="tile appear"><span class="tile-ic">{icon("calendar")}</span><div><div class="tile-k">Unit {u} · {html.escape(syl["units"][u])}</div>'
                     f'<h3>Practice opens as lectures are posted</h3><p>Questions appear after each class. Meanwhile, keep earlier units fresh in Insight.</p></div></div>')
        tiles.append(final_tile(up))
    return tiles


# Prepare page: one line under the headline, a different one each visit (effort over talent, reps, perseverance).
# Lines from real people keep their author out of sight: it appears only on hover or tap.
LINES = [
    {"t": "Hard work beats talent when talent doesn't work hard. The CYP450 table doesn't care who's gifted.", "by": "Tim Notke"},
    {"t": "Success is the sum of small efforts, repeated day in and day out. So is steady state.", "by": "Robert Collier"},
    {"t": "We are what we repeatedly do. Excellence, then, is not an act, but a habit. Ten questions a day is a habit.", "by": "Will Durant"},
    {"t": "The expert in anything was once a beginner. Every prescriber once mixed up potency and efficacy.", "by": "Helen Hayes"},
    {"t": "Don't watch the clock; do what it does. Keep going. Half-lives don't pause either.", "by": "Sam Levenson"},
    {"t": "Practice isn't the thing you do once you're good. It's the thing you do that makes you good.", "by": "Malcolm Gladwell"},
    {"t": "Energy and persistence conquer all things. Including renal dosing.", "by": "Benjamin Franklin"},
    {"t": "Diligence is the mother of good luck. Nobody gets lucky on a pharm final.", "by": "Benjamin Franklin"},
    {"t": "It always seems impossible until it's done. So did every unit you've already finished.", "by": "Nelson Mandela (attributed)"},
    {"t": "A river cuts through rock not because of its power, but because of its persistence. Keep dosing.", "by": "Jim Watkins"},
    {"t": "Fall seven times, stand up eight. Every missed question shows you exactly where to aim next.", "by": "Japanese proverb"},
    {"t": "Talent doesn't titrate the dose. Practice does. Every question you answer today is one less guess at the bedside."},
    {"t": "Five half-lives to steady state. A few weeks of daily reps to mastery. Both reward the ones who keep dosing."},
    {"t": "Luck can't explain a 90 on pharm. Spaced, stubborn practice can."},
    {"t": "Talent sets the starting dose. Effort sets the ceiling."},
    {"t": "Lock in and become the licensed kind of drug dealer, or wash out of PA school and settle for the other kind", "by": "Ray Rayamajhi", "show": True},  # the site's author: always credited
    {"t": "Nobody wants the PA who mixes up 3 units and 3 mL of insulin. The prep you put in now is the insurance your future patients never have to claim", "by": "Ray Rayamajhi", "show": True},
    {"t": "Your patients will never ask what you got on the pharm final. They'll just quietly hope it was good."},
    {"t": "Flashcards tonight, or \"let me look that up\" in front of your attending later. Choose wisely", "by": "Ray Rayamajhi", "show": True},
    {"t": "Study like your future patient's potassium depends on it. One day, it will", "by": "Ray Rayamajhi", "show": True},
    {"t": "ChatGPT won't be in the room. Nobody wants to hear \"hold on, let me ask Chat\" while the patient needs meds now", "by": "Ray Rayamajhi", "show": True},
]


_HEAD = re.compile(r'<section class="section((?: [\w-]+)*)"([^>]*)><div class="wrap">(<p class="kicker">.*?</h2>(?:\s*<p class="muted">.*?</p>)?(?:\s*<div class="sch-chips noprint">.*?</div>)?)', re.S)


def split_heads(body, skip=()):
    """Every section's heading becomes a left column beside its content (CSS stacks them again on small screens)."""
    def rep(m):
        if any(f'id="{i}"' in m.group(2) for i in skip):
            return m.group(0)
        return f'<section class="section split{m.group(1)}"{m.group(2)}><div class="wrap"><div class="sec-head">{m.group(3)}</div>'
    return _HEAD.sub(rep, body)


def _cols(rows):  # two columns read top to bottom; opening a week moves only its own column
    h = (len(rows) + 1) // 2
    return "".join(f'<div class="wk-colm">{"".join(x)}</div>' for x in (rows[:h], rows[h:]))


def bar_heads(body):
    """The other layout: the heading sits on one line across the page, its note and filters at the right, and the content takes the full width."""
    def rep(m):
        h, rest = re.match(r'(<p class="kicker">.*?</h2>)(.*)', m.group(3), re.S).groups()
        return f'<section class="section barred{m.group(1)}"{m.group(2)}><div class="wrap"><div class="bar-head"><div>{h}</div>{f'<div class="bar-note">{rest}</div>' if rest.strip() else ""}</div>'
    return _HEAD.sub(rep, body)


def practice_page(syl, built, exams_built):
    """Every unit's practice in one place: the current unit first (set in the browser), then earlier units, then the final."""
    upnext = json.dumps({"exams": syl.get("exams", [])}).replace("</", "<\\/")
    # quiz prep: each in-class quiz (date, unit, format from the syllabus) and the question sources for its unit
    sched = json.loads((WORK / "schedule.json").read_text())
    fmt = next((r for r in sched["grading"].get("rules", []) if "quiz" in r.lower()), "")
    quizzes = [{"date": d["date"], "label": d["label"].split(" · ")[0], "time": (d["label"].split(" · ") + [""])[1],
                "unit": int(re.search(UNIT + r" (\d+)", d["label"]).group(1))} for d in sched["due"] if d["kind"] == "quiz" and re.search(UNIT + r" \d+", d["label"])]
    q0 = next((i for i in sched["grading"]["items"] if i["key"] == "quiz"), {}) if UNIT != "Unit" else {}
    qp = {"quizzes": quizzes, "format": fmt, **({"n": round(q0["points_each"]), "minutes": round(q0["points_each"])} if q0 else {}),
          "lectures": [{"id": lid, "unit": b["unit"]} for lid, b in built.items()],
          "exams": [{"slug": e["id"], "unit": e.get("unit")} for e in exams_built]}
    qp_json = json.dumps(qp, ensure_ascii=False).replace("</", "<\\/")
    units = [u for u in syl["units"] if any(str(b["unit"]) == u for b in built.values()) or any(str(e.get("unit")) == u for e in exams_built)]
    def quiz_line(u):
        kind_, ex = assess(syl, u)
        return f'{kind_} {date.fromisoformat(ex["date"]).strftime("%a, %b %-d")}' if ex else "On the final"
    secs = "".join(f'<section class="section pr-unit" data-unit="{u}"><div class="wrap"><p class="kicker">Unit {u}<span class="pr-now" hidden> · current</span></p><h2>{html.escape(syl["units"][u])}</h2><p class="muted">{quiz_line(u)}</p>'
                   f'<div class="bento">{"".join(unit_tiles(u, syl, built, exams_built, up="../", full=True))}</div></div></section>' for u in units)
    ic = lambda n: f'<span class="tile-ic">{icon(n)}</span>'
    tools = (f'<a class="tile appear" href="../anki/index.html">{ic("card")}<div><div class="tile-k">Deck builder</div><h3>Anki cards</h3>'
             '<p>Any lecture, any depth: cloze, basic, reversed, type-in or multiple choice. Downloads ready for Anki.</p></div><span class="tile-go">Build a deck →</span></a>'
             f'<a class="tile appear" style="--d:.03s" href="../drugs/flashcards.html">{ic("card")}<div><div class="tile-k">Spaced repetition</div><h3>Drug flashcards</h3>'
             '<p>Pick the drugs and every field on the card, then study Anki-style. Hands-free with a Bluetooth remote ring.</p></div><span class="tile-go">Study →</span></a>'
             f'<a class="tile appear" style="--d:.06s" href="../review/index.html">{ic("review")}<div><div class="tile-k">5 minutes a day</div><h3>Daily 10</h3>'
             '<p>Ten questions weighted toward what you missed, with a streak. Lives in Insight with your scores.</p></div><span class="tile-go">Start →</span></a>')
    final_prep = f"""<a class="tile appear" href="../cram/final/index.html"><span class="tile-ic">{icon("timer")}</span><div><div class="tile-k">Countdown · plan · predicted final</div><h3>Final prep</h3><p>What the final will likely look like, a day-by-day plan, a predicted 50-question final and a pass-level study guide.</p></div><span class="tile-go">Open →</span></a>""" if FINAL_PREP else ""
    body = f"""<header class="hero wrap duo"><div class="duo-l"><p class="eyebrow appear">Prepare</p><h1 class="appear" style="--d:.05s">Pull it out of memory. That's how it sticks.</h1>
<p class="lede appear pr-quote" id="pr-quote" style="--d:.12s" tabindex="0"><span class="pr-t">{html.escape(LINES[0]["t"])}</span><span class="pr-by">{html.escape(LINES[0].get("by", ""))}</span></p>
<script type="application/json" id="pr-lines">{json.dumps(LINES, ensure_ascii=False)}</script>
{'' if WEEKLY else '<nav class="jumpbar appear" style="--d:.18s"><a href="#quiz">Quiz prep</a><a href="#tools">Tools</a><a href="#pr-units">By unit</a><a href="#final">Final prep</a></nav>'}</div>
<div class="duo-r" id="today"><div class="dotd appear" id="dotd" hidden></div></div></header>
{exam_week(syl, built, up="../")}
<section class="section" id="quiz"><div class="wrap"><p class="kicker">Quiz prep</p><h2>Rehearse the in-class quiz</h2><div id="qp-app"></div></div></section>
<script type="application/json" id="qp-data">{qp_json}</script>
<section class="section" id="tools"><div class="wrap"><p class="kicker">Tools</p><h2>Cards and quick sets</h2><div class="bento bento-2">{tools}</div></div></section>
<div id="pr-units">{secs}</div>
<section class="section" id="final"><div class="wrap"><p class="kicker">Cumulative</p><h2>{"Keep it all fresh" if WEEKLY and not FINAL_PREP else "Final prep"}</h2><div class="bento bento-2">{final_prep}{final_tile("../")}{final_exam_tile("../") if FINAL_PREP else midterm_tile("../") + midterm_tile("../", True)}</div></div></section>
<script type="application/json" id="practice-data">{upnext}</script>
<script src="../assets/mol3d.js"></script><script src="../assets/dotd.js"></script><script src="../assets/quizprep.js"></script>"""
    return page(f"Prepare · {SITE_NAME}", split_heads(body), depth=1, active="practice", desc="Quizzes, timed practice exams, recaps and flashcards for every period, with the why behind each answer.")


# Final week on the home page: headline (two lines) and the line under it. Shown only from three weeks before the final until it ends.
FINAL_HEADLINE = ["Lock in for {days},", "or fumble the whole semester.",
                  "Nobody\u2019s transcript says \u201chad an A through Exam 6.\u201d It says how you finished. "
                  "You need 75% to pass, and you\u2019re a lot better than 75%."]

# After the final ends (through the fifth day after it): the semester-complete hero. Same voice as final week, gold instead of red.
DONE_HEADLINE = ["Job finished?", "Yes, job finished.",
                 "Six unit exams, six quizzes, twelve lectures, and one final that called itself the last boss. "
                 "Your transcript gets to say how you finished, and you finished. Go sleep. You\u2019ve earned every hour of it."]


# Before the first class: the opener (warm welcome, then the dare). It switches itself off on day one, and the everyday title
# below keeps the same voice for the semester.
OPEN_HEADLINE = {"early": ["Welcome back.", "Let\u2019s raise the bar."], "soon": ["Welcome back.", "Let\u2019s raise the bar."],
                 "text": "You made it through one semester of this, so we know what you can do. Pharm 2 asks for more: thirteen periods, "
                         "a quiz every week, and drugs that act on the brain itself. Rest up, bring your questions, and start whenever you\u2019re ready."}


def _opener(syl):
    """Hero takeover until the first class (local midnight): headline, fine print, two buttons. Add ?opener to preview it."""
    first = min(l["date"] for l in syl["lectures"])
    lid = next(l["id"] for l in syl["lectures"] if l["date"] == first)
    return f"""<div class="op-acts" id="open-acts" hidden><a class="btn" href="{lid}/index.html">Get a head start</a><a class="btn ghost" href="syllabus/index.html#schedule">See the semester</a></div>
<script>(function(){{var D={json.dumps(first)},H={json.dumps(OPEN_HEADLINE, ensure_ascii=False)};var d=new Date(D+"T00:00"),n=new Date();if(n>=d&&!/[?&]opener\\b/.test(location.search))return;
var R=document.documentElement,left=Math.ceil((d-n)/864e5),h=left>3?H.early:H.soon;R.classList.add("sem-open");
var T=document.querySelector(".home-hero .hero-title");T.innerHTML='<span class="line">'+h[0]+'</span><span class="line accent-text">'+h[1]+'</span>';T.insertAdjacentHTML("afterend",'<p class="sd-fine">(class starts '+d.toLocaleDateString("en-US",{{weekday:"long",month:"long",day:"numeric"}})+')</p>');
document.getElementById("home-teaser").textContent=H.text;
document.getElementById("open-acts").hidden=false}})();</script>
"""


def _class_avg():
    """Mean of the class averages across the unit exams, for the semester-complete hero (None if none are posted)."""
    p = WORK / "class_stats.json"
    if not p.exists():
        return None
    d = json.loads(p.read_text())
    xs = [a["mean"] for a in (d["assessments"] if isinstance(d, dict) else d) if a.get("type") == "exam" and a["id"] != "fin" and a.get("mean") is not None]
    return round(sum(xs) / len(xs), 1) if xs else None


def _wrapped(syl, built, exams_built):
    """Semester Wrapped (home, after the final): the story's class numbers. Personal numbers are read in the browser."""
    import sys as _sys
    p = WORK / "class_stats.json"
    if not p.exists():
        return ""
    d = json.loads(p.read_text())
    ex = [{"label": f'{a.get("short") or a["label"]} exam', "short": a.get("short") or a["label"], "mean": a["mean"]} for a in (d["assessments"] if isinstance(d, dict) else d)
          if a.get("type") == "exam" and a["id"] != "fin" and a.get("mean") is not None]
    if not ex:
        return ""
    _sys.path.insert(0, str(SHARED))
    import drugs as _DR
    figs = sum(len(cl.get("figures", [])) for lid in built for cl in json.loads((WORK / lid / "content.json").read_text())["classes"])
    qs = sum(len(json.loads((DOCS / lid / "kb.json").read_text()).get("quiz", [])) for lid in built if (DOCS / lid / "kb.json").exists())
    qs += sum(len(json.loads(f.read_text())) for f in (DOCS / "exams").glob("*/quiz.json"))
    data = {"exams": ex, "avg": _class_avg(), "lectures_n": len(built), "lectures": {lid: b["title"] for lid, b in built.items()},
            "drugs": len(_DR.DRUGS), "figures": figs, "questions": qs, "final": _class_final()}
    g = json.loads((WORK / "schedule.json").read_text()).get("grading")
    if g:
        data["grading"] = {"items": g["items"], "bonus": g["bonus"], "scale": g["scale"]}
    return (f'''<dialog class="wr-dlg" id="wrapped" aria-label="Your semester, wrapped"><button type="button" class="wr-x" data-close aria-label="Close">\u00d7</button>
<div class="wr-host" id="wrapped-host"></div><p class="wr-note">Your stats come from this browser only and never leave it.</p></dialog>
<script type="application/json" id="wrapped-data">{json.dumps(data, ensure_ascii=False).replace("</", "<\\/")}</script>
<script src="assets/wrapped.js" defer></script>
''')


def _class_final():
    p = WORK / "class_stats.json"
    if not p.exists():
        return None
    d = json.loads(p.read_text())
    return next((a["mean"] for a in (d["assessments"] if isinstance(d, dict) else d) if a["id"] == "fin" and a.get("mean") is not None), None)


def home_page(syl, built, exams_built):
    from sem import ARCHIVE
    if ARCHIVE:  # a finished class: a reference home, not a live one (no latest lecture, countdowns or due dates)
        from pages_archive import archive_home
        return archive_home(syl, built, exams_built)
    sched = json.loads((WORK / "schedule.json").read_text())
    teasers = [{"date": l["date"], "text": built[l["id"]]["teaser"]} for l in syl["lectures"] if l["id"] in built and built[l["id"]].get("teaser")]
    first = min(syl["lectures"], key=lambda l: l["date"])
    upnext = json.dumps({"exams": syl.get("exams", []), "due": sched["due"], "first": {"date": first["date"], "title": first["title"], "id": first["id"]}, **({} if FINAL_PREP else {"finalPrep": False})}).replace("</", "<\\/")
    hero = f"""<section class="first-screen{" hs" if WEEKLY else ""}">
<header class="hero home-hero wrap">
<p class="eyebrow appear">{html.escape(_SEM_LABEL)}</p>
<h1 class="hero-title"><span class="line">Good to see you.</span><span class="line accent-text">Let\u2019s raise the bar.</span></h1>
<p class="lede hero-teaser" id="home-teaser">{html.escape(teasers[-1]["text"]) if teasers else ""}</p>
<script type="application/json" id="teaser-data">{json.dumps(teasers).replace("</", "<\\/")}</script>
<div class="xd" id="exam-day" hidden></div>
<script>(function(){{var E={json.dumps([e for e in syl.get("exams", []) if e.get("unit") and e.get("kind") != "quiz"])};var n=new Date(),t=n.getFullYear()+"-"+String(n.getMonth()+1).padStart(2,"0")+"-"+String(n.getDate()).padStart(2,"0");
var e=E.find(function(x){{return x.date===t}});if(!e)return;var m=/(\\d+):(\\d+)(?:\\s*([ap]m))?[^\\d]*(\\d+):(\\d+)\\s*([ap]m)/i.exec(e.time||"");if(!m)return;
var h=function(H,M,ap){{H=+H%12+(/p/i.test(ap)?12:0);var d=new Date();d.setHours(H,+M,0,0);return d}};var s=h(m[1],m[2],m[3]||m[6]),f=h(m[4],m[5],m[6]);if(n>=f)return;
var T=document.querySelector(".home-hero .hero-title");if(T)T.innerHTML='<span class="line">Didn\u2019t study?</span><span class="line accent-text">Neither did anyone.</span>';
var L=document.getElementById("home-teaser");if(L)L.textContent="Exam "+e.unit+" is today at "+(e.time||"").split(/[\u2013-]/)[0].trim()+". Deep breath: two focused hours beat two panicked days. One page, one plan, timed to the minute.";
var X=document.getElementById("exam-day");X.hidden=false;var mins=Math.max(0,Math.round((s-n)/6e4));
X.innerHTML='<a class="xd-go" href="cram/u'+e.unit+'/index.html#plan"><span class="xd-k">'+(n<s?(mins>=60?Math.floor(mins/60)+" h "+(mins%60)+" min":mins+" min")+" until the exam":"Exam in progress \u2014 good luck")+'</span><strong>Start the 2-hour cram plan \u2192</strong><small>Quiz \u00b7 must-knows \u00b7 cram sheet \u00b7 tell-them-apart \u00b7 traps</small></a>';
document.documentElement.classList.add("exam-day")}})();</script>
{_opener(syl)}<div class="fx-track" id="final-track" role="img" hidden></div>
<div class="fd" id="final-doom" hidden></div>
<script>(function(){{var F={json.dumps(next((e for e in syl.get("exams", []) if e.get("unit") == 0), None))},FH={json.dumps(FINAL_HEADLINE, ensure_ascii=False)};if(!F)return;var p=F.date.split("-").map(Number),m=/(\\d+):(\\d+)\\s*([ap]m)?[^\\d]*(\\d+):(\\d+)\\s*([ap]m)/i.exec(F.time||"");if(!m)return;
var H=function(h,mi,ap){{return +h%12+(/p/i.test(ap)?12:0)}};var s=new Date(Date.UTC(p[0],p[1]-1,p[2],H(m[1],m[2],m[3]||m[6])+5,+m[2])),f=new Date(Date.UTC(p[0],p[1]-1,p[2],H(m[4],m[5],m[6])+5,+m[5])),n=new Date();
if(n>=f||s-n>21*864e5)return;var R=document.documentElement;R.classList.add("final-mode");if(R.classList.contains("exam-day"))return;
var dl=Math.round((s-n)/864e5),W=["zero","one","two","three","four","five","six","seven","eight","nine","ten"],dw=dl<=0?"a few more hours":dl===1?"one more day":(W[dl]||dl)+" more days";
var T=document.querySelector(".home-hero .hero-title");if(T)T.innerHTML='<span class="line">'+FH[0].replace("{{days}}",dw)+'</span><span class="line accent-text">'+FH[1]+'</span>';
var E=document.querySelector(".home-hero .eyebrow");if(E)E.innerHTML='<span class="fx-live"></span>Final week \\u00b7 special event';
var L=document.getElementById("home-teaser");if(L)L.textContent=FH[2];
var G=document.getElementById("final-track"),EX={json.dumps([{"u": e.get("unit"), "d": e["date"]} for e in syl.get("exams", [])])};if(G){{var td=new Date().toLocaleDateString("en-CA",{{timeZone:"America/New_York"}}),done=EX.filter(function(e){{return e.u&&e.d<td}}).length,tot=EX.filter(function(e){{return e.u}}).length;
G.hidden=false;G.style.setProperty("--fill",(done/tot*100)+"%");G.setAttribute("aria-label",done+" of "+tot+" unit exams done; the final is next");
G.innerHTML='<div class="fx-track-k"><span>Home stretch</span><span>'+done+' of '+tot+' exams down \u00b7 one to go</span></div><div class="fx-rail"><i class="fx-fill"></i>'+EX.filter(function(e){{return e.u}}).map(function(e,i){{return '<span class="fx-pip'+(e.d<td?' done':'')+'" style="--x:'+(i/tot*100)+'%"><b>'+(e.d<td?'\u2713':e.u)+'</b><em>U'+e.u+'</em></span>'}}).join("")+'<span class="fx-pip fx-fin" style="--x:100%"><b>\u2691</b><em>Final</em></span></div>'}}
var X=document.getElementById("final-doom");X.hidden=false;X.innerHTML='<div class="fx-clock" id="fx-clock" role="timer" aria-label="Time until the final"></div><p class="fx-when">until the final \\u00b7 '+s.toLocaleDateString("en-US",{{weekday:"long",month:"short",day:"numeric",timeZone:"America/New_York"}})+' \\u00b7 '+(F.time||"").split(/[\\u2013-]/)[0].trim()+' ET</p><a class="fx-go" href="cram/final/index.html">Open final prep \\u2192</a><p class="fx-sub"><a href="cram/final/morning/index.html">Exam morning: the 15-minute sweep</a> \\u00b7 predicted final \\u00b7 study guide</p>';
var t=document.getElementById("fx-clock"),z=function(v){{return String(v).padStart(2,"0")}},u=function(v,l){{return '<span class="fx-u"><b>'+v+'</b><i>'+l+'</i></span>'}},k=function(){{var x=Math.max(0,Math.floor((s-new Date())/1e3)),V=(x>=86400?[[Math.floor(x/86400),"days"]]:[]).concat([[z(Math.floor(x/3600)%24),"hrs"],[z(Math.floor(x/60)%60),"min"],[z(x%60),"sec"]]);
if(t.children.length!==V.length){{t.innerHTML=V.map(function(a){{return u(a[0],a[1])}}).join("")}}else{{V.forEach(function(a,i){{var b=t.children[i].firstChild,v=String(a[0]);if(b.textContent!==v)b.textContent=v}})}}}};k();setInterval(k,1000)}})();</script>
<div class="sd" id="sem-done" hidden></div>
<script>(function(){{var F={json.dumps(next((e for e in syl.get("exams", []) if e.get("unit") == 0), None))},DH={json.dumps(DONE_HEADLINE, ensure_ascii=False)},AV={json.dumps(_class_avg())},FM={json.dumps(_class_final())},NX={json.dumps(sum(1 for e in syl.get("exams", []) if e.get("unit")))};if(!F)return;
var p=F.date.split("-").map(Number),m=/(\\d+):(\\d+)\\s*([ap]m)?[^\\d]*(\\d+):(\\d+)\\s*([ap]m)/i.exec(F.time||"");if(!m)return;var f=new Date(Date.UTC(p[0],p[1]-1,p[2],+m[4]%12+(/p/i.test(m[6])?12:0)+5,+m[5])),n=new Date();
if(!/[?&]done\\b/.test(location.search)&&(n<f||n>=new Date(Date.UTC(p[0],p[1]-1,p[2]+6,5,0))))return;var R=document.documentElement;R.classList.remove("final-mode");R.classList.add("sem-done");
var T=document.querySelector(".home-hero .hero-title");if(T){{T.innerHTML='<span class="line">'+DH[0]+'</span><span class="line accent-text">'+DH[1]+'</span>';T.insertAdjacentHTML("afterend",'<p class="sd-fine">(till next semester)</p>')}}
var E=document.querySelector(".home-hero .eyebrow");if(E)E.innerHTML='<span class="sd-dot"></span>{html.escape(SEM.get("term") or SEM["name"])} \\u00b7 complete';
var L=document.getElementById("home-teaser");if(L)L.textContent=DH[2];
var G=document.getElementById("final-track");if(G){{G.hidden=false;G.style.setProperty("--fill","100%");G.setAttribute("aria-label","All "+NX+" unit exams and the final are done");var pips="";for(var i=0;i<NX;i++)pips+='<span class="fx-pip done" style="--x:'+(i/NX*100)+'%"><b>\\u2713</b><em>U'+(i+1)+'</em></span>';
G.innerHTML='<div class="fx-track-k"><span>The semester</span><span>'+(NX+1)+' of '+(NX+1)+' exams down \\u00b7 cleared</span></div><div class="fx-rail"><i class="fx-fill"></i>'+pips+'<span class="fx-pip done sd-fin" style="--x:100%"><b>\\u2713</b><em>Final</em></span></div>'}}
var X=document.getElementById("sem-done");X.hidden=false;var sp="";for(var j=0;j<14;j++)sp+='<i style="--a:'+(j*25.7)+'deg;--dl:'+(j%5*.12)+'s;--r:'+(70+j%4*22)+'px"></i>';
X.innerHTML='<div class="sd-burst" aria-hidden="true">'+sp+'</div>'+(AV?'<div class="sd-big"><b>'+AV+'<small>%</small></b><span>class average across all '+(["zero","one","two","three","four","five","six","seven","eight","nine"][NX]||NX)+' unit exams</span>'+(FM?'<div class="sd-vs"><span><em>Class final</em>'+FM+'%</span></div>':'')+'</div>':'<div class="sd-big"><b>'+(NX+1)+'<small>/'+(NX+1)+'</small></b><span>exams cleared</span></div>')+'<p class="sd-see">See you next semester.</p><button type="button" class="sd-go" data-wrapped>Your semester, wrapped \\u25b8</button><p class="fx-sub">Limited time \\u00b7 until Tue, Dec 15 \\u00b7 1 minute</p>'}})();</script>
</header>
{home_hero.hero(syl, built) if WEEKLY else ""}<div class="wrap"><div class="up3" id="home-up"></div>
<script type="application/json" id="home-data">{upnext}</script></div>
</section>"""
    if not FINAL_PREP:  # final week and semester-complete screens belong to a semester whose final prep is switched on
        hero = re.sub(r'<div class="fx-track" id="final-track".*?(?=</header>)', "", hero, flags=re.S)
    # practice follows the calendar: the browser shows the unit whose exam is next (Unit 1 until its exam, then
    # Unit 2, ...). The home page keeps it to two cards; everything else lives on the Practice page.
    groups = ""
    for u in syl["units"]:
        tiles, n_all = unit_tiles(u, syl, built, exams_built), len(unit_tiles(u, syl, built, exams_built, full=True))
        more = n_all - len(tiles)
        groups += (f'<div class="bento bento-2" data-unit="{u}" hidden>{"".join(tiles)}</div>'
                   f'<p class="pr-more" data-unit="{u}" hidden><a href="practice/index.html">{(f"{more} more for Unit {u}, " if more > 0 else "") + ("Anki decks and final prep" if FINAL_PREP else "Anki decks and all practice")} →</a></p>')
    groups += (f'<div class="bento bento-2" data-unit="final" hidden>{final_tile("")}</div>')
    practice = (f'<section class="section" id="practice"><div class="wrap"><p class="kicker">Prepare</p><h2>Test yourself</h2>'
                f'<p class="pr-sub" id="pr-sub"></p>{groups}<div class="dotd" id="dotd" hidden></div></div></section>')
    exam_of = {str(e["unit"]): e for e in syl.get("exams", []) if e.get("unit") is not None}
    # the course as one even grid, in date order: every period, the midterm and the final. site.js marks done / up next / current.
    tiles, star = [], home_hero.stars(built)
    for i, l in enumerate(syl["lectures"]):
        u, b = str(l["unit"]), built.get(l["id"])
        ex = exam_of.get(u)
        foot = f'{assess(syl, u)[0]} {date.fromisoformat(ex["date"]).strftime("%b %-d")}' if ex else "On the final"
        tiles.append((l["date"], f'<a class="pd{"" if b else " wait"}" href="{l["id"] + "/index.html" if b else "syllabus/index.html#schedule"}" data-class="{l["date"]}" data-exam="{ex["date"] if ex else ""}" style="{home_hero.paint(i)}">{home_hero.mol_svg(star[l["id"]]["mol"]) if l["id"] in star else home_hero.RING}'
                      f'<span class="pd-top"><span class="pd-n">{u}</span><span class="pd-badge" hidden></span></span><strong>{html.escape(syl["units"][u])}</strong>'
                      f'<span class="pd-d">{date.fromisoformat(l["date"]).strftime("%a, %b %-d")}</span><span class="pd-f">{foot}<em>{"Ready" if b else "Not posted yet"}</em></span></a>'))
    for e in syl.get("exams", []):
        if e.get("kind") != "quiz":
            name, _, cover = e["label"].partition(" (")
            tiles.append((e["date"], f'<a class="pd pd-exam" href="syllabus/index.html#schedule" data-class="{e["date"]}" data-exam="{e["date"]}"><span class="pd-top"><span class="pd-n">{icon("exam")}</span><span class="pd-badge" hidden></span></span>'
                          f'<strong>{html.escape(name)}</strong><span class="pd-d">{date.fromisoformat(e["date"]).strftime("%a, %b %-d")}</span><span class="pd-f">{html.escape(cover.rstrip(")"))}</span></a>'))
    study = (f'<section class="section" id="study"><div class="wrap"><p class="kicker">The semester</p><h2>Every period, start to finish</h2>'
             f'<div class="pd-grid">{"".join(t for _, t in sorted(tiles, key=lambda x: x[0]))}</div></div></section>')
    final_panel = (f'''<section class="section fh" id="final-home" hidden><div class="wrap"><p class="kicker">Final prep</p><h2>Everything for the final, in one place</h2>
<div class="bento bento-2">
<a class="tile appear" href="cram/final/morning/index.html"><span class="tile-ic">{icon("check")}</span><div><div class="tile-k">Exam morning · about 15 min</div><h3>Morning sweep</h3><p>Every lecture's high-yield points in one pass, start to finish, so the whole semester is fresh walking in.</p></div><span class="tile-go">Sweep →</span></a>
<a class="tile appear" style="--d:.02s" href="cram/final/index.html#mock"><span class="tile-ic">{icon("timer")}</span><div><div class="tile-k">Predicted final · 50 Q · 60 min</div><h3>Take the predicted final</h3><p>Weighted to the lectures' quick checks and spread across all six units, built the way the unit exams were.</p></div><span class="tile-go">Start →</span></a>
<a class="tile appear" style="--d:.04s" href="cram/final/index.html#units"><span class="tile-ic">{icon("check")}</span><div><div class="tile-k">Pass-level study guide</div><h3>Must-knows and study-guide items</h3><p>Every lecture in a few sentences, plus the course study-guide items with the answer key, unit by unit.</p></div><span class="tile-go">Study →</span></a>
<a class="tile appear" style="--d:.08s" href="cram/final/index.html#days"><span class="tile-ic">{icon("calendar")}</span><div><div class="tile-k">About an hour a day</div><h3>Day-by-day plan</h3><p>Two units a day, then the mock, then a calm exam morning.</p></div><span class="tile-go">See the plan →</span></a>
<a class="tile appear" style="--d:.12s" href="review/index.html?scope=all"><span class="tile-ic">{icon("review")}</span><div><div class="tile-k">Cumulative</div><h3>Final review in Insight</h3><p>Daily 10 and your misses from every unit, weighted to what you get wrong.</p></div><span class="tile-go">Open →</span></a>
</div>
<div class="fh-units">{"".join(f'<a href="cram/u{u}/index.html"><b>Unit {u}</b><span>{html.escape(syl["units"][u])}</span></a>' for u in syl["units"] if any(str(b["unit"]) == u for b in built.values()))}</div>
</div></section>
''')
    return page(f"{SITE_NAME} · {COURSE}", hero + exam_week(syl, built) + (_wrapped(syl, built, exams_built) + final_panel if FINAL_PREP else "") + now_section(syl, built, sched) + study + practice
                + '<script src="assets/home.js"></script><script src="assets/mol3d.js"></script><script src="assets/dotd.js"></script>')



def exam_week(syl, built, up=""):
    """The cram panel: hidden all semester, shown by itself from a week before the midterm or the final through exam day."""
    if not WEEKLY:
        return ""
    chips = "".join(f'<a href="{up}cram/u{b["unit"]}/index.html#plan" data-d="{b["date"]}"><b>Unit {b["unit"]}</b><span>{html.escape(syl["units"][str(b["unit"])])}</span></a>' for b in built.values())
    # the week of the midterm its own mock is the first card; any other big exam gets the mix from every period so far
    mid = midterm_tile(up).replace('class="tile appear"', 'class="tile" data-mid').replace("<h3>Midterm practice exam", "<h3>Take the midterm mock first")
    return f"""<section class="section when-cram" id="exam-week"><div class="wrap"><p class="kicker">Exam week</p><h2 id="ew-h">Exam week</h2>
<div class="bento bento-2">
{mid}<a class="tile" data-mix href="{up}review/index.html?scope=all"><span class="tile-ic">{icon("timer")}</span><div><div class="tile-k">50 questions · timed</div><h3>Take a mock first</h3><p>A timed mix from every unit so far. It shows you which periods need the time.</p></div><span class="tile-go">Start →</span></a>
<a class="tile" href="{up}cram/u{next(iter(built.values()))["unit"] if built else 1}/index.html#plan" id="ew-plan"><span class="tile-ic">{icon("check")}</span><div><div class="tile-k">Two hours, one period</div><h3>Then cram your weakest period</h3><p>A block-by-block plan: quiz, must-knows, cram sheet, every drug, look-alikes, traps.</p></div><span class="tile-go">Pick a period below ↓</span></a>
</div><div class="fh-units" id="ew-units">{chips}</div>
<script>(function(){{var d=document.documentElement.dataset;if(!d.big)return;var n=+d.bigDays,h=document.getElementById("ew-h");h.textContent=d.big+(n===0?" today.":n===1?" tomorrow.":" in "+n+" days.")+(n<2?" You\u2019ve got this.":" Here\u2019s the plan.");
var mid=document.querySelector("#exam-week [data-mid]"),mix=document.querySelector("#exam-week [data-mix]");if(mid)(d.big==="Midterm"?mix:mid).hidden=true;
document.querySelectorAll("#ew-units a").forEach(function(a){{a.hidden=a.dataset.d>=d.bigDate}});document.getElementById("ew-plan").addEventListener("click",function(e){{e.preventDefault();document.getElementById("ew-units").scrollIntoView({{behavior:"smooth",block:"center"}})}})}})();</script></div></section>"""


def now_section(syl, built, sched):
    """One panel per built lecture; the browser shows the one matching today's date (latest lecture so far)."""
    exam_of = {e["unit"]: e for e in syl.get("exams", [])}
    panels = []
    for lid, b in built.items():
        d = date.fromisoformat(b["date"])
        week_end = (d.toordinal() + 7)
        due = [x for x in sched["due"] if d.toordinal() <= date.fromisoformat(x["date"]).toordinal() <= week_end and x["kind"] not in ("exam", "final")][:3]
        ex = exam_of.get(b["unit"])
        if ex and ex.get("kind") == "quiz":  # the weekly quiz is already in the due list; show the next big exam instead
            ex = next((e for e in syl["exams"] if e.get("kind") != "quiz" and e["date"] >= b["date"]), None)
        due_html = "".join(f'<li><span class="small muted">{date.fromisoformat(x["date"]).strftime("%a %b %-d")}</span> {html.escape(x["label"].split(" · ")[0])}</li>' for x in due)
        if ex:
            due_html += f'<li><span class="small muted">{date.fromisoformat(ex["date"]).strftime("%a %b %-d")}</span> <strong>{html.escape(ex["label"])}</strong></li>'
        hy = "".join(f'<li><a href="{lid}/index.html#{a}">{md(t)}</a></li>' for i, a, t in b["hy"][:4])
        # every hands-on figure of the lecture, one at a time; site.js rotates them after 2 minutes without a touch
        figs = b.get("figures") or ([{"img": b["figure"], "title": b["figure_title"], "viz": b.get("figure_viz") or f'data-viz="{re.sub(r"_1$", "", b["figure"].rsplit("/", 1)[-1].rsplit(".", 1)[0])}"', "href": b["figure_href"]}] if b["figure"] else [])
        fig = "".join(f'<figure class="now-fig" {f["viz"]}{" hidden" if i else ""}><img src="{f["img"]}" alt="{html.escape(f["title"])}" loading="lazy">'
                      f'<a href="{f["href"]}">{md(f["title"])} →</a></figure>' for i, f in enumerate(figs))
        if len(figs) > 1:
            fig = (f'<div class="now-figs" data-rotate="120" tabindex="0" aria-roledescription="carousel">{fig}<div class="now-dots" role="tablist" aria-label="Figures from this lecture: swipe or use the arrow keys to switch">'
                   + "".join(f'<button type="button" role="tab" aria-label="{html.escape(re.sub(r"[*_]", "", f["title"]))}"{" aria-selected=\"true\"" if not i else ""}></button>' for i, f in enumerate(figs))
                   + '</div></div>')
        panels.append(f"""<article class="now-panel" data-date="{b['date']}" hidden>
<div class="now-grid">
  <div class="card now-lead"><div class="now-head"><p class="kicker" data-now-kicker>Current lecture</p>
<h2>{html.escape(b['title'])}</h2>
<p class="muted">{f"{UNIT} {b['unit']}" + (f" · Session {b['session']}" if UNIT == "Unit" else "")} · {d.strftime('%A, %B %-d')}{f" · Katzung Ch. {b['readings']}" if b['readings'] else ""}</p>
<div class="now-acts"><a class="btn" href="{lid}/index.html">Open study guide</a><a class="btn ghost" href="{lid}/index.html?quiz=1">Focus quiz</a><a class="btn ghost" href="{lid}/index.html?sk=listen">Listen</a></div></div>
  <div class="now-hy"><h3>High-yield from this lecture</h3><ul>{hy}</ul></div></div>
  {fig}
  <div class="card now-side" data-progress="lecture" data-lid="{lid}" data-objs="{b['objs']}" data-cards="{b['cards']}" data-qs="{b['qs']}">
    <h3>Your progress</h3>
    <div class="pmeters">{"".join(f'<div class="pm" data-pm="{k}"><div class="pm-h"><span>{t}</span><b data-n>0 / {n}</b></div><div class="pm-bar"><i></i></div></div>' for k, t, n in (("objs", "Objectives checked off", len(b['objs'].split(','))), ("cards", "Flashcards you know", b['cards']), ("qs", "Self-test answered right", b['qs'])))}</div>
    <a class="btn small now-next" data-next href="{lid}/index.html?quiz=1">Start the self-test →</a>
  </div>
</div>
<div class="takeaway now-take" role="group" aria-label="Take it with you">
      <a class="tk" href="{b['pdf']}"><span class="tk-ic" data-ic="book"></span><span class="tk-t"><strong>Study guide</strong><small>PDF{f" · {b['pdf_pages']} pages" if b.get('pdf_pages') else ""} · print or annotate</small></span><span class="tk-go" aria-hidden="true">›</span></a>
      <a class="tk" href="{b['deck']}" download><span class="tk-ic" data-ic="card"></span><span class="tk-t"><strong>Slide deck</strong><small>PowerPoint{f" · {b['deck_slides']} slides" if b.get('deck_slides') else ""} · study offline</small></span><span class="tk-go" aria-hidden="true">›</span></a>
      <a class="tk" href="{lid}/index.html#cram"><span class="tk-ic" data-ic="check"></span><span class="tk-t"><strong>Cram sheet</strong><small>{b['cards']} rows · {"hide the answers, quiz yourself" if WEEKLY else "the last look before the exam"}</small></span><span class="tk-go" aria-hidden="true">›</span></a>
</div>
</article>""")
    return f'<section class="section now-sec" id="now"><div class="wrap">{"".join(panels)}</div></section>'

# ---------------------------------------------------------------- syllabus + grade calculator
OUTCOMES = ["Explain foundational principles of pharmacology and their relationship to medication effects.",
            "Compare pharmacologic agents based on their therapeutic and pharmacologic characteristics.",
            "Apply pharmacologic knowledge to select safe and effective pharmacotherapy for common medical conditions.",
            "Apply principles of safe medication prescribing and management.",
            "Communicate medication-related information effectively to patients and caregivers."]
KIND = {"exam": ("Exam", "bad"), "final": ("Final", "bad"), "quiz": ("Quiz", "warn"), "db": ("Discussion", "accent"),
        "case": ("Case", "violet"), "checkpoint": ("Bonus", "good")}


def syllabus_page(syl, sched, built):
    g = sched["grading"]
    when = lambda d: date.fromisoformat(d).strftime("%a, %b %-d")
    # schedule grouped by week (Mon–Sun); every class day and every deadline is a row you can filter by kind
    items = [{"date": c["date"], "kind": "class", "label": c["topic"], "lec": c.get("lecture")} for c in sched["classes"]]
    items += [{"date": d["date"], "kind": d["kind"], "label": d["label"], "note": d.get("note")} for d in sched["due"]]
    order = {"class": 0, "final": 1, "exam": 1, "quiz": 2, "case": 3, "db": 4, "checkpoint": 5}
    items.sort(key=lambda x: (x["date"], order[x["kind"]]))
    weeks = {}
    for it in items:
        d = date.fromisoformat(it["date"])
        monday = date.fromordinal(d.toordinal() - d.weekday())
        weeks.setdefault(monday, []).append(it)
    def tag(it):  # short name for a deadline chip
        n = re.search(r"\d+", it["label"].split(" · ")[0])
        n = n.group(0) if n else ""
        return {"exam": f"Exam {n}" if n and not it["label"].startswith("Midterm") else "Midterm", "final": "Final", "quiz": f"Quiz {n}", "db": f"DB {n}", "case": f"Case {n}", "checkpoint": f"CP {n}"}[it["kind"]]
    def week_more(lec, its):  # weekly course: that period's objectives (or the exam's practice) sit in its own week, not in a second list
        if not WEEKLY:
            return ""
        big = next((x for x in its if x["kind"] in ("exam", "final")), None)
        if big:
            mid = big["kind"] == "exam"
            links = "".join(f'<a class="btn ghost small" href="../exams/{s_}/index.html">{t}</a>' for s_, t in (("midterm", "Practice exam"), ("midterm2", "Practice exam 2")) if mid and (DOCS / "exams" / s_).exists())
            return f'<div class="wk-more"><div class="btns">{links}</div></div>' if links else ""
        objs = "".join(f'<li><b>{o["id"]}</b> {html.escape(o["text"])}</li>' for o in (lec or {}).get("objectives", []))
        return f'<div class="wk-more"><h4>Objectives</h4><ul>{objs}</ul></div>' if objs else ""
    wk_html = []
    for wn, (monday, its) in enumerate(weeks.items(), 1):
        friday = date.fromordinal(monday.toordinal() + 4)
        due = [it for it in its if it["kind"] != "class"]
        chips_ = "".join(f'<span class="wk-tag k-{it["kind"]}" data-kind="{it["kind"]}">{tag(it)}</span>' for it in due)
        days = {}
        for it in its:
            days.setdefault(it["date"], []).append(it)
        rows = []
        for d, day in days.items():
            dd = date.fromisoformat(d)
            lines = []
            for it in day:
                if it["kind"] == "class":
                    t = html.escape(it["label"])
                    if it.get("lec") in built:
                        t = f'<a href="../{it["lec"]}/index.html">{"Open the study guide →" if WEEKLY else t}</a>'
                    elif WEEKLY and it.get("lec"):
                        t = "Study guide not posted yet"
                    lines.append(f'<div class="wk-class" data-kind="class">{t}</div>')
                else:
                    title, _, detail = it["label"].partition(" · ")
                    note = f'<div class="wk-note">{html.escape(it["note"])}</div>' if it.get("note") else ""
                    lines.append(f'<div class="wk-due k-{it["kind"]}" data-kind="{it["kind"]}"><i></i><div><strong>{html.escape(title)}</strong>'
                                 + (f'<span>{html.escape(detail)}</span>' if detail else "") + f'{note}</div></div>')
            rows.append(f'<div class="wk-day" data-date="{d}"><div class="wk-d"><small>{dd.strftime("%a")}</small>{dd.strftime("%-d")}</div><div class="wk-items">{"".join(lines)}</div></div>')
        cls = next((it for it in its if it["kind"] == "class"), None)
        lec = next((l for l in syl["lectures"] if cls and l["id"] == cls.get("lec")), None)
        topic = "" if not WEEKLY or not cls else (f'<span class="wk-topic"><b>{html.escape(cls["label"])}</b>'
                 + (f'<span>{html.escape(sched["readings"].get(str(lec["unit"]), ""))}</span>' if lec else "") + "</span>")
        span = f'{monday.strftime("%b %-d")} – {friday.strftime("%b %-d") if friday.month != monday.month else friday.strftime("%-d")}'
        wk_html.append(f'<details class="wk sch-week" data-week="{monday.isoformat()}" data-end="{date.fromordinal(monday.toordinal() + 6).isoformat()}">'
                       f'<summary><span class="wk-when"><b>{when(its[0]["date"]) if WEEKLY else span}</b><span>{f"Week {len(wk_html) + 1}" if WEEKLY else f"{len(due)} due" if due else "No class" if all(it["label"].startswith("No class") for it in its) else "Classes only"}</span></span>{topic}<span class="wk-tags">{chips_}</span><span class="wk-chev" aria-hidden="true"></span></summary>'
                       f'<div class="wk-body">{"".join(rows)}{week_more(lec, its)}</div></details>')
    kinds = {it["kind"] for it in items} | {"all"}
    chips = "".join(f'<button class="sch-chip{" on" if k == "all" else ""}" data-filter="{k}">{lbl}</button>'
                    for k, lbl in [("all", "All"), ("exam", "Exams"), ("quiz", "Quizzes"), ("db", "Discussions"), ("case", "Cases"), ("checkpoint", "Bonus"), ("class", "Classes")] if k in kinds)
    def legend_note(it):
        n = round(it["points_each"], 2)
        if g.get("points", True):
            return f'{it["count"]} × {n:g} pts'
        return f'{it["count"]} quizzes, {n:g} points each' if it["count"] > 1 else f'One score, {n:g} points'
    legend = "".join(f'<li data-key="{it["key"]}" style="--c:var(--c-{it["key"]})"><span class="lg-dot"></span><span class="lg-name">{html.escape(it["label"])}</span>'
                     f'<span class="lg-w">{it["weight"]}%</span><span class="lg-pts">{legend_note(it)}</span></li>' for it in g["items"])
    bonus, by_pts = g.get("bonus"), g.get("points", True)  # Pharm 1 grades on 1,000 points; a weighted course shows percents
    sc = g["scale"]
    def band(i):
        lo, hi = sc[i][1], (sc[i - 1][1] if i else 1000)
        pct = f"{lo // 10}–100%" if not i else (f"Below {hi // 10}%" if not lo else f"{lo // 10}–{hi / 10 - 0.01:.2f}%")
        pts = f"{lo:,}–1,000" if not i else (f"Below {hi:,}" if not lo else f"{lo:,}–{hi - 0.1:,.1f}")
        return pct, pts
    scale = "".join(f'<div class="scale-row s-{L}"><b>{L}</b><span class="sr-pct">{band(i)[0]}</span>{f"<span class=sr-pts>{band(i)[1]} pts</span>" if by_pts else ""}<em>{st}</em></div>'
                    for i, (L, pts, st) in enumerate(sc))
    units = []
    for u, name in syl["units"].items():
        objs = {o["id"]: o["text"] for l in syl["lectures"] if str(l["unit"]) == u for o in l["objectives"]}
        kind_, exam = assess(syl, u)
        units.append(f'<details class="card unit"><summary><span class="part">Unit {u}</span><strong>{html.escape(name)}</strong>'
                     f'<span class="muted small">{(kind_ + " " + when(exam["date"])) if exam else "No quiz: on the final" if WEEKLY else ""}</span></summary>'
                     f'<p class="small"><strong>Reading:</strong> {html.escape(sched["readings"].get(u, ""))}</p>'
                     + (f'<ul>{"".join(f"<li><strong>{k}</strong> {html.escape(v)}</li>" for k, v in objs.items())}</ul>' if objs else '<p class="small muted">Objectives listed in the syllabus PDF.</p>') + "</details>")
    if WEEKLY:  # the two big exams take their place among the periods, in date order
        for e in sorted((x for x in syl.get("exams", []) if x.get("kind") != "quiz"), key=lambda x: x["date"], reverse=True):  # last first, so each keeps its place
            at = sum(1 for l in syl["lectures"] if l["date"] < e["date"])
            links = "".join(f'<a class="btn ghost small" href="../exams/{s_}/index.html">{t}</a>' for s_, t in (("midterm", "Practice exam"), ("midterm2", "Practice exam 2")) if "Midterm" in e["label"] and (DOCS / "exams" / s_).exists())
            units.insert(at, f'<details class="card unit big"><summary><span class="part">Exam</span><strong>{html.escape(e["label"].split(" (")[0])}</strong><span class="muted small">{when(e["date"])}</span></summary>'
                             f'<p class="small">50 five-option questions on {html.escape(e["label"].split("(")[1].rstrip(")")) if "(" in e["label"] else "Periods 1–13"}.</p>{f"<div class=btns>{links}</div>" if links else ""}</details>')
    data = json.dumps({"items": g["items"], "bonus": bonus, "scale": g["scale"], "finalMin": g.get("final_min", 75), "points": by_pts, "due": sched["due"]}, ensure_ascii=False).replace("</", "<\\/")
    cstats = (WORK / "class_stats.json").read_text().replace("</", "<\\/")
    facts = syl.get("facts") or [("3", "credit hours"), ("2×", "a week · 2.5 h"), ("1,000", "points"), ("6 + 1", "unit exams + final"), ("75%", "to pass")]
    draft = f'<div class="callout disc"><div class="label">Weights not final yet</div><p style="margin:0">{html.escape(g["draft"])}</p></div>' if g.get("draft") else ""
    has_stats = bool(json.loads((WORK / "class_stats.json").read_text()).get("assessments"))
    foot = {"db": "DB = discussion board", "case": "PTX = pharmacotherapy", "checkpoint": "Bonus = optional checkpoint quiz (Brightspace, 2 attempts)"}
    foot = " · ".join(v for k, v in foot.items() if k in kinds)
    class_sec = ("""<section class="section" id="class"><div class="wrap"><p class="kicker">Class performance</p><h2>How the class has done</h2>
<p class="muted">Class-wide numbers from course announcements, compared side by side. Curves, counts and percentiles are statistical models — never real student scores.</p>
<div id="csapp"></div>
<script type="application/json" id="class-stats-data">""" + cstats + "</script></div></section>") if has_stats else (
        "")  # nothing to show until the first class average arrives; the section, its button and its nav link appear with it
    bonus_row = f'<li class="lg-bonus" data-key="bonus" style="--c:var(--c-bonus)"><span class="lg-dot"></span><span class="lg-name">Bonus checkpoints</span><span class="lg-w">+3%</span><span class="lg-pts">8 × 3.75 pts, max 30</span></li>' if bonus else ""
    policies = syl.get("policies") or ([] if UNIT != "Unit" else [
        "Program policies (attendance, grading, progression): PA Studies Student Program Guide.", "Religious observances: notify the course in the first week.",
        "Accommodations: contact your disability services office first, then share your letter with the course.",
        "Grade concerns go to the course first. AI use: follow each assignment's instructions.", "Class cancellations are announced through official email."])
    import math
    def arc(i, n, r0, r1, gap=1.6):
        a0, a1 = (math.radians(i * 360 / n + gap / 2 - 90), math.radians((i + 1) * 360 / n - gap / 2 - 90))
        pt = lambda r, a: f"{200 + r * math.cos(a):.1f} {200 + r * math.sin(a):.1f}"
        return f"M{pt(r1, a0)}A{r1} {r1} 0 0 1 {pt(r1, a1)}L{pt(r0, a1)}A{r0} {r0} 0 0 0 {pt(r0, a0)}Z"
    ring = ""
    if WEEKLY:
        segs = []
        for i, (monday, its) in enumerate(weeks.items()):
            c_, due_ = next((x for x in its if x["kind"] == "class"), None), [x for x in its if x["kind"] != "class"]
            big = next((x for x in due_ if x["kind"] in ("exam", "final")), None)
            kind_ = "final" if big and big["kind"] == "final" else "exam" if big else "off" if c_ and c_["label"].startswith("No class") else "class"
            head_ = big["label"].split(" (")[0].split(" · ")[0] if big else c_["label"] if c_ else due_[0]["label"].split(" · ")[0]
            sub_ = " · ".join([when(its[0]["date"])] + [tag(x) for x in due_ if x is not big])
            am = math.radians((i + .5) * 360 / len(weeks) - 90)
            segs.append(f'<a href="#schedule" class="rg k-{kind_}" data-week="{monday.isoformat()}" data-date="{its[0]["date"]}" data-h="{html.escape(head_)}" data-s="{html.escape(sub_)}" aria-label="Week {i + 1}: {html.escape(head_)}, {html.escape(sub_)}"><path d="{arc(i, len(weeks), 134, 178)}"/>'
                        f'<text x="{200 + 156 * math.cos(am):.1f}" y="{200 + 156 * math.sin(am):.1f}">{"M" if kind_ == "exam" else "F" if kind_ == "final" else "–" if kind_ == "off" else re.search(r"\d+", c_["label"]).group(0) if c_ and re.search(r"\d+", c_["label"]) else ""}</text>'
                        + (f'<circle cx="{200 + 192 * math.cos(am):.1f}" cy="{200 + 192 * math.sin(am):.1f}" r="4.5"/>' if any(x["kind"] == "quiz" for x in due_) else "") + "</a>")
        ring = f"""<div class="duo-r appear" style="--d:.2s"><div class="ring" id="sem-ring"><svg viewBox="0 0 400 400" role="group" aria-label="The semester, week by week">{"".join(segs)}</svg>
<div class="ring-c" id="ring-c" aria-live="off"><span></span><strong></strong><em></em></div></div>
<div class="ring-k"><span class="k-class">Period</span><span class="k-quiz">Quiz that week</span><span class="k-exam">Midterm and final</span></div></div>
<script>(function(){{var R=document.getElementById("sem-ring"),C=document.getElementById("ring-c"),A=[].slice.call(R.querySelectorAll("a")),n=new Date(),t=n.getFullYear()+"-"+String(n.getMonth()+1).padStart(2,"0")+"-"+String(n.getDate()).padStart(2,"0");
var nx=A.filter(function(a){{return a.dataset.date>=t}})[0];A.forEach(function(a){{if(a.dataset.date<t)a.classList.add("past")}});if(nx)nx.classList.add("next");
function set(a,b,c){{C.children[0].textContent=a;C.children[1].textContent=b;C.children[2].textContent=c}}
function home(){{if(!nx)return set("Semester","Complete","");var d=Math.round((new Date(nx.dataset.date+"T00:00")-new Date(t+"T00:00"))/864e5);set(d?"Up next in":"Up next",d?d+(d>1?" days":" day"):"Today",nx.dataset.h.replace(/^(Period \\d+).*/,"$1")+" \u00b7 "+nx.dataset.s.split(" \u00b7 ")[0])}}
A.forEach(function(a,i){{var s=function(){{set("Week "+(i+1),a.dataset.h.replace(/^Period (\\d+): /,""),a.dataset.s)}};a.addEventListener("pointerenter",s);a.addEventListener("focus",s);a.addEventListener("pointerleave",home);a.addEventListener("blur",home);
a.addEventListener("click",function(e){{var w=document.querySelector('.sch-week[data-week="'+a.dataset.week+'"]');if(!w)return;e.preventDefault();w.open=true;w.scrollIntoView({{block:"center",behavior:"smooth"}})}})}});home()}})();</script>"""
    if WEEKLY:  # one bar for the whole grade, one ruler for the letters, then the rules
        def seg(it):
            n = it["count"]; each = f"{it['weight'] / n:.1f}".rstrip("0").rstrip(".")
            return (f'<div class="gb-seg" style="--c:var(--c-{it["key"]});--w:{it["weight"]}"><div class="gb-fill" aria-hidden="true">{"<i></i>" * n}</div><strong>{it["weight"]}<small>%</small></strong>'
                    f'<b>{html.escape(it["label"])}</b><span>{f"{n} quizzes, {it['points_each']:g} questions each. One quiz moves your grade {each}%." if n > 1 else f"{it['points_each']:g} questions" if it["key"] in ("exam", "final") else f"{it['points_each']:g} points"}</span></div>')
        lo_ = 60; bands = [(L, p / 10, (sc[i - 1][1] / 10 if i else 100), st) for i, (L, p, st) in enumerate(sc)][::-1]
        ruler = "".join(f'<div class="gr-b s-{L}" style="--w:{hi - max(lo, lo_):g}"><b>{L}</b><span>{band(len(sc) - 1 - i)[0]}</span><em>{html.escape(st)}</em></div>' for i, (L, lo, hi, st) in enumerate(bands))
        grade_body = (f'<div class="gb" role="group" aria-label="Grade weights">{"".join(seg(it) for it in g["items"])}</div><div class="gr" role="group" aria-label="Grading scale">{ruler}</div>'
                      f'<ul class="gr-rules">{"".join(f"<li>{html.escape(r)}</li>" for r in g["rules"])}</ul>')
    else:
        grade_body = f"""<div class="grade-split"><div class="donut-wrap"><svg class="donut" viewBox="0 0 200 200" id="donut" aria-label="Grade weights"></svg>
<div class="donut-center" id="donut-center">{"<strong>1,000</strong><span>points</span>" if by_pts else "<strong>100%</strong><span>of the grade</span>"}</div></div>
<ul class="legend" id="legend">{legend}{bonus_row}</ul></div>
<div class="grid two grade-cards" style="margin-top:26px"><div class="card"><h3>Grading scale</h3><div class="scale">{scale}</div>{'<p class="small muted scale-note">Out of 1,000 points. Grades are not rounded — 749.9 is an F.</p>' if by_pts else ""}</div>
<div class="card"><h3>Rules that matter</h3><ul>{"".join(f"<li>{html.escape(r)}</li>" for r in g["rules"])}{f"<li><strong>Bonus:</strong> {html.escape(bonus['rule'])}</li>" if bonus else ""}</ul></div></div>"""
    body = f"""<header class="hero wrap syl-hero{" duo" if ring else ""}">{'<div class="duo-l">' if ring else ""}<p class="eyebrow appear">{"Syllabus · v5 · October 9, 2026" if UNIT == "Unit" else "Syllabus"}</p>
<h1 class="appear" style="--d:.05s">{html.escape(COURSE.rsplit(" ", 2)[0])}<br><span class="accent-text">{html.escape(" ".join(COURSE.rsplit(" ", 2)[1:]))}</span></h1>
<p class="lede appear" style="--d:.12s">{html.escape(_SEM_LABEL if UNIT == "Unit" else SEM.get("term", ""))} · schedule, grading{", a grade calculator and class stats" if has_stats else " and a grade calculator"} in one place.</p>
<div class="fact-pills appear" style="--d:.2s">{"".join(f'<div><strong>{a}</strong><span>{b}</span></div>' for a, b in facts)}</div>
<div class="btns noprint appear" style="--d:.28s"><a class="btn" href="#calc">Grade calculator</a>{'<a class="btn ghost" href="#class">Class stats</a>' if has_stats else ""}<a class="btn ghost" href="#schedule">Schedule</a></div>{"</div>" + ring if ring else ""}</header>
{"" if SEM["status"] == "archive" else '<section class="section" id="next"><div class="wrap"><p class="kicker">Coming up</p><h2>What' + "'" + 's due next</h2><div class="upnext" id="upnext"></div></div></section>'}
<section class="section" id="schedule"><div class="wrap"><p class="kicker">Schedule</p><h2>Week by week</h2><p class="muted">From the course syllabus; subject to revision. Any material covered in lecture or assigned as reading is testable.</p>
<div class="sch-chips noprint">{chips}</div>
<div class="wk-list{" two" if WEEKLY else ""}" id="sch-list">{_cols(wk_html) if WEEKLY else "".join(wk_html)}</div>
{f'<p class="small muted">{foot}.</p>' if foot else ""}</div></section>
<section class="section" id="grading"><div class="wrap"><p class="kicker">Grading</p><h2>{"Where your 1,000 points come from" if by_pts else "Where your grade comes from"}</h2>
{'<p class="muted">Each 1% of the grade is 10 points. Hover a slice or a row.</p>' + draft if by_pts else f'<p class="muted">{html.escape(g["draft"])}</p>' if g.get("draft") else ""}
{grade_body}</div></section>
<section class="section" id="calc"><div class="wrap"><p class="kicker">Grade calculator</p><h2>Where your grade stands</h2>
<p class="muted">Enter scores as percents (18 of 20 is 90). Saved only in this browser.</p>
<div id="calcapp"></div>
<script type="application/json" id="grade-data">{data}</script></div></section>
<section class="section" id="final"><div class="wrap"><p class="kicker">The final</p><h2>What you need on the final</h2>
<div id="finalapp"></div></div></section>
{class_sec}
{"" if WEEKLY else f'''<section class="section" id="units"><div class="wrap"><p class="kicker">{UNIT}s</p><h2>Readings &amp; objectives</h2><div class="grid two rd-cards">{"".join(units)}</div></div></section>'''}
<section class="section" id="outcomes"><div class="wrap"><p class="kicker">Outcomes</p><h2>Course goal &amp; outcomes</h2>
<div class="oc-split"><div class="card oc-goal"><h3>The goal</h3><p>{html.escape(syl.get("goal") or "By the end of this course, students will integrate foundational pharmacologic principles with therapeutic reasoning to select, evaluate, and communicate safe, effective, evidence-based pharmacotherapy for common conditions encountered in clinical practice.")}</p>
<h3>Textbook</h3><p>Katzung's Basic and Clinical Pharmacology, 16th ed. (Vanderah, 2025). Required. <a href="https://accessmedicine.mhmedical.com/book.aspx?bookid=3382" target="_blank" rel="noopener">AccessMedicine</a></p>
{'<p>Pharmacotherapy Principles and Practice (Chisholm-Burns et al., 2022). Recommended.</p>' if UNIT == "Unit" else ""}</div>
<ol class="summary">{"".join(f"<li>{html.escape(o)}</li>" for o in syl.get("outcomes") or OUTCOMES)}</ol></div>
{f'<h3 style="margin-top:28px">Policies (summary)</h3><ul class="small">{"".join(f"<li>{html.escape(x)}</li>" for x in policies)}</ul>' if policies else ""}</div></section>
<script src="../assets/grades.js"></script>{'<script src="../assets/classstats.js"></script>' if has_stats else ""}"""
    nav = ("" if SEM["status"] == "archive" else '<a href="#next">Coming up</a>') + '<a href="#schedule">Schedule</a><a href="#grading">Grading</a><a href="#calc">Calculator</a>' + ('<a href="#class">Class stats</a>' if has_stats else "") + '' + ("" if WEEKLY else '<a href="#units">Units</a>') + '<a href="#outcomes">Outcomes</a>'
    return page(f"Syllabus · {SITE_NAME}", bar_heads(body) if WEEKLY else body, depth=1, nav_links=nav, active="syllabus", subtitle="Syllabus", desc="The schedule week by week, what is due next, and a calculator for where your grade stands.")


