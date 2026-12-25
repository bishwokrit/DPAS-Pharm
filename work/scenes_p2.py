"""Pharmacology 2 scenes: where each diagram happens. Same two shapes as work/scenes.py, keyed "P2 L01":
  ANAT    the figure's own pathway drawn on its anatomy (backdrops: synapse, membrane, airway, brain, autonomic, cell, body…)
  SCENES  a different picture replaces the pathway (a body map of tissues, the nephron)
Every effect comes from the slide or page the drug's note cites; the drawings are illustrative."""

HEP = {"name": "Liver cell", "left": "Blood"}


def T(id, label, organ, rec=""):
    return {"id": id, "label": label, "organ": organ, "rec": rec}


def D(id, label, fx, note, **k):
    return {"id": id, "label": label, "fx": fx, "note": note, **k}


SCENES, ANAT = {}, {}

# ---------------------------------------------------------------- Period 1: pulmonary
ANAT["P2 L01"] = {
    "P2L01_ladders.png": {"bg": "plain", "opts": {"lanes": [[100, "Asthma", 160], [280, "COPD", 160]]}, "h": 380, "noring": True, "verb": "Sits on", "normal": "Two ladders, step by step",
        "pos": {"a1": [90, 90], "a2": [245, 90], "a3": [400, 90], "a4": [555, 90], "c1": [90, 270], "c2": [245, 270], "c3": [400, 270], "c4": [555, 270]},
        "lab": {k: "b" for k in ("a1", "a2", "a3", "a4", "c1", "c2", "c3", "c4")}, "icons": {"a1": "shield", "a2": "clock", "a3": "pill", "a4": "receptor", "c1": "lungs", "c2": "lungs", "c3": "shield", "c4": "enzyme"}, "labels": {"c4": "PDE-4 inhibitor,\nbronchitis type"}, "fix": {i: {"act": "up"} for i in range(4)}},
    "P2L01_airway.png": {"bg": "airway", "h": 400, "pos": {"ach": [60, 70], "m3": [168, 112], "lt": [60, 330], "clt": [168, 288], "b2": [486, 130], "camp": [486, 270], "con": [320, 206]},
        "lab": {"ach": "b", "m3": "r", "lt": "t", "clt": "r", "b2": "r", "camp": "r", "con": "b"}, "fix": {0: {"act": "up"}}},
    "P2L01_steroid.png": {"bg": "cell", "opts": {"name": "Airway cell", "left": "Airway", "leftCls": "lumen", "right": "Airway wall", "rightCls": "tissue", "nuc": [310, 200]},
        "pos": {"trig": [72, 200], "gene": [310, 200], "inf": [555, 80], "hyp": [555, 190], "sx": [555, 310]}, "icons": {"trig": "bug"}, "lab": {"trig": "b", "gene": "t", "inf": "b", "hyp": "b", "sx": "b"}},
    "P2L01_leuko.png": {"bg": "cell", "opts": {"name": "Inflammatory cell", "left": False, "right": "Airway muscle", "rightCls": "tissue"},
        "pos": {"aa": [90, 110], "lox": [220, 210], "lt": [370, 110], "rec": [555, 120], "out": [555, 270]}, "icons": {"out": "lungs"}, "lab": {"aa": "b", "lox": "b", "lt": "b", "rec": "b", "out": "b"}},
    "P2L01_camp.png": {"bg": "cell", "opts": {"name": "Airway muscle or immune cell", "left": False},
        "pos": {"b2": [60, 130], "camp": [240, 190], "pde": [240, 310], "sm": [440, 90], "ic": [440, 250]}, "lab": {"b2": "b", "camp": "t", "pde": "r", "sm": "r", "ic": "r"}, "fix": {0: {"act": "up"}}},
    "P2L01_device.png": {"bg": "plain", "h": 400, "noring": True, "normal": "Start with the patient’s breath",
        "pos": {"pt": [90, 190], "mdi": [290, 50], "dpi": [290, 145], "smi": [290, 240], "neb": [290, 335], "lung": [572, 190]}, "lab": {"pt": "b", "mdi": "r", "dpi": "r", "smi": "r", "neb": "r", "lung": "b"}, "icons": {"pt": "clock", "mdi": "pill", "dpi": "pill", "smi": "drop", "neb": "drop", "lung": "lungs"}},
    "P2L01_biologics.png": {"bg": "gut", "opts": {"lumen": "Airway: allergen, virus, smoke arrive here", "below": "Airway wall"}, "h": 430,
        "pos": {"tslp": [320, 128], "il4": [110, 226], "il5": [330, 226], "ige": [530, 226], "act": [110, 330], "eos": [330, 330], "mast": [530, 330]},
        "lab": {"tslp": "r", "il4": "r", "il5": "r", "ige": "r", "act": "r", "eos": "r", "mast": "r"}},
    "P2L01_tb.png": {"bg": "cell", "opts": {"name": "Tuberculosis bacillus", "left": False, "right": "Infection", "rightCls": "tissue"},
        "pos": {"myc": [80, 100], "ara": [80, 270], "wall": [250, 190], "rna": [380, 80], "acid": [380, 260], "live": [555, 190]},
        "lab": {"myc": "b", "ara": "b", "wall": "b", "rna": "b", "acid": "b", "live": "b"}},
    "P2L01_tbplan.png": {"bg": "plain", "opts": {"lanes": [[100, "Latent", 160], [280, "Active", 160]]}, "h": 380, "noring": True, "normal": "The question, then the plan",
        "pos": {"ask": [80, 190], "lat": [250, 90], "rif": [470, 90], "act": [230, 270], "four": [400, 270], "two": [560, 270]}, "lab": {"ask": "t", "lat": "b", "rif": "b", "act": "b", "four": "b", "two": "b"}, "icons": {"ask": "lungs", "lat": "shield", "rif": "pill", "act": "bug", "four": "pill", "two": "pill"}},
    "P2L01_nicotine.png": {"bg": "brain", "h": 390, "pos": {"cig": [66, 320], "rec": [290, 200], "rew": [220, 100], "quit": [580, 320], "wd": [430, 130]},
        "lab": {"cig": "b", "rec": "r", "rew": "r", "quit": "b", "wd": "b"}, "labels": {"quit": "Quitting:\nnicotine falls"}, "fix": {0: {"act": "up"}, 1: {"act": "up"}}},
    "P2L01_cough.png": {"bg": "body", "opts": {"organs": ["lungs", "stem", "mouth"]}, "organ": {"str": "lungs", "cns": "stem", "cough": "mouth"}, "pos": {"cause": [90, 300]},
        "lab": {"cause": "b", "str": "l", "cns": "r", "cough": "l"}},
}
NEPH = [{"id": "pt", "label": "Proximal tubule", "frac": 0.65, "tr": "Na⁺/HCO₃⁻"}, {"id": "tal", "label": "Thick ascending limb", "frac": 0.25, "tr": "NKCC2"},
        {"id": "dct", "label": "Distal tubule", "frac": 0.07, "tr": "NCC"}, {"id": "cd", "label": "Collecting tubule", "frac": 0.03, "tr": "ENaC · aldosterone"}]
