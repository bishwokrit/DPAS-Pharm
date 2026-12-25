"""The EKG trainer inside Sketch mode: docs/sketch/ekg/.

The trainer is its own small app. It is developed, with all of its accuracy checks, in the separate pa-ekg repo; only
its finished files are kept here, in site_src/ekg/ (never its tools, notes or history).
  ./run.sh ekg    copy the finished files from ../pa-ekg/_site into site_src/ekg/ (run tools/build_site.sh there first)
  ./run.sh site   puts the trainer on the site: our top bar, the site's own light/dark setting, the browser security
                  policy, and the Sketch-mode lock. Its scripts and styles are otherwise used exactly as they are."""
import hashlib, json, re, shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC, DEV = ROOT / "site_src" / "ekg", ROOT.parent / "pa-ekg" / "_site"

HOST_CSS = """/* the site's own top bar above the trainer's section bar */
.host { background: var(--header); border-bottom: 1px solid var(--line); }
.host-in { max-width: 1360px; margin: 0 auto; padding: 0 20px; height: 48px; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 24px; }
.host a { color: var(--muted); font-size: 14px; white-space: nowrap; } .host a:hover { color: var(--ink); text-decoration: none; }
.host .host-brand { display: flex; align-items: center; gap: 9px; color: var(--ink); font-weight: 650; }
.host-links { display: flex; gap: 26px; } .host-links a[aria-current] { color: var(--ink); font-weight: 600; box-shadow: 0 2px 0 var(--accent); }
.host-back { justify-self: end; }
.embed .host { display: none; } #stepbar { top: 50px; }
.top-in { padding-top: 6px; padding-bottom: 6px; } .top .brand small { display: none; } .top .logo { width: 26px; height: 26px; border-radius: 8px; }
@media (min-width: 1500px) { .host-in, .top-in, main, .foot-in { max-width: 1600px; } }
@media (max-width: 760px) { .host-in { display: flex; justify-content: space-between; } .host-links { display: none; } }
@media print { .host { display: none !important; } }
"""


def sync():
    """Copy the trainer's built files in from the pa-ekg repo."""
    if not (DEV / "index.html").exists():
        raise SystemExit("  ekg: ../pa-ekg/_site is missing. Run tools/build_site.sh in the pa-ekg folder first.")
    if SRC.exists():
        shutil.rmtree(SRC)
    shutil.copytree(DEV, SRC, ignore=shutil.ignore_patterns(".nojekyll", "manifest.webmanifest", "apple-touch-icon.png", "icon-*.png"))
    print(f"  ekg: {sum(1 for p in SRC.rglob('*') if p.is_file())} files copied into site_src/ekg/")


def _swap(text, old, new, what):
    assert text.count(old) == 1, f"ekg: {what} changed in the trainer; update pipeline/ekg.py"
    return text.replace(old, new)


def build(docs, semesters, security_meta):
    """docs/sketch/ekg/ = site_src/ekg/ + our bar, lock, theme link and security policy."""
    out = docs / "sketch" / "ekg"
    if not (SRC / "index.html").exists():
        return False
    if out.exists():
        shutil.rmtree(out)
    shutil.copytree(SRC, out)
    keys = json.dumps([s["ns"] + "sketch" for s in semesters])
    h = (SRC / "index.html").read_text()
    # locked: back to the home page. The site's light/dark/auto setting is the trainer's setting too.
    head = (f'{security_meta}\n  <meta name="robots" content="noindex">\n  <script>(function(){{try{{var L=localStorage;if(!{keys}.some(function(k){{return L.getItem(k)==="true"}}))location.replace("../../index.html");'
            'var t=JSON.parse(L.getItem("theme")||\'"auto"\');if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";L.setItem("ekg-theme",t)}catch(e){}})()</script>\n')
    h = _swap(h, '  <meta name="viewport"', head + '  <meta name="viewport"', "the page head")
    h = re.sub(r'  <(?:meta name="(?:apple-mobile|mobile-web|theme-color)|link rel="(?:manifest|apple-touch-icon))[^\n]*\n', "", h)
    h = _swap(h, "<title>EKG Mastery</title>", "<title>EKG trainer · PA–S Rx</title>", "the title")
    h = _swap(h, '<link rel="stylesheet" href="css/style.css">', '<link rel="stylesheet" href="css/style.css">\n  <link rel="stylesheet" href="css/host.css">', "the stylesheet link")
    bar = ('<div class="host"><div class="host-in"><a class="host-brand" href="../../index.html"><img src="../../assets/logo-mark.svg" alt="" width="40" height="26">PA–S Rx</a>'
           '<nav class="host-links" aria-label="Site"><a href="../../index.html#study">Study</a><a href="../../drugs/index.html">Drugs</a><a href="../../practice/index.html">Prepare</a>'
           '<a href="../../review/index.html">Insight</a><a href="../../syllabus/index.html">Syllabus</a><a href="../index.html" aria-current="page">Sketch</a></nav>'
           '<a class="host-back" href="../index.html">‹ Sketch mode</a></div></div>\n  ')
    h = _swap(h, '<header class="top">', bar + '<header class="top">', "the header")
    h = _swap(h, "<span>EKG Mastery<small>", "<span>EKG trainer<small>", "the header name")
    # the trainer's own sun/moon button also sets the site's setting
    h = _swap(h, '<script type="module" src="js/app.js"></script>',
              '<script>document.getElementById("theme").addEventListener("click",function(){setTimeout(function(){try{localStorage.setItem("theme",JSON.stringify(document.documentElement.dataset.theme))}catch(e){}},0)})</script>\n'
              '  <script type="module" src="js/app.js"></script>', "the app script")
    (out / "index.html").write_text(h)
    (out / "css" / "host.css").write_text(HOST_CSS)
    app = (out / "js" / "app.js").read_text()  # it is part of this site here, not a separate app to install
    app, n = re.subn(r'<h2 class="h3">Use it offline, like an app</h2>\s*<p>.*?</p>',
                     '<h2 class="h3">Works offline</h2>\n      <p>After the first visit the whole trainer, including every recording, is stored in your browser, so it works with no signal. Your progress stays on this device only (use Export on the Progress page to move it).</p>', app, flags=re.S)
    assert n == 1, "ekg: the offline note changed in the trainer; update pipeline/ekg.py"
    (out / "js" / "app.js").write_text(app)
    # offline copy: list this folder's files, named by their contents so any change replaces the old copy
    files = sorted(p.relative_to(out).as_posix() for p in out.rglob("*") if p.is_file() and p.name != "sw.js")
    v = hashlib.sha256(b"".join(f.encode() + (out / f).read_bytes() for f in files)).hexdigest()[:12]
    sw = (SRC / "sw.js").read_text()
    sw = re.sub(r"const CACHE = '[^']*'", f"const CACHE = 'ekg-{v}'", sw)
    sw = re.sub(r"const FILES = \[.*?\];", lambda _: "const FILES = " + json.dumps(["./", *files]) + ";", sw, flags=re.S)
    (out / "sw.js").write_text(sw)
    print(f"  sketch: EKG trainer, {len(files)} files -> docs/sketch/ekg/")
    return True


if __name__ == "__main__":
    sync()
