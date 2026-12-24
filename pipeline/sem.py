"""Which semester this build is for. Each semester has its own sources (work/, inputs/, outputs/), its own place on the
site (docs/<path>) and its own saved-progress namespace in students' browsers; the drug library, the textbook map and the
diagram engines are shared (always in work/). Pick one with DPAS_SEM=pharm1 (or ./run.sh --sem pharm1 ...);
without it, the build is for the current semester named in semesters.json."""
import json
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CFG = json.loads((ROOT / "semesters.json").read_text())
ALL = CFG["semesters"]
ID = os.environ.get("DPAS_SEM") or CFG["current"]
S = next(s for s in ALL if s["id"] == ID)
WORK = ROOT / S["work"]          # this semester's lectures, syllabus, schedule, exams, class stats
INPUTS = ROOT / S["inputs"]      # this semester's original course files (fingerprinted; never edited)
OUTPUTS = ROOT / S["outputs"]
DOCS = ROOT / "docs" / S["path"]  # where this semester's pages go on the site
SHARED = ROOT / "work"           # drug library (drugs.py), diagram engines, textbook map: one copy for every semester
ARCHIVE = S["status"] == "archive"
TO_SITE_ROOT = "../" * S["path"].count("/")  # from this semester's root up to the site root
PRIVATE = bool(S.get("private_slides"))  # the professor's files live in the private repo and nothing taken straight from
#                                          them (slide pictures, speaker notes, slide text) is published or committed here
UNIT = S.get("unit_word", "Unit")        # what the syllabus calls a block of the course ("Unit 3", "Period 3")
TAG = S.get("src_tag", "")               # lecture citations on the shared drug cards carry this in front ("P2 L01 S12")
WEEKLY = UNIT != "Unit"                   # a quiz every week: cramming language stays off the site except in the week of a big exam
FINAL_PREP = S.get("final_prep", True)     # the final-prep pages and the home page's final week (turn on when the final is near)
OTHER_TAGS = [x["src_tag"] for x in ALL if x.get("src_tag") and x is not S]


def wording(text):
    """The site's own copy says "unit"; a semester that runs in periods (weekly quiz, no unit exams) says so instead.
    Only fixed phrases are touched, never lecture facts ("units/kg", "3 units of insulin")."""
    if UNIT == "Unit":
        return text
    u = UNIT.lower()
    text = re.sub(r"\bUnit(?=(?: |&nbsp;)(?:\d|\$\{|'\s*\+|\"\s*\+|\(course order\)|·))", UNIT, text)
    text = re.sub(r"\b(This|this|Every|every|Each|each|a later|A later|current|Current|whole|earlier|later|all|By|by|one|the|same|brand-new|last|Two|two|that|your) unit(s?)\b(?![-_ ]?exam|/|\.\w)",
                  lambda m: f"{m[1]} {u}{m[2]}", text)
    text = re.sub(r"\bunit by unit\b", f"{u} by {u}", text)
    text = re.sub(r"\bby-unit\b", f"by-{u}", text)
    text = re.sub(r"\bunit[- ]exam(s?)\b", lambda m: "quizzes" if m[1] else "quiz", text)
    text = re.sub(r"\bUnits(?=</p>|</a>|<)", UNIT + "s", text)
    text = re.sub(r"\b([Cc])ram([ -])(sheet|row)", lambda m: ("R" if m[1] == "C" else "r") + "eview" + m[2] + m[3], text)
    return text


def lectures_in(src):
    """Lecture IDs of THIS semester cited in a drug-card source: 'P2 L01 S12; L05 S3' -> {'L01'} in Pharm 2, {'L05'} in Pharm 1."""
    out = set()
    for tag, lid in re.findall(r"(?:\b(P\d+) )?\b(L\d\d)\b", src or ""):
        if tag == TAG:
            out.add(lid)
    return out


for d in (WORK, OUTPUTS, *([] if PRIVATE else [INPUTS])):
    d.mkdir(parents=True, exist_ok=True)
