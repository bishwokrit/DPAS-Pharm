"""Build the study website into docs/ (served by GitHub Pages).

  docs/index.html                 home: next exam, units, lectures, practice exams
  docs/<LEC>/index.html           study guide (web) + <LEC>_study_guide.pdf + deck + NotebookLM files
  docs/exams/<id>/index.html      practice exam apps (built by build_exam.py)
Everything comes from work/<LEC>/content.resolved.json — the same data as the decks.
"""
import html
import json
import math
import re
import shutil
import subprocess
import sys
from pathlib import Path

import lecture_checks
import previews
import slide_images
from PIL import Image
from content import sections_for

ROOT = Path(__file__).resolve().parent.parent
from sem import WORK, INPUTS, OUTPUTS, SHARED, DOCS  # this semester's folders (semesters.json)
SRC = ROOT / "site_src"
STYLE = json.loads((ROOT / "templates" / "deck_style.json").read_text())["themes"]["light"]["section"]
SITE_NAME = "PA–S Rx"
from sem import S as SEM, ALL as SEMESTERS, ARCHIVE, TO_SITE_ROOT, PRIVATE, TAG, UNIT, wording
COURSE = SEM["course"]
# Each semester keeps its own saved progress: the current semester's keys get a prefix (e.g. "p2:done:L01"); the
# first semester keeps the original unprefixed keys so nobody's Pharmacology 1 progress moves. Settings, the AI key,
# the drug library and drug flashcards are shared by every semester. dpasKeys() lists this semester's keys.
STORE_SHIM = ("<script>(function(w){var NS=" + json.dumps(SEM["ns"]) + r",SH=/^(theme$|prefs$|sk:(key|model|calls|voice|rate|podrate)$|dx:|fc:|tip:|ekg-|bk:last$|focus:)/,O=/^p\d+:/;"
              "try{var L=w.localStorage,P=Storage.prototype,G=P.getItem,T=P.setItem,R=P.removeItem;"
              "w.dpasRaw={get:function(k){return G.call(L,k)},set:function(k,v){return T.call(L,k,v)},remove:function(k){return R.call(L,k)}};"
              "function m(s,k){k=String(k);return NS&&s===L&&!SH.test(k)?NS+k:k}"
              "if(NS){P.getItem=function(k){return G.call(this,m(this,k))};P.setItem=function(k,v){return T.call(this,m(this,k),v)};P.removeItem=function(k){return R.call(this,m(this,k))}}"
              "w.dpasKeys=function(){var o=[];for(var i=0;i<L.length;i++){var k=L.key(i);if(NS){if(k.indexOf(NS)===0)o.push(k.slice(NS.length));else if(SH.test(k))o.push(k)}else if(!O.test(k))o.push(k)}return o}"
              "}catch(e){}})(window)</script>")
# Browser security policy: the pages may load files only from this site, and talk only to this site and
# Anthropic (the optional AI chat, on the student's own key). No plugins, no form posts, no outside scripts.
SECURITY_META = ('<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\' \'unsafe-inline\' \'wasm-unsafe-eval\'; '
                 'style-src \'self\' \'unsafe-inline\'; img-src \'self\' data: blob:; font-src \'self\' data:; '
                 'connect-src \'self\' https://api.anthropic.com; media-src \'self\' blob:; object-src \'none\'; base-uri \'none\'; form-action \'none\'">'
                 '<meta name="referrer" content="no-referrer">')
# The visit counter (site.json): off when empty. Never on Sketch mode or the EKG trainer (they use SECURITY_META as is, so the browser itself blocks it).
VISITS = re.sub(r"[^a-z0-9-]", "", json.loads((ROOT / "site.json").read_text()).get("visit_counter", "").lower())
SECURITY_COUNTED = SECURITY_META.replace("https://api.anthropic.com", f"https://api.anthropic.com https://{VISITS}.goatcounter.com") if VISITS else SECURITY_META


# ---------------------------------------------------------------- helpers
def md(text):
    """Escape, then **bold** -> <strong>."""
    return re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", html.escape(str(text), quote=False))


def _count(n):
    return ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] if n <= 12 else str(n)


def cite(src):
    return f'<span class="cite">{html.escape(src)}</span>' if src else ""


def fact(f):
    tags = ('<span class="tag tb">TB</span>' if f.get("tb") else "") + ('<span class="tag sg">SG</span>' if f.get("sg") else "")
    return f"<li>{tags}{md(f['text'])}{cite(f.get('src', ''))}</li>"


def _count_pages(pdf):
    """Pages in the study-guide PDF (0 if it isn't built), for the home page's download rows."""
    try:
        from pypdf import PdfReader
        return len(PdfReader(str(pdf)).pages)
    except Exception:
        return 0


def _count_slides(lec_dir, files):
    try:
        from pptx import Presentation
        name = next((n for l, n in files if l.startswith("Slide")), "")
        return len(Presentation(str(lec_dir / name)).slides) if name else 0
    except Exception:
        return 0


def _scenes():
    sys.path.insert(0, str(SHARED))
    import scenes
    return scenes.SCENES


def _anat():
    sys.path.insert(0, str(SHARED))
    import scenes
    return getattr(scenes, "ANAT", {})


def viz_attrs(fig, lid=None):
    """data-viz picks the figure's interactive version: a physiology scene (work/scenes.py) when there is one, else a
    reusable type named in its "viz" field, or one built for that image."""
    key_ = f"{TAG} {lid}" if TAG else lid  # lecture numbers restart each semester: scenes.py keys read "P2 L01"
    scene = (_scenes().get(key_) or {}).get(fig["image"])
    an = (_anat().get(key_) or {}).get(fig["image"])
    if not scene and an and (fig.get("viz") or {}).get("type") == "pathway":  # the pathway drawn on its anatomy
        v = fig["viz"]
        nodes = [{**n, "label": an.get("labels", {}).get(n["id"], n["label"]), **({"icon": an["icons"][n["id"]]} if n["id"] in an.get("icons", {}) else {})} for n in v["nodes"]]
        drugs = [{**d, **an.get("fix", {}).get(i, {})} for i, d in enumerate(v.get("drugs", []))]
        scene = {**v, "type": "anat", "nodes": nodes, "drugs": drugs, "h": an.get("h", 380), **{k: an[k] for k in ("bg", "opts", "pos", "organ", "lab", "bend", "verb", "badge", "noring", "normal") if k in an}}
    if not scene and (fig.get("viz") or {}).get("type") == "pathway":  # every other labelled pathway gets its pictured version
        scene = {**fig["viz"], "type": "factory"}
    v = scene or fig.get("viz") or {}
    key = v.get("type") or re.sub(r"_1$", "", fig["image"].rsplit(".", 1)[0])
    cfg = {k: x for k, x in v.items() if k != "type"}
    out = f'data-viz="{key}"' + (f" data-viz-cfg='{html.escape(json.dumps(cfg, ensure_ascii=False), quote=True)}'" if cfg else "")
    # the word-style diagram stays available: the reader picks Picture or Words (remembered site-wide)
    alt = fig.get("viz") or {}
    if scene and alt.get("type"):
        acfg = {k: x for k, x in alt.items() if k != "type"}
        out += f' data-viz-alt="{alt["type"]}" data-viz-alt-cfg=\'{html.escape(json.dumps(acfg, ensure_ascii=False), quote=True)}\''
    return out


