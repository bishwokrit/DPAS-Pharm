"""Physiology scenes: picture-first interactive versions of lecture figures (site_src/assets/scenes.js).
SCENES[lecture][image] replaces that figure's "viz". Notes carry the lecture's facts and citations; the drawings are
illustrative (outside knowledge is used only to design the picture, never to add facts)."""

EMESIS_NOTES = {
    "ond": "Blocks 5-HT3 on gut vagal afferents and in the CTZ — the serotonin released from damaged enterochromaffin cells can't fire the signal. Give before chemo; QT prolongation, constipation, headache. (S30–S31)",
    "meto": "Blocks D2 in the CTZ (less nausea); in the gut, D2 blockade plus 5-HT4 agonism release more acetylcholine — faster gastric emptying. Boxed warning: tardive dyskinesia — avoid beyond 12 weeks. (S36–S37)",
    "pro": "Blocks dopamine (D2) at the chemoreceptor trigger zone. (S30)",
    "apr": "Blocks substance P / neurokinin (NK1) at the CTZ. For chemotherapy, combine classes with different targets: 5-HT3 + NK1 antagonists + dexamethasone. (S30; S32)",
    "mec": "Antihistamine: blocks the histamine/acetylcholine signal from the vestibular system — the motion-sickness pathway. (S30; S33)",
    "sco": "Anticholinergic: blocks the vestibular input. Patch behind the ear at least 4 hours before travel. (S30; S67)",
    "dro": "Synthetic cannabinoid: activates CB1 in the vomiting center and CTZ, reducing neurotransmitter release — a third pathway, for refractory chemotherapy nausea; also stimulates appetite. Dizziness, euphoria/dysphoria, tachycardia. (S38–S39)",
    "bzd": "Benzodiazepines (and cannabinoids) quiet the higher cortical input — anxiety and anticipatory nausea. (S32)",
}

SEESAW_MUCOSA = {
    "type": "seesaw", "title": "Mucosal balance",
    "point": "Ulcers, GERD and gastritis appear when aggressive factors win or defenses fall. Add the factors and drugs — watch the balance tip.",
    "left": {"title": "Aggressive factors", "items": [{"id": "acid", "label": "Gastric acid (HCl)", "w": 2}, {"id": "pep", "label": "Pepsin", "w": 1}]},
    "right": {"title": "Mucosal defense", "items": [{"id": "muc", "label": "Mucus–bicarbonate", "w": 1.5}, {"id": "pg", "label": "Prostaglandins", "w": 1.5}, {"id": "epi", "label": "Epithelial turnover", "w": 1}]},
    "drugs": [
        {"id": "hp", "label": "H. pylori infection", "col": "var(--vz-2)", "side": "L", "add": "H. pylori (ammonia)", "w": 2,
         "note": "H. pylori urease makes ammonia, which injures the mucosa. (S5–S6)"},
        {"id": "nsaid", "label": "NSAID use", "col": "var(--vz-2)", "side": "L", "add": "NSAIDs", "w": 1, "remove": ["pg"],
         "note": "NSAIDs block COX-1 prostaglandins — the prostaglandin weight falls off the defense side. (S5–S6)"},
        {"id": "miso", "label": "Misoprostol", "col": "var(--vz-1)", "side": "R", "add": "Misoprostol (PGE1)", "w": 1.5,
         "note": "A PGE1 analog: puts back the prostaglandin tone NSAIDs remove — used to prevent NSAID ulcers. Contraindicated in pregnancy; diarrhea is common. (S20–S21)"},
        {"id": "suc", "label": "Sucralfate", "col": "var(--vz-1)", "side": "R", "add": "Sucralfate barrier", "w": 1.5,
         "note": "In acid (pH below 4) it polymerizes and binds the ulcer base — a physical shield. Needs acid, so take it on an empty stomach, separated from antacids/PPIs. (S20–S21)"},
        {"id": "ppi", "label": "PPI or H2 blocker", "col": "var(--vz-4)", "scale": [["acid", 0.35]],
         "note": "Less acid on the aggressive side. (S8; S13–S16)"},
    ],
    "verdict": {"left": "Tipped toward injury → GERD, ulcer or gastritis (S6)", "right": "Defenses hold the line.", "even": "Balanced."},
    "steps": [{"label": "NSAID use", "on": ["nsaid"]}, {"label": "NSAID + misoprostol", "on": ["nsaid", "miso"]},
              {"label": "H. pylori + NSAID", "on": ["hp", "nsaid"]}, {"label": "Ulcer: sucralfate + PPI", "on": ["hp", "suc", "ppi"]}],
    "read": "Tap a factor or a drug to put it on the scale.",
}

SCENES = {
    "L05": {
        "S8_1.jpg": {"type": "parietal"},
        "S14_1.jpg": {"type": "parietal", "drugs": [{"id": "fam", "label": "Famotidine"}, {"id": "cim", "label": "Cimetidine"}, {"id": "ppi", "label": "Omeprazole (PPI)"}],
                      "point": "ECL cells release histamine onto the H2 receptor. Block it — but watch what acetylcholine and gastrin still do.",
                      "steps": [{"label": "A meal", "mode": "meal"}, {"label": "Famotidine", "mode": "meal", "on": ["fam"]}, {"label": "Compare: omeprazole", "mode": "meal", "on": ["ppi"]}]},
        "S16_1.jpg": {"type": "parietal", "drugs": [{"id": "ppi", "label": "Omeprazole (PPI)"}, {"id": "fam", "label": "Famotidine"}], "mode": "fast",
                      "point": "A PPI locks only pumps that are switched on. Dose it while fasting, then eat — or before the meal — and compare.",
                      "steps": [{"label": "PPI while fasting", "mode": "fast", "on": ["ppi"]}, {"label": "PPI before a meal", "mode": "meal", "on": ["ppi"]}]},
        "S21_1.jpg": SEESAW_MUCOSA,
        "S24_1.jpg": {"type": "hpylori"},
        "S31_1.jpg": {"type": "emesis", "drugs": ["ond", "mec"], "causes": ["chemo", "motion"], "notes": EMESIS_NOTES,
                      "point": "Chemotherapy damages enterochromaffin cells in the gut; their serotonin fires 5-HT3 receptors on the vagus and in the CTZ, which signal the vomiting center.",
                      "steps": [{"label": "Chemo + ondansetron", "mode": "chemo", "on": ["ond"]}, {"label": "Motion + ondansetron?", "mode": "motion", "on": ["ond"]}],
                      "read": "Drag ondansetron onto the gut or brain."},
        "S32_1.jpg": {"type": "emesis", "drugs": ["ond", "pro", "apr", "mec", "sco", "dro", "bzd"], "notes": EMESIS_NOTES,
                      "steps": [{"label": "Chemo: 5-HT3 + NK1", "mode": "chemo", "on": ["ond", "apr"]}, {"label": "Motion: meclizine", "mode": "motion", "on": ["mec"]}, {"label": "Anticipatory", "mode": "anx", "on": ["bzd"]}],
                      "read": "Pick a cause, then add drugs. Match the drug to the input that's firing."},
        "S33_1.jpg": {"type": "emesis", "drugs": ["ond", "meto", "pro", "apr", "mec", "sco"], "mode": "motion", "causes": ["motion", "chemo"], "notes": EMESIS_NOTES,
                      "point": "Motion sickness is vestibular. Try a chemo drug on it — then the right one.",
                      "steps": [{"label": "Motion + ondansetron", "mode": "motion", "on": ["ond"]}, {"label": "Motion + scopolamine", "mode": "motion", "on": ["sco"]}, {"label": "Chemo: three CTZ blockers", "mode": "chemo", "on": ["ond", "apr", "pro"]}],
                      "read": "Motion sickness: the signal comes from the inner ear."},
        "S37_1.jpg": {"type": "emesis", "drugs": ["meto", "ond"], "causes": ["chemo"], "notes": EMESIS_NOTES,
                      "point": "Metoclopramide does two jobs: blocks D2 in the CTZ (antiemetic) and speeds the stomach (prokinetic). Watch the food in the stomach.",
                      "steps": [{"label": "Metoclopramide", "mode": "chemo", "on": ["meto"]}, {"label": "Add ondansetron", "mode": "chemo", "on": ["meto", "ond"]}],
                      "read": "Drag metoclopramide onto the brain or stomach."},
        "S38_1.jpg": {"type": "emesis", "drugs": ["ond", "apr", "dro"], "causes": ["chemo"], "notes": EMESIS_NOTES,
                      "point": "Cannabinoids work through a third pathway — CB1 in the vomiting center — so they help when standard antiemetics fall short.",
                      "steps": [{"label": "Standard: 5-HT3 + NK1", "mode": "chemo", "on": ["ond", "apr"]}, {"label": "Add dronabinol", "mode": "chemo", "on": ["ond", "apr", "dro"]}],
                      "read": "Start with the standard drugs, then add dronabinol."},
        "S39_1.jpg": {"type": "emesis", "drugs": ["dro", "bzd", "ond"], "causes": ["chemo", "anx"], "notes": EMESIS_NOTES,
                      "point": "Dronabinol or nabilone binds CB1 on neurons in the vomiting center and CTZ, turning down neurotransmitter release.",
                      "steps": [{"label": "Dronabinol", "mode": "chemo", "on": ["dro"]}, {"label": "Anticipatory nausea", "mode": "anx", "on": ["bzd"]}],
                      "read": "Drag dronabinol onto the vomiting center."},
    },
}

# ---------------------------------------------------------------- tissue maps (act = turned on, block = receptor/enzyme blocked, risk = harm)
COX_TISSUES = [{"id": "st", "label": "Stomach", "icon": "stomach", "rec": "COX-1 · mucus, bicarbonate"}, {"id": "pl", "label": "Platelets", "icon": "drop", "rec": "COX-1 · TXA₂ clotting"},
               {"id": "kd", "label": "Kidney", "icon": "kidney", "rec": "prostaglandins · afferent flow"}, {"id": "jt", "label": "Inflamed joint", "icon": "joint", "rec": "COX-2 · pain, swelling"},
               {"id": "vs", "label": "Blood vessel wall", "icon": "vessel", "rec": "COX-2 · PGI₂"}]
