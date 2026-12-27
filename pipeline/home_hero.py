"""The home page's centerpiece (weekly courses): each posted period's signature drug as a real 3D molecule, and the semester drawn as a
drug-level curve, one dose per class on its true date. site_src/assets/home.js turns the molecule and marks today."""
import html
import json
import math
from datetime import date

from build_site import DOCS
from sem import WORK, SHARED, UNIT

COLORS = ["#0a84ff", "#ff9f0a", "#5e5ce6", "#bf5af2", "#ff375f", "#1fa8bf", "#34c759", "#e5383b", "#8a6cf0", "#c08a2d", "#ff7a45", "#d6336c", "#12a594"]
ATOM = {"C": "var(--at-c)", "O": "#ff453a", "N": "#3b82f6", "S": "#f5b800", "F": "#30c25a", "Cl": "#30c25a", "Br": "#a5432a", "I": "#8944ab", "P": "#ff8a1f"}
HALF = 7.0  # days: one dose a week with a one-week half-life settles at a steady level after about five doses


def stars(built):
    """{lecture id: signature drug with its structure, class, mechanism and source}. home_stars.json picks the drug; a new lecture falls back to its first drug with a structure."""
    mols, cards = json.loads((SHARED / "mol3d.json").read_text()), {d["name"]: d for d in json.loads((DOCS / "drugs" / "dotd.json").read_text())}
    picks = json.loads((WORK / "home_stars.json").read_text()) if (WORK / "home_stars.json").exists() else {}
    out = {}
    for lid, b in built.items():
        d = cards.get(picks.get(lid)) or next((c for c in cards.values() if c["taught"] == b["date"] and c["name"] in mols), None)
        if d and d["name"] in mols:
            f = d["facts"][0]
            out[lid] = {"drug": d["name"], "cls": d["cls"], "fact": f["text"], "src": f["src"], "mol": {k: mols[d["name"]][k] for k in "ab"}}
    return out