def when_line(lec):
    """'Unit 3 · Session 5', or just 'Period 1' when a semester has one lecture per block."""
    return f"{UNIT} {lec['unit']}" + ("" if UNIT != "Unit" else f" · Session {lec['session']}")


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


SEARCH_ICON = ('<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.7"/>'
               '<path d="M11 11l3.5 3.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>')


def sem_switch(up):
    """Semester menu (top bar, between search and settings). Each semester has its own pages and its own saved progress."""
    base = up + TO_SITE_ROOT
    items = "".join(f'<a href="{base}{s["path"]}index.html"{" aria-current=true" if s["id"] == SEM["id"] else ""}><b>{html.escape(s["name"])}</b>'
                    f'<small>{html.escape(s.get("term", ""))}{" · archive" if s["status"] == "archive" else " · current"}</small></a>' for s in reversed(SEMESTERS))
    here = html.escape(SEM.get("short", SEM["name"]))
    return (f'<details class="sem-dd"><summary title="Switch semester"><span class="vh">Semester: </span>{here}<i aria-hidden="true"></i></summary>'
            f'<nav class="sem-menu" aria-label="Semester">{items}</nav></details>')


def archive_banner(up):
    if not ARCHIVE:
        return ""
    cur = next(s for s in SEMESTERS if s["status"] == "current")
    term = f' ({html.escape(SEM["term"])})' if SEM.get("term") else ""
    return (f'<aside class="arch-bar" aria-label="Archive notice"><div class="wrap"><span><b>Archive:</b> {html.escape(SEM["name"])}{term}. '
            f'Everything still works, and your progress here is kept separate.</span>'
            f'<a href="{up}{TO_SITE_ROOT}{cur["path"]}index.html">Go to {html.escape(cur["name"])} →</a></div></aside>')


def nav_html(up, active="", nav_links="", subtitle="", toc=""):
    """Two-level bar: a calm global nav (4 destinations + search + theme), and — only when a page has
    sections — a slim local bar under it with that page's own links."""
    # Study (learn) · Drugs (reference) · Prepare (every way to test yourself, Anki included) · Insight (adaptive, yours) · Syllabus
    main = [("Study", f"{up}index.html#study", "study"), ("Drugs", f"{up}drugs/index.html", "drugs"), ("Prepare", f"{up}practice/index.html", "practice"),
            ("Insight", f"{up}review/index.html", "review"), ("Syllabus", f"{up}syllabus/index.html", "syllabus")]
    links = "".join(f'<a href="{href}"{" aria-current=page" if key == active else ""}>{label}</a>' for label, href, key in main)
    sub = (f'<div class="subnav"><div class="subnav-in"><span class="subnav-title">{html.escape(subtitle)}</span>'
           f'{toc}<div class="nav-links">{nav_links}</div><span class="subnav-tools"></span></div></div>') if nav_links else ""
    tab_ic = {"study": "book", "practice": "check", "drugs": "pill", "anki": "card", "review": "chart", "syllabus": "calendar"}
    tabbar = '<nav class="tabbar" aria-label="Sections">' + "".join(
        f'<a href="{href}"{" aria-current=page" if key == active else ""}><span data-ic="{tab_ic[key]}"></span>{label}</a>' for label, href, key in main) + "</nav>"
    return f"""{tabbar}<header class="topbar">
<nav class="nav" aria-label="Site"><div class="nav-in">
  <a class="brand" href="{up}index.html"><img class="brand-logo" src="{up}assets/logo-mark.svg" alt="" width="46" height="30"><span class="brand-name">{SITE_NAME}<span class="brand-sub">{COURSE}</span></span></a>
  <div class="nav-main">{links}</div>
  <div class="nav-tools">
    <button class="search-btn" aria-label="Search" title="Search everything">{SEARCH_ICON}<span>Search</span><kbd class="kbd-k">Ctrl K</kbd></button>
    {sem_switch(up)}
    <button class="set-btn" aria-label="Settings" title="Settings" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z"/><path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-2.6-1.5L14 2.4h-4l-.4 2.6A7.6 7.6 0 0 0 7 6.5l-2.4-1-2 3.4 2 1.6a7.6 7.6 0 0 0 0 3l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 2.6 1.5l.4 2.6h4l.4-2.6a7.6 7.6 0 0 0 2.6-1.5l2.4 1 2-3.4z"/></svg></button>
  </div>
</div></nav>{sub}
</header>"""


def _exam_week():
    """Marks the page "cram-time" from a week before a big exam (midterm, final) through its day; a weekly quiz never does.
    .when-cram shows only then and .when-calm only the rest of the time (site.css)."""
    f = WORK / "syllabus.json"
    if UNIT == "Unit" or ARCHIVE or not f.exists():
        return ""
    big = [[e["date"], e["label"].split(" (")[0].replace("Cumulative Final", "Final"), int(e.get("unit") == 0)] for e in json.loads(f.read_text()).get("exams", []) if e.get("kind") != "quiz"]
    return ("\n<script>(function(d){var t=new Date();t.setHours(0,0,0,0);" + json.dumps(big) + ".forEach(function(e){var n=Math.round((new Date(e[0]+\"T00:00\")-t)/864e5);"
            "if(n>=0&&n<=7){d.classList.add(\"cram-time\");d.dataset.big=e[1];d.dataset.bigDate=e[0];d.dataset.bigDays=n}})})(document.documentElement)</script>")


EXAM_WEEK = _exam_week()


SITE_URL = "https://bishwokrit.github.io/DPAS-Pharm/"  # link previews need full addresses
ABOUT = f"{COURSE}, made easier: study guides, interactive diagrams, practice quizzes and drug cards. Every fact cited."
_HANG = re.compile(r'<(td|li|h3|p|blockquote)((?: [^>]*)?)>(?=(?:<strong>)?“)')


def _hang(m):
    """Text that opens with a quote mark: the mark hangs in the margin so the words line up (.hang in site.css)."""
    tag, at = m.groups()
    return f'<{tag}{at.replace(chr(34), chr(34) + "hang ", 1) if at.startswith(" class=") else chr(32) + "class=" + chr(34) + "hang" + chr(34) + at}>'


def share_meta(title, desc, active, img):
    """What a pasted link shows. Sketch mode stays unannounced: no description, no picture."""
    if active == "sketch":
        return ""
    e = lambda s: html.escape(s, quote=True)
    pic = SITE_URL + "assets/preview/" + (img or previews.card("site", COURSE, "Study smarter. Remember longer.", "Study guides, interactive diagrams, practice quizzes and drug cards.", _star("L01")))
    return (f'<meta name="description" content="{e(desc)}">\n<meta property="og:type" content="website"><meta property="og:site_name" content="{e(SITE_NAME)}">'
            f'<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}">\n'
            f'<meta property="og:image" content="{pic}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{e(title)}">'
            '<meta name="twitter:card" content="summary_large_image">')