COX_DRUGS = [
    {"id": "ns", "label": "Nonselective NSAID", "fx": {"st": ["risk", "ulcer, bleeding"], "pl": ["risk", "less TXA₂ → bleeding"], "kd": ["risk", "↓ renal blood flow → AKI"], "jt": ["block", "less pain, swelling"]},
     "note": "Blocks COX-1 and COX-2: relief in the joint, but GI injury, lower renal blood flow and bleeding risk come with it. (S27; S34–S35)"},
    {"id": "cx", "label": "Celecoxib", "fx": {"st": ["none", "COX-1 spared"], "pl": ["none", "TXA₂ kept"], "kd": ["risk", "renal risk remains"], "jt": ["block", "less pain, swelling"], "vs": ["risk", "PGI₂ falls → CV risk"]},
     "note": "Blocks inflammatory COX-2 and spares COX-1, so the stomach and platelets keep their protection — but PGI₂ falls while TXA₂ is kept (cardiovascular risk), and the kidney is not spared. Contraindicated with sulfonamide allergy. (S29–S30)"},
]
SERM_TISSUES = [{"id": "br", "label": "Breast", "icon": "breast", "rec": "estrogen receptor"}, {"id": "bn", "label": "Bone", "icon": "bone", "rec": "estrogen receptor"}, {"id": "en", "label": "Endometrium", "icon": "uterus", "rec": "estrogen receptor"}]

SCENES["L03"] = {
    "S27_1.jpg": {"type": "tissues", "tissues": COX_TISSUES, "drugs": COX_DRUGS, "point": "COX-1 keeps house (stomach, platelets, kidney); COX-2 is switched on in inflamed tissue. Pick a drug and see every organ it touches.",
                  "base": {"st": "protected", "pl": "clot normally", "kd": "normal flow", "jt": "inflamed", "vs": "PGI₂ made"}},
    "S30_1.jpg": {"type": "tissues", "tissues": COX_TISSUES, "drugs": COX_DRUGS[::-1], "point": "Celecoxib's trade: stomach and platelets spared, cardiovascular risk added.",
                  "base": {"st": "protected", "pl": "clot normally", "kd": "normal flow", "jt": "inflamed", "vs": "PGI₂ made"}},
    "S35_1.jpg": {"type": "tissues", "tissues": COX_TISSUES[:4], "drugs": COX_DRUGS, "point": "Lose prostaglandins and you lose mucosal protection, renal afferent dilation and normal platelet function.",
                  "base": {"st": "protected", "pl": "clot normally", "kd": "normal flow", "jt": "inflamed"}},
    "S44_1.jpg": {"type": "tissues", "point": "Each osteoarthritis option works somewhere different.",
                  "tissues": [{"id": "cns", "label": "Brain & spinal cord", "icon": "brain", "rec": "central COX"}, {"id": "kn", "label": "Knee joint", "icon": "joint", "rec": "COX in synovium, cartilage"}, {"id": "one", "label": "One flaring joint", "icon": "joint", "rec": "local inflammation"}],
                  "base": {"cns": "pain signals", "kn": "painful, swollen", "one": "acute flare"},
                  "drugs": [{"id": "apap", "label": "Acetaminophen", "fx": {"cns": ["act", "analgesia, antipyresis"], "kn": ["none", "little anti-inflammation"]}, "note": "Acts centrally: a reasonable first-line for mild OA pain, but little anti-inflammatory effect in the joint. (S43–S44)"},
                            {"id": "nsaid", "label": "Oral or topical NSAID", "fx": {"kn": ["block", "less prostaglandin, pain, swelling"]}, "note": "Block COX in joint tissue. Topical NSAIDs give effective relief with much lower systemic exposure. (S43–S44)"},
                            {"id": "ia", "label": "Intra-articular steroid", "fx": {"one": ["block", "calms local inflammation"]}, "note": "Short-term relief for a flare in a single joint. (S43–S44)"}]},
}

SCENES["L04"] = {
    "S24_1.jpg": {"type": "tissues", "point": "One question sorts them all: does it act in the CNS, or in the muscle? Dantrolene is the only muscle-side drug.",
                  "tissues": [{"id": "bs", "label": "Brainstem", "icon": "brain", "rec": "descending pathways"}, {"id": "sc", "label": "Spinal cord", "icon": "nerve", "rec": "interneurons (GABA, α2)"},
                              {"id": "nmj", "label": "Neuromuscular junction", "icon": "nerve", "rec": "ACh release"}, {"id": "mf", "label": "Muscle fiber", "icon": "muscle", "rec": "SR Ca²⁺ via RyR1"}],
                  "base": {"bs": "drives tone", "sc": "excites motor neurons", "nmj": "ACh released", "mf": "contracts"},
                  "drugs": [{"id": "bac", "label": "Baclofen", "fx": {"sc": ["block", "GABA-B: less excitation"]}, "note": "GABA-B agonist in the spinal cord: presynaptic inhibition, fewer motor neuron impulses. Spasticity (MS, spinal cord injury); never stop intrathecal abruptly. (S27–S28)"},
                            {"id": "tiz", "label": "Tizanidine", "fx": {"sc": ["block", "α2: less excitatory release"]}, "note": "Central α2 agonist: less excitatory amino acid release. Hypotension, sedation, LFTs; ciprofloxacin/fluvoxamine contraindicated. (S29–S30)"},
                            {"id": "cyc", "label": "Cyclobenzaprine", "fx": {"bs": ["block", "less tonic motor drive"]}, "note": "Acts in the brainstem (5-HT2, descending pathways). Acute local spasm, 2–3 weeks; anticholinergic, Beers list. (S31–S32)"},
                            {"id": "bot", "label": "Botulinum toxin", "fx": {"nmj": ["block", "no ACh release"]}, "note": "Blocks presynaptic acetylcholine release at the neuromuscular junction — focal spasticity or dystonia; local, temporary, repeat injections. (S33)"},
                            {"id": "dan", "label": "Dantrolene", "fx": {"mf": ["block", "RyR1: less Ca²⁺ → relaxes"]}, "note": "Blocks RyR1 in the muscle fiber itself: less Ca²⁺ released. Malignant hyperthermia emergency. (S34–S35; SG U2-R11)"}]},
    "S56_1.jpg": {"type": "seesaw", "title": "Bone remodeling balance",
                  "point": "Osteoclasts chew bone; osteoblasts build it. Osteoporosis = the chewing side wins. Load the drugs and tip it back.",
                  "left": {"title": "Resorption (osteoclasts)", "items": [{"id": "oc", "label": "Osteoclast activity", "w": 2.6}]},
                  "right": {"title": "Formation (osteoblasts)", "items": [{"id": "ob", "label": "Osteoblast activity", "w": 1.6}]},
                  "drugs": [
                      {"id": "gc", "label": "Chronic glucocorticoids", "col": "var(--vz-2)", "side": "L", "add": "Glucocorticoids", "w": 1, "scale": [["ob", 0.6]], "note": "Increase osteoclast-mediated resorption and suppress osteoblast-driven formation — bone loss. (S46; S71)"},
                      {"id": "bp", "label": "Bisphosphonate", "col": "var(--vz-1)", "scale": [["oc", 0.35]], "note": "Osteoclast apoptosis (FPP synthase). First-line; upright 30 min; drug holiday after 3–5 years. (S47–S53)"},
                      {"id": "dmab", "label": "Denosumab", "col": "var(--vz-1)", "scale": [["oc", 0.3]], "note": "RANKL antibody: osteoclasts never form. Stopping causes rebound vertebral fractures. (S54–S55)"},
                      {"id": "ral", "label": "Raloxifene / calcitonin", "col": "var(--vz-4)", "scale": [["oc", 0.7]], "note": "Antiresorptive; raloxifene raises VTE risk, may lower breast cancer risk. (S54–S55)"},
                      {"id": "ter", "label": "Teriparatide / abaloparatide", "col": "var(--vz-5)", "side": "R", "add": "PTH analog (anabolic)", "w": 1.6, "note": "Anabolic PTH analogs stimulate osteoblasts: new bone. 2-year limit, then an antiresorptive. (S54–S55)"},
                      {"id": "rom", "label": "Romosozumab", "col": "var(--vz-5)", "side": "R", "add": "Romosozumab (anabolic)", "w": 1.3, "scale": [["oc", 0.75]], "note": "Sclerostin antibody: builds bone and limits resorption. Boxed warning: MI, stroke, CV death. (S54–S55)"}],
                  "verdict": {"left": "Net bone loss → fracture risk", "right": "Net bone gain → BMD up, fracture risk down (S55)", "even": "Balanced."},
                  "steps": [{"label": "Add a bisphosphonate", "on": ["bp"]}, {"label": "Anabolic first", "on": ["ter"]}, {"label": "On chronic steroids", "on": ["gc"]}],
                  "read": "Load drugs onto the balance."},
}

SCENES["L06"] = {
    "S5_1.jpg": {"type": "colon", "point": "Four routes to the same goal: more water in the stool, faster transit.",
                 "drugs": [{"id": "psy", "label": "Psyllium (bulk)", "fx": "bulk", "note": "Bulk-forming: holds water and expands the stool. Slowest, safest long term; needs fluids; not with obstruction. (S4–S5)"},
                           {"id": "peg", "label": "PEG / lactulose (osmotic)", "fx": "osm", "note": "Osmotic: draws water into the lumen. PEG is first-line for chronic constipation; magnesium laxatives need caution in CKD. (S5)"},
                           {"id": "sen", "label": "Senna / bisacodyl (stimulant)", "fx": "stim", "note": "Stimulant: activates enteric nerves → stronger contractions. Short-term or breakthrough; cramping. (S4–S5)"},
                           {"id": "lin", "label": "Linaclotide / lubiprostone", "fx": "sec", "note": "Secretagogue: the lining secretes chloride and fluid. Chronic constipation, IBS-C; linaclotide diarrhea, lubiprostone nausea. (S4–S5)"}]},
    "S10_1.jpg": {"type": "colon", "point": "Loperamide puts an opioid brake on the gut wall: fewer squeezes, more time to pull water back out.",
                 "drugs": [{"id": "lop", "label": "Loperamide", "fx": "opioid", "note": "Binds mu-opioid receptors on enteric neurons: less acetylcholine, slower peristalsis, firmer stool. P-gp keeps it out of the CNS; very high doses → QT prolongation; not in C. difficile. (S9–S10)"},
                           {"id": "dip", "label": "Diphenoxylate/atropine", "fx": "opioid", "note": "Same opioid brake; Schedule V; the atropine deters misuse. (S9; SG U3-R10)"}]},
}

