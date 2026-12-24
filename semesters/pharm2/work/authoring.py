"""Shared helpers for the Pharmacology 2 author files (author_L02.py onward): facts, questions, and the final content.json.
A lecture's slides go in author_<ID>.py, its study-guide extras in guide_<ID>.py, and its textbook facts in textbook_<ID>.py."""
import json

V, M = "vignette", "mechanism"
GENERAL = [
    "Classify representative medications by pharmacologic and therapeutic class and identify key exemplars.",
    "Explain the molecular or receptor target, mechanism of action, and resulting physiologic/therapeutic effect.",
    "Identify the principal clinical indications and situations in which a class is preferred or avoided.",
    "Compare clinically important pharmacokinetic characteristics, routes, dosing considerations, and onset/duration.",
    "Differentiate contraindications and precautions, including important patient-specific risk factors.",
    "Recognize common and serious adverse effects, clinically significant interactions, and high-risk combinations.",
    "Select appropriate baseline and follow-up monitoring, response measures, and reasons for reassessment.",
    "Explain practical patient counseling: administration, adherence, precautions, warning signs, and follow-up.",
]
ALLG = [f"G{i}" for i in range(1, 9)]
DRUG_SECTIONS = ("overview", "prototype", "moa", "indications", "adverse", "contra", "interactions", "pk", "monitoring", "pearls")
CONCEPT_SECTIONS = ("definitions", "how", "clinical", "examples", "traps")


def F(text, src, tb=False):
    return {"text": text, "src": src, **({"tb": True} if tb else {})}


def Q(kind, stem, correct, why_correct, distractors, src, from_slides=None):
    q = {"kind": kind, "stem": stem, "correct": correct, "why_correct": why_correct,
         "distractors": [{"text": t, "why": w} for t, w in distractors], "src": src}
    if from_slides:
        q["from_slides"] = from_slides
    return q


def why(text, src):
    return {"kind": "why", "text": text, "src": src}


def mnemonic(text, src):
    return {"kind": "mnemonic", "text": text, "src": src}


def node(id, label, x, y, w, col, glyph=None):
    return {"id": id, "label": label, "x": x, "y": y, "w": w, "col": col, **({"glyph": glyph} if glyph else {})}


def objectives(period, src="Syllabus; S2"):
    """period: [(id, text)] for the period's own objectives; G1–G8 follow."""
    return ([{"id": i, "src": src, "text": t} for i, t in period]
            + [{"id": f"G{n}", "src": "S2", "text": t} for n, t in enumerate(GENERAL, 1)])


def part(template, objs, sections, figures=(), comparisons=(), hooks=(), high_yield=(), questions=()):
    """sections: {key: [(text, src), …]}; missing ones are added empty."""
    keys = DRUG_SECTIONS if template == "drug_class" else CONCEPT_SECTIONS
    assert set(sections) <= set(keys), set(sections) - set(keys)
    return {"template": template, "objectives": list(objs),
            "sections": {k: [F(t, s) for t, s in sections.get(k, [])] for k in keys},
            "figures": list(figures), "comparisons": list(comparisons), "hooks": list(hooks),
            "high_yield": [F(t, s) for t, s in high_yield], "questions": list(questions)}


def join(a, b):
    """Two thin, related parts taught as one: b's facts, figures, tables and questions follow a's."""
    return {**a, "objectives": list(dict.fromkeys(a["objectives"] + b["objectives"])),
            "sections": {k: a["sections"][k] + b["sections"][k] for k in a["sections"]},
            **{k: a[k] + b[k] for k in ("figures", "comparisons", "hooks", "high_yield", "questions")}}


def write(here, lecture, objs, about, C, order, notebooklm, G, TBK, audit_skip=()):
    """Fold the guide extras and textbook facts into the parts and write content.json."""
    content = {"lecture": lecture, "textbook_status": "included", "objectives": objs, "about": [F(t, s) for t, s in about],
               "classes": [{"name": n, **C[n]} for n in order], "notebooklm": notebooklm, "audit_skip": list(audit_skip)}
    content["guide"] = {"summary": [{"text": t, "src": s} for t, s in G.SUMMARY], "teaser": G.TEASER,
                        "cram": [{"prompt": p, "answer": a, "src": s} for p, a, s in G.CRAM]
                        + [{"prompt": p, "answer": a, "src": s, "tb": True} for p, a, s in getattr(TBK, "CRAM", [])],
                        "discrepancies": [{"text": t, "src": s} for t, s in getattr(TBK, "DISCREPANCIES", [])]}
    by = {cl["name"]: cl for cl in content["classes"]}
    for cl in content["classes"]:
        cl["flows"] = [{"title": t, "steps": st, "src": s} for t, st, s in G.FLOWS.get(cl["name"], [])]
    for n, secs in TBK.ADD.items():
        for key, facts in secs.items():
            by[n]["sections"][key] += [F(t, s, tb=True) for t, s in facts]
    for cl in content["classes"]:  # boxed warnings come first
        if "adverse" in cl["sections"]:
            cl["sections"]["adverse"].sort(key=lambda f: "boxed warning" not in f["text"].lower())
    for n, cfs in getattr(TBK, "CONFLICTS", {}).items():
        by[n].setdefault("conflicts", []).extend(cfs)
    for q in getattr(TBK, "QUESTIONS", []):
        q = dict(q)
        by[q.pop("topic")]["questions"].append({**Q(**q), "tb": True})
    for n, tbls in getattr(TBK, "COMPARISONS", {}).items():
        by[n]["comparisons"].extend(tbls)
    for n, hy in getattr(TBK, "HIGH_YIELD", {}).items():
        by[n]["high_yield"] += [F(t, s, tb=True) for t, s in hy]
    for n, figs in getattr(G, "FIGURES", {}).items():  # extra diagrams kept beside the study-guide extras
        by[n]["figures"] += figs
    for n, hk in getattr(TBK, "HOOKS", {}).items():
        by[n]["hooks"] += hk
    for n, (ch, a, b, reason) in getattr(TBK, "DEEPER", {}).items():
        by[n]["deeper"] = {"chapter": ch, "first": a, "last": b, "why": reason}
    (here / "content.json").write_text(json.dumps(content, indent=1, ensure_ascii=False))
    qs = [q for c in content["classes"] for q in c["questions"]]
    facts = [f for c in content["classes"] for v in c["sections"].values() for f in v]
    lens = [(max(map(len, o)) / max(1, min(map(len, o))), len(q["correct"]) / max(len(d["text"]) for d in q["distractors"]), q["stem"][:60])
            for q in qs for o in [[q["correct"], *[d["text"] for d in q["distractors"]]]] if max(map(len, o)) > 12]
    print(f"{lecture['id']}: {len(order)} parts · {len(qs)} questions ({sum(q['kind'] == V for q in qs) / len(qs):.0%} cases) · {len(facts)} facts "
          f"({sum(bool(f.get('tb')) for f in facts) / len(facts):.0%} textbook-only) · longest bullet {max(len(f['text'].split()) for f in facts)} words")
    for r, c, s in lens:
        if r > 2.2 or c > 1.3:
            print(f"  option lengths: ratio {r:.1f}, correct {c:.1f}: {s}")
