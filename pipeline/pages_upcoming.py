"""The current semester before its first lecture is uploaded: a calm "starts soon" home, the legal page, and redirects
so every old link (bookmarks to /L03/, /drugs/, /exams/U2/ ...) lands on the same page in the archive."""
import html
import os
import shutil

from build_site import DOCS, COURSE, page
from sem import S as SEM, ALL, ROOT

KEEP = {"assets", "legal", "index.html", ".nojekyll", "robots.txt"}  # root files this build owns


def _archive():
    return next(s for s in ALL if s["status"] == "archive")


def home():
    from pages_course import icon
    a = _archive()
    ap = a["path"]
    term = f" · {html.escape(SEM['term'])}" if SEM.get("term") else ""
    tiles = [(f"{ap}cram/u1/index.html", "book", "Unit 1 recap", "Refresh the foundations",
              "Half-life, steady state, CYP interactions, receptors: the Pharm 1 basics that every new drug class leans on."),
             (f"{ap}drugs/flashcards.html", "card", "A few minutes a day", "Keep last semester’s drugs fresh",
              "Spaced flashcards pick up where you left off. Your flashcard progress follows you into Pharm 2."),
             (f"{ap}drugs/index.html", "pill", "Shared by both semesters", "Drug library",
              "Every drug from the lectures. New Pharm 2 drugs join the same library as they’re taught."),
             (f"{ap}index.html", "review", "Fall 2026", "Pharmacology 1 archive",
              "Every study guide, practice exam and cram sheet, kept exactly as it was. Your progress there is safe.")]
    bento = "".join(f'<a class="tile appear" style="--d:{.06 * i:.2f}s" href="{h}"><span class="tile-ic">{icon(ic)}</span><div><div class="tile-k">{k}</div>'
                    f'<h3>{html.escape(t)}</h3><p>{html.escape(d)}</p></div><span class="tile-go">Open →</span></a>' for i, (h, ic, k, t, d) in enumerate(tiles))
    steps = [("Lectures", "A study guide for each one, usually soon after class."),
             ("Practice", "Self-tests, practice exams and a cram page for every unit."),
             ("Your progress", "Saved on this device, separate from Pharm 1. Nothing to sign up for.")]
    how = "".join(f'<div class="up-step appear" style="--d:{.06 * i:.2f}s"><span class="up-n">{i + 1}</span><div><strong>{t}</strong><p>{d}</p></div></div>'
                  for i, (t, d) in enumerate(steps))
    body = f"""<section class="first-screen"><header class="hero home-hero wrap">
<p class="eyebrow appear">{html.escape(COURSE)}{term}</p>
<h1 class="hero-title"><span class="line">Welcome back.</span><span class="line accent-text">Round two starts soon.</span></h1>
<p class="lede appear" style="--d:.1s">You made it through Pharmacology 1. Enjoy the break. When {html.escape(SEM["name"])} begins, each lecture
shows up here the same way as before. Want a head start? A short refresh of the basics goes a long way.</p>
<div class="btns appear" style="--d:.18s"><a class="btn" href="{ap}cram/u1/index.html">Refresh the foundations</a><a class="btn ghost" href="{ap}index.html">Open Pharmacology 1</a></div>
</header></section>
<section class="section" id="study"><div class="wrap"><p class="kicker appear">Before it starts</p><h2 class="appear">Easy ways to stay warm.</h2>
<div class="bento bento-2">{bento}</div></div></section>
<section class="section"><div class="wrap"><p class="kicker appear">Once it starts</p><h2 class="appear">Same site, new course.</h2>
<div class="up-steps">{how}</div></div></section>"""
    return page(f"{SEM['name']} · PA–S Rx", body)


def _redirect(target):
    t = html.escape(target, quote=True)
    return (f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex">'
            f'<meta http-equiv="refresh" content="0;url={t}"><title>Moved to the archive</title>'
            f'<script>location.replace({target!r}+location.search+location.hash)</script></head>'
            f'<body><p>This page moved to the <a href="{t}">Pharmacology 1 archive</a>.</p></body></html>')


def redirects():
    """Remove the old root copies of last semester's pages and leave a redirect at every old page address."""
    arch = ROOT / "docs" / _archive()["path"]
    top = _archive()["path"].strip("/")
    for p in DOCS.iterdir():
        if p.name in KEEP or p.name == top:
            continue
        shutil.rmtree(p) if p.is_dir() else p.unlink()
    n = 0
    for f in arch.rglob("*.html"):
        rel = f.relative_to(arch)
        if rel.parts[0] in KEEP or str(rel) == "index.html":
            continue
        out = DOCS / rel
        out.parent.mkdir(parents=True, exist_ok=True)
        up = os.path.relpath(f, out.parent)
        out.write_text(_redirect(up))
        n += 1
    print(f"  upcoming: {n} old addresses now redirect into {top}/")


def upcoming_site():
    (DOCS / "index.html").write_text(home())
    from pages_legal import legal_pages
    legal_pages()
    redirects()