def page(title, body, depth=0, nav_links="", sidekick=False, active="", subtitle="", toc="", desc="", img=""):
    up = "../" * depth
    body = _HANG.sub(_hang, body)
    return f"""<!doctype html>
<html lang="en" data-root="{up}" data-sem="{SEM["id"]}" data-sem-name="{html.escape(SEM["name"])}" data-course="{html.escape(COURSE)}" data-unit="{UNIT}" data-sk="{"lecture" if sidekick else "global"}"{f' data-visits="{VISITS}"' if VISITS and active != "sketch" else ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
{SECURITY_META if active == "sketch" else SECURITY_COUNTED}
<title>{html.escape(title)}</title>
{share_meta(title, desc or ABOUT, active, img)}
<meta name="theme-color" content="#fbfbfd" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0b0c12" media="(prefers-color-scheme: dark)">
<link rel="stylesheet" href="{up}assets/site.css">
<link rel="icon" type="image/svg+xml" href="{up}assets/logo-mark.svg">
{STORE_SHIM}
<script src="{up}assets/due.js"></script>{EXAM_WEEK}
<script>(function(d){{d.classList.add("js");try{{var t=JSON.parse(localStorage.getItem("theme")||'"auto"');if(t!=="auto")d.setAttribute("data-theme",t);var p=JSON.parse(localStorage.getItem("prefs")||"{{}}");for(var k in p)d.setAttribute("data-p"+k,p[k])}}catch(e){{}}}})(document.documentElement)</script>
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
{nav_html(up, active, nav_links, subtitle, toc)}
{archive_banner(up)}
<main id="main" tabindex="-1">
{body}
</main>
<footer class="site-foot"><div class="wrap">
<div class="foot-grid">
<div class="foot-top appear"><div class="foot-brand"><img class="foot-logo" src="{up}assets/logo.svg" alt="" width="60" height="40"><div><strong>{SITE_NAME}</strong><span>Study smarter. Remember longer.</span></div></div>
<p class="foot-pledge">Two ways to study. Ten hours with the slides and the textbook, or a fraction of that here. Same destination; <strong>you choose the route.</strong> Built to optimize your study time, so you have more of it for life. Your course materials are the official version: confirm the details there.</p></div>
<div class="foot-tile appear" style="--d:.05s"><svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/></svg><div><strong>Independent</strong><span>Student-made. Not affiliated with or endorsed by any school, program, instructor, hospital, or publisher.</span></div></div>
<div class="foot-tile appear" style="--d:.12s"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><div><strong>Private</strong><span>Progress stays in your browser. Optional AI chat goes straight to Anthropic on your own key.</span><span class="foot-bk"><button type="button" data-backup>Back up my progress</button> · <button type="button" data-restore>Restore</button></span></div></div>
<div class="foot-tile appear" style="--d:.19s"><svg viewBox="0 0 24 24"><path d="M6 4h12v17l-6-4-6 4z"/></svg><div><strong>Cited</strong><span><b>S12</b> slide · <b>p. 17</b> textbook page · <b>SG</b> study guide · <b>TB</b> textbook only</span></div></div>
</div>
<nav class="foot-legal" aria-label="Legal"><a href="{up}legal/index.html#privacy">Privacy</a><a href="{up}legal/index.html#terms">Terms</a><a href="{up}legal/index.html#medical">Medical disclaimer</a><a href="{up}legal/index.html#honesty">Academic honesty</a><a href="{up}legal/index.html#ai">AI notice</a><a href="{up}legal/index.html#copyright">Copyright &amp; takedown</a><a href="{up}legal/index.html#accessibility">Accessibility</a><a href="{up}legal/index.html#contact">Report a problem</a></nav>
<p class="foot-fine foot-med"><strong>For studying only. Not medical advice</strong>, not for patient care, and not the official course; always confirm with your course materials and current official sources.</p>
<p class="foot-fine">Textbook references cite chapters and pages of <em>Katzung's Basic &amp; Clinical Pharmacology</em>, 16th ed. (McGraw Hill), for cross-reference only; content is summarized in the author's own words, no passages are reproduced, and there is no affiliation with the authors or publisher. Slide and page numbers help you find the original material. Trademarks and copyrights belong to their owners. For educational use only. This site is a study aid, not medical advice, and is not a substitute for professional clinical judgment, current prescribing information, or institutional protocols; always verify drug and dosing details against authoritative sources before applying them in patient care.</p>
</div></footer>
<div class="progress-bar" aria-hidden="true"></div>
<script src="{up}assets/vendor/gsap.min.js"></script><script src="{up}assets/vendor/ScrollTrigger.min.js"></script><script src="{up}assets/vendor/lenis.min.js"></script>
<script src="{up}assets/site.js"></script><script src="{up}assets/polish.js"></script><script src="{up}assets/motion.js"></script><script src="{up}assets/viz.js"></script><script src="{up}assets/scenes.js"></script><script src="{up}assets/quizmode.js"></script><script type="module" src="{up}assets/sidekick.js"></script>
</body>
</html>
"""


# ---------------------------------------------------------------- links between sections
TB_META = json.loads((SHARED / "textbook_meta.json").read_text())


def part_finder(c):
    """Return f(src) -> (part number, anchor) of the part whose facts cite those slides/pages most."""
    from audit import cited_refs
    refs = []
    for i, cl in enumerate(c["classes"], 1):
        n = {}
        for fs in cl["sections"].values():
            for f in fs:
                for r in cited_refs(f.get("src", "")):
                    n[r] = n.get(r, 0) + 1
        refs.append((i, slug(cl["name"]), n))

    def find(src):
        want = cited_refs(src or "")
        best = max(refs, key=lambda t: sum(t[2].get(r, 0) for r in want))
        return (best[0], best[1]) if sum(best[2].get(r, 0) for r in want) else None
    return find


def jump(target, text):
    return f'<a class="jump noprint" href="#{target[1] if isinstance(target, tuple) else target}">{text}</a>' if target else ""


def deeper_html(d):
    if not d:
        return ""
    pages = f"pp. {d['first']}–{d['last']}"
    return (f'<div class="deeper noprint"><button class="deeper-btn" data-page="{d["first"]}" data-offset="{TB_META["pdf_page_offset"]}" '
            f'data-am="{TB_META["accessmedicine"]}" data-label="Katzung Ch. {d["chapter"]}, {pages}" '
            f'title="{html.escape(d["why"], quote=True)}">Katzung {pages}</button></div>')


# ---------------------------------------------------------------- study guide
def study_plan(c, checks):
    words = sum(len(f["text"].split()) for cl in c["classes"] for fs in cl["sections"].values() for f in fs)
    read = max(10, 5 * math.ceil(words / 150 / 5))
    visuals = sum(len(cl.get("comparisons", [])) + len(cl.get("flows", [])) + len(cl.get("figures", [])) for cl in c["classes"])
    cram = len(c.get("guide", {}).get("cram", []))
    qs = len(checks) + sum(1 for cl in c["classes"] for q in cl.get("questions", []) if not q.get("from_slides"))
    first = slug(c["classes"][0]["name"])
    return [("Read the guide", read, "One pass, top to bottom. Bold = what the lecture emphasized.", "summary"),
            ("Diagrams & tables", max(5, 5 * math.ceil(visuals * 2 / 5)), "Redraw each flow from memory; cover a table column and recall it.", first),
            ("Cram sheet", max(5, 5 * math.ceil(cram * 0.5 / 5)), "Hide answers and quiz yourself. Repeat until it's automatic.", "cram"),
            ("Self-test", max(5, 5 * math.ceil(qs * 1.5 / 5)), "Answer before you look. Read every explanation, even when right.", "selftest"),
            ("Objectives check", 5, "Tick each objective only if you can teach it out loud.", "checklist")]


def flows_html(flows):
    out = []
    for fl in flows:
        steps = '<span class="arrow">→</span>'.join(f'<span class="step">{md(s)}</span>' for s in fl["steps"])
        tag = '<span class="tag tb">TB</span>' if fl.get("tb") else ""
        out.append(f'<div class="card" style="margin:12px 0"><h3>{tag}{md(fl["title"])}{cite(fl.get("src", ""))}</h3><div class="flow">{steps}</div></div>')
    return "".join(out)