SCENES["P2 L01"] = {"P2L01_nephron.png": {"type": "nephron", "segments": NEPH, "show": ["na", "k"],
    "point": "The further along the tubule a drug works, the less sodium is left to block. Only the last segment lets you keep potassium.",
    "drugs": [{"id": "acz", "label": "Acetazolamide", "seg": "pt", "k": -1, "note": "Blocks bicarbonate reabsorption: metabolic acidosis and potassium wasting. (p. 267; p. 268)"},
              {"id": "furo", "label": "Furosemide", "seg": "tal", "k": -1, "note": "Blocks the Na⁺/K⁺/2Cl⁻ transporter: the most efficacious diuretics. Potassium and magnesium loss, ototoxicity. (p. 269; p. 270; p. 271)"},
              {"id": "hctz", "label": "Hydrochlorothiazide", "seg": "dct", "k": -1, "note": "Blocks the Na⁺/Cl⁻ transporter: hypokalemia and hyponatremia, but calcium is kept. (p. 272)"},
              {"id": "spir", "label": "Spironolactone", "seg": "cd", "k": 1, "note": "Blocks aldosterone in the collecting tubule: spares potassium, so watch for hyperkalemia. (p. 273; p. 275)"}]}}

# ---------------------------------------------------------------- Period 2: autonomic
ANAT["P2 L02"] = {
    "P2L02_map.png": {"bg": "autonomic", "h": 400, "pos": {"cns": [70, 200], "gang": [222, 200], "para": [384, 114], "symp": [384, 286], "mus": [556, 114], "adr": [556, 286]},
        "bend": {"cns>gang": 0, "para>mus": 0, "symp>adr": 0}, "lab": {"cns": "b", "gang": "b", "para": "b", "symp": "t", "mus": "b", "adr": "t"}, "fix": {0: {"act": "up"}, 2: {"act": "up"}}},
    "P2L02_ache.png": {"bg": "synapse", "opts": {"post": "Organ or muscle"}, "h": 440, "pos": {"ach": [270, 222], "enz": [390, 222], "mus": [120, 300], "nic": [510, 300], "sec": [120, 378], "mus2": [510, 378]}, "labels": {"ach": "Acetylcholine", "enz": "Acetylcholin-\nesterase"},
        "lab": {"ach": "l", "enz": "r", "mus": "r", "nic": "l", "sec": "r", "mus2": "l"}},
    "P2L02_bladder.png": {"bg": "bladder", "h": 400, "pos": {"ach": [66, 60], "det": [192, 130], "urge": [66, 250], "ne": [566, 200], "neck": [368, 300], "block": [566, 330]},
        "lab": {"ach": "b", "det": "r", "urge": "b", "ne": "t", "neck": "l", "block": "b"}, "labels": {"neck": "Outlet\ntone"}, "fix": {1: {"act": "up"}}},
    "P2L02_mg.png": {"bg": "synapse", "opts": {"pre": "Motor nerve ending", "cleft": "Junction", "post": "Muscle fiber"}, "h": 430,
        "pos": {"ach": [320, 220], "rec": [320, 298], "str": [320, 376], "imm": [560, 210]}, "labels": {"ach": "Acetylcholine"}, "lab": {"ach": "r", "rec": "r", "str": "r", "imm": "t"}, "fix": {0: {"act": "up"}}},
    "P2L02_alz.png": {"bg": "synapse", "opts": {"pre": "Brain neuron"}, "h": 430, "pos": {"ach": [190, 222], "mem": [190, 302], "glu": [450, 222], "nmda": [450, 302], "sym": [320, 380]}, "icons": {"sym": "brain"},
        "lab": {"ach": "r", "mem": "r", "glu": "r", "nmda": "r", "sym": "r"}, "fix": {0: {"act": "up"}}},
    "P2L02_ana.png": {"bg": "body", "opts": {"organs": ["lungs", "artery", "heart"]}, "organ": {"ves": "artery", "air": "lungs"}, "pos": {"trig": [80, 60], "bp": [560, 300], "br": [80, 300]},
        "lab": {"trig": "b", "ves": "r", "air": "l", "bp": "b", "br": "b"}, "fix": {0: {"act": "up"}, 1: {"act": "up"}, 2: {"act": "up"}}},
    "P2L02_reflex.png": {"bg": "body", "opts": {"organs": ["stem", "heart", "artery"]}, "organ": {"tone": "artery", "vag": "stem", "hr": "heart"}, "pos": {"a1": [570, 50], "bp": [570, 290]},
        "lab": {"a1": "b", "tone": "r", "bp": "b", "vag": "l", "hr": "l"}, "icons": {"vag": "nerve"}, "fix": {0: {"act": "up"}}},
    "P2L02_central.png": {"bg": "body", "opts": {"organs": ["brain", "cord", "heart", "artery"]}, "organ": {"a2": "brain", "out": "cord"}, "pos": {"hr": [80, 300], "bp": [560, 300]},
        "lab": {"a2": "r", "out": "l", "hr": "b", "bp": "b"}, "fix": {0: {"act": "up"}}},
    "P2L02_pheo.png": {"bg": "body", "opts": {"organs": ["adrenal", "heart", "artery", "kidney"]}, "organ": {"tum": "adrenal", "a": "artery", "b": "heart"}, "pos": {"bp": [560, 310], "hr": [80, 60]},
        "icons": {"tum": "gland"}, "lab": {"tum": "l", "a": "r", "b": "r", "bp": "b", "hr": "b"}},
}
SCENES["P2 L02"] = {
    "P2L02_receptors.png": {"type": "tissues", "point": "Learn where each receptor sits and you can predict every drug in this lecture.",
        "tissues": [T("br", "Brain", "brain", "alpha-2"), T("lu", "Airways", "lungs", "beta-2"), T("he", "Heart", "heart", "beta-1"), T("ve", "Blood vessels", "artery", "alpha-1 (some also beta-2)"),
                    T("ki", "Kidney", "kidneyL", "beta-1"), T("ut", "Uterus", "uterus", "beta-2"), T("bl", "Prostate, bladder neck", "prostate", "alpha-1")],
        "drugs": [D("phe", "Phenylephrine", {"ve": ["act", "contract"], "bl": ["act", "contract"]}, "Alpha-1 agonist. Prazosin is the matching antagonist. (S6)"),
                  D("clo", "Clonidine", {"br": ["block", "less sympathetic outflow"]}, "Alpha-2 agonist: less norepinephrine release and less central outflow. (S6)"),
                  D("dob", "Dobutamine", {"he": ["act", "faster, stronger beat"], "ki": ["act", "more renin"]}, "Representative beta-1 agonist. Metoprolol is the matching antagonist. (S6)"),
                  D("alb", "Albuterol", {"lu": ["act", "relax and open"], "ve": ["none", "some vessels relax"], "ut": ["act", "relaxes"]}, "Representative beta-2 agonist. (S6)"),
                  D("pro", "Propranolol", {"he": ["block", "slower, weaker beat"], "ki": ["block", "less renin"], "lu": ["risk", "opening is blocked"]}, "Blocks beta-1 and beta-2: the airway pays for the heart’s benefit. (S6; S40; S41)")]},
    "P2L02_burden.png": {"type": "tissues", "multi": True, "point": "Each drug looks harmless alone. The effects add up in the same organs. Stack them and watch.",
        "tissues": [T("br", "Brain", "brain", "thinking, alertness"), T("ey", "Eyes", "face", "focus"), T("mo", "Mouth", "mouth", "saliva"), T("gu", "Bowel", "gut", "movement"), T("bl", "Bladder", "bladder", "emptying")],
        "drugs": [D("sco", "Scopolamine patch", {"br": ["risk", "confusion"], "ey": ["risk", "blurred vision"], "mo": ["block", "dry"], "bl": ["risk", "retention"]}, "One antimuscarinic: dry mouth, blurred vision, retention, confusion. (S13)", m=1),
                  D("oxy", "Oxybutynin", {"br": ["risk", "cognitive effects"], "mo": ["block", "dry"], "gu": ["risk", "constipation"], "bl": ["block", "calmer; retention"]}, "A bladder medicine counts toward the same total. (S15; S17)", m=1),
                  D("ant", "Antihistamine", {"br": ["risk", "adds to the load"], "gu": ["risk", "adds to the load"], "bl": ["risk", "adds to the load"]}, "Prescription and nonprescription products count together. (S17)", m=1)],
        "combos": [{"ids": ["sco", "oxy", "ant"], "fx": {"br": ["risk", "delirium, falls"], "ey": ["risk", "blurred vision"], "mo": ["risk", "very dry"], "gu": ["risk", "constipation"], "bl": ["risk", "urinary retention"]}}],
        "meter": {"label": "Anticholinergic medicines on board", "text": ["none", "one", "two: effects add up", "three: may emerge gradually"]},
        "steps": [{"label": "Bladder drug alone", "on": ["oxy"]}, {"label": "Add the patch", "on": ["oxy", "sco"]}, {"label": "Add an antihistamine", "on": ["oxy", "sco", "ant"]}]},
    "P2L02_beta.png": {"type": "tissues", "point": "Blocking beta-1 is the benefit. Blocking beta-2 is the price.",
        "tissues": [T("he", "Heart", "heart", "beta-1: rate, force"), T("ki", "Kidney", "kidneyL", "beta-1: renin"), T("lu", "Airways", "lungs", "beta-2: keeps them open")],
        "drugs": [D("met", "Metoprolol", {"he": ["block", "slower, weaker beat"], "ki": ["block", "less renin"], "lu": ["none", "mostly spared"]}, "Preferentially beta-1. (S38; S39)"),
                  D("hi", "Metoprolol, high dose", {"he": ["block", "slower, weaker beat"], "ki": ["block", "less renin"], "lu": ["risk", "selectivity fades: beta-2 hit too"]}, "Selectivity fades as the dose rises. (S39)"),
                  D("pro", "Propranolol", {"he": ["block", "slower, weaker beat"], "ki": ["block", "less renin"], "lu": ["risk", "bronchospasm"]}, "Blocks both: contraindicated in asthma. (S40; S41)"),
                  D("alb", "Albuterol", {"lu": ["act", "opens"]}, "Opens the airway through beta-2; a nonselective beta blocker opposes it. (S6; S41)")]},
}