SCENES["L07"] = {
    "S5_1.jpg": {"type": "axis", "point": "One template for three axes: each level drives the next, and the end hormone switches the top two off.",
                 "axes": [{"id": "thy", "label": "Thyroid", "top": "Hypothalamus", "topH": "TRH", "mid": "Pituitary", "midH": "TSH", "gland": "Thyroid", "glandIcon": "thyroid", "hormone": "T4/T3", "effect": "Metabolism"},
                          {"id": "adr", "label": "Adrenal", "top": "Hypothalamus", "topH": "CRH", "mid": "Pituitary", "midH": "ACTH", "gland": "Adrenal", "glandIcon": "gland", "hormone": "Cortisol", "effect": "Glucocorticoid effects"},
                          {"id": "gon", "label": "Gonadal", "top": "Hypothalamus", "topH": "GnRH", "mid": "Pituitary", "midH": "LH/FSH", "gland": "Ovary", "glandIcon": "uterus", "hormone": "Estrogen/progesterone", "effect": "Ovulation"}],
                 "drugs": [{"id": "lt4", "label": "Levothyroxine", "kind": "exo", "axis": "thy", "note": "Exogenous hormone feeds back → TSH falls. (S12)"},
                           {"id": "pred", "label": "Chronic prednisone", "kind": "exo", "axis": "adr", "note": "Suppresses CRH/ACTH → taper when stopping. (S22)"},
                           {"id": "pill", "label": "Combined pill", "kind": "exo", "axis": "gon", "note": "Suppresses GnRH/FSH/LH — no surge, no ovulation. (Session 2; L08 S4–S5)"}],
                 "read": "Pick an axis, then add its drug."},
    "S9_1.jpg": {"type": "axis", "point": "Prolactin is the odd one: the hypothalamus holds it down with dopamine — a brake, not an accelerator.",
                 "axes": [{"id": "prl", "label": "Prolactin", "top": "Hypothalamus", "topH": "Dopamine", "mid": "Lactotroph", "midH": "Prolactin", "gland": "Blood", "glandIcon": "drop", "hormone": "Prolactin", "effect": "Galactorrhea, infertility", "brake": True}],
                 "drugs": [{"id": "cab", "label": "Cabergoline", "kind": "agonist", "note": "Dopamine agonist: restores the brake → prolactin falls. Twice weekly, better tolerated. (S9)"},
                           {"id": "ap", "label": "Antipsychotic / metoclopramide", "kind": "antag", "note": "Blocks dopamine → the brake comes off → prolactin rises. (S9; S52)"}]},
    "S22_1.jpg": {"type": "axis", "point": "Weeks of prednisone switch the axis off and the adrenal shrinks. Stop suddenly and nothing is left to make cortisol.",
                  "axes": [{"id": "adr", "label": "Adrenal", "top": "Hypothalamus", "topH": "CRH", "mid": "Pituitary", "midH": "ACTH", "gland": "Adrenal", "glandIcon": "gland", "hormone": "Cortisol", "effect": "Glucocorticoid effects"}],
                  "drugs": [{"id": "pred", "label": "Chronic prednisone", "kind": "exo", "note": "Feedback suppresses CRH/ACTH; over weeks the adrenal shrinks. Stopping abruptly → adrenal crisis. (S22)"},
                            {"id": "tap", "label": "Slow taper", "kind": "taper", "note": "The dose falls gradually, giving the axis time to recover. (S22; S28)"}],
                  "steps": [{"label": "Weeks of prednisone", "on": ["pred"]}, {"label": "Stop abruptly", "on": []}, {"label": "Taper instead", "on": ["tap"]}]},
}

SCENES["L08"] = {
    "S4_1.jpg": {"type": "axis", "point": "Estrogen + progestin from the pill switch the HPG axis off: no LH surge, no ovulation.",
                 "axes": [{"id": "gon", "label": "Gonadal", "top": "Hypothalamus", "topH": "GnRH", "mid": "Pituitary", "midH": "FSH/LH", "gland": "Ovary", "glandIcon": "uterus", "hormone": "Estrogen/progestin", "effect": "Ovulation"}],
                 "drugs": [{"id": "coc", "label": "Combined pill", "kind": "exo", "note": "Estrogen + progestin feedback: no surge, no ovulation. (S4–S5)"},
                           {"id": "rif", "label": "Rifampin (inducer)", "kind": "inducer", "note": "Lowers the pill's hormone levels — use backup contraception. (S6; S67)"}],
                 "steps": [{"label": "Combined pill", "on": ["coc"]}, {"label": "Pill + rifampin", "on": ["coc", "rif"]}]},
    "S8_1.jpg": {"type": "tissues", "tissues": SERM_TISSUES, "point": "One estrogen receptor, three tissues — and each SERM is an agonist in some, an antagonist in others.",
                 "base": {"br": "estrogen drives growth", "bn": "estrogen protects", "en": "estrogen proliferates"},
                 "drugs": [{"id": "tam", "label": "Tamoxifen", "fx": {"br": ["block", "blocked"], "bn": ["act", "agonist: protects"], "en": ["risk", "agonist → cancer risk"]}, "note": "Blocks breast; activates bone and endometrium — report abnormal bleeding. (S7–S8)"},
                           {"id": "ral", "label": "Raloxifene", "fx": {"br": ["block", "blocked"], "bn": ["act", "agonist: protects"], "en": ["block", "neutral/blocked"]}, "note": "Blocks breast and endometrium; activates bone. (S7–S8)"}]},
    "S16_1.png": {"type": "nephron", "point": "SGLT2 normally pulls nearly all filtered glucose back in the proximal tubule. Block it and glucose — with water — leaves in the urine.",
                  "segments": [{"id": "pt", "label": "Proximal tubule (SGLT2 here)", "frac": 0.65}, {"id": "tal", "label": "Loop", "frac": 0.25}, {"id": "dct", "label": "Distal tubule", "frac": 0.07}, {"id": "cd", "label": "Collecting duct", "frac": 0.03}],
                  "show": ["glu", "water"], "read": "Glucose (amber) is filtered with sodium (blue); SGLT2 in the proximal tubule pulls nearly all of it back into the blood.", "drugs": [{"id": "emp", "label": "Empagliflozin", "seg": "sglt2", "glu": True, "water": -1, "note": "SGLT2 inhibitor: glucose and water in the urine — glucose, weight and BP fall. Heart failure and CKD benefit; yeast infections, euglycemic DKA. (S16)"}]},
    "S17_1.jpg": {"type": "tissues", "point": "Each glucose-lowering class works in a different organ.",
                  "tissues": [{"id": "b", "label": "Pancreas β-cell", "icon": "pancreas", "rec": "insulin release"}, {"id": "l", "label": "Liver", "icon": "liver", "rec": "glucose output"}, {"id": "m", "label": "Muscle & fat", "icon": "muscle", "rec": "insulin sensitivity"},
                              {"id": "k", "label": "Kidney", "icon": "kidney", "rec": "glucose reabsorption"}, {"id": "g", "label": "Gut", "icon": "gut", "rec": "incretins (GLP-1)"}],
                  "drugs": [{"id": "gli", "label": "Glipizide", "fx": {"b": ["act", "secretagogue: more insulin"]}, "note": "Secretagogue — highest oral hypoglycemia risk. (S14)"},
                            {"id": "met", "label": "Metformin", "fx": {"l": ["block", "↓ gluconeogenesis"]}, "note": "↓ hepatic gluconeogenesis; first line. (S15)"},
                            {"id": "pio", "label": "Pioglitazone", "fx": {"m": ["act", "↑ insulin sensitivity"]}, "note": "↑ insulin sensitivity. (S14)"},
                            {"id": "emp", "label": "Empagliflozin", "fx": {"k": ["block", "glucosuria"]}, "note": "Glucosuria. (S16)"},
                            {"id": "sem", "label": "Semaglutide / sitagliptin", "fx": {"g": ["act", "incretin axis ↑"], "b": ["act", "glucose-dependent insulin"]}, "note": "Incretin axis: glucose-dependent insulin release. (S18–S19)"}]},
}

NEPH4 = [{"id": "pt", "label": "Proximal tubule", "frac": 0.65, "tr": "Na⁺/HCO₃⁻"}, {"id": "tal", "label": "Thick ascending limb", "frac": 0.25, "tr": "NKCC2"},
         {"id": "dct", "label": "Distal tubule", "frac": 0.07, "tr": "NCC"}, {"id": "cd", "label": "Collecting duct", "frac": 0.03, "tr": "ENaC · aldosterone"}]