def table_html(t, i):
    # an empty corner cell is a data cell, not a header (screen readers would announce a nameless column)
    head = "".join(f"<th>{md(h)}</th>" if str(h).strip() else '<td class="th-corner"></td>' for h in t["columns"])
    rows = "".join("<tr>" + "".join(f"<td>{md(x)}</td>" for x in r) + "</tr>" for r in t["rows"])
    tb = '<span class="tag tb">TB</span>' if t.get("tb") else ""
    return (f'<h3 style="margin-top:22px">{md(t["title"])}</h3><div class="table-wrap"><table>'
            f'<thead><tr>{head}</tr></thead><tbody>{rows}</tbody></table></div>'
            f'<p class="table-cap">{tb}How to tell them apart. Sources: {html.escape(t.get("src", ""))}</p>')


def callout(kind, label, items):
    if not items:
        return ""
    return f'<div class="callout {kind}"><div class="label">{label}</div><ul>{"".join(items)}</ul></div>'


def part_html(c, cl, n, lec_dir, pending):
    secs = dict((k, lbl) for k, lbl in sections_for(cl))
    kind = "Topic" if cl.get("template") == "concept" else "Drug class"
    empty = "Not covered in slides · textbook pending" if pending else "Not covered in materials"
    callout_keys = {"clinical": ("clin", "Clinical"), "traps": ("trap", "Trap"), "pearls": ("why", "Clinical pearl / why")}
    cards, n_tb, jumps, pid = [], 0, [], slug(cl["name"])
    for key, label in secs.items():
        if key in callout_keys:
            continue
        facts = cl["sections"].get(key, [])
        if key == "examples" and not facts:  # an overview part need not name example drugs; no row beats an empty one
            continue
        body = f"<ul>{''.join(fact(f) for f in facts)}</ul>" if facts else f'<p class="empty">{empty}</p>'
        ntb = sum(1 for f in facts if f.get("tb"))
        n_tb += ntb
        # one labelled row per field (the same shape as a drug card): the label stays in view while its facts scroll
        if facts:
            jumps.append((f"{pid}-{key}", label, len(facts)))
        cards.append(f'<div class="rd-row{"" if facts else " is-empty"}" id="{pid}-{key}" data-n="{len(facts)}" data-tb="{ntb}" data-hy="{sum(1 for f in facts if '**' in f['text'] and not f.get('tb'))}" style="--sc:#{STYLE.get(key, "4472C4")}">'
                     f'<h3 class="rd-k"><span class="dot"></span><span>{html.escape(label)}</span>{f"<span class=rd-n>{len(facts)}</span>" if facts else ""}</h3>'
                     f'<div class="rd-v">{body}{f"<p class=rd-more>+{ntb} from the textbook</p>" if ntb else ""}</div></div>')
    # time-efficient order: what to know cold first, a jump bar to any field, then the full detail (nothing is dropped)
    words = len(re.sub(r"<[^>]+>", " ", "".join(cards)).split())
    hy = callout("hy", "High-yield · know this cold", [fact(f) for f in cl.get("high_yield", [])])
    extra = [(f"{pid}-figs", f"Figures", len(cl.get("figures", []))), (f"{pid}-tables", "Compare tables", len(cl.get("comparisons", [])))]
    jump = "".join(f'<a href="#{i}">{html.escape(l)}<span>{n}</span></a>' for i, l, n in jumps + [e for e in extra if e[2]])
    objs = f'<span class="rd-objs">Objectives {" · ".join(cl["objectives"])}</span>' if cl.get("objectives") else ""
    out = [f'<section class="section part-start part-sec" id="{pid}" style="--pc:var(--p{(n - 1) % 6})"><div class="wrap">',
           f'<div class="part"><span class="pnum">{n}</span>Part {n} · {kind}<span class="rd-time">about {max(1, round(words / 180))} min read</span>{objs}</div><h2>{md(cl["name"])}</h2>',
           hy,
           ('<div class="rd-bar noprint">' + (f'<nav class="rd-jump" aria-label="Jump within part {n}">{jump}</nav>' if jump else "<span></span>")
            + '<div class="rd-tools">' + deeper_html(cl.get("deeper")) +
            '<span class="seg rd-depth" role="group" aria-label="How much to show"><button type="button" data-depth="all" aria-pressed="true">Everything</button>'
            + ('<button type="button" data-depth="core" aria-pressed="false">Lecture only</button>' if n_tb else "")
            + '<button type="button" data-depth="hy" aria-pressed="false">High-yield</button></span></div></div>'),
           f'<div class="rd">{"".join(cards)}</div>']
    for key, (cls, label) in callout_keys.items():
        if key in secs:
            facts = cl["sections"].get(key, [])
            out.append(callout(cls, label, [fact(f) for f in facts]) if facts else f'<div class="callout {cls}"><div class="label">{label}</div><p class="empty" style="margin:0">{empty}</p></div>')
    if cl.get("flows"):
        out.append("<h3 style='margin-top:26px'>Step by step</h3>" + flows_html(cl["flows"]))
    for fi, fig in enumerate(cl.get("figures", [])):
        if fi == 0:
            out.append(f'<span id="{pid}-figs" class="rd-anchor"></span>')
        shutil.copy(WORK / c["lecture"]["id"] / "figures" / fig["image"], lec_dir / fig["image"])
        w, h = Image.open(lec_dir / fig["image"]).size  # fixed size so lazy images don't shift links mid-scroll
        out.append(f'<figure {viz_attrs(fig, c["lecture"]["id"])}><img src="{fig["image"]}" width="{w}" height="{h}" style="height:auto" alt="{html.escape(fig.get("title", ""))}" loading="lazy">'
                   f'<figcaption>{"<span class=\"tag tb\">TB</span>" if fig.get("tb") else ""}<strong>{md(fig.get("title", ""))}.</strong> {md(fig["caption"])}{cite(fig.get("src", ""))}</figcaption></figure>')
    for i, t in enumerate(cl.get("comparisons", [])):
        if i == 0:
            out.append(f'<span id="{pid}-tables" class="rd-anchor"></span>')
        out.append(table_html(t, i))
    for cf in cl.get("conflicts", []):
        out.append(callout("disc", "Slide discrepancy", [f"<li><strong>{md(cf['topic'])}</strong></li>",
                                                        f"<li>Slides: {md(cf['slides']['text'])}{cite(cf['slides']['src'])}</li>",
                                                        f"<li>Textbook: {md(cf['textbook']['text'])}{cite(cf['textbook']['src'])}</li>"]))
    whys = [f"<li>{md(h['text'])}{cite(h.get('src', ''))}</li>" for h in cl.get("hooks", []) if h["kind"] == "why"]
    mnems = [f"<li>{md(h['text'])}{cite(h.get('src', ''))}</li>" for h in cl.get("hooks", []) if h["kind"] == "mnemonic"]
    pair = len(whys) == 1 and len(mnems) == 1  # one line each: side by side, not two half-empty bars
    out.append(('<div class="co-pair">' if pair else "") + callout("why", "Why it happens", whys) + callout("mnem", "Mnemonic (memory aid)", mnems) + ("</div>" if pair else ""))
    nxt = c["classes"][n] if n < len(c["classes"]) else None
    go = (f'<a class="pe-next" href="#{slug(nxt["name"])}"><span>Next · Part {n + 1}</span><b>{html.escape(nxt["name"])}</b></a>' if nxt else
          '<a class="pe-next" href="#cram"><span>Next</span><b>Cram sheet</b></a>')
    out.append(f'<div class="part-end noprint"><button type="button" class="btn ghost" data-part-quiz="{html.escape(cl["name"], quote=True)}">Practice this part<span></span></button>{go}</div>')
    out.append("</div></section>")
    return "".join(out)


