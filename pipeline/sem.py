"""Which semester this build is for. Each semester has its own sources (work/, inputs/, outputs/), its own place on the
site (docs/<path>) and its own saved-progress namespace in students' browsers; the drug library, the textbook map and the
diagram engines are shared (always in work/). Pick one with DPAS_SEM=pharm1 (or ./run.sh --sem pharm1 ...);
without it, the build is for the current semester named in semesters.json."""
import json
import os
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
for d in (WORK, INPUTS, OUTPUTS):
    d.mkdir(parents=True, exist_ok=True)