# ---------------------------------------------------------------- Period 3: sedative-hypnotics and alcohol
ANAT["P2 L03"] = {
    "P2L03_gaba.png": {"bg": "membrane", "h": 390, "opts": {"chan": "chloride channel"}, "pos": {"gaba": [180, 70], "rec": [276, 128], "freq": [150, 284], "dur": [490, 284], "cl": [320, 330]},
        "lab": {"gaba": "r", "rec": "r", "freq": "b", "dur": "b", "cl": "b"}, "fix": {0: {"act": "up"}, 1: {"act": "up"}}},
    "P2L03_ladder.png": {"bg": "steps", "opts": {"n": 5, "axis": "Rising dose →"}, "h": 400, "verb": "Reaches", "noring": True, "normal": "Deeper and deeper",
        "pos": {"anx": [96, 306], "sed": [208, 248], "hyp": [320, 190], "ane": [432, 118], "com": [544, 60]}, "lab": {k: "b" for k in ("anx", "sed", "hyp", "ane", "com")},
        "icons": {k: "brain" for k in ("anx", "sed", "hyp", "ane")} | {"com": "lungs"}, "labels": {"ane": "General\nanesthesia"}, "fix": {i: {"act": "up"} for i in range(3)}},
    "P2L03_bzd.png": {"bg": "cell", "opts": {**HEP, "right": "Urine"}, "h": 390, "pos": {"in": [72, 200], "ox": [230, 100], "act": [390, 100], "conj": [390, 220], "out": [555, 220]},
        "lab": {"in": "b", "ox": "b", "act": "b", "conj": "l", "out": "b"}, "icons": {"in": "pill", "ox": "enzyme", "act": "molecule", "conj": "shield", "out": "drop"}, "normal": "Two routes out of the body", "fix": {0: {"act": "up"}, 1: {"act": "up"}}},
    "P2L03_dep.png": {"bg": "brain", "h": 390, "pos": {"use": [60, 60], "dep": [240, 130], "early": [430, 110], "sev": [330, 205]}, "lab": {"use": "b", "dep": "b", "early": "b", "sev": "r"}, "icons": {"use": "pill", "dep": "brain"},
        "fix": {0: {"act": "up"}, 1: {"act": "up"}}},
    "P2L03_insomnia.png": {"bg": "plain", "opts": {"lanes": [[66, "Falling asleep", 108], [186, "Staying asleep", 108], [306, "High-risk patient", 108]]}, "h": 370, "noring": True, "verb": "Fits", "normal": "Name the problem first",
        "pos": {"on": [150, 60], "on2": [440, 60], "mt": [150, 180], "mt2": [440, 180], "hr": [150, 300], "hr2": [440, 300]}, "lab": {k: "r" for k in ("on", "on2", "mt", "mt2", "hr", "hr2")}, "icons": {"on": "clock", "on2": "pill", "mt": "clock", "mt2": "pill", "hr": "shield", "hr2": "brain"},
        "fix": {i: {"act": "up"} for i in range(4)}},
    "P2L03_sleep.png": {"bg": "brain", "h": 390, "pos": {"orx": [200, 104], "his": [210, 194], "mel": [420, 104], "gab": [420, 194], "wake": [70, 310], "sleep": [580, 310]},
        "icons": {"wake": "effect", "sleep": "clock", "mel": "clock"}, "lab": {"orx": "r", "his": "r", "mel": "r", "gab": "r", "wake": "b", "sleep": "b"}, "fix": {1: {"act": "up"}, 2: {"act": "up"}}},
    "P2L03_etoh.png": {"bg": "cell", "opts": {**HEP, "right": "Body", "rightCls": "tissue"}, "pos": {"eth": [72, 190], "adh": [215, 110], "ald": [310, 220], "aldh": [410, 110], "ace": [555, 90], "sick": [555, 280]},
        "lab": {"eth": "b", "adh": "b", "ald": "b", "aldh": "b", "ace": "b", "sick": "b"}},
    "P2L03_wd.png": {"bg": "steps", "opts": {"n": 3, "axis": "Severity →"}, "h": 410, "noring": True, "normal": "The climb without treatment",
        "pos": {"early": [128, 300], "comp": [320, 200], "del": [505, 104], "ok": [120, 80]}, "lab": {"early": "b", "comp": "b", "del": "b", "ok": "r"}, "icons": {"early": "effect", "comp": "brain", "del": "heart", "ok": "lungs"}},
    "P2L03_aud.png": {"bg": "plain", "opts": {"lanes": [[66, "Drink less", 112], [190, "Stay abstinent", 112], [314, "Supervised", 112]]}, "h": 380, "noring": True, "verb": "Ends at", "normal": "Goal, then safety check, then drug",
        "pos": {"g1": [200, 58], "c1": [380, 58], "d1": [560, 58], "g2": [200, 182], "c2": [380, 182], "d2": [560, 182], "g3": [200, 306], "c3": [380, 306], "d3": [560, 306]},
        "lab": {k: "b" for k in ("g1", "c1", "d1", "g2", "c2", "d2", "g3", "c3", "d3")}, "icons": {"g1": "effect", "g2": "shield", "g3": "cell", "c1": "liver", "c2": "kidney", "c3": "liver", "d1": "pill", "d2": "pill", "d3": "pill"}, "labels": {"g2": "Stay\nabstinent", "c3": "No liver or interaction\nconcern? Informed?"}, "fix": {i: {"act": "up"} for i in range(3)}},
}
SCENES["P2 L03"] = {
    "P2L03_hypbarb.png": {"type": "tissues", "point": "Both work at the GABA-A receptor. Compare how much of the body each one puts at risk.",
        "tissues": [T("br", "Brain", "brain", "GABA-A receptor"), T("lu", "Breathing", "lungs", "respiratory drive"), T("ve", "Blood pressure", "artery", "vessels"), T("li", "Liver enzymes", "liver", "drug metabolism")],
        "drugs": [D("zol", "Zolpidem", {"br": ["act", "sleep; amnesia, complex sleep behaviors"]}, "Short-term insomnia treatment. Stop for good after any complex sleep behavior. (S17; S18)"),
                  D("zoe", "Zolpidem + ethanol", {"br": ["risk", "added toxicity"]}, "Ethanol and other central depressants add toxicity. (S18)"),
                  D("phe", "Phenobarbital", {"br": ["risk", "sedation, up to coma"], "lu": ["risk", "respiratory depression"], "ve": ["risk", "hypotension"], "li": ["act", "potent enzyme induction"]}, "Narrow safety margin. Flumazenil does not reverse it: overdose care is supportive. (S25; S26)"),
                  D("pho", "Phenobarbital + opioid", {"br": ["risk", "coma"], "lu": ["risk", "lethal toxicity adds up"], "ve": ["risk", "hypotension"], "li": ["act", "potent enzyme induction"]}, "Opioids, ethanol and other depressants add lethal toxicity. (S26)")]},
    "P2L03_combo.png": {"type": "tissues", "multi": True, "point": "Most sedative deaths come from combinations. Stack the depressants and watch the airway.",
        "tissues": [T("br", "Brain", "brain", "alertness, judgment"), T("aw", "Upper airway", "mouth", "stays open"), T("lu", "Breathing", "lungs", "respiratory drive"), T("st", "Stomach contents", "stomach", "aspiration risk")],
        "drugs": [D("bzd", "Benzodiazepine", {"br": ["act", "calm, sedated"]}, "Alone: sedation, falls, next-day impairment. Severe respiratory depression is still possible. (S6; S10; S12)", m=1),
                  D("opi", "+ Opioid", {"br": ["risk", "profound sedation"], "aw": ["risk", "obstruction"], "lu": ["risk", "respiratory depression"]}, "Sedative plus opioid: airway obstruction, respiratory depression, overdose death. (S50)", m=1),
                  D("eto", "+ Ethanol", {"br": ["risk", "unpredictable impairment"], "lu": ["risk", "respiratory depression"], "st": ["risk", "aspiration"]}, "Sedative plus ethanol: falls and trauma, aspiration, respiratory depression. (S50)", m=1)],
        "combos": [{"ids": ["bzd", "opi", "eto"], "fx": {"br": ["risk", "profound sedation"], "aw": ["risk", "obstruction"], "lu": ["risk", "respiratory depression, death"], "st": ["risk", "aspiration"]}},
                   {"ids": ["bzd", "opi"], "fx": {"br": ["risk", "profound sedation"]}}, {"ids": ["bzd", "eto"], "fx": {"br": ["risk", "unpredictable impairment"]}},
                   {"ids": ["opi", "eto"], "fx": {"lu": ["risk", "respiratory depression"]}}],
        "meter": {"label": "Depressants on board", "text": ["none", "one", "two: effects stack", "three: effects stack"]},
        "steps": [{"label": "Benzodiazepine alone", "on": ["bzd"]}, {"label": "Add an opioid", "on": ["bzd", "opi"]}, {"label": "Add alcohol", "on": ["bzd", "opi", "eto"]}]},
}