def quiz_items(c, slides):
    """Every self-test question (lecture checks first, then originals) with a stable id and a link to its part."""
    find = part_finder(c)
    items = []
    for k, q in enumerate(lecture_checks.extract(slides), 1):
        part = find(q["src"])
        items.append({"id": f"c{k}", "stem": q["stem"], "options": q["options"], "answer": q["answer"], "why": q["why"], "src": q["src"],
                      "topic": c["classes"][part[0] - 1]["name"] if part else "Lecture check", "kind": "", "label": f"Lecture check {k} · {q['src']}",
                      "link": {"href": f"#{part[1]}", "label": f"Study this: Part {part[0]} →"} if part else None})
    k = 0
    for i, cl in enumerate(c["classes"], 1):
        for q in cl.get("questions", []):
            if q.get("from_slides"):
                continue
            k += 1
            items.append({"id": f"q{k}", "stem": q["stem"], "options": {L: o["text"] for L, o in q["options"].items()}, "answer": q["answer"],
                          "why": q.get("why_correct", ""), "whys": {L: o["why"] for L, o in q["options"].items()}, "src": q.get("src", ""),
                          "topic": cl["name"], "kind": q["kind"],
                          "label": f"Q{k} · {'Clinical vignette' if q['kind'] == 'vignette' else 'Mechanism'} · {cl['name']}",
                          "link": {"href": f"#{slug(cl['name'])}", "label": f"Study this: Part {i} →"}})
    return items


def question_html(stem, options, answer, why_correct, src, whys=None, label="", review=None, qid=""):
    opts = "".join(f'<button class="opt" data-correct="{1 if L == answer else 0}"><span class="L">{L}</span><span>{md(t)}</span></button>'
                   for L, t in options.items())
    why_list = ""
    if whys:
        why_list = '<ul class="why-list">' + "".join(f"<li><strong>{L}.</strong> {md(w)}</li>" for L, w in whys.items() if L != answer) + "</ul>"
    return (f'<div class="card q" id="{qid}" data-qid="{qid}" data-stem="{html.escape(stem[:140], quote=True)}"><div class="small muted">{html.escape(label)}</div><div class="stem">{md(stem)}</div><div class="opts">{opts}</div>'
            f'<div class="reveal"><div class="callout clin" style="margin-bottom:0"><div class="label">Answer: {answer}</div>'
            f'{md(why_correct)}{cite(src)}{why_list}{"<div>" + jump(review, f"Review Part {review[0]} →") + "</div>" if review else ""}</div></div></div>')


def _star(lid):
    """The lecture's signature drug structure (home_stars.json picks it), for the preview picture."""
    f = WORK / "home_stars.json"
    return json.loads((SHARED / "mol3d.json").read_text()).get(json.loads(f.read_text()).get(lid, "")) if f.exists() else None


def lecture_share(lec, c):
    """Description and preview picture for one lecture's study guide."""
    n = len(c["classes"]); t = c["lecture"]["title"]
    line = wording(f"{n} short parts, interactive diagrams, a self-test and a review sheet.")
    return {"desc": wording(f"{t} study guide: ") + line + " Every fact cited.", "img": previews.card(lec["id"], when_line(lec).split(" · ")[-1] + " study guide", t, line, _star(lec["id"]))}