LOOP = {"id": "furo", "label": "Furosemide (loop)", "seg": "tal", "k": -1, "ca": 1, "note": "Blocks NKCC2 in the thick ascending limb — the most potent class. More Ca²⁺ and Mg²⁺ excreted (useful in hypercalcemia); potassium is lost. (S7; S10–S11; S38)"}
THZ = {"id": "hctz", "label": "Hydrochlorothiazide", "seg": "dct", "k": -1, "ca": -1, "note": "Blocks the Na-Cl cotransporter (NCC) in the distal tubule. Urinary Ca²⁺ falls; loses efficacy at GFR < 30. (S7; S12–S13)"}
KSP = {"id": "spir", "label": "Spironolactone / amiloride", "seg": "cd", "k": 1, "note": "Potassium-sparing: aldosterone receptor block (spironolactone) or ENaC block (amiloride) — hyperkalemia risk. (S7; S17–S18)"}
SCENES["L09"] = {
    "S6_1.png": {"type": "renaldose", "point": "As GFR falls, a renally cleared drug builds up with every dose. Lower the dose or stretch the interval to stay in the window.",
                 "drugs": [{"id": "std", "label": "Usual dose and interval", "note": "Same regimen as normal kidneys: with falling GFR the drug or its active metabolite builds up toward toxicity. Check CrCl before any renally cleared drug. (S6; S8)"},
                           {"id": "dose", "label": "Lower the maintenance dose", "note": "For concentration-dependent drugs; the loading dose is often unchanged. (S6; S8)"},
                           {"id": "int", "label": "Extend the interval", "note": "For long half-life drugs; monitor after each change. (S6)"}],
                 "steps": [{"label": "Severe CKD, usual dose", "mode": "25", "on": ["std"]}, {"label": "Lower the dose", "mode": "25", "on": ["dose"]}, {"label": "Extend the interval", "mode": "25", "on": ["int"]}]},
    "S7_1.jpg": {"type": "nephron", "segments": NEPH4, "point": "Each diuretic class blocks sodium reabsorption at a different stop along the nephron. The further upstream and the bigger the share, the stronger the diuresis.",
                 "drugs": [{"id": "acz", "label": "Acetazolamide", "seg": "pt", "note": "Blocks Na⁺/HCO₃⁻ reabsorption in the proximal tubule; weak diuretic. (S7; S19)"},
                           {"id": "man", "label": "Mannitol", "seg": "pt", "note": "Osmotic; acts throughout, most prominently in the proximal tubule. (S7)"}, LOOP, THZ, KSP]},
    "S11_1.jpg": {"type": "nephron", "segments": NEPH4, "point": "The loop target: NKCC2 in the thick ascending limb carries a quarter of filtered sodium.", "drugs": [LOOP, {"id": "bum", "label": "Bumetanide / torsemide", "seg": "tal", "k": -1, "ca": 1, "note": "Same target; bumetanide ~40× furosemide mg for mg. (S28)"}]},
    "S13_1.png": {"type": "nephron", "segments": NEPH4, "point": "Thiazides block NCC in the distal tubule — and calcium is pulled back in.", "drugs": [THZ, {"id": "chl", "label": "Chlorthalidone", "seg": "dct", "k": -1, "ca": -1, "note": "Same site, longer action (40–60 h). (S24; S31)"}, LOOP]},
    "S18_1.png": {"type": "nephron", "segments": NEPH4, "point": "The collecting duct trades sodium for potassium. Block it and potassium is kept.",
                  "drugs": [{"id": "spi", "label": "Spironolactone", "seg": "cd", "k": 1, "note": "Aldosterone receptor blocker; antiandrogen effects (gynecomastia); hyperkalemia. (S17–S18)"},
                            {"id": "epl", "label": "Eplerenone", "seg": "cd", "k": 1, "note": "Selective; fewer antiandrogen effects; CYP3A4 inhibitors raise levels. (S17; S33)"},
                            {"id": "ami", "label": "Amiloride / triamterene", "seg": "cd", "k": 1, "note": "Block ENaC independent of aldosterone; hyperkalemia. (S17–S18)"}, LOOP], "show": ["na", "k"]},
}

TRIPLE = [{"id": "nsaid", "label": "NSAID", "aff": 0.6, "note": "Constricts the afferent arteriole (less prostaglandin-driven dilation): less blood in. (S23–S24)"},
          {"id": "acei", "label": "Lisinopril or losartan", "eff": 1.55, "note": "Dilates the efferent arteriole: pressure in the glomerulus falls. (S23–S24)"},
          {"id": "diu", "label": "Diuretic", "vol": 0.62, "note": "Volume depletion: less plasma reaching the kidney. (S23–S24)"}]
SCENES["L10"] = {
    "S9_1.png": {"type": "glomerulus", "protein": True, "point": "Angiotensin II squeezes the outflow (efferent) arteriole. Remove it and glomerular pressure falls — less proteinuria, and a small creatinine rise.",
                 "drugs": [{"id": "acei", "label": "Lisinopril or losartan", "eff": 1.55, "note": "Removes the efferent signal: the benefit (less proteinuria) and the creatinine rise (up to ~30%) are the same action. (S8–S9)"},
                           {"id": "dry", "label": "Volume depletion (sick day)", "vol": 0.6, "note": "Hold the ACEi/ARB: pressure can fall too far → AKI. (S8–S9)"}],
                 "steps": [{"label": "Start an ACEi/ARB", "on": ["acei"]}, {"label": "Then a vomiting illness", "on": ["acei", "dry"]}]},
    "S13_1.png": {"type": "tissues", "point": "Calcium channel blockers and beta-blockers lower BP through different organs.",
                  "tissues": [{"id": "art", "label": "Arterioles", "icon": "vessel", "rec": "L-type Ca²⁺ channels"}, {"id": "hrt", "label": "Heart", "icon": "heart", "rec": "rate, contractility"}, {"id": "kid", "label": "Kidney", "icon": "kidney", "rec": "renin release"}],
                  "drugs": [{"id": "aml", "label": "Amlodipine (DHP)", "fx": {"art": ["act", "dilate → afterload ↓"]}, "note": "Arteriolar dilation; peripheral edema. (S12–S13)"},
                            {"id": "dil", "label": "Diltiazem / verapamil", "fx": {"hrt": ["block", "↓ HR, contractility"], "art": ["act", "some dilation"]}, "note": "↓ HR and contractility; avoid with beta-blockers (AV block). (S13)"},
                            {"id": "met", "label": "Metoprolol", "fx": {"hrt": ["block", "↓ HR, contractility"], "kid": ["block", "↓ renin"]}, "note": "↓ HR, contractility and renin. (S12)"}]},
    "S21_1.jpg": {"type": "seesaw", "title": "Oxygen supply vs demand", "point": "Angina = the heart's oxygen demand outruns its supply. Each drug lightens a different weight.",
                  "left": {"title": "O₂ demand", "items": [{"id": "pre", "label": "Preload", "w": 1.3}, {"id": "aft", "label": "Afterload", "w": 1.3}, {"id": "hr", "label": "Heart rate, contractility", "w": 1.4}]},
                  "right": {"title": "O₂ supply", "items": [{"id": "cor", "label": "Coronary flow", "w": 2.6}]},
                  "drugs": [{"id": "nit", "label": "Nitrates", "col": "var(--vz-1)", "scale": [["pre", 0.35]], "note": "Venodilation reduces preload — less O₂ demand. (S19–S21)"},
                            {"id": "aml", "label": "Amlodipine (DHP)", "col": "var(--vz-4)", "scale": [["aft", 0.45]], "note": "Reduces afterload. (S21–S22)"},
                            {"id": "dil", "label": "Diltiazem / verapamil", "col": "var(--vz-3)", "scale": [["hr", 0.5]], "side": "R", "add": "↑ coronary flow", "w": 0.6, "note": "↓ HR/contractility and ↑ coronary flow. (S21–S22)"},
                            {"id": "met", "label": "Metoprolol", "col": "var(--vz-5)", "scale": [["hr", 0.5]], "note": "↓ HR and contractility. (S21)"}],
                  "verdict": {"left": "Demand > supply → angina (S21)", "right": "Supply meets demand.", "even": "Just balanced."}, "read": "Lighten the demand side."},
    "S23_1.jpg": {"type": "glomerulus", "drugs": TRIPLE, "point": "Three hits on glomerular pressure: less in (NSAID), more out (ACEi/ARB), less volume (diuretic). One is fine — all three together cause AKI.",
                  "steps": [{"label": "ACEi alone", "on": ["acei"]}, {"label": "+ diuretic", "on": ["acei", "diu"]}, {"label": "+ NSAID: triple whammy", "on": ["acei", "diu", "nsaid"]}]},
    "S24_1.png": {"type": "glomerulus", "drugs": TRIPLE, "point": "Take one hit away and pressure recovers: stop the OTC NSAID; hold the ACEi/ARB on sick days.",
                  "start": None, "steps": [{"label": "Triple whammy", "on": ["acei", "diu", "nsaid"]}, {"label": "Stop the NSAID", "on": ["acei", "diu"]}]},
    "S26_1.jpg": {"type": "cycle", "point": "Hypertension damages the kidney; the damaged kidney raises blood pressure. A loop that feeds itself.",
                  "nodes": [{"id": "htn", "label": "Hypertension", "icon": "vessel"}, {"id": "inj", "label": "Glomerular injury,\nnephrosclerosis", "icon": "kidney"}, {"id": "ckd", "label": "CKD", "icon": "kidney"}, {"id": "vol", "label": "Volume overload,\nRAAS activation", "icon": "drop"}],
                  "drugs": [{"id": "acei", "label": "ACE inhibitor / ARB", "at": "vol", "note": "Interrupts both directions at once. (S26)"}]},
}