# ---------------------------------------------------------------- Period 4: psychiatric
ANAT["P2 L04"] = {
    "P2L04_synapse.png": {"bg": "synapse", "h": 390, "pos": {"a2": [180, 116], "mao": [320, 70], "sert": [464, 116], "syn": [320, 222], "rec": [320, 326]},
        "lab": {"a2": "b", "mao": "b", "sert": "b", "syn": "r", "rec": "r"}, "icons": {"a2": "receptor", "syn": "molecule"}},
    "P2L04_bms.png": {"bg": "synapse", "h": 400, "pos": {"a2": [170, 110], "net": [320, 100], "sert": [470, 110], "ne": [230, 222], "ser": [420, 222], "mood": [320, 334]},
        "lab": {"a2": "b", "net": "b", "sert": "b", "ne": "l", "ser": "r", "mood": "r"}, "icons": {"a2": "receptor", "ne": "molecule", "mood": "brain"}},
    "P2L04_maoi.png": {"bg": "synapse", "opts": {"post": "Receiving cell"}, "h": 430, "pos": {"mao": [320, 90], "tyr": [60, 80], "ne": [230, 222], "ser": [420, 222], "bp": [180, 350], "ss": [450, 350]},
        "lab": {"mao": "b", "tyr": "b", "ne": "l", "ser": "r", "bp": "r", "ss": "r"}, "icons": {"ne": "molecule", "bp": "vessel"}, "noring": True},
    "P2L04_ssnms.png": {"bg": "plain", "opts": {"lanes": [[100, "Serotonin syndrome", 150], [280, "Neuroleptic malignant syndrome", 150]]}, "h": 380, "noring": True, "verb": "Leads to", "normal": "Shared start, two paths",
        "pos": {"fev": [90, 164], "ss1": [280, 100], "ss2": [500, 100], "nm1": [280, 280], "nm2": [500, 280]}, "lab": {"fev": "t", "ss1": "b", "ss2": "b", "nm1": "b", "nm2": "b"}, "icons": {"fev": "effect", "ss1": "clock", "ss2": "nerve", "nm1": "clock", "nm2": "muscle"}, "fix": {i: {"act": "up"} for i in range(3)}},
    "P2L04_lithium.png": {"bg": "body", "opts": {"organs": ["kidney", "blood", "brain", "stem"]}, "h": 410, "organ": {"kid": "kidney", "lev": "blood", "atx": "stem", "sz": "brain"}, "pos": {"gi": [80, 330]},
        "lab": {"kid": "l", "lev": "r", "gi": "b", "atx": "l", "sz": "r"}},
    "P2L04_dopamine.png": {"bg": "brain", "h": 400, "opts": {"front": False}, "noring": True, "normal": "Four pathways, four results",
        "pos": {"mc": [210, 90], "mc2": [70, 50], "ml": [250, 178], "ml2": [84, 300], "ns": [400, 110], "ns2": [580, 60], "ti": [370, 212], "ti2": [580, 320]},
        "lab": {"mc": "r", "mc2": "b", "ml": "r", "ml2": "b", "ns": "r", "ns2": "b", "ti": "r", "ti2": "b"}, "icons": {"mc": "nerve", "ml": "nerve", "ns": "nerve", "ti": "nerve", "mc2": "brain", "ml2": "shield", "ns2": "muscle", "ti2": "gland"}, "labels": {"ti": "Tubero-\ninfundibular"}},
    "P2L04_eps.png": {"bg": "steps", "opts": {"n": 4, "axis": "Time on the drug →"}, "h": 410, "verb": "Treats", "noring": True, "normal": "In the order they appear",
        "pos": {"dys": [110, 296], "aka": [250, 222], "par": [390, 148], "tar": [530, 74]}, "lab": {k: "b" for k in ("dys", "aka", "par", "tar")},
        "icons": {"dys": "muscle", "aka": "effect", "par": "brain", "tar": "clock"}, "labels": {"dys": "Hours to days:\ndystonia", "aka": "Days to weeks:\nakathisia", "par": "Days to weeks:\nparkinsonism", "tar": "Months to years:\ntardive dyskinesia"}},
    "P2L04_adhd.png": {"bg": "synapse", "h": 390, "opts": {"pre": "Nerve ending", "post": "Brain and body"}, "pos": {"rel": [190, 110], "tr": [450, 110], "ca": [320, 222], "pfc": [170, 326], "sym": [440, 326]},
        "lab": {"rel": "b", "tr": "b", "ca": "r", "pfc": "r", "sym": "r"}, "icons": {"rel": "cell", "ca": "molecule", "pfc": "brain"}, "fix": {1: {"act": "up"}, 3: {"act": "up"}}},
}
SCENES["P2 L04"] = {
    "P2L04_ssri.png": {"type": "tissues", "point": "Serotonin works all over the body, so an antidepressant touches more than mood.",
        "tissues": [T("br", "Brain", "brain", "mood, anxiety"), T("ve", "Blood pressure", "artery", "norepinephrine"), T("he", "Heart rhythm", "heart", "repolarization"), T("gu", "Gut", "gut", "serotonin"), T("bl", "Blood", "blood", "bleeding, sodium")],
        "drugs": [D("ser", "Sertraline (SSRI)", {"br": ["act", "benefit, but delayed"], "gu": ["risk", "gastrointestinal effects"], "bl": ["risk", "bleeding risk, low sodium"]}, "Blocks the serotonin transporter. Sexual dysfunction and activation or insomnia are also common. (S7; S8)"),
                  D("cit", "Citalopram (SSRI)", {"br": ["act", "benefit, but delayed"], "he": ["risk", "repolarization concern (long QT)"], "gu": ["risk", "gastrointestinal effects"], "bl": ["risk", "bleeding risk, low sodium"]}, "The SSRI with cardiac repolarization concerns. (S8)"),
                  D("ven", "Venlafaxine (SNRI)", {"br": ["act", "benefit; hard to stop suddenly"], "ve": ["risk", "pressure goes up"], "gu": ["risk", "nausea"]}, "Blocks serotonin and norepinephrine transporters. Monitor blood pressure; prominent discontinuation symptoms. (S9; S10)"),
                  D("dul", "Duloxetine (SNRI)", {"br": ["act", "mood, plus pain relief"], "ve": ["risk", "pressure goes up"], "gu": ["risk", "nausea"]}, "Useful when pain comes with depression. Consider the liver and kidney. (S9; S10)")]},
    "P2L04_tca.png": {"type": "tissues", "point": "The benefit is in the brain. The harm comes from four other targets.",
        "tissues": [T("br", "Brain", "brain", "serotonin, norepinephrine reuptake"), T("hi", "Alertness, appetite", "hypothal", "histamine H1"), T("he", "Heart", "heart", "sodium channel"), T("ve", "Blood vessels", "artery", "alpha-1"), T("gu", "Mouth, bowel, bladder", "gut", "muscarinic")],
        "drugs": [D("ami", "Amitriptyline", {"br": ["act", "mood, pain, migraine"], "hi": ["block", "sedation, weight gain"], "he": ["risk", "conduction toxicity"], "ve": ["block", "orthostasis"], "gu": ["block", "dry mouth, constipation, retention"]}, "A tertiary amine: the heavier anticholinergic burden. (S11; S12; p. 574)"),
                  D("nor", "Nortriptyline", {"br": ["act", "mood, pain"], "hi": ["block", "sedation, weight gain"], "he": ["risk", "conduction toxicity"], "ve": ["block", "orthostasis"], "gu": ["none", "less anticholinergic burden"]}, "Nortriptyline and desipramine have less anticholinergic burden. (S12; p. 574)"),
                  D("od", "Tricyclic overdose", {"br": ["risk", "seizures, altered mental status"], "he": ["risk", "lethal arrhythmia"], "ve": ["risk", "blood pressure changes"]}, "Less than a week’s supply can kill. Cardiac monitoring, airway support, sodium bicarbonate. (S12; p. 575; p. 576)")]},
    "P2L04_cloz.png": {"type": "tissues", "point": "Five complaints that must never wait on clozapine. Pick one and see what to think of.",
        "tissues": [T("br", "Brain", "brain", "seizure, sedation"), T("he", "Heart muscle", "heart", "myocarditis"), T("gu", "Bowel", "gut", "constipation, ileus"), T("me", "Metabolism", "fat", "weight, glucose, lipids"), T("ma", "Bone marrow", "femur", "neutrophils")],
        "drugs": [D("clz", "Clozapine", {"br": ["risk", "seizure, sedation"], "he": ["risk", "myocarditis, cardiomyopathy"], "gu": ["risk", "severe constipation, ileus"], "me": ["risk", "weight, glucose, lipids rise"], "ma": ["risk", "severe neutropenia"]}, "Uniquely effective in treatment-resistant illness, with the most to monitor. (S46; S47)"),
                  D("fev", "Fever on clozapine", {"ma": ["risk", "check the neutrophil count"]}, "Ask at every visit about fever, infection signs and medication interruptions. (S48)"),
                  D("cp", "Chest pain on clozapine", {"he": ["risk", "think myocarditis"]}, "Chest pain, dyspnea or tachycardia: myocarditis or cardiomyopathy. (S48)"),
                  D("con", "Constipation on clozapine", {"gu": ["risk", "ask about urgent red flags"]}, "Track constipation frequency and urgent bowel red flags. (S48)"),
                  D("smo", "Stops smoking on clozapine", {"br": ["risk", "level climbs"]}, "Tobacco speeds clearance, so the level climbs when a patient quits. (S47; p. 576)")]},
    "P2L04_nonstim.png": {"type": "tissues", "point": "The nonstimulants pull the pulse in opposite directions. That often picks the drug.",
        "tissues": [T("br", "Attention, mood", "brain", "prefrontal network"), T("he", "Heart rate", "heart", "pulse"), T("ve", "Blood pressure", "artery", "vessels"), T("li", "Liver", "liver", "injury warning"), T("st", "Appetite", "stomach", "growth")],
        "drugs": [D("ato", "Atomoxetine", {"br": ["risk", "delayed benefit; suicidal ideation"], "he": ["risk", "goes up"], "ve": ["risk", "goes up"], "li": ["risk", "injury warning"], "st": ["block", "reduced"]}, "Blocks the norepinephrine transporter. 2D6 inhibitors raise exposure. (S54; S55)"),
                  D("vil", "Viloxazine", {"br": ["risk", "suicidal thoughts; somnolence"], "he": ["risk", "goes up"], "st": ["block", "reduced"]}, "Never with an MAO inhibitor or a sensitive 1A2 substrate. (S56; S57)"),
                  D("gua", "Guanfacine or clonidine", {"br": ["act", "stronger prefrontal control; sedation"], "he": ["block", "goes down"], "ve": ["block", "goes down"]}, "Best when tics, sleep or hyperarousal matter. Taper, never stop suddenly. (S58; S59)")]},
    "P2L04_dash.png": {"type": "tissues", "point": "Name the drug, then name the organs to check.",
        "tissues": [T("br", "Mind and movement", "brain", "mood, suicide risk, movement"), T("th", "Thyroid, calcium", "thyroid", "thyroid, parathyroid"), T("he", "Heart, pressure", "heart", "pulse, pressure, rhythm"), T("me", "Metabolic", "fat", "weight, glucose, lipids"), T("ki", "Kidney", "kidneyL", "function, fluid"), T("bl", "Blood counts", "blood", "neutrophils")],
        "drugs": [D("ad", "Antidepressant", {"br": ["risk", "bipolar? suicidal ideation, activation"]}, "Screen for bipolar disorder; watch for serotonin syndrome, activation, suicidal ideation and discontinuation. (S62)"),
                  D("li", "Lithium", {"th": ["risk", "thyroid and calcium"], "ki": ["risk", "kidney, sodium, drug level"], "br": ["risk", "tremor; toxicity signs"]}, "Narrow window: kidney function, fluid, sodium and interacting drugs all move the level. (S30; S62)"),
                  D("ap", "Olanzapine", {"br": ["risk", "movement check"], "me": ["risk", "weight, glucose, lipids"]}, "Greater metabolic burden; movement effects are still checked. (S38; S61)"),
                  D("cl", "Clozapine", {"bl": ["risk", "absolute neutrophil count"], "he": ["risk", "myocarditis signs, pressure"], "me": ["risk", "weight, glucose, lipids"], "br": ["risk", "seizure, sedation"]}, "The most monitoring of any drug in this lecture. (S47; S48)"),
                  D("st", "Stimulant", {"he": ["risk", "pulse, pressure"], "br": ["risk", "sleep, mood, diversion"], "me": ["risk", "appetite and growth"]}, "Cardiovascular, growth, sleep, mood, adherence and diversion. (S61; S62)")]},
}