def guide_page(lec, c, slides, lec_dir, files):
    lid = lec["id"]
    pending = c.get("textbook_status") != "included"
    checks = lecture_checks.extract(slides)
    g = c.get("guide", {})
    plan = study_plan(c, checks)
    total = sum(p[1] for p in plan)
    find = part_finder(c)
    anchors = {cl["name"]: (i, slug(cl["name"])) for i, cl in enumerate(c["classes"], 1)}
    nav = '<a href="#cram">Cram sheet</a><a href="#selftest">Self-test</a><a href="#checklist">Checklist</a>'
    row = lambda a, t, n="": f'<a href="#{a}"><span>{n}</span>{html.escape(t)}</a>'
    toc = ('<div class="toc noprint"><button type="button" class="toc-step" data-step="-1" aria-label="Previous part" title="Previous part">‹</button>'
           '<details class="toc-dd"><summary title="Contents"><span class="vh">Contents: </span><span class="toc-now">Contents</span><i aria-hidden="true"></i></summary><nav class="toc-menu" aria-label="Contents" data-lenis-prevent>'
           + row("summary", "The whole lecture in brief") + row("plan", "Study plan and notes") + "".join(row(slug(cl["name"]), cl["name"], i) for i, cl in enumerate(c["classes"], 1))
           + row("cram", "Cram sheet") + row("selftest", "Self-test") + row("checklist", "Objectives checklist") + '</nav></details>'
           '<button type="button" class="toc-step" data-step="1" aria-label="Next part" title="Next part">›</button></div>')
    dl = "".join(f'<a class="btn {"" if i == 0 else "ghost"}" href="{href}">{label}</a>' for i, (label, href) in enumerate(files))
    body = [f'<header class="hero wrap duo gd-hero"><div class="duo-l"><p class="eyebrow">{when_line(lec)} · {html.escape(c["lecture"].get("date", ""))}</p>',
            f'<h1>{md(c["lecture"]["title"])}</h1>',
            f'<p class="lede">{len(c["classes"])} parts · every fact cited to its slide or textbook page. About {total} minutes of focused study.</p>',
            f'<div class="btns noprint">{dl}</div></div>'
            '<nav class="duo-r gd-toc noprint" aria-label="Parts of this lecture"><h2>In this lecture</h2><ol>' + "".join(f'<li><a href="#{slug(cl["name"])}"><span>{i}</span>{html.escape(cl["name"])}</a></li>' for i, cl in enumerate(c["classes"], 1)) + "</ol></nav></header>"]
    # summary
    body.append('<section class="section" id="summary"><div class="wrap"><h2>The whole lecture in ' + _count(len(g.get("summary", []))) + ' points</h2><ol class="summary sum-two">' +
                "".join(f"<li>{md(s['text'])}{cite(s['src'])} {jump(find(s['src']), 'Part ' + str(find(s['src'])[0]) + ' →' if find(s['src']) else '')}</li>" for s in g.get("summary", [])) + "</ol></div></section>")
    # before you start: the five steps in one strip, then what most readers need once, folded
    fold = lambda i, t, sub, inner: f'<details class="fold" id="{i}"><summary><b>{t}</b><span>{sub}</span><i aria-hidden="true"></i></summary><div class="fold-in">{inner}</div></details>'
    folds = []
    # objectives
    rows = []
    for o in c["objectives"]:
        on = [cl for cl in c["classes"] if o["id"] in cl.get("objectives", [])]
        # a course-wide objective touches nearly every part: small numbered links instead of a long list of names
        where = ([f'<a href="#{anchors[cl["name"]][1]}">Part {anchors[cl["name"]][0]} · {html.escape(cl["name"])}</a>' for cl in on] if len(on) < 4 or not TAG else
                 ['<span class="ob-parts"><span>Parts</span>' + "".join(f'<a href="#{anchors[cl["name"]][1]}" title="{html.escape(cl["name"])}" aria-label="Part {anchors[cl["name"]][0]}: {html.escape(cl["name"])}">{anchors[cl["name"]][0]}</a>' for cl in on) + "</span>"])
        note = f'<div class="small" style="color:var(--warn)">⚠ {html.escape(o["thin_note"])}</div>' if o.get("thin_note") else ""
        rows.append(f'<tr><td>{o["id"]}</td><td>{md(o["text"])}{note}</td><td class="small covered">{"<br>".join(where) or "—"}</td></tr>')
    obj_html = ('<p class="muted">' + ('P = this period\'s objectives from the syllabus · G = the course\'s general objectives.' if TAG else 'IO = syllabus unit objective · SO = this session\'s objectives slide.') + '</p>'
                '<div class="table-wrap"><table><thead><tr><th>ID</th><th>Objective</th><th>Covered in</th></tr></thead><tbody>' + "".join(rows) + "</tbody></table></div>")
    folds.append(fold("objectives", "Learning objectives", f'{len(c["objectives"])}, each linked to its parts', obj_html))
    if c.get("about"):
        folds.append(fold("about", "About this lecture", "Reading, sections and abbreviations", f'<ul>{"".join(fact(f) for f in c["about"])}</ul>'))
    disc = g.get("discrepancies", [])
    if disc:
        folds.append(fold("differences", "Where the sources disagree", f'{len(disc)} {"place" if len(disc) == 1 else "places"} the slides and textbook differ', "<ul>" + "".join(f"<li>{md(d['text'])}{cite(d.get('src', ''))}</li>" for d in disc) + "</ul>"))
    folds.append(fold("legend", "How to read this guide", "Bold, tags and citations", '<ul>'
                '<li><strong>Bold</strong> = emphasized on the lecture slides</li>'
                '<li><span class="tag tb">TB</span>textbook only ' + ('</li>' if PRIVATE else ' · <span class="tag sg">SG</span>course study guide only</li>') +
                '<li><span class="cite">S12</span> = slide 12 ' + ('' if PRIVATE else '· <span class="cite">S12 (notes)</span> = speaker notes · <span class="cite">SG U1-R3</span> = study guide item ') + '· <span class="cite">p. 17</span> = Katzung page</li>'
                '<li>Open <strong>Sidekick</strong> (bottom right) to search, listen, drill flashcards, quiz, or chat about this lecture</li></ul>'))
    body.append('<section class="section" id="plan"><div class="wrap"><h2>Study plan</h2><ol class="plan">' +
                "".join(f'<li><a href="#{a}" title="{html.escape(d)}"><span class="mins">{m} min</span><b>{t}</b></a></li>' for t, m, d, a in plan) +
                "</ol>" + '<div class="misses-box noprint" id="misses" hidden></div>' + ('<p class="small muted" style="margin-top:14px">Textbook not added yet — this guide is built from the slides and study guide only.</p>' if pending else "") +
                f'<div class="folds">{"".join(folds)}</div></div></section>')
    # parts
    for i, cl in enumerate(c["classes"], 1):
        body.append(part_html(c, cl, i, lec_dir, pending))
    # cram sheet
    cram = g.get("cram", [])
    body.append('<section class="section part-start" id="cram"><div class="wrap"><h2>Cram sheet</h2><p class="muted">Every term, mechanism, drug, and number. '
                'Hide the answers and quiz yourself; tap a blurred answer to peek.</p><button class="btn ghost noprint" data-cram-toggle="cram-t" style="margin-bottom:14px">Hide answers (quiz yourself)</button>'
                '<div class="table-wrap"><table class="cram" id="cram-t"><thead><tr><th>Prompt</th><th>Answer</th></tr></thead><tbody>' +
                "".join(f"<tr><td>{md(r['prompt'])}</td><td>{md(r['answer'])}{cite(r['src'])}</td></tr>" for r in cram) + "</tbody></table></div></div></section>")
    # self-test
    items = quiz_items(c, slides)
    n_checks = sum(1 for q in items if q["id"].startswith("c"))
    st = ['<section class="section part-start" id="selftest"><div class="wrap narrow"><h2>Self-test</h2>',
          (f'<p class="muted">First, the lecture\'s own {n_checks} knowledge checks — exactly as written. Then original PANCE-style questions. Tap an answer to reveal the explanation.</p>' if n_checks
           else '<p class="muted">Original PANCE-style questions, written for this site. Tap an answer to reveal the explanation.</p>'),
          '<button class="btn focus-quiz-btn noprint" data-focus-quiz>Start focus quiz (full screen) →</button>',
          f'<script type="application/json" id="quiz-data">{json.dumps({"lecture": lid, "items": items}, ensure_ascii=False).replace("</", "<\\/")}</script>',
          '<h3 style="margin-top:26px">From the lecture</h3>' if n_checks else ""]
    for q in items:
        if q["id"] == "q1" and n_checks:
            st.append('<h3 style="margin-top:30px">Original questions</h3>')
        part = (int(q["link"]["label"].split("Part ")[1].split(" ")[0]), q["link"]["href"][1:]) if q.get("link") else None
        st.append(question_html(q["stem"], q["options"], q["answer"], q["why"], q["src"], q.get("whys"), label=q["label"], review=part, qid=q["id"]))
    st.append("</div></section>")
    body.append("".join(st))
    # checklist
    body.append('<section class="section" id="checklist"><div class="wrap narrow"><h2>Objectives checklist</h2><p class="muted">Tick only what you could teach out loud. Saved on this device.</p>' +
                "".join(f'<label class="check"><input type="checkbox" data-check="{o["id"]}"><span><strong>{o["id"]}</strong> {md(o["text"])} ' +
                        " ".join(jump(anchors[cl["name"]], f"Part {anchors[cl['name']][0]} →") for cl in c["classes"] if o["id"] in cl.get("objectives", [])) +
                        "</span></label>" for o in c["objectives"]) +
                "</div></section>")
    return page(f"{lid} · {c['lecture']['title']}", "".join(body), depth=1, nav_links=nav, toc=toc, sidekick=True, active="study",
                subtitle=f"{lid} · {when_line(lec).split(' · ')[-1]}", **lecture_share(lec, c))


def make_pdf(html_path, pdf_path):
    """Print the study-guide page to PDF with headless Chromium (print styles show all answers)."""
    script = f"""
const pw = (() => {{ try {{ return require('playwright'); }} catch {{ return require('/opt/node22/lib/node_modules/playwright'); }} }})();
(async () => {{
  const fs = require('fs'), exe = ['/opt/pw-browsers/chromium'].find((x) => fs.existsSync(x));  // the machine's own Chromium when there is one
  const b = await pw.chromium.launch(exe ? {{ executablePath: exe }} : {{}});
  const p = await b.newPage();
  await p.goto('file://{html_path}', {{ waitUntil: 'load' }});
  await p.evaluate(() => document.querySelectorAll('main details').forEach((d) => (d.open = true)));
  await p.emulateMedia({{ media: 'print', colorScheme: 'light' }});
  await p.pdf({{ path: '{pdf_path}', format: 'Letter', printBackground: true, margin: {{ top: '0.6in', bottom: '0.6in', left: '0.6in', right: '0.6in' }},
    displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' }});
  await b.close();
}})();
"""
    subprocess.run(["node", "-e", script], check=True, cwd=ROOT)


