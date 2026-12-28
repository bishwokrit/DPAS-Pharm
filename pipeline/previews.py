"""Link-preview pictures (1200 x 630): what a chat app shows when someone pastes a link. One for the site, one per lecture.
Kept in site_src/assets/preview/. A picture is drawn once; delete it to draw it again (its name carries a stamp of its words, so new words draw a new one)."""
import hashlib, html, json, pathlib, subprocess, tempfile

OUT = pathlib.Path(__file__).resolve().parent.parent / "site_src" / "assets" / "preview"
LOGO = OUT.parent / "logo-mark.svg"


def card(key, kicker, title, line, star=None):
    """File name of the picture for these words; draws it if it isn't there yet."""
    stamp = hashlib.sha1(json.dumps([kicker, title, line, 3]).encode()).hexdigest()[:8]
    f = OUT / f"{key}-{stamp}.jpg"
    if not f.exists():
        OUT.mkdir(parents=True, exist_ok=True)
        for old in OUT.glob(f"{key}-*.jpg"):
            old.unlink()
        _draw(f, kicker, title, line, star)
    return f.name


def _molecule(mol):
    """The signature drug as the site's constellation: atoms as stars, bonds as faint lines (heavy atoms, from the real structure)."""
    if not mol:
        return ""
    A = mol["a"]; cx = [sum(a[k] for a in A) / len(A) for k in (1, 2)]
    r = max(max(abs(a[1] - cx[0]), abs(a[2] - cx[1])) for a in A) or 1
    P = [(210 + (a[1] - cx[0]) / r * 180, 210 - (a[2] - cx[1]) / r * 180, a[0]) for a in A]
    lines = "".join(f'<line x1="{P[b[0]][0]:.1f}" y1="{P[b[0]][1]:.1f}" x2="{P[b[1]][0]:.1f}" y2="{P[b[1]][1]:.1f}"/>' for b in mol["b"])
    stars = "".join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{16 if e != "C" else 10}" fill="url(#g)"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{5 if e != "C" else 3.2}" fill="#fff"/>' for x, y, e in P)
    return (f'<svg class="mol" viewBox="0 0 420 420"><defs><radialGradient id="g"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".4" stop-color="#fff" stop-opacity=".14"/>'
            f'<stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><g stroke="#fff" stroke-opacity=".45" stroke-width="2">{lines}</g>{stars}</svg>')


def _draw(f, kicker, title, line, star):
    size = 76 if max(map(len, title.split())) > 11 and len(title) < 26 else 64
    doc = f"""<!doctype html><meta charset="utf-8"><style>
*{{box-sizing:border-box;margin:0}} body{{width:1200px;height:630px;padding:64px 72px;display:flex;flex-direction:column;justify-content:space-between;color:#f3f4f8;font-family:Inter,-apple-system,"Segoe UI",Helvetica,Arial,sans-serif;
background:radial-gradient(700px 560px at 86% 46%,#1c4a8f 0%,#163b74 25%,#112850 50%,#0d1628 76%,transparent 100%),#0b0c12;overflow:hidden;position:relative}}
.top{{display:flex;align-items:center;gap:22px;font-size:36px;font-weight:700}} .top svg{{width:104px;height:68px}}
h1{{font-size:{size}px;line-height:1.06;letter-spacing:-.03em;font-weight:750;text-wrap:balance;max-width:{640 if star else 1000}px}} .k{{color:#7dbbff;font-size:32px;font-weight:650;margin-bottom:18px}}
.l{{font-size:32px;line-height:1.35;color:#c3c7d6;max-width:{640 if star else 960}px;font-weight:500}} .mol{{position:absolute;right:48px;top:105px;width:420px;height:420px}}</style>
<div class="top">{LOGO.read_text()}<span>PA–S Rx</span></div>{_molecule(star)}<div><p class="k">{html.escape(kicker)}</p><h1>{html.escape(title)}</h1></div><p class="l">{html.escape(line)}</p>"""
    with tempfile.TemporaryDirectory() as t:
        src = pathlib.Path(t) / "card.html"; src.write_text(doc)
        js = f"""const pw=(()=>{{try{{return require('playwright')}}catch{{return require('/opt/node22/lib/node_modules/playwright')}}}})();
(async()=>{{const fs=require('fs'),exe=['/opt/pw-browsers/chromium'].find((x)=>fs.existsSync(x));const b=await pw.chromium.launch(exe?{{executablePath:exe}}:{{}});
const p=await b.newPage({{viewport:{{width:1200,height:630}}}});await p.goto({json.dumps(src.as_uri())});await p.screenshot({{path:{json.dumps(str(f))},type:'jpeg',quality:88}});await b.close()}})()"""
        subprocess.run(["node", "-e", js], check=True, timeout=60)
