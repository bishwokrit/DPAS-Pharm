"""Still pictures for our own pathway figures (the deck, the PDF and the no-script page need one).

A figure whose image name starts with the semester tag ("P2L01_airway.png") has no slide picture behind it: it is drawn here
from the same "viz" pathway its interactive version uses, so the two always match. Numbered badges show where each drug acts.
  python3 pipeline/draw_pathways.py L01"""
import html
import json
import subprocess
import sys
import textwrap
from pathlib import Path

from sem import TAG, WORK

ROOT = Path(__file__).resolve().parent.parent
COL = {"teal": ("#e3f5f3", "#0f766e"), "blue": ("#e6f0fd", "#1d5fbf"), "amber": ("#fdf1de", "#a35a05"),
       "coral": ("#fdeae6", "#bf3f22"), "sage": ("#ebf4e6", "#47752b"), "deep": ("#eceef2", "#2b3447")}
DRUG = ["#0f766e", "#bf3f22", "#1d5fbf", "#a35a05", "#6d3fb0", "#47752b"]
W, NH = 640, 58
FONT = "font-family=\"Inter, 'Helvetica Neue', Arial, 'DejaVu Sans', sans-serif\""


def text(x, y, lines, size, fill, weight=500, anchor="middle"):
    return "".join(f'<text x="{x}" y="{y + i * size * 1.22:.1f}" {FONT} font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}">{html.escape(l)}</text>'
                   for i, l in enumerate(lines))


def svg(fig):
    v = fig["viz"]
    N = {n["id"]: {**n, "h": max(NH, 26 + 17 * len(n["label"].split("\n")))} for n in v["nodes"]}
    out = []
    ports = {}
    for a, b in v.get("edges", []):
        A, B = N[a], N[b]
        ax, ay, bx, by = A["x"] + A["w"] / 2, A["y"] + A["h"] / 2, B["x"] + B["w"] / 2, B["y"] + B["h"] / 2
        if B["x"] >= A["x"] + A["w"]:  # to the right: leave the side, enter the side
            x1, y1, x2, y2 = A["x"] + A["w"], ay, B["x"] - 3, by
            d = f"M{x1},{y1} C{(x1 + x2) / 2},{y1} {(x1 + x2) / 2},{y2} {x2},{y2}"
        else:  # above or below
            down = by > ay
            x1, y1, x2, y2 = ax, A["y"] + (A["h"] if down else 0), bx, B["y"] - 3 if down else B["y"] + B["h"] + 3
            d = f"M{x1},{y1} C{x1},{(y1 + y2) / 2} {x2},{(y1 + y2) / 2} {x2},{y2}"
        ports[f"{a}>{b}"] = ((x1 + x2) / 2, (y1 + y2) / 2)
        out.append(f'<path d="{d}" fill="none" stroke="#8a93a3" stroke-width="2" marker-end="url(#a)"/>')
    for n in N.values():
        bg, ink = COL.get(n.get("col"), COL["deep"])
        ls = n["label"].split("\n")
        out.append(f'<rect x="{n["x"]}" y="{n["y"]}" width="{n["w"]}" height="{n["h"]}" rx="13" fill="{bg}" stroke="{ink}" stroke-opacity=".45" stroke-width="1.4"/>')
        out.append(text(n["x"] + n["w"] / 2, n["y"] + n["h"] / 2 - (len(ls) - 1) * 8.5 + 4.8, ls, 14, ink, 650))
    used, legend, y = {}, [], v.get("h", 300)
    y = max([y] + [n["y"] + n["h"] for n in N.values()]) + 22
    for i, d in enumerate(v.get("drugs", [])):
        c = DRUG[i % len(DRUG)]
        spots = [d["at"]] if d.get("at") else (d.get("on") or []) + (d.get("less") or [])
        for at in spots:
            k = used.get(at, 0)
            used[at] = k + 1
            if at in ports:
                bx, by = ports[at][0] + k * 23 - 0, ports[at][1]
            else:
                n = N[at]
                bx, by = n["x"] + n["w"] - 12 - k * 23, n["y"]
            out.append(f'<circle cx="{bx}" cy="{by}" r="10.5" fill="{c}" stroke="#fff" stroke-width="2"/>' + text(bx, by + 4.4, [str(i + 1)], 12, "#fff", 700))
        note = textwrap.wrap(d.get("note", ""), 84)
        legend.append(f'<circle cx="22" cy="{y + 2}" r="10.5" fill="{c}"/>' + text(22, y + 6.4, [str(i + 1)], 12, "#fff", 700)
                      + text(42, y + 6.5, [d["label"]], 14, "#1b2230", 700, "start") + text(42, y + 24, note, 12.5, "#4a5364", 450, "start"))
        y += 30 + 15.5 * len(note)
    H = y + 4
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">'
            f'<path d="M0,0L10,5L0,10Z" fill="#8a93a3"/></marker></defs><rect width="{W}" height="{H}" fill="#fff"/>{"".join(out)}{"".join(legend)}</svg>'), H


def main(lid):
    c = json.loads((WORK / lid / "content.json").read_text())
    d = WORK / lid / "figures"
    d.mkdir(exist_ok=True)
    jobs = []
    for cl in c["classes"]:
        for f in cl.get("figures", []):
            if TAG and f["image"].startswith(TAG + lid) and (f.get("viz") or {}).get("type") == "pathway":
                s, h = svg(f)
                src = d / (f["image"].rsplit(".", 1)[0] + ".svg")
                if (d / f["image"]).exists() and src.exists() and src.read_text() == s:
                    continue
                src.write_text(s)
                jobs.append([str(src), str(d / f["image"]), h])
    if not jobs:
        return
    script = f"""
const pw = (() => {{ try {{ return require('playwright'); }} catch {{ return require('/opt/node22/lib/node_modules/playwright'); }} }})();
(async () => {{ const fs = require('fs'), exe = ['/opt/pw-browsers/chromium'].find((x) => fs.existsSync(x));
  const b = await pw.chromium.launch(exe ? {{ executablePath: exe }} : {{}});
  for (const [src, out, h] of {json.dumps(jobs)}) {{
    const p = await b.newPage({{ viewport: {{ width: {W}, height: Math.ceil(h) }}, deviceScaleFactor: 2.5 }});
    await p.setContent('<style>body{{margin:0}}svg{{display:block}}</style>' + fs.readFileSync(src, 'utf8')); await p.screenshot({{ path: out }}); await p.close(); }}
  await b.close(); }})();"""
    subprocess.run(["node", "-e", script], check=True, cwd=ROOT)
    print(f"  drew {len(jobs)} figures")


if __name__ == "__main__":
    main(sys.argv[1])