def disc(hexa):
    """The color for a number disc and the ink on it: the brightest version that still reads (contrast 4.5 or better)."""
    rgb = [int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    lum = lambda c: sum(w * (v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for w, v in zip((.2126, .7152, .0722), c))
    if lum(rgb) > .33:
        return hexa, "#1d1d1f"
    k = 1.0
    while 1.05 / (lum([v * k for v in rgb]) + .05) < 4.6:
        k -= .01
    return "#" + "".join(f"{round(v * k * 255):02x}" for v in rgb), "#fff"


def paint(i):
    c = COLORS[i % len(COLORS)]
    return "--c:{};--cd:{};--ct:{}".format(c, *disc(c))


def best_side(mol):
    """The angles that hide the fewest atoms behind each other."""
    def clear(ay, ax):
        P = [(x * math.cos(ay) + z * math.sin(ay), y * math.cos(ax) - (-x * math.sin(ay) + z * math.cos(ay)) * math.sin(ax)) for _, x, y, z in mol["a"]]
        return -sum(max(0, 1.15 - math.dist(P[i], P[j])) for i in range(len(P)) for j in range(i))
    return max(((ay * .2, ax * .2) for ay in range(16) for ax in range(-7, 8)), key=lambda q: clear(*q))


def mol_svg(mol):
    """A still picture of the molecule for a card: shaded balls and sticks, far ones first."""
    ay, ax = best_side(mol)
    cy, sy, cx, sx = math.cos(ay), math.sin(ay), math.cos(ax), math.sin(ax)
    P = []
    for el, x, y, z in mol["a"]:
        x1, z1 = x * cy + z * sy, -x * sy + z * cy
        P.append((el, x1, y * cx - z1 * sx, y * sx + z1 * cx))
    mx, my = ((max(p[i] for p in P) + min(p[i] for p in P)) / 2 for i in (1, 2))
    k = 50 / (max(math.hypot(p[1] - mx, p[2] - my) for p in P) + .6)
    X = lambda p: (50 + (p[1] - mx) * k, 50 - (p[2] - my) * k)
    parts = [((P[i][3] + P[j][3]) / 2 - .3, '<path d="M{:.1f} {:.1f}L{:.1f} {:.1f}"/>'.format(*X(P[i]), *X(P[j]))) for i, j, *_ in mol["b"]]
    for p in P:
        x, y = X(p)
        r = k * (.44 if p[0] == "C" else .52)
        parts.append((p[3], f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{ATOM.get(p[0], "#8e8e93")}"/><circle cx="{x - r * .3:.1f}" cy="{y - r * .34:.1f}" r="{r * .34:.1f}" fill="#fff" fill-opacity=".45"/>'))
    return (f'<svg class="pd-mol" viewBox="-2 -2 104 104" aria-hidden="true"><g stroke="var(--at-b)" stroke-width="{k * .24:.1f}" stroke-linecap="round">'
            + "".join(s for _, s in sorted(parts, key=lambda t: t[0])).replace("<circle", '<circle stroke="none"') + "</g></svg>")


RING = '<svg class="pd-mol pd-ring" viewBox="0 0 104 104" aria-hidden="true"><path d="M52 14 85 33v38L52 90 19 71V33z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>'


def curve(syl):
    """The semester as a drug level over time. Returns (svg, stops); x is the true date, every class is one dose."""
    doses = sorted(date.fromisoformat(l["date"]).toordinal() for l in syl["lectures"])
    big = [e for e in syl["exams"] if e.get("kind") != "quiz"]
    a, z = doses[0], max([doses[-1], *(date.fromisoformat(e["date"]).toordinal() for e in big)])
    lo, hi = a - 1.0, z + 2.4
    ke, ka = math.log(2) / HALF, 7.0
    level = lambda t: sum(math.exp(-ke * (t - d)) - math.exp(-ka * (t - d)) for d in doses if t > d)
    ts = [lo + (hi - lo) * i / 1500 for i in range(1501)]
    top = max(map(level, ts))
    x, y = (lambda t: (t - lo) / (hi - lo) * 100), (lambda t: 100 - level(t) / top * 88)
    line = "M" + "L".join(f"{x(t):.2f} {y(t):.2f}" for t in ts)
    svg = lambda c: f'<svg class="hs-curve {c}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="ar" d="{line}L100 100L0 100Z"/><path class="ln" d="{line}"/></svg>'
    return svg("later") + svg("done"), lambda d, dose: (x(d + (.55 if dose else 0)), y(d + (.55 if dose else 0))), (lo, hi)


def hero(syl, built):
    S = stars(built)
    svg, at, (lo, hi) = curve(syl)
    stops = []
    for i, l in enumerate(syl["lectures"]):
        d = date.fromisoformat(l["date"])
        stops.append({"d": l["date"], "k": str(l["unit"]), "x": at(d.toordinal(), 1), "name": syl["units"][str(l["unit"])], "href": f'{l["id"]}/index.html' if l["id"] in built else "syllabus/index.html#schedule",
                      "c": COLORS[i % len(COLORS)], "paint": paint(i), "star": S.get(l["id"]), "ready": l["id"] in built, "tag": f'{UNIT} {l["unit"]}'})
    for e in syl["exams"]:
        if e.get("kind") != "quiz":
            name, _, cover = e["label"].partition(" (")
            d = date.fromisoformat(e["date"])
            stops.append({"d": e["date"], "k": name.split()[-1][0], "x": at(d.toordinal(), 0), "name": name, "href": "syllabus/index.html#schedule", "c": "", "star": None, "ready": False, "tag": cover.rstrip(")"), "big": name.split()[-1]})
    stops.sort(key=lambda s: s["d"])
    pips = ""
    for i, s in enumerate(stops):
        when = date.fromisoformat(s["d"]).strftime("%b %-d")
        pips += (f'<a class="hs-stop{" big" if s.get("big") else "" if s["ready"] else " wait"}" href="{s["href"]}" data-i="{i}" data-d="{s["d"]}" style="--x:{s["x"][0]:.2f}%;--y:{s["x"][1]:.1f}%{";" + s["paint"] if s["ready"] else ""}"'
                 f' aria-label="{html.escape(s["tag"] + ": " + s["name"] if not s.get("big") else s["name"])}, {when}{"" if s["ready"] or s.get("big") else ", not posted yet"}"><b>{s["k"]}</b><em>{"<i>" + s["big"] + "</i>" if s.get("big") else ""}{when}</em></a>')
    data = [{"d": s["d"], "name": s["name"], "tag": s["tag"], "href": s["href"], "c": s["c"] or "#0a84ff", "big": bool(s.get("big")), **({"star": s["star"]} if s["star"] else {})} for s in stops]
    first = next((s for s in stops if s["star"]), None)
    if not first:
        return ""
    return (f'<div class="hs-stage" id="hs-stage" style="--c:{first["c"]}"><canvas id="hs-mol" role="img" aria-label="3D structure of {html.escape(first["star"]["drug"])}"></canvas>'
            f'<div class="hs-cap" id="hs-cap" aria-live="polite"></div></div>'
            f'<nav class="hs-track" id="hs-track" aria-label="The semester, one dose a week"><div class="hs-plot">{svg}{pips}<span class="hs-today" hidden><i>Today</i></span><p class="hs-note">One dose a week<br>builds to steady state.</p></div></nav>'
            f'<script type="application/json" id="hs-data">{json.dumps({"stops": data, "lo": lo - date(1970, 1, 1).toordinal(), "hi": hi - date(1970, 1, 1).toordinal()}, ensure_ascii=False).replace("</", "<" + chr(92) + "/")}</script>')