SCENES["L11"] = {
    "S8_1.jpg": {"type": "axis", "point": "Hormonal drugs act at every level of the HPG axis.",
                 "axes": [{"id": "gon", "label": "HPG", "top": "Hypothalamus", "topH": "GnRH", "mid": "Pituitary", "midH": "FSH/LH", "gland": "Gonad", "glandIcon": "uterus", "hormone": "Estrogen/testosterone", "effect": "Tissue receptors"}],
                 "drugs": [{"id": "coc", "label": "Combined pill", "kind": "exo", "note": "Feedback suppression of FSH/LH. (S9)"},
                           {"id": "leu", "label": "Leuprolide (GnRH agonist)", "kind": "gnrh", "note": "Continuous GnRH agonist suppresses FSH/LH; used with antiandrogens in prostate cancer. (S45)"},
                           {"id": "ana", "label": "Anastrozole", "kind": "synth", "note": "Blocks peripheral estrogen synthesis (aromatase). (S14)"},
                           {"id": "tam", "label": "Tamoxifen / bicalutamide", "kind": "receptor", "note": "Receptor-level blockers: hormone still made, but the tissue can't respond. (S11; S16)"}]},
    "S12_1.png": {"type": "tissues", "tissues": SERM_TISSUES, "point": "One estrogen receptor, three tissues: tamoxifen and raloxifene differ at the endometrium.",
                  "base": {"br": "estrogen drives growth", "bn": "estrogen protects", "en": "estrogen proliferates"},
                  "drugs": [{"id": "tam", "label": "Tamoxifen", "fx": {"br": ["block", "blocked"], "bn": ["act", "agonist"], "en": ["risk", "agonist → cancer risk"]}, "note": "Breast blocked; bone and endometrium activated. (S11–S12)"},
                            {"id": "ral", "label": "Raloxifene", "fx": {"br": ["block", "blocked"], "bn": ["act", "agonist"], "en": ["none", "essentially neutral"]}, "note": "Breast blocked; bone activated; endometrium neutral. (S11–S12)"}]},
    "S21_1.jpg": {"type": "cycle", "point": "PCOS feeds itself: high insulin drives ovarian androgens, which worsen insulin resistance.",
                  "nodes": [{"id": "ir", "label": "Insulin resistance,\nhigh insulin", "icon": "pancreas"}, {"id": "and", "label": "Ovarian androgens ↑,\nSHBG ↓", "icon": "uterus"}, {"id": "ft", "label": "Free testosterone ↑:\nhirsutism, anovulation", "icon": "effect"}, {"id": "wr", "label": "Worsens insulin\nresistance", "icon": "fat"}],
                  "drugs": [{"id": "met", "label": "Metformin", "at": "ir", "note": "Lowers insulin → androgens fall; ovulation can return. (S22–S23)"},
                            {"id": "coc", "label": "Combined contraception", "at": "ft", "note": "Direct cycle and hirsutism control. (S22; S25)"},
                            {"id": "spi", "label": "Spironolactone", "at": "ft", "note": "Androgen receptor block for hirsutism/acne. (S15; S24)"}]},
}

GU_TISSUES = [{"id": "m3", "label": "Detrusor", "icon": "bladder", "rec": "M3 · contract (void)"}, {"id": "b3", "label": "Detrusor", "icon": "bladder", "rec": "β3 · relax (store)"},
              {"id": "a1", "label": "Bladder neck, prostate", "icon": "prostate", "rec": "α1 · close the outlet"}, {"id": "ves", "label": "Blood vessels", "icon": "vessel", "rec": "α1, NO-cGMP · tone"}]
SCENES["L12"] = {
    "S4_1.jpg": {"type": "tissues", "tissues": GU_TISSUES[:3], "point": "Three nerve supplies, three receptors, three drug classes.",
                 "base": {"m3": "contracts to void", "b3": "relaxes to store", "a1": "outlet closed"},
                 "drugs": [{"id": "oxy", "label": "Oxybutynin", "fx": {"m3": ["block", "fewer contractions"]}, "note": "Blocks M3 — overactive bladder. (S13)"},
                           {"id": "mir", "label": "Mirabegron", "fx": {"b3": ["act", "more relaxation"]}, "note": "Stimulates beta3 — overactive bladder. (S15)"},
                           {"id": "tam", "label": "Tamsulosin", "fx": {"a1": ["block", "outlet opens"]}, "note": "Blocks alpha1 — BPH. (S21)"}]},
    "S14_1.png": {"type": "tissues", "point": "Antimuscarinics calm the bladder — and block muscarinic receptors everywhere else too.",
                  "tissues": [{"id": "bl", "label": "Bladder", "icon": "bladder", "rec": "M3"}, {"id": "br", "label": "Brain", "icon": "brain", "rec": "muscarinic"}, {"id": "mo", "label": "Mouth, gut", "icon": "gut", "rec": "muscarinic"}],
                  "base": {"bl": "urgency", "br": "clear", "mo": "normal"},
                  "drugs": [{"id": "oxy", "label": "Oxybutynin", "fx": {"bl": ["block", "fewer contractions"], "br": ["risk", "confusion"], "mo": ["risk", "dry mouth, constipation"]}, "note": "Highest CNS burden — confusion in older adults. (S13–S14)"},
                            {"id": "mir", "label": "Mirabegron", "fx": {"bl": ["act", "relaxes (β3)"], "br": ["none", "no anticholinergic burden"], "mo": ["none", "unaffected"]}, "note": "Same goal through beta3, no anticholinergic burden. (S14–S15)"}]},
    "S22_1.jpg": {"type": "tissues", "tissues": [GU_TISSUES[2], GU_TISSUES[3]], "point": "Alpha1 receptors sit in the prostate and in blood vessels. Uroselective agents spare the vessels more.",
                  "base": {"a1": "outflow narrowed", "ves": "normal tone"},
                  "drugs": [{"id": "tam", "label": "Tamsulosin / silodosin", "fx": {"a1": ["block", "outflow opens"], "ves": ["none", "less BP effect"]}, "note": "Uroselective; less BP effect. (S21)"},
                            {"id": "dox", "label": "Doxazosin / terazosin", "fx": {"a1": ["block", "outflow opens"], "ves": ["risk", "BP falls — first-dose effect"]}, "note": "Also lower BP — first-dose effect. (S21)"}]},
    "S34_1.jpg": {"type": "tissues", "multi": True, "point": "The same receptor families run the bladder, prostate, penis and blood vessels — which is why GU drugs have cardiovascular effects.",
                  "tissues": [GU_TISSUES[0], GU_TISSUES[2], {"id": "cc", "label": "Corpus cavernosum", "icon": "vessel", "rec": "NO → cGMP"}, GU_TISSUES[3]],
                  "base": {"m3": "contracts", "a1": "outlet closed", "cc": "cGMP broken down by PDE5", "ves": "normal tone"},
                  "drugs": [{"id": "oxy", "label": "Oxybutynin", "fx": {"m3": ["block", "M3 blocked + body-wide burden"]}, "note": "Blocks M3 — and muscarinic receptors body-wide: anticholinergic burden. (S14)"},
                            {"id": "tam", "label": "Tamsulosin", "fx": {"a1": ["block", "outlet opens"], "ves": ["risk", "orthostatic hypotension"]}, "note": "Blocks alpha1 — vessels too: orthostatic hypotension, first-dose effect. (S22; S34)"},
                            {"id": "sil", "label": "Sildenafil", "fx": {"cc": ["act", "cGMP kept → erection"], "ves": ["act", "dilation"]}, "note": "Keeps cGMP high — with a nitrate, profound hypotension. (S29; S34)"},
                            {"id": "ntg", "label": "Nitroglycerin", "fx": {"ves": ["act", "NO/cGMP ↑, dilation"]}, "note": "Raises NO/cGMP systemically — never with a PDE5 inhibitor: together they cause life-threatening hypotension. (S29)"}],
                  "combos": [{"ids": ["sil", "ntg"], "fx": {"ves": ["risk", "profound hypotension"]}}],
                  "steps": [{"label": "Sildenafil", "on": ["sil"]}, {"label": "Sildenafil + nitrate", "on": ["sil", "ntg"]}]},
}