# ---------------------------------------------------------------- sidekick data
def knowledge_base(c, slides, n_img=0):
    """Everything the in-page Sidekick needs: searchable cited chunks, flashcards, quiz, mind map, briefing.
    Built only from our study content (never raw textbook text)."""
    lid = c["lecture"]["id"]
    chunks, tree = [], []
    for i, cl in enumerate(c["classes"], 1):
        anchor = slug(cl["name"])
        node = {"name": f"Part {i} · {cl['name']}", "anchor": anchor, "children": []}
        for key, label in sections_for(cl):
            facts = cl["sections"].get(key, [])
            if facts:
                node["children"].append({"name": label, "facts": [f["text"] for f in facts]})
            chunks += [{"text": f["text"], "src": f.get("src", ""), "where": f"Part {i} · {label}", "anchor": anchor,
                        "tb": bool(f.get("tb")), "sg": bool(f.get("sg"))} for f in facts]
        for t in cl.get("comparisons", []):
            for r in t["rows"]:
                chunks.append({"text": " · ".join(f"{h}: {v}" if h.strip() else v for h, v in zip(t["columns"], r)), "src": t.get("src", ""),
                               "where": f"Part {i} · {t['title']}", "anchor": anchor, "tb": bool(t.get("tb"))})
        for cf in cl.get("conflicts", []):
            chunks.append({"text": f"{cf['topic']}: slides say {cf['slides']['text']} Textbook says {cf['textbook']['text']}",
                           "src": f"{cf['slides']['src']}; {cf['textbook']['src']}", "where": f"Part {i} · Sources disagree", "anchor": anchor})
        for h in cl.get("hooks", []):
            chunks.append({"text": h["text"], "src": h.get("src", ""), "where": f"Part {i} · " + ("Mnemonic (memory aid)" if h["kind"] == "mnemonic" else "Why"), "anchor": anchor})
        tree.append(node)
    g = c.get("guide", {})
    cards = [{"q": r["prompt"], "a": r["answer"], "src": r["src"], "tb": bool(r.get("tb"))} for r in g.get("cram", [])]
    quiz = quiz_items(c, slides)
    brief = [{"part": f"Part {i} · {cl['name']}", "anchor": slug(cl["name"]),
              "hy": [f["text"] for f in cl.get("high_yield", [])],
              "traps": [f["text"] for f in cl["sections"].get("traps", [])]} for i, cl in enumerate(c["classes"], 1)]
    sg_all = json.loads((WORK / "study_guide.json").read_text())
    syl = json.loads((WORK / "syllabus.json").read_text())
    sg_ids = next((l.get("study_guide", []) for l in syl["lectures"] if l["id"] == lid), [])
    # private slides: nothing from the professor's files is published (no pictures, titles or notes)
    slide_info = {} if PRIVATE else {s["slide"]: {"title": s.get("title", ""), "notes": s.get("notes", "")[:600], "img": s["slide"] <= n_img} for s in slides}
    return {"lecture": lid, "title": c["lecture"]["title"], "summary": g.get("summary", []), "chunks": chunks,
            "slides": slide_info, "sg": {k: sg_all[k] for k in sg_ids if k in sg_all},
            "textbook": {"offset": TB_META["pdf_page_offset"], "am": TB_META["accessmedicine"], "book": TB_META["book"]},
            "deck": next((p.name for p in (OUTPUTS / lid).glob("*_study_deck.pptx")), ""),
            "cards": cards, "quiz": quiz, "tree": tree, "brief": brief,
            "faq": c.get("notebooklm", {}).get("suggested_questions", []),
            "lectures": [{"id": l["id"], "title": json.loads((WORK / l["id"] / "content.resolved.json").read_text())["lecture"]["title"],
                          "source": f'{l["id"]}_source.md'}
                         for l in json.loads((WORK / "syllabus.json").read_text())["lectures"] if (WORK / l["id"] / "content.resolved.json").exists()],
            "source": next((p.name for p in sorted((OUTPUTS / lid / "notebooklm").glob("*_source*.md"))), "")}



