"""The home page's centerpiece (weekly courses): each posted period's signature drug as a constellation of its real 3D structure, and the semester laid out
month by month, one bar per class. site_src/assets/home.js turns the constellation and marks the next class."""
import html
import json
import math
from datetime import date

from build_site import DOCS
from sem import WORK, SHARED, UNIT

COLORS = ["#0a84ff", "#ff9f0a", "#5e5ce6", "#bf5af2", "#ff375f", "#1fa8bf", "#34c759", "#e5383b", "#8a6cf0", "#c08a2d", "#ff7a45", "#d6336c", "#12a594"]
BIG = 1.5  # an exam bar, next to a class bar of 1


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
    """A still constellation of the molecule for a card: hairlines and stars, far ones dimmer (same look as home.js and mol3d.js)."""
    ay, ax = best_side(mol)
    cy, sy, cx, sx = math.cos(ay), math.sin(ay), math.cos(ax), math.sin(ax)
    P = []
    for el, x, y, z in mol["a"]:
        x1, z1 = x * cy + z * sy, -x * sy + z * cy
        P.append((el, x1, y * cx - z1 * sx, y * sx + z1 * cx))
    mx, my = ((max(p[i] for p in P) + min(p[i] for p in P)) / 2 for i in (1, 2))
    k = 50 / (max(math.hypot(p[1] - mx, p[2] - my) for p in P) + .6)
    X = lambda p: (50 + (p[1] - mx) * k, 50 - (p[2] - my) * k)
    lo, hi = min(p[3] for p in P), max(p[3] for p in P)
    depth = lambda z: .4 + .6 * (z - lo) / ((hi - lo) or 1)
    bonds = "".join('<path d="M{:.1f} {:.1f}L{:.1f} {:.1f}" stroke-opacity="{:.2f}"/>'.format(*X(P[i]), *X(P[j]), .5 * depth((P[i][3] + P[j][3]) / 2)) for i, j, *_ in mol["b"])
    dots = "".join('<circle cx="{:.1f}" cy="{:.1f}" r="{}" fill-opacity="{:.2f}"/>'.format(*X(p), 1.9 if p[0] == "C" else 3.1, depth(p[3])) for p in sorted(P, key=lambda p: p[3]))
    return f'<svg class="pd-mol" viewBox="-6 -6 112 112" aria-hidden="true"><g stroke="currentColor" stroke-width="1">{bonds}</g><g fill="currentColor">{dots}</g></svg>'


RING = '<svg class="pd-mol pd-ring" viewBox="0 0 104 104" aria-hidden="true"><path d="M52 14 85 33v38L52 90 19 71V33z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>'


def hero(syl, built):
    S = stars(built)
    stops = []
    for i, l in enumerate(syl["lectures"]):
        stops.append({"d": l["date"], "k": str(l["unit"]), "name": syl["units"][str(l["unit"])], "href": f'{l["id"]}/index.html' if l["id"] in built else "syllabus/index.html#schedule",
                      "c": COLORS[i % len(COLORS)], "star": S.get(l["id"]), "ready": l["id"] in built, "tag": f'{UNIT} {l["unit"]}'})
    for e in syl["exams"]:
        if e.get("kind") != "quiz":
            name, _, cover = e["label"].partition(" (")
            stops.append({"d": e["date"], "k": name.split()[-1], "name": name, "href": "syllabus/index.html#schedule", "c": "", "star": None, "ready": False, "tag": cover.rstrip(")"), "big": True})
    stops.sort(key=lambda s: s["d"])
    first = next((s for s in stops if s["star"]), None)
    if not first:
        return ""
    months = []  # [month name, width, bars]: an exam's bar is wider because its name is spelled out
    for i, s in enumerate(stops):
        day = date.fromisoformat(s["d"])
        month, when, big = day.strftime("%B"), day.strftime("%b %-d"), bool(s.get("big"))
        if not months or months[-1][0] != month:
            months.append([month, 0, ""])
        months[-1][1] += BIG if big else 1
        hue = "" if big else f' style="--c:{s["c"]}"'
        label = f'{s["name"] if big else s["tag"] + ": " + s["name"]}, {when}{"" if s["ready"] or big else ", not posted yet"}'
        months[-1][2] += (f'<a class="hs-stop{" big" if big else "" if s["ready"] else " wait"}" href="{s["href"]}" data-d="{s["d"]}"{hue}'
                          f' aria-label="{html.escape(label)}"><b>{s["k"]}</b><em>{when}</em></a>')
    track = "".join(f'<div class="hs-month" style="flex-grow:{w}"><p>{m}</p><div>{bars}</div></div>' for m, w, bars in months)
    data = [{"d": s["d"], "name": s["name"], "tag": s["tag"], "c": s["c"] or "#0a84ff", "big": bool(s.get("big")), **({"star": s["star"]} if s["star"] else {})} for s in stops]
    return (f'<div class="hs-stage" id="hs-stage" style="--c:{first["c"]}"><canvas id="hs-mol" role="img" aria-label="3D structure of {html.escape(first["star"]["drug"])}"></canvas>'
            f'<div class="hs-cap" id="hs-cap" aria-live="polite"></div></div>'
            f'<nav class="hs-track" id="hs-track" aria-label="The semester, month by month"><div class="hs-months">{track}</div></nav>'
            f'<script type="application/json" id="hs-data">{json.dumps({"stops": data}, ensure_ascii=False).replace("</", "<" + chr(92) + "/")}</script>')