# ---------------------------------------------------------------------------------------------------------------------
# ANAT: labelled pathways redrawn on the anatomy where they happen (site_src/assets/scenes.js V.anat). The steps, drugs
# and notes still come from each lecture's figure (slide-cited); this only places them: bg = backdrop, pos = [x, y] in a
# 640-wide picture, organ = body-map organ, lab = label side, labels = shorter label text, fix = drug corrections by index.
HEP = {"name": "Hepatocyte (liver cell)", "left": "Blood (sinusoid)"}
ANAT = {
    "L03": {
        "S7_1.jpg": {"bg": "nerve", "pos": {"inj": [90, 300], "med": [210, 96], "sens": [340, 190], "pain": [560, 250]},
                     "lab": {"inj": "r", "med": "r", "sens": "b", "pain": "b"}, "labels": {"med": "PGE₂ · bradykinin\nhistamine · cytokines", "sens": "Nociceptor\nsensitized"}},
        "S9_1.jpg": {"bg": "cell", "opts": {"name": "Injured / inflamed cell", "left": "Tissue", "leftCls": "tissue", "right": "Tissue", "rightCls": "tissue", "nuc": [340, 262]},
                     "pos": {"pl": [150, 110], "aa": [240, 200], "cox": [350, 110], "pg": [440, 210], "out": [555, 120]},
                     "lab": {"pl": "r", "aa": "b", "cox": "t", "pg": "b", "out": "b"}, "labels": {"pl": "Membrane\nphospholipids", "out": "Pain,\ninflammation,\nfever"}},
        "S25_1.jpg": {"bg": "cell", "opts": {"name": "Inflamed cell / platelet", "left": "Tissue", "leftCls": "tissue", "right": "Effects", "rightCls": "tissue"},
                      "pos": {"pl": [150, 110], "aa": [240, 210], "cox": [350, 130], "pg": [555, 100], "tx": [555, 280]},
                      "lab": {"pl": "r", "aa": "b", "cox": "t", "pg": "b", "tx": "t"}, "labels": {"pl": "Membrane\nphospholipids", "pg": "Prostaglandins\n→ pain, fever", "tx": "TXA₂ →\nplatelet clotting"}},
        "S16_1.jpg": {"bg": "cell", "opts": {**HEP, "right": "Urine (excreted)", "nuc": [390, 190]},
                      "pos": {"apap": [150, 190], "conj": [300, 80], "cyp": [290, 300], "napqi": [450, 300], "out": [555, 80]},
                      "lab": {"apap": "r", "conj": "b", "cyp": "t", "napqi": "t", "out": "b"},
                      "labels": {"apap": "Acetaminophen", "conj": "Glucuronidation +\nsulfation (~90%)", "cyp": "CYP2E1 oxidation\n(~5–10%)", "napqi": "NAPQI (toxic)\n→ glutathione", "out": "Safe urinary\nexcretion"},
                      "fix": {1: {"off": [], "less": [], "more": ["cyp", "napqi"]}}},
        "S17_1.jpg": {"bg": "cell", "opts": {**HEP, "right": "Liver lobule"},
                      "pos": {"sat": [200, 80], "shunt": [220, 200], "gsh": [330, 300], "bind": [430, 190], "nec": [555, 110], "nac": [70, 300]},
                      "lab": {"sat": "r", "shunt": "r", "gsh": "r", "bind": "t", "nec": "b", "nac": "t"},
                      "labels": {"sat": "Overdose: conjugation\nsaturated", "shunt": "More drug →\nCYP2E1", "gsh": "More NAPQI;\nglutathione depleted", "bind": "NAPQI binds\ncell proteins", "nec": "Centrilobular\nnecrosis", "nac": "NAC refills\nglutathione"}},
        "S42_1.jpg": {"bg": "joint", "pos": {"o1": [250, 70], "o2": [250, 168], "o3": [212, 246], "r1": [560, 90], "r2": [470, 200], "r3": [420, 296]},
                      "lab": {"o1": "r", "o2": "l", "o3": "l", "r1": "b", "r2": "r", "r3": "r"},
                      "labels": {"o1": "OA: load\nand wear", "o2": "Cartilage\ndegradation", "o3": "Remodeling,\nosteophytes", "r1": "RA: immune\nactivation", "r2": "Synovitis\n+ pannus", "r3": "TNF-α, IL-6\n→ erosion"},
                      "fix": {0: {"at": None, "off": [], "less": []}, 1: {"less": []}, 2: {"less": []}}},
        "S48_1.png": {"bg": "cell", "opts": {"name": "Activated immune cell (synovium)", "left": "Blood", "right": "Joint", "rightCls": "tissue"},
                      "pos": {"mtx": [230, 100], "hcq": [230, 280], "lef": [390, 190], "ssz": [555, 190]},
                      "lab": {"mtx": "r", "hcq": "r", "lef": "b", "ssz": "b"},
                      "labels": {"mtx": "DHFR (folate)\n→ cell growth", "hcq": "Lysosome / TLR\n→ antigen signaling", "lef": "DHODH →\nT-cell growth", "ssz": "Cytokines,\nprostaglandins"}},
        "S50_1.jpg": {"bg": "cell", "opts": {"name": "Dividing immune cell", "left": "Blood", "right": "Inflamed tissue", "rightCls": "tissue", "nuc": [380, 280]},
                      "pos": {"dhf": [200, 100], "dhfr": [320, 170], "thf": [380, 280], "ado": [555, 110]},
                      "lab": {"dhf": "r", "dhfr": "r", "thf": "l", "ado": "b"},
                      "labels": {"dhf": "Dihydrofolate\n(DHF)", "dhfr": "DHFR enzyme", "thf": "THF →\nDNA synthesis", "ado": "Low dose:\nadenosine →\nanti-inflammatory"}},
        "S53_1.jpg": {"bg": "joint", "pos": {"t": [540, 90], "b": [540, 300], "cyt": [450, 200], "syn": [300, 186]},
                      "lab": {"t": "b", "b": "t", "cyt": "l", "syn": "t"}, "labels": {"t": "T-cell\nactivation", "b": "B cells", "cyt": "TNF-α,\nIL-6", "syn": "Synovitis,\njoint destruction"}},
        "S52_1.jpg": {"bg": "joint", "pos": {"t": [545, 70], "b": [545, 310], "tnf": [470, 150], "il6": [470, 240], "j": [300, 186]},
                      "lab": {"t": "l", "b": "l", "tnf": "r", "il6": "r", "j": "t"},
                      "labels": {"t": "T cell (CD28)", "b": "B cell (CD20)", "tnf": "TNF-α", "il6": "IL-6\nreceptor", "j": "Synovitis,\njoint damage"}},
    },
    "L04": {
        "S6_1.jpg": {"bg": "body", "opts": {"organs": ["liver", "kidney", "kidneyL", "toe"]},
                     "organ": {"pur": "liver", "ren": "kidney", "msu": "toe"}, "pos": {"xan": [235, 215], "ua": [450, 240], "inf": [440, 330]},
                     "lab": {"pur": "l", "xan": "l", "ua": "r", "ren": "r", "msu": "l", "inf": "r"},
                     "labels": {"pur": "Purine\nmetabolism", "ua": "Uric acid\n(blood)", "ren": "Renal\nexcretion", "msu": "MSU crystals\n(big toe)", "inf": "Joint inflammation\n(neutrophils)"},
                     "fix": {1: {"more": ["ren"]}, 2: {"off": ["ua", "msu"]}}},
        "S43_1.jpg": {"bg": "body", "opts": {"organs": ["parathyroid", "femur", "kidney", "gut"]},
                      "organ": {"pth": "parathyroid", "bone": "femur", "kid": "kidney", "gut": "gut"}, "pos": {"low": [450, 70], "up": [455, 300]},
                      "lab": {"low": "r", "pth": "l", "bone": "l", "kid": "r", "gut": "l", "up": "r"},
                      "labels": {"low": "↓ Serum calcium", "pth": "Parathyroid\nreleases PTH", "bone": "Bone ↑\nresorption", "kid": "Kidney ↑\nreabsorption", "gut": "Gut ↑\nabsorption", "up": "↑ Serum calcium"}},
    },
    "L06": {
        "S17_1.jpg": {"bg": "gut", "opts": {"lumen": "Colon lumen"}, "pos": {"s": [110, 55], "az": [330, 55], "asa": [470, 130], "out": [470, 270]},
                      "lab": {"s": "r", "az": "r", "asa": "r", "out": "r"}, "labels": {"s": "Sulfasalazine\nreaches colon", "az": "Bacteria cleave\nazo bond", "asa": "5-ASA on\nmucosa"}},
        "S19_1.jpg": {"bg": "cell", "opts": {"name": "Lymphocyte (T / B cell)", "left": "Blood", "right": "Immune response", "rightCls": "tissue", "nuc": [380, 260]},
                      "pos": {"aza": [70, 120], "mp": [230, 120], "tg": [380, 260], "ly": [555, 190]},
                      "lab": {"aza": "b", "mp": "r", "tg": "t", "ly": "b"}, "labels": {"tg": "Thioguanine\nnucleotides → DNA", "ly": "Fewer T and\nB cells"},
                      "fix": {0: {"more": ["tg", "ly"]}, 1: {"more": ["tg", "ly"]}}},
        "S21_1.jpg": {"bg": "gut", "pos": {"inf": [330, 130], "il": [190, 236], "jak": [330, 262], "tnf": [470, 222], "home": [100, 340]},
                      "lab": {"inf": "t", "il": "b", "jak": "b", "tnf": "r", "home": "t"},
                      "labels": {"il": "IL-12 / IL-23", "jak": "JAK signaling\n(inside cell)", "home": "Leukocyte gut-homing\n(α4β7)", "inf": "Mucosal inflammation"}},
        "S33_1.png": {"bg": "body", "opts": {"organs": ["stomach", "gut", "ileum"]},
                      "organ": {"food": "mouth", "acid": "stomach", "il": "ileum"}, "pos": {"if": [450, 326]},
                      "lab": {"food": "r", "acid": "r", "if": "r", "il": "l"},
                      "labels": {"food": "B12 bound to\nfood protein", "acid": "Acid + pepsin\nrelease B12", "if": "Binds intrinsic\nfactor", "il": "Terminal ileum\nabsorbs"}},
        "S34_1.jpg": {"bg": "cell", "opts": {**HEP, "right": "Blood (clotting)"},
                      "pos": {"w": [70, 190], "cyp": [260, 100], "vk": [300, 290], "inr": [555, 190]},
                      "lab": {"w": "b", "cyp": "r", "vk": "r", "inr": "b"}, "labels": {"cyp": "CYP3A4\nmetabolism", "vk": "Clotting-factor\nsynthesis (vit K)", "inr": "INR /\nanticoagulation"}},
        "S35_1.png": {"bg": "cell", "opts": {**HEP, "right": "Blood (clotting)"},
                      "pos": {"red": [250, 200], "car": [400, 110], "clot": [555, 200]},
                      "lab": {"red": "b", "car": "r", "clot": "b"}, "labels": {"red": "Reduced vitamin K\n(VKORC1 recycles)", "car": "Carboxylates\nII, VII, IX, X", "clot": "Active clotting\nfactors"}},
    },
    "L07": {
        "S7_1.jpg": {"bg": "body", "opts": {"organs": ["pituitary", "liver"]}, "organ": {"gh": "pituitary", "rec": "liver"}, "pos": {"igf": [440, 200], "acro": [440, 310]},
                     "lab": {"gh": "r", "rec": "l", "igf": "r", "acro": "r"}, "labels": {"gh": "Somatotroph\nreleases GH", "rec": "GH receptor\n(liver)", "acro": "Acromegaly\n(hands, jaw, organs)"}},
        "S10_1.jpg": {"bg": "cell", "opts": {"name": "Collecting duct principal cell", "left": "Blood (interstitium)", "right": "Urine (lumen)"},
                      "pos": {"adh": [150, 120], "aqp": [470, 140], "w": [300, 270], "na": [72, 300]},
                      "lab": {"adh": "r", "aqp": "l", "w": "b", "na": "t"}, "labels": {"adh": "ADH binds V2\n(blood side)", "aqp": "Aquaporin-2\ninserted (urine side)"}},
        "S13_1.jpg": {"bg": "body", "opts": {"organs": ["stomach", "gut", "liver", "pituitary"]}, "organ": {"tab": "stomach", "abs": "gut", "t3": "liver", "tsh": "pituitary"},
                      "lab": {"tab": "r", "abs": "l", "t3": "l", "tsh": "r"}, "labels": {"tab": "Tablet,\nempty stomach", "abs": "Small-bowel\nabsorption", "t3": "T4 → T3\nin tissues", "tsh": "TSH falls\nto target"}},
        "S14_1.jpg": {"bg": "cell", "opts": {"name": "Thyroid follicular cell", "left": "Blood", "right": "Colloid (lumen)"},
                      "pos": {"trap": [150, 110], "org": [470, 170], "rel": [150, 280], "conv": [70, 190]},
                      "lab": {"trap": "r", "org": "l", "rel": "r", "conv": "b"},
                      "labels": {"trap": "Iodide trapping\n(NIS)", "org": "Organification,\ncoupling (TPO)", "rel": "T4/T3\nrelease", "conv": "T4 → T3\n(peripheral)"},
                      "fix": {0: {"less": ["conv"]}, 2: {"off": ["rel", "conv"]}}},
        "S17_1.jpg": {"bg": "body", "opts": {"organs": ["thyroid", "liver", "heart"]}, "organ": {"syn": "thyroid", "conv": "liver", "beta": "heart"}, "pos": {"rel": [565, 96]},
                      "lab": {"syn": "r", "rel": "b", "conv": "l", "beta": "r"}, "labels": {"syn": "Synthesis\n(thyroid)", "rel": "Release", "conv": "T4 → T3\n(tissues)", "beta": "β-receptor\neffects"},
                      "fix": {0: {"less": ["conv"]}, 1: {"off": ["rel", "conv"]}}},
        "S21_1.jpg": {"bg": "cell", "opts": {"name": "Target cell (immune cell)", "left": "Blood", "right": "Tissue", "rightCls": "tissue", "nuc": [380, 250]},
                      "pos": {"st": [150, 110], "gr": [260, 200], "nuc": [380, 250], "out": [555, 190]},
                      "lab": {"st": "r", "gr": "b", "nuc": "t", "out": "b"}, "labels": {"st": "Steroid enters\nthe cell", "gr": "Cytoplasmic\nGR binds", "nuc": "Genes on/off,\nNF-κB ↓", "out": "Less\ninflammation"}},
        "S24_1.jpg": {"bg": "cell", "opts": {"name": "Adrenal cortex cell", "left": "Blood", "right": "Target cells", "rightCls": "tissue"},
                      "pos": {"ch": [70, 190], "cyp": [250, 190], "cort": [390, 100], "ald": [390, 290], "gr": [555, 100], "mr": [555, 290]},
                      "lab": {"ch": "b", "cyp": "b", "cort": "r", "ald": "r", "gr": "b", "mr": "t"}, "labels": {"cyp": "CYP enzymes\n(11β-hydroxylase)"}},
    },
    "L08": {
        "S6_1.jpg": {"bg": "body", "opts": {"organs": ["pituitary", "ovary", "uterus"]}, "organ": {"axis": "pituitary", "ovu": "ovary", "muc": "uterus"}, "pos": {"ee": [450, 120], "prev": [450, 320]},
                     "lab": {"ee": "r", "axis": "r", "ovu": "r", "muc": "l", "prev": "r"},
                     "labels": {"ee": "Estradiol +\nprogestin", "axis": "GnRH, FSH, LH ↓", "ovu": "No ovulation", "muc": "Thick cervical mucus,\nthin lining", "prev": "Pregnancy\nprevented"}},
        "S9_1.png": {"bg": "body", "opts": {"organs": ["testis", "prostate"]}, "organ": {"t": "testis", "ar": "prostate"}, "pos": {"dht": [445, 220], "eff": [445, 80]},
                     "lab": {"t": "l", "ar": "r", "dht": "r", "eff": "r"}, "labels": {"t": "Testosterone\n(testes)", "ar": "5-α-reductase", "eff": "Prostate growth,\nhair loss"}},
        "S11_1.jpg": {"bg": "cell", "opts": {"name": "Pancreatic β-cell", "left": "Blood"},
                      "pos": {"glu": [150, 90], "katp": [330, 16], "ca": [600, 150], "ins": [150, 300], "inc": [400, 364]},
                      "lab": {"glu": "r", "katp": "b", "ca": "l", "ins": "r", "inc": "t"},
                      "labels": {"glu": "Glucose enters,\nATP rises", "katp": "K-ATP channel closes", "ca": "Depolarization,\nCa²⁺ in", "ins": "Insulin released", "inc": "GLP-1 receptor"}},
        "S15_1.jpg": {"bg": "cell", "opts": {**HEP, "nuc": [460, 280]},
                      "pos": {"oct": [150, 110], "ampk": [320, 200], "gng": [470, 110], "fg": [150, 290]},
                      "lab": {"oct": "r", "ampk": "b", "gng": "l", "fg": "r"}, "labels": {"oct": "Enters via OCT1", "ampk": "Complex I ↓,\nAMPK on", "gng": "Gluconeogenesis\nfalls", "fg": "Fasting glucose ↓\n(no hypoglycemia)"}},
        "S19_1.png": {"bg": "body", "opts": {"organs": ["gut", "pancreas", "stomach", "brain"]}, "organ": {"food": "gut", "beta": "pancreas"}, "pos": {"dpp": [450, 250], "out": [450, 90]},
                      "lab": {"food": "l", "beta": "r", "dpp": "r", "out": "r"},
                      "labels": {"food": "Food → gut\nreleases GLP-1", "beta": "β-cell: insulin ↑\n(glucose-dependent)", "dpp": "DPP-4 breaks\nGLP-1 down", "out": "Glucose ↓, slower\nemptying, less appetite"}},
        "S26_1.png": {"bg": "cell", "opts": {"name": "Parathyroid chief cell", "left": "Blood", "right": "Bone & kidney", "rightCls": "tissue"},
                      "pos": {"casr": [150, 110], "pth": [320, 280], "ca": [555, 280], "out": [555, 100]},
                      "lab": {"casr": "r", "pth": "b", "ca": "t", "out": "b"}, "labels": {"casr": "CaSR senses\ncalcium", "ca": "Serum\ncalcium", "out": "PTH and\ncalcium fall"}},
    },
    "L10": {
        "S4_1.jpg": {"bg": "body", "opts": {"organs": ["liver", "kidney", "lungs", "adrenal", "artery"]}, "organ": {"agt": "liver", "a1": "kidney", "a2": "lungs", "at1": "artery"},
                     "pos": {"vc": [470, 90], "ald": [440, 250]}, "lab": {"agt": "l", "a1": "r", "a2": "l", "at1": "r", "vc": "r", "ald": "r"},
                     "labels": {"agt": "Angiotensinogen\n(liver)", "a1": "Angiotensin I\n(renin, kidney)", "a2": "Angiotensin II\n(ACE, lungs)", "ald": "Aldosterone (adrenal)\n→ Na⁺ retention"}},
        "S6_1.png": {"bg": "body", "opts": {"organs": ["lungs", "face"]}, "organ": {"ace": "lungs", "ae": "face"}, "pos": {"bk": [450, 150], "cough": [450, 230], "arb": [450, 310]},
                     "lab": {"ace": "l", "bk": "r", "cough": "r", "ae": "r", "arb": "r"}, "labels": {"ace": "ACE (kininase)", "bk": "Bradykinin\naccumulates", "ae": "Angioedema\n(rare, serious)"}},
        "S16_1.png": {"bg": "body", "opts": {"organs": ["brain", "stem", "artery", "heart"]}, "organ": {"a2": "stem", "art": "artery", "ref": "heart"}, "pos": {"sym": [450, 100], "bp": [455, 280]},
                      "lab": {"a2": "r", "sym": "r", "art": "r", "ref": "l", "bp": "r"}, "labels": {"a2": "Central α2\nreceptors", "sym": "Sympathetic\noutflow falls", "ref": "Reflex tachycardia,\nfluid retention"}},
        "S20_1.png": {"bg": "vessel", "opts": {"wall": "Venous smooth muscle"}, "pos": {"no": [110, 250], "gc": [250, 77], "cg": [420, 77], "ven": [555, 250]},
                      "lab": {"no": "r", "gc": "b", "cg": "b", "ven": "t"}, "labels": {"no": "Nitrate\ndonates NO", "gc": "Guanylate\ncyclase", "ven": "Venodilation:\npreload, O₂ demand ↓"}},
    },
    "L11": {
        "S7_1.jpg": {"bg": "body", "opts": {"organs": ["uterus"]}, "organ": {"e": "uterus"}, "pos": {"p": [450, 200], "h": [450, 290], "m": [180, 316]},
                     "lab": {"e": "l", "p": "r", "h": "r", "m": "b"}, "labels": {"e": "Estrogen binds\nER (endometrium)", "p": "Lining\nproliferates", "h": "Hyperplasia,\ncancer risk", "m": "Matured,\nprotected lining"},
                     "fix": {1: {"more": ["m"]}}},
        "S13_1.jpg": {"bg": "body", "opts": {"organs": ["adrenal", "fat", "breast"]}, "organ": {"an": "adrenal", "ar": "fat", "er": "breast"}, "pos": {"es": [250, 200]},
                      "lab": {"an": "r", "ar": "r", "es": "l", "er": "r"}, "labels": {"an": "Androgens", "ar": "Aromatase\n(fat tissue)", "es": "Estrogen", "er": "ER in breast\ntumor → growth"}},
        "S14_1.png": {"bg": "body", "opts": {"organs": ["ovary", "breast"]}, "organ": {"ov": "ovary", "t": "breast"}, "pos": {"fat": [255, 225], "e": [450, 180]},
                      "lab": {"ov": "r", "fat": "l", "e": "r", "t": "r"}, "labels": {"ov": "Ovary\n(premenopausal)", "fat": "Fat aromatase\n(postmenopausal)", "t": "ER+ tumor\ngrowth"}},
        "S16_1.png": {"bg": "body", "opts": {"organs": ["testis", "prostate"]}, "organ": {"t": "testis", "r5": "prostate"}, "pos": {"d": [445, 230], "ar": [445, 140], "eff": [445, 55]},
                      "lab": {"t": "l", "r5": "r", "d": "r", "ar": "r", "eff": "r"}, "labels": {"r5": "5-α-reductase", "ar": "Androgen\nreceptor", "eff": "Hair, prostate"}},
        "S23_1.png": {"bg": "body", "opts": {"organs": ["pancreas", "ovary"]}, "organ": {"i": "pancreas", "a": "ovary"}, "pos": {"f": [450, 300], "o": [200, 300]},
                      "lab": {"i": "r", "a": "r", "f": "r", "o": "t"}, "labels": {"i": "High insulin", "a": "Ovarian androgens ↑,\nSHBG ↓", "f": "Free\ntestosterone ↑", "o": "Ovulation\nreturns"},
                      "fix": {0: {"more": ["o"]}}},
    },
    "L12": {
        "S6_1.png": {"bg": "cell", "opts": {"name": "Detrusor smooth muscle cell", "left": "Parasympathetic nerve", "leftCls": "nerve"},
                     "pos": {"ach": [70, 190], "m3": [150, 190], "gq": [330, 190], "c": [520, 190]},
                     "lab": {"ach": "b", "m3": "t", "gq": "b", "c": "l"}, "labels": {"ach": "ACh\nreleased", "m3": "M3 receptor", "gq": "Gq → PLC →\ncalcium ↑", "c": "Detrusor\ncontracts"}},
        "S8_1.png": {"bg": "bladder", "pos": {"ne": [585, 64], "a1": [320, 300], "b3": [240, 84], "st": [320, 190]},
                     "lab": {"ne": "l", "a1": "l", "b3": "l", "st": "b"}, "labels": {"ne": "Norepinephrine\n(sympathetic)", "a1": "α1: outlet\nclosed", "b3": "β3: reservoir\nrelaxed", "st": "Continence"}},
        "S16_1.jpg": {"bg": "bladder", "pos": {"con": [196, 170], "rel": [444, 170], "st": [320, 200]},
                      "lab": {"con": "l", "rel": "r", "st": "b"}, "labels": {"con": "M3:\ncontract", "rel": "β3:\nrelax", "st": "Better storage,\nless urgency"},
                      "fix": {0: {"more": ["st"]}, 1: {"more": ["rel", "st"]}}},
        "S25_1.jpg": {"bg": "cell", "opts": {"name": "Cavernosal smooth muscle cell", "left": "Nerve / endothelium", "leftCls": "nerve"},
                      "pos": {"no": [70, 110], "nit": [70, 290], "gc": [260, 190], "pde": [420, 290], "rel": [520, 110]},
                      "lab": {"no": "b", "nit": "t", "gc": "b", "pde": "b", "rel": "b"},
                      "labels": {"no": "NANC nerves\nrelease NO", "nit": "Nitrate:\nmore NO", "gc": "Guanylate cyclase\n→ cGMP", "pde": "PDE5 breaks\ncGMP down", "rel": "Muscle relaxes:\nerection"},
                      "fix": {0: {"more": ["rel"]}, 1: {"more": ["gc", "rel"]}}},
        "S27_1.jpg": {"bg": "cell", "opts": {"name": "Cavernosal smooth muscle cell", "left": "Nerve / endothelium", "leftCls": "nerve"},
                      "pos": {"s": [70, 100], "n": [150, 200], "c": [330, 200], "e": [520, 200]},
                      "lab": {"s": "b", "n": "t", "c": "b", "e": "l"}, "labels": {"s": "Sexual\nstimulation", "n": "NO released", "c": "cGMP ↑", "e": "Erection"},
                      "fix": {0: {"more": ["c", "e"]}}},
        "S29_1.png": {"bg": "vessel", "pos": {"n": [110, 250], "p": [300, 77], "v": [450, 77], "h": [560, 250]},
                      "lab": {"n": "r", "p": "b", "v": "b", "h": "t"}, "labels": {"n": "Nitrate:\nNO, cGMP ↑", "p": "PDE5 inhibitor:\ncGMP kept", "v": "Profound\nvasodilation", "h": "Severe hypotension,\nsyncope"},
                      "fix": {0: {"less": ["v", "h"]}}},
    },
}

