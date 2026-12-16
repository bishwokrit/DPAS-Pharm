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
    a = _archive()
    ap = a["path"]
    cards = [(f"{ap}index.html", "Pharmacology 1 archive", "Every study guide, cram plan, practice exam and flashcard from last semester. Still works, nothing removed."),
             (f"{ap}drugs/index.html", "Drug library", "Look up any drug from the lectures. It carries over into Pharmacology 2 and grows as new lectures arrive."),
             (f"{ap}drugs/flashcards.html", "Drug flashcards", "Keep last semester’s drugs fresh. Your flashcard progress is shared across semesters.")]
    tiles = "".join(f'<a class="card up-card appear" style="--d:{.08 + i * .07:.2f}s" href="{h}"><strong>{html.escape(t)}</strong><span>{html.escape(d)}</span>'
                    f'<span class="up-go" aria-hidden="true">→</span></a>' for i, (h, t, d) in enumerate(cards))
    term = f" · {html.escape(SEM['term'])}" if SEM.get("term") else ""
    body = f"""<section class="first-screen"><header class="hero home-hero wrap">
<p class="eyebrow appear">{html.escape(COURSE)}{term}</p>
<h1 class="hero-title"><span class="line">{html.escape(SEM["name"])}</span><span class="line accent-text">starts soon.</span></h1>
<p class="lede appear" style="--d:.1s">Lectures appear here as they are released: study guides, practice questions and cram plans, same as last semester.
Your progress for this semester is saved separately, so nothing from Pharmacology 1 gets mixed in.</p>
</header></section>
<section class="wrap up-grid" id="study">{tiles}</section>"""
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