# ---------------------------------------------------------------- Period 5: seizure and migraine
ANAT["P2 L05"] = {
    "P2L05_targets.png": {"bg": "synapse", "opts": {"pre": "Nerve endings"}, "h": 460, "pos": {"na": [176, 66], "ca": [176, 138], "sv": [320, 96], "gat": [470, 104], "glu": [210, 222], "gaba": [450, 222], "ampa": [210, 306], "gabaa": [450, 306], "fire": [320, 400]},
        "lab": {"na": "l", "ca": "l", "sv": "b", "gat": "r", "glu": "l", "gaba": "r", "ampa": "l", "gabaa": "r", "fire": "b"}, "labels": {"sv": "SV2A on\nthe vesicle"}, "icons": {"glu": "molecule", "gaba": "molecule", "gat": "enzyme", "fire": "nerve", "sv": "cell"}},
    "P2L05_sodium.png": {"bg": "membrane", "opts": {"chan": "sodium channel"}, "h": 400, "pos": {"rest": [120, 104], "open": [320, 104], "inact": [530, 104], "fire": [430, 300], "sz": [190, 300]},
        "lab": {"rest": "t", "open": "t", "inact": "t", "fire": "b", "sz": "b"}, "normal": "The normal cycle", "fix": {0: {"act": "up"}, 1: {"act": "up"}}},
    "P2L05_three.png": {"bg": "brain", "h": 390, "opts": {"front": False}, "pos": {"sv": [190, 104], "ad": [330, 84], "rel": [250, 196], "tt": [450, 150], "foc": [70, 330], "abs": [580, 320]},
        "lab": {"sv": "b", "ad": "r", "rel": "r", "tt": "t", "foc": "b", "abs": "b"}, "icons": {"sv": "cell", "foc": "effect", "abs": "effect"}},
    "P2L05_lamo.png": {"bg": "cell", "opts": {**HEP, "left": "Gut to blood", "right": "Body", "rightCls": "tissue"}, "h": 390, "pos": {"dose": [72, 200], "liv": [240, 200], "lev": [400, 200], "rash": [555, 90], "sz": [555, 290]},
        "lab": {"dose": "b", "liv": "b", "lev": "b", "rash": "b", "sz": "b"}, "icons": {"dose": "pill", "liv": "enzyme"}, "labels": {"liv": "Clearance"}, "noring": True},
    "P2L05_gaba.png": {"bg": "synapse", "opts": {"pre": "Nerve endings"}, "h": 430, "pos": {"glu": [200, 120], "gab": [440, 120], "ampa": [200, 294], "ga": [440, 294], "fire": [320, 374]},
        "lab": {"glu": "b", "gab": "b", "ampa": "l", "ga": "r", "fire": "b"}},
    "P2L05_status.png": {"bg": "steps", "opts": {"n": 4, "axis": "Minutes →"}, "h": 410, "verb": "Used in", "noring": True, "normal": "In this order, without waiting",
        "pos": {"s1": [110, 296], "s2": [250, 222], "s3": [390, 148], "s4": [530, 74]}, "lab": {k: "b" for k in ("s1", "s2", "s3", "s4")}, "icons": {"s1": "lungs", "s2": "receptor", "s3": "drop", "s4": "brain"}, "labels": {"s4": "Anesthesia,\nairway, EEG", "s3": "Longer-acting\ndrug (IV)"}},
    "P2L05_migraine.png": {"bg": "brain", "h": 400, "opts": {"front": False}, "pos": {"tri": [390, 292], "cgrp": [300, 190], "rec": [250, 96], "ves": [450, 110], "pain": [80, 330]},
        "lab": {"tri": "r", "cgrp": "r", "rec": "l", "ves": "b", "pain": "b"}, "icons": {"tri": "nerve", "ves": "vessel", "pain": "effect"}, "bend": {"rec>pain": 0.25}},
    "P2L05_cgrp.png": {"bg": "membrane", "opts": {"out": "Around the meningeal vessel", "in": "Inside the cell", "chan": "CGRP receptor"}, "h": 400, "pos": {"lig": [320, 66], "rec": [320, 190], "sig": [320, 320]},
        "lab": {"lig": "r", "rec": "l", "sig": "r"}, "labels": {"rec": "Receptor"}},
}
SCENES["P2 L05"] = {
    "P2L05_dash.png": {"type": "tissues", "point": "You do not check everything on everyone. The drug tells you where to look.",
        "tissues": [T("br", "Mood, thinking, balance", "brain", "behavior, cognition, falls"), T("ey", "Eyes", "face", "vision"), T("he", "Heart", "heart", "conduction"), T("li", "Liver", "liver", "injury, ammonia"), T("ki", "Kidney", "kidneyL", "dose, stones, bicarbonate"), T("bl", "Blood", "blood", "counts, platelets, sodium"), T("ut", "Pregnancy", "uterus", "fetal risk")],
        "drugs": [D("cbz", "Carbamazepine", {"br": ["risk", "dizziness, ataxia"], "li": ["risk", "liver tests"], "bl": ["risk", "blood counts, sodium"]}, "Also skin and genetic-risk review. Induces its own metabolism. (S13; S34)"),
                  D("lcm", "Lacosamide", {"br": ["risk", "dizziness, ataxia"], "he": ["risk", "conduction slowing"], "li": ["risk", "review function"], "ki": ["risk", "review function"]}, "Review cardiac conduction risk and kidney/liver function. (S15)"),
                  D("lev", "Levetiracetam", {"br": ["risk", "irritability, aggression"], "ki": ["risk", "adjust the dose"]}, "Monitor behavioral and psychiatric effects. (S17)"),
                  D("vpa", "Valproate", {"br": ["risk", "tremor"], "li": ["risk", "liver injury, ammonia"], "bl": ["risk", "low platelets"], "ut": ["risk", "major fetal risk"]}, "Also pancreatitis and weight gain. (S25)"),
                  D("tpm", "Topiramate", {"br": ["risk", "cognitive slowing"], "ey": ["risk", "eye emergency"], "ki": ["risk", "stones, low bicarbonate"], "ut": ["risk", "review reproductive safety"]}, "Also paresthesias and weight loss. (S29)")]},
    "P2L05_triptan.png": {"type": "tissues", "point": "Ask about the heart before a triptan, and about driving before lasmiditan.",
        "tissues": [T("br", "Brain", "brain", "pain signal, alertness"), T("he", "Coronary arteries", "heart", "can go into spasm"), T("ve", "Other vessels", "artery", "tone, pressure"), T("st", "Stomach", "stomach", "tolerability"), T("ut", "Pregnancy", "uterus", "fetal safety")],
        "drugs": [D("sum", "Sumatriptan", {"br": ["act", "less neuropeptide signaling"], "he": ["risk", "rare vasospasm: never in coronary disease"], "ve": ["risk", "avoid in uncontrolled hypertension"]}, "Serotonin 1B and 1D agonist. No other triptan or ergot within 24 hours. (S45; S46)"),
                  D("las", "Lasmiditan", {"br": ["act", "less pain, but sedation: no driving for 8 hours"], "he": ["none", "no vasoconstriction"], "ve": ["none", "no vasoconstriction"]}, "Serotonin 1F agonist. (S47; S48)"),
                  D("dhe", "Dihydroergotamine", {"br": ["act", "selected attacks"], "he": ["risk", "vasospasm, ischemia"], "ve": ["risk", "prolonged vasoconstriction"], "st": ["risk", "nausea"], "ut": ["risk", "avoid"]}, "Strong metabolism inhibitors can cause severe ischemia. (S51; S52)")]},
}