UP = {("L04", "S43_1.jpg"): [3], ("L06", "S17_1.jpg"): [0, 1], ("L06", "S19_1.jpg"): [0, 1], ("L06", "S34_1.jpg"): [0, 1],
      ("L07", "S10_1.jpg"): [0], ("L07", "S13_1.jpg"): [1], ("L07", "S21_1.jpg"): [0, 1], ("L08", "S6_1.jpg"): [0, 1], ("L08", "S9_1.png"): [1],
      ("L08", "S11_1.jpg"): [2], ("L08", "S15_1.jpg"): [0], ("L08", "S19_1.png"): [0], ("L08", "S26_1.png"): [0],
      ("L10", "S6_1.png"): [1], ("L10", "S16_1.png"): [0, 1, 2], ("L10", "S20_1.png"): [0, 1, 2], ("L11", "S7_1.jpg"): [0, 1, 2],
      ("L12", "S8_1.png"): [0], ("L12", "S16_1.jpg"): [1], ("L12", "S25_1.jpg"): [1], ("L12", "S27_1.jpg"): [0]}
for (_l, _img), _ix in UP.items():
    _f = ANAT[_l][_img].setdefault("fix", {})
    for _i in _ix:
        _f.setdefault(_i, {})["act"] = "up"
ANAT["L06"]["S35_1.png"].setdefault("fix", {})[1] = {"at": None}  # ginkgo / fish oil add bleeding risk; they don't act on clotting-factor synthesis
ANAT["L11"]["S14_1.png"].setdefault("fix", {})[1] = {"at": None}  # "before menopause" is a situation, not a drug