# ---------------------------------------------------------------- main
def main(pdf=True):
    from pages_course import home_page, syllabus_page, practice_page  # split out to keep this file readable
    from pages_tools import search_index, global_kb, stamp_versions, review_page, drug_data, drugs_page, dotd_data, flashcards_page
    DOCS.mkdir(parents=True, exist_ok=True)
    shutil.copytree(SRC / "assets", DOCS / "assets", dirs_exist_ok=True)
    css = (SRC / "assets" / "site.css").read_text()  # publish a compact copy; site_src keeps the readable one
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    css = re.sub(r"\s+", " ", css)
    css = re.sub(r"\s*([{};,>])\s*", r"\1", css).replace(";}", "}")
    (DOCS / "assets" / "site.css").write_text(css.strip())
    (DOCS / ".nojekyll").write_text("")
    if not (WORK / "syllabus.json").exists():  # a new semester before its first lecture: "starts soon" home + redirects
        from pages_upcoming import upcoming_site
        (DOCS / "robots.txt").write_text("User-agent: *\nDisallow: /\n")
        upcoming_site()
        return
    syl = json.loads((WORK / "syllabus.json").read_text())
    from concurrent.futures import ThreadPoolExecutor
    built, printing, printers = {}, {}, ThreadPoolExecutor(3)
    for lec in syl["lectures"]:
        lid = lec["id"]
        resolved = WORK / lid / "content.resolved.json"
        if not resolved.exists():
            continue
        c = json.loads(resolved.read_text())
        slides = json.loads((WORK / lid / "slides.json").read_text())
        lec_dir = DOCS / lid
        lec_dir.mkdir(parents=True, exist_ok=True)
        files = []
        pdf_name = f"{lid}_study_guide.pdf"
        files.append(("Download PDF", pdf_name))
        for deck in (OUTPUTS / lid).glob("*_study_deck.pptx"):
            shutil.copy(deck, lec_dir / deck.name)
            files.append(("Slide deck (.pptx)", deck.name))
        for f in (OUTPUTS / lid / "notebooklm").glob("*.md"):
            shutil.copy(f, lec_dir / f.name)
        (lec_dir / f"{lid}_instructions.md").unlink(missing_ok=True)
        n_img = 0 if PRIVATE else slide_images.render(lid, lec_dir / "slides")
        (lec_dir / "kb.json").write_text(json.dumps(knowledge_base(c, slides, n_img), ensure_ascii=False))
        (lec_dir / "index.html").write_text(wording(guide_page(lec, c, slides, lec_dir, files)))
        if pdf:
            printing[lid] = printers.submit(make_pdf, lec_dir / "index.html", lec_dir / pdf_name)
        n_q = sum(len(cl.get("questions", [])) for cl in c["classes"]) + len(lecture_checks.extract(slides))
        built[lid] = {"title": c["lecture"]["title"], "teaser": c.get("guide", {}).get("teaser", ""), "objs": ",".join(o["id"] for o in c["objectives"]),
                      "cards": len(c.get("guide", {}).get("cram", [])), "qs": len(quiz_items(c, slides)),
                      "meta": f'{len(c["classes"])} parts · {len(c.get("guide", {}).get("cram", []))}-row cram sheet · {n_q} practice questions',
                      "links": [("Study guide", f"{lid}/index.html"), ("PDF", f"{lid}/{pdf_name}"), ("Deck", f"{lid}/" + next((n for l, n in files if l.startswith("Slide")), ""))],
                      "date": lec["date"], "unit": lec["unit"], "session": lec["session"], "pdf": f"{lid}/{pdf_name}",
                      "deck": f"{lid}/" + next((n for l, n in files if l.startswith("Slide")), ""),
                      "deck_slides": _count_slides(lec_dir, files),
                      "readings": ", ".join(r["chapter"] for r in lec.get("readings", [])),
                      "parts": [(i, cl["name"], slug(cl["name"])) for i, cl in enumerate(c["classes"], 1)],
                      "hy": [(i, slug(cl["name"]), cl["high_yield"][0]["text"]) for i, cl in enumerate(c["classes"], 1) if cl.get("high_yield")],
                      "figure": next((f"{lid}/{fig['image']}" for cl in c["classes"] for fig in cl.get("figures", []) if not fig.get("tb")), ""),
                      "figure_title": next((fig.get("title", "") for cl in c["classes"] for fig in cl.get("figures", []) if not fig.get("tb")), ""),
                      "figure_viz": next((viz_attrs(fig, lid) for cl in c["classes"] for fig in cl.get("figures", []) if not fig.get("tb")), ""),
                      "figures": [{"img": f"{lid}/{fig['image']}", "title": fig.get("title", ""), "viz": viz_attrs(fig, lid), "href": f"{lid}/index.html#{slug(cl['name'])}"}
                                  for cl in c["classes"] for fig in cl.get("figures", []) if not fig.get("tb")],
                      "figure_href": next((f"{lid}/index.html#{slug(cl['name'])}" for cl in c["classes"] for fig in cl.get("figures", []) if not fig.get("tb")), f"{lid}/index.html")}
        print(f"  site: {lid} study guide" + (" + PDF" if pdf else ""))
    for lid, b in built.items():  # wait for each PDF, then count its pages for the home page
        printing[lid].result() if lid in printing else None
        b["pdf_pages"] = _count_pages(DOCS / b["pdf"])
    exams = []
    for ex_dir in sorted((DOCS / "exams").glob("*/meta.json")) if (DOCS / "exams").exists() else []:
        exams.append(json.loads(ex_dir.read_text()))
    sched = json.loads((WORK / "schedule.json").read_text())
    (DOCS / "syllabus").mkdir(exist_ok=True)
    (DOCS / "syllabus" / "Syllabus_DPAS625_v5.pdf").unlink(missing_ok=True)  # the original PDF lists faculty contact details; not published
    (DOCS / "syllabus" / "index.html").write_text(syllabus_page(syl, sched, built))
    (DOCS / "search.json").write_text(json.dumps(search_index(syl, sched, built, exams), ensure_ascii=False))
    (DOCS / "sidekick.json").write_text(json.dumps(global_kb(syl, sched, built, exams), ensure_ascii=False))
    (DOCS / "robots.txt").write_text("User-agent: *\nDisallow: /\n")
    # a mistyped or old link lands here. It can be served from any depth, so it carries its own styles and full links
    home = "https://bishwokrit.github.io/DPAS-Pharm/"
    (DOCS / "404.html").write_text(f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Crect y=%228%22 width=%2232%22 height=%2216%22 rx=%228%22 fill=%22%230066cc%22/%3E%3C/svg%3E"><title>Page not found · {SITE_NAME}</title>
<style>:root{{color-scheme:light dark}}body{{margin:0;min-height:100vh;display:grid;place-items:center;font:17px/1.5 -apple-system,BlinkMacSystemFont,Inter,"Segoe UI",sans-serif;background:light-dark(#fbfbfd,#0b0c12);color:light-dark(#1d1d1f,#f5f5f7)}}main{{text-align:center;padding:24px}}h1{{font-size:clamp(32px,6vw,52px);letter-spacing:-.03em;line-height:1.1;margin:0 0 12px}}p{{margin:0 0 26px;color:light-dark(#6e6e73,#a4a7b5)}}a{{display:inline-block;margin:4px;padding:11px 22px;border-radius:99px;text-decoration:none;color:#fff;background:#0066cc}}a+a{{background:light-dark(#ececf0,#1e2131);color:inherit}}</style></head>
<body><main><h1>That page isn\u2019t here.</h1><p>The link may be old or mistyped. Your progress is safe.</p><a href="{home}">Go home</a><a href="{home}drugs/index.html">Drug library</a></main></body></html>""")
    (DOCS / "drugs").mkdir(exist_ok=True)
    (DOCS / "drugs" / "index.html").write_text(drugs_page(built, exams))
    (DOCS / "drugs" / "dotd.json").write_text(json.dumps(dotd_data(built, exams, drug_data(built)), ensure_ascii=False))
    shutil.copy(SHARED / "mol3d.json", DOCS / "drugs" / "mol3d.json")
    (DOCS / "drugs" / "flashcards.html").write_text(flashcards_page(built, drug_data(built)))
    sys.path.insert(0, str(SHARED))
    import drugs as _DR  # names only, for Sidekick's podcast topic picker
    (DOCS / "drugs" / "names.json").write_text(json.dumps([{"name": d["name"], "aliases": d["aliases"], "cls": d["cls"]} for d in _DR.DRUGS], ensure_ascii=False))
    # the cards themselves, compact, for Sidekick's answers: [name, aliases, class, tags, this semester?, [[section, text, source, textbook?]…]]
    (DOCS / "drugs" / "cards.json").write_text(json.dumps([[d["name"], d["aliases"], d["cls"], d["tags"], int(bool(d["unit"])),
        [[f["sec"], f["text"], f["src"], int(bool(f.get("tb")))] for f in d["facts"]]] for d in _DR.DRUGS], ensure_ascii=False, separators=(",", ":")))
    (DOCS / "review").mkdir(exist_ok=True)
    (DOCS / "review" / "index.html").write_text(review_page(syl, built, exams))
    (DOCS / "index.html").write_text(home_page(syl, built, exams))
    from pages_anki import anki_page
    anki_page(built, exams)
    (DOCS / "practice").mkdir(exist_ok=True)
    (DOCS / "practice" / "index.html").write_text(practice_page(syl, built, exams))
    from pages_cram import cram_pages
    cram_pages(syl, built, exams)
    from sem import FINAL_PREP
    if FINAL_PREP:
        from pages_final import final_pages
        final_pages(syl, built, exams)
    from pages_legal import legal_pages
    legal_pages()
    print(f"  site: home page ({len(built)} lectures, {len(exams)} practice exams) -> docs/")
    from pages_sketch import sketch_page
    shutil.rmtree(DOCS / "assets" / "preview", ignore_errors=True)  # the link pictures are drawn while the pages are written
    shutil.copytree(SRC / "assets" / "preview", DOCS / "assets" / "preview")
    sketch_page(page, SITE_NAME)
    if UNIT != "Unit":  # the site's own copy: "unit" -> "period" on this semester's pages and scripts
        for f in [p for p in DOCS.rglob("*") if p.suffix in (".html", ".js") and p.is_file() and "vendor" not in p.parts and "ekg" not in p.parts and not _other_semester(p)]:  # the EKG trainer keeps its own words
            t = f.read_text()
            t2 = wording(t)
            if t2 != t:
                f.write_text(t2)
    stamp_versions()


def _other_semester(p):
    rel = p.relative_to(DOCS).as_posix()
    return any(s["path"] and s["id"] != SEM["id"] and rel.startswith(s["path"]) for s in SEMESTERS)


if __name__ == "__main__":
    main(pdf="--no-pdf" not in sys.argv)