# Steps a drug sets in motion on its own pathway (each from the figure's slide): shown lit, in order, when the drug is added.
ON = {("L06", "S17_1.jpg"): {0: ["asa", "out"], 1: ["out"]}, ("L07", "S13_1.jpg"): {1: ["abs", "t3", "tsh"]},
      ("L07", "S21_1.jpg"): {0: ["gr", "nuc", "out"], 1: ["gr", "nuc", "out"]},
      ("L08", "S6_1.jpg"): {0: ["axis", "ovu", "muc", "prev"], 1: ["prev"]}, ("L08", "S9_1.png"): {1: ["dht", "eff"]},
      ("L08", "S11_1.jpg"): {0: ["ca", "ins"], 1: ["ca", "ins"], 2: ["ins"]}, ("L08", "S15_1.jpg"): {0: ["ampk", "gng", "fg"]},
      ("L08", "S19_1.png"): {0: ["out"]}, ("L10", "S6_1.png"): {0: ["bk", "cough"]},
      ("L10", "S16_1.png"): {0: ["sym", "bp"], 1: ["sym", "bp"], 2: ["bp", "ref"]},
      ("L10", "S20_1.png"): {0: ["gc", "cg", "ven"], 1: ["gc", "cg", "ven"], 2: ["ven"]},
      ("L11", "S7_1.jpg"): {0: ["p", "h"]}, ("L12", "S8_1.png"): {0: ["st"]}}
for (_l, _img), _m in ON.items():
    _f = ANAT[_l][_img].setdefault("fix", {})
    for _i, _ids in _m.items():
        _f.setdefault(_i, {})["on"] = _ids

# Teriparatide is a PTH analog, but given intermittently it favors formation, the opposite of this loop's resorption arm:
# it gets no dock on the loop, so the picture never implies it raises resorption (S41; S55).
ANAT["L04"]["S43_1.jpg"].setdefault("fix", {}).setdefault(3, {}).update({"at": None})

# Concept figures (not pathways): a treatment ladder, a screening checklist and a two-way choice, on a quiet backdrop.
ANAT.setdefault("L06", {})["S15_1.jpg"] = {
    "bg": "steps", "opts": {"n": 4, "axis": "Disease severity →"}, "h": 360, "verb": "Sits on", "noring": True, "normal": "The ladder, mild to severe",
    "pos": {"a": [112, 268], "b": [252, 198], "c": [392, 128], "d": [532, 58]}, "lab": {"a": "b", "b": "b", "c": "b", "d": "b"},
    "fix": {i: {"act": "up"} for i in range(4)}}
ANAT.setdefault("L03", {})["S57_1.png"] = {
    "bg": "plain", "opts": {"lanes": [[200, "Why", 110]]}, "h": 400, "noring": True, "normal": "Why screening comes first",
    "pos": {"d": [70, 215], "inf": [215, 215], "scr": [360, 215], "tb": [480, 60], "hep": [480, 150], "vac": [480, 250], "lab": [480, 340]},
    "lab": {"d": "b", "inf": "b", "scr": "b", "tb": "r", "hep": "r", "vac": "r", "lab": "r"},
    "fix": {0: {"at": None, "less": [], "on": ["tb", "hep", "vac"]}, 1: {"at": None, "less": [], "on": ["lab"]}}}
ANAT.setdefault("L08", {})["S24_1.jpg"] = {
    "bg": "plain", "opts": {"lanes": [[110, "Too much PTH", 130], [280, "Too little PTH", 130]]}, "h": 380, "verb": "Treats", "noring": True, "normal": "Two opposite problems",
    "pos": {"hyper": [150, 122], "low": [460, 122], "hypo": [150, 292], "up": [460, 292]}, "lab": {"hyper": "b", "low": "b", "hypo": "b", "up": "b"},
    "fix": {0: {"act": "up", "on": ["low"]}, 1: {"act": "up", "on": ["up"]}, 2: {"act": "up", "on": ["up"]}}}

# B12 absorption: acid suppression frees less B12 (the slide says "less", not none), so the acid step dims rather than switches off.
ANAT["L06"]["S33_1.png"].setdefault("fix", {}).setdefault(0, {}).update({"off": [], "less": ["acid", "if", "il"]})

# Pharmacology 2 scenes live in their own file (keys read "P2 L01")
import scenes_p2  # noqa: E402
SCENES.update(scenes_p2.SCENES)
ANAT.update(scenes_p2.ANAT)
