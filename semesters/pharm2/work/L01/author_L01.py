"""Authoring source for Pharmacology 2 · L01 (Period 1, Pulmonary). Run: python3 author_L01.py
Every figure is our own drawing (./figures/P2L01_*.png); the lecture's slide pictures stay private."""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from names_L01 import *  # noqa: E402,F403


def F(text, src, tb=False):
    return {"text": text, "src": src, **({"tb": True} if tb else {})}


def Q(kind, stem, correct, why_correct, distractors, src, from_slides=None):
    q = {"kind": kind, "stem": stem, "correct": correct, "why_correct": why_correct,
         "distractors": [{"text": t, "why": w} for t, w in distractors], "src": src}
    if from_slides:
        q["from_slides"] = from_slides
    return q


V, M = "vignette", "mechanism"

objectives = [
    {"id": "P1.1", "src": "Syllabus; S2", "text": "Compare asthma and COPD treatment goals and relate airway physiology to inhaler selection, technique, and escalation."},
    {"id": "P1.2", "src": "Syllabus; S2", "text": "Explain how tuberculosis, cough, and tobacco-cessation therapy differ in treatment goal, safety, and follow-up."},
    {"id": "G1", "src": "S2", "text": "Classify representative medications by pharmacologic and therapeutic class and identify key exemplars."},
    {"id": "G2", "src": "S2", "text": "Explain the molecular or receptor target, mechanism of action, and resulting physiologic/therapeutic effect."},
    {"id": "G3", "src": "S2", "text": "Identify the principal clinical indications and situations in which a class is preferred or avoided."},
    {"id": "G4", "src": "S2", "text": "Compare clinically important pharmacokinetic characteristics, routes, dosing considerations, and onset/duration."},
    {"id": "G5", "src": "S2", "text": "Differentiate contraindications and precautions, including important patient-specific risk factors."},
    {"id": "G6", "src": "S2", "text": "Recognize common and serious adverse effects, clinically significant interactions, and high-risk combinations."},
    {"id": "G7", "src": "S2", "text": "Select appropriate baseline and follow-up monitoring, response measures, and reasons for reassessment."},
    {"id": "G8", "src": "S2", "text": "Explain practical patient counseling: administration, adherence, precautions, warning signs, and follow-up."},
]
ALLG = ["G1", "G2", "G3", "G4", "G5", "G6", "G7", "G8"]

about = [
    F("Pharmacology II · Period 1, Pulmonary pharmacology: obstructive airway disease, tuberculosis, tobacco cessation, cough, and specialized pulmonary therapy.", "S1"),
    F("Six sections: **Airway Targets** · **Combination Inhalers and Devices** · **Severe Asthma Biologics** · **Tuberculosis** · **Tobacco Cessation** · **Cough and Specialized Therapy**.", "S4; S28; S32; S41; S55; S63"),
    F("Assigned reading: Katzung 16e, Ch. 20 (asthma and COPD), Ch. 47 (antimycobacterial drugs) and Ch. 15 (diuretics). No slide covers diuretics, so they get one short part at the end.", "Syllabus"),
    F("Abbreviations: SABA/LABA short-/long-acting beta-2 agonist; SAMA/LAMA short-/long-acting muscarinic antagonist; ICS inhaled corticosteroid; COPD chronic obstructive pulmonary disease; TB tuberculosis; NRT nicotine replacement therapy; IgE immunoglobulin E; IL interleukin; TSLP thymic stromal lymphopoietin.", "S5; S8; S29"),
]

C = {}

# ------------------------------------------------------------------ 1. asthma vs COPD
C[AIR] = {
    "template": "concept", "objectives": ["P1.1", "G3"],
    "sections": {
        "definitions": [
            F("**Five pulmonary treatment goals:** OPEN (bronchodilation), CALM (reduce inflammation), CLEAR (mucus and airway hydration), ERADICATE (treat infection), PREVENT (cessation and prevention).", "S3"),
            F("**Asthma:** variable airflow obstruction, airway hyperresponsiveness, and inflammation at the center. Phenotypes differ.", "S6"),
            F("**Chronic obstructive pulmonary disease (COPD):** persistent airflow limitation. Bronchodilation is central; inflammation and exacerbation risk guide add-on therapy.", "S6"),
        ],
        "how": [
            F("**The treatment goal determines the class, route, device, and monitoring plan.**", "S3"),
            F("Four things narrow the airway: vagal acetylcholine at muscarinic receptors, leukotrienes, inflammatory cells, and mucus. Beta-2 receptors on the same smooth muscle relax it.", "S5"),
            F("Asthma ladder: ICS-containing maintenance → rapid bronchodilation for symptoms → add a long-acting bronchodilator or a phenotype-directed biologic in selected patients.", "S7"),
            F("COPD ladder: long-acting bronchodilator → add a second, complementary class for persistent symptoms → add ICS for exacerbation-prone patients → PDE-4 inhibitor for a chronic bronchitis phenotype.", "S7"),
        ],
        "clinical": [
            F("Both diseases share one foundation: inhaler technique, adherence, tobacco cessation, vaccination reinforcement, and an exacerbation action plan.", "S7"),
            F("**Asthma treatment targets airway inflammation, so it centers on therapy containing an inhaled corticosteroid.**", "S69"),
            F("**In chronic obstructive pulmonary disease (COPD), maintenance centers on a long-acting bronchodilator.**", "S69"),
        ],
        "examples": [],
        "traps": [
            F("In asthma, a long-acting beta-2 agonist is never used alone. In COPD, a long-acting bronchodilator is where maintenance starts.", "S7; S11"),
            F("Quick relief is not control: symptom relief stays part of an ICS-containing plan.", "S7"),
        ],
    },
    "figures": [
        {"image": "P2L01_ladders.png", "title": "Asthma and COPD climb different ladders", "src": "S7; S29",
         "caption": "Schematic (illustrative): asthma maintenance starts with an inhaled corticosteroid; COPD maintenance starts with a long-acting bronchodilator. Each later step is added for selected patients.",
         "viz": {"type": "pathway", "chart": True, "title": "asthma and COPD treatment ladders", "h": 330,
                 "point": "Same drugs, opposite order: asthma starts with the steroid, COPD starts with the bronchodilator.",
                 "nodes": [{"id": "a1", "label": "Asthma: ICS\nmaintenance", "x": 10, "y": 30, "w": 140, "col": "coral"},
                           {"id": "a2", "label": "Rapid relief\nin the plan", "x": 172, "y": 30, "w": 140, "col": "teal"},
                           {"id": "a3", "label": "Add LABA\n(never alone)", "x": 334, "y": 30, "w": 140, "col": "blue"},
                           {"id": "a4", "label": "Biologic by\nphenotype", "x": 496, "y": 30, "w": 134, "col": "sage"},
                           {"id": "c1", "label": "COPD: LAMA\nor LABA", "x": 10, "y": 210, "w": 140, "col": "blue"},
                           {"id": "c2", "label": "LAMA + LABA", "x": 172, "y": 210, "w": 140, "col": "blue"},
                           {"id": "c3", "label": "Add ICS if\nexacerbations", "x": 334, "y": 210, "w": 140, "col": "coral"},
                           {"id": "c4", "label": "PDE-4 inhibitor,\nchronic bronchitis", "x": 496, "y": 210, "w": 134, "col": "amber"}],
                 "edges": [["a1", "a2"], ["a2", "a3"], ["a3", "a4"], ["c1", "c2"], ["c2", "c3"], ["c3", "c4"]],
                 "drugs": [{"label": "Budesonide (ICS)", "at": "a1", "on": ["a1"], "note": "The base of every asthma plan. In COPD it is a later add-on for exacerbation-prone patients. (S7; S12)"},
                           {"label": "Formoterol (LABA)", "at": "a3", "on": ["a3"], "note": "In asthma, only with an ICS: LABA monotherapy increases asthma-related death risk. (S7; S11)"},
                           {"label": "Tiotropium (LAMA)", "at": "c1", "on": ["c1"], "note": "Maintenance bronchodilation in COPD, and an add-on in selected asthma. (S18)"},
                           {"label": "Roflumilast", "at": "c4", "on": ["c4"], "note": "Reduces exacerbations in selected severe COPD with chronic bronchitis. (S7; S24)"}],
                 "read": "Pick a drug to see which rung it belongs on."}},
    ],
    "comparisons": [
        {"title": "Asthma vs. COPD", "columns": ["", "Asthma", "COPD"],
         "rows": [["Obstruction", "Variable, hyperresponsive airway", "Persistent airflow limitation"],
                  ["What is central", "Inflammation", "Long-acting bronchodilation"],
                  ["Maintenance starts with", "ICS-containing therapy", "LAMA or LABA"],
                  ["Next step", "Add LABA, or a biologic by phenotype", "Add the second bronchodilator class"],
                  ["Where ICS fits", "Foundation", "Selected exacerbation-prone patients"]],
         "src": "S6; S7; S29"},
    ],
    "hooks": [
        {"kind": "why", "text": "Why does asthma start with a steroid and COPD with a bronchodilator? Each ladder starts with what is central to the disease: inflammation in asthma, fixed airflow limitation in COPD.", "src": "S6; S7"},
        {"kind": "mnemonic", "text": "Five goals in order: **O**pen, **C**alm, **C**lear, **E**radicate, **P**revent.", "src": "S3"},
    ],
    "high_yield": [
        F("Asthma = inflammation first: ICS-containing therapy. COPD = bronchodilation first: LAMA, LABA, or both.", "S7; S69"),
        F("Name the goal (open, calm, clear, eradicate, prevent) before you name the drug.", "S3"),
    ],
    "questions": [
        Q(V, "A 24-year-old with daily wheeze and nighttime cough has variable obstruction on spirometry. Which maintenance plan matches what is central to the disease?",
          "An inhaled corticosteroid-containing regimen", "Inflammation is central in asthma, so maintenance is ICS-containing (S6; S7).",
          [("A long-acting muscarinic antagonist by itself", "That is a COPD starting point (S7)."), ("A long-acting beta-2 agonist by itself", "LABA monotherapy raises asthma-related death risk (S11)."),
           ("An oral phosphodiesterase-4 inhibitor daily", "Roflumilast is for selected severe COPD (S24)."), ("Extended-release theophylline every night", "Theophylline is limited to adjunctive use (S26).")], "S6; S7"),
        Q(V, "A 67-year-old with COPD still has exertional dyspnea on daily tiotropium but has had no exacerbations. What is the logical next step?",
          "Add a long-acting beta-2 agonist", "For persistent symptoms, add a second bronchodilator from a complementary class (S7; S29).",
          [("Add an inhaled corticosteroid only", "ICS is added for exacerbation-prone patients (S7)."), ("Replace tiotropium with ipratropium", "That trades a long-acting drug for a short-acting one of the same class (S16; S18)."),
           ("Add a second muscarinic antagonist", "Same class adds toxicity, not a new mechanism (S19)."), ("Begin a biologic aimed at IgE", "Omalizumab is for selected allergic asthma (S33).")], "S7; S29"),
        Q(M, "Which pairing of treatment goal and approach is correct?",
          "CLEAR: manage mucus and airway hydration", "CLEAR means mucus and airway hydration (S3).",
          [("OPEN: suppress inflammatory gene output", "That is CALM; OPEN is bronchodilation (S3)."), ("CALM: relax the airway smooth muscle", "That is OPEN (S3)."),
           ("PREVENT: treat an established infection", "That is ERADICATE (S3)."), ("ERADICATE: support tobacco cessation", "Cessation is PREVENT (S3).")], "S3"),
        Q(M, "Which item belongs to the shared foundation of both asthma and COPD care?",
          "Inhaler technique and tobacco cessation", "Technique, adherence, cessation, vaccination and an action plan are shared (S7).",
          [("Omalizumab matched to the IgE level", "Biologics are for selected severe asthma (S7)."), ("Roflumilast for frequent exacerbations", "Only selected COPD with chronic bronchitis (S24)."),
           ("Inhaled corticosteroid from day one", "In COPD, ICS is for selected patients (S7)."), ("Dual bronchodilator therapy at the start", "That is a COPD step-up, not a shared base (S7).")], "S7"),
    ],
}

# ------------------------------------------------------------------ 2. bronchodilators
C[BD] = {
    "template": "drug_class", "objectives": ["P1.1", *ALLG],
    "sections": {
        "overview": [
            F("Two inhaled classes open the airway: beta-2 agonists push relaxation, muscarinic antagonists remove vagal constriction. Each has a short-acting (relief) and a long-acting (maintenance) version.", "S5; S8; S16; S18"),
        ],
        "prototype": [
            F("**Albuterol** is the short-acting beta-2 adrenergic receptor agonist (SABA) to know; levalbuterol is the other. Inhalation, with oral for selected products.", "S8"),
            F("Long-acting beta-2 agonists (LABA): salmeterol, formoterol, arformoterol, olodaterol, vilanterol. Inhalation only.", "S10"),
            F("Short-acting muscarinic receptor antagonist (SAMA): **ipratropium**, by inhalation.", "S16"),
            F("Long-acting muscarinic receptor antagonists (LAMA): **tiotropium**, umeclidinium, aclidinium, glycopyrrolate, by inhalation.", "S18"),
        ],
        "moa": [
            F("SABA: activate beta-2 receptors, increase cyclic adenosine monophosphate (cAMP), and relax airway smooth muscle.", "S8"),
            F("LABA: provide prolonged beta-2 receptor-mediated bronchodilation.", "S10"),
            F("SAMA: blocks airway muscarinic receptors and reduces vagal bronchoconstriction.", "S16"),
            F("LAMA: provide prolonged blockade of airway muscarinic receptors.", "S18"),
        ],
        "indications": [
            F("SABA: rapid relief of acute bronchoconstriction.", "S8"),
            F("LABA: maintenance bronchodilation in asthma or chronic obstructive pulmonary disease.", "S10"),
            F("Ipratropium: COPD (chronic obstructive pulmonary disease) symptom relief; add-on in acute severe asthma.", "S16"),
            F("LAMA: maintenance bronchodilation in chronic obstructive pulmonary disease; tiotropium add-on in selected asthma.", "S18"),
        ],
        "adverse": [
            F("Beta-2 agonists: tremor, tachycardia, palpitations, and hypokalemia at high exposure.", "S9; S11"),
            F("Ipratropium: dry mouth, urinary retention, and blurred vision if sprayed into the eyes.", "S17"),
            F("LAMA: dry mouth, constipation, urinary retention, and glaucoma symptoms if eye exposure occurs.", "S19"),
        ],
        "contra": [
            F("LABA **monotherapy increases asthma-related death risk**: in asthma, always pair it with an inhaled corticosteroid.", "S11; S7"),
            F("Ipratropium is not a substitute for inhaled corticosteroid treatment in asthma.", "S17"),
        ],
        "interactions": [
            F("Nonselective beta receptor antagonists oppose the effect of beta-2 agonists; other sympathomimetics add toxicity.", "S9; S11"),
            F("Other antimuscarinic medications add to dry mouth, constipation, and urinary retention.", "S17; S19"),
        ],
        "pk": [
            F("Formoterol has a rapid onset. That is why ICS-formoterol can be both maintenance and relief.", "S11; S29"),
        ],
        "monitoring": [
            F("Frequent need for a SABA signals poor control: step up the controller, do not just refill the inhaler.", "S9"),
        ],
        "pearls": [
            F("Levalbuterol is not generally superior to racemic albuterol.", "S9"),
            F("LAMA maintenance therapy can reduce future exacerbations; it is not treatment of an active exacerbation.", "S19"),
        ],
    },
    "figures": [
        {"image": "P2L01_airway.png", "title": "What tightens and what opens the airway", "src": "S5; S8; S16; S18; S20",
         "caption": "Schematic (illustrative): vagal acetylcholine and leukotrienes tighten airway smooth muscle; beta-2 receptors raise cAMP and relax it. Each class works on one of these inputs.",
         "viz": {"type": "pathway", "title": "airway smooth muscle control", "h": 330,
                 "point": "Several signals squeeze the same muscle. Blocking one still leaves the others, which is why classes are combined.",
                 "nodes": [{"id": "ach", "label": "Vagus releases\nacetylcholine", "glyph": "signal", "x": 10, "y": 30, "w": 160, "col": "amber"},
                           {"id": "m3", "label": "Muscarinic\nreceptor", "glyph": "membrane", "x": 220, "y": 30, "w": 150, "col": "amber"},
                           {"id": "lt", "label": "Leukotrienes", "glyph": "signal", "x": 10, "y": 135, "w": 160, "col": "coral"},
                           {"id": "clt", "label": "CysLT\nreceptor", "glyph": "membrane", "x": 220, "y": 135, "w": 150, "col": "coral"},
                           {"id": "b2", "label": "Beta-2\nreceptor", "glyph": "membrane", "x": 10, "y": 240, "w": 160, "col": "teal"},
                           {"id": "camp", "label": "cAMP relaxes\nthe muscle", "glyph": "molecule", "x": 220, "y": 240, "w": 150, "col": "teal"},
                           {"id": "con", "label": "Airway muscle\ntone", "glyph": "effect", "x": 450, "y": 135, "w": 170, "col": "deep"}],
                 "edges": [["ach", "m3"], ["lt", "clt"], ["b2", "camp"], ["m3", "con"], ["clt", "con"], ["camp", "con"]],
                 "drugs": [{"label": "Albuterol (SABA)", "at": "b2", "more": ["camp"], "less": ["con"], "note": "Turns on beta-2 receptors, raises cAMP and relaxes the muscle: rapid relief. (S8)"},
                           {"label": "Tiotropium (LAMA)", "at": "ach>m3", "off": ["m3"], "less": ["con"], "note": "Prolonged block of airway muscarinic receptors, so vagal constriction falls. Maintenance, not rescue. (S18; S19)"},
                           {"label": "Ipratropium (SAMA)", "at": "ach>m3", "off": ["m3"], "less": ["con"], "note": "Same receptor, short acting: COPD symptom relief and an add-on in acute severe asthma. (S16)"},
                           {"label": "Montelukast", "at": "lt>clt", "off": ["clt"], "less": ["con"], "note": "Blocks the cysteinyl leukotriene receptor: less bronchoconstriction, edema and mucus signaling. (S20)"}],
                 "read": "Pick a drug to see which signal it changes."}},
    ],
    "comparisons": [
        {"title": "Which bronchodilator is which?", "columns": ["Class", "Drugs", "Job", "Remember"],
         "rows": [["SABA", "Albuterol, levalbuterol", "Rescue", "Frequent use = poor control"],
                  ["LABA", "Salmeterol, formoterol, arformoterol, olodaterol, vilanterol", "Maintenance", "Never alone in asthma"],
                  ["SAMA", "Ipratropium", "COPD relief; add-on in acute severe asthma", "Not a substitute for ICS"],
                  ["LAMA", "Tiotropium, umeclidinium, aclidinium, glycopyrrolate", "COPD maintenance", "Prevents, does not treat, an exacerbation"]],
         "src": "S8; S9; S10; S11; S16; S17; S18; S19"},
    ],
    "hooks": [
        {"kind": "why", "text": "Why do beta-2 agonists cause tremor and a fast pulse? The same sympathetic drive that relaxes the airway also reaches skeletal muscle and heart, and the effects grow with exposure.", "src": "S9; p. 366"},
        {"kind": "mnemonic", "text": "**-terol** opens by beta-2; **-tropium / -clidinium** opens by blocking acetylcholine.", "src": "S8; S10; S16; S18"},
    ],
    "high_yield": [
        F("SABA for rescue; frequent need means poor control.", "S8; S9"),
        F("LABA alone in asthma raises asthma-related death risk.", "S11"),
        F("LAMA prevents COPD exacerbations; it does not treat one in progress.", "S19"),
    ],
    "questions": [
        Q(V, "A 19-year-old with asthma refills albuterol monthly and uses it most days. What does this pattern tell you?",
          "Control is poor and the controller needs review", "Frequent SABA need signals poor control (S9).",
          [("The dose is too low and should be doubled daily", "More SABA does not treat inflammation (S9)."), ("Levalbuterol should replace it for better effect", "It is not generally superior (S9)."),
           ("Receptor block is present from an inhaled steroid", "Steroids do not block beta-2 receptors (S12)."), ("Ipratropium can now replace the inhaled steroid", "It is not a substitute for ICS (S17).")], "S9"),
        Q(V, "A patient with asthma stops the ICS-LABA inhaler and fills salmeterol alone because it is cheaper. What is the main concern?",
          "Higher risk of asthma-related death", "LABA monotherapy increases asthma-related death risk (S11).",
          [("Loss of effect from tobacco exposure", "That is a theophylline clearance issue (S27)."), ("Rebound eosinophilia within hours", "Not taught for LABAs; eosinophilia is a dupilumab effect (S38)."),
           ("Oral candidiasis from the bronchodilator", "Candidiasis comes from the ICS (S13)."), ("Liver injury needing monthly enzymes", "That is zileuton (S23).")], "S11"),
        Q(M, "How do beta-2 agonists relax airway smooth muscle?",
          "They raise cyclic AMP through beta-2 receptors", "Beta-2 activation increases cAMP and relaxes smooth muscle (S8).",
          [("They block muscarinic receptors on the muscle", "That is ipratropium and tiotropium (S16; S18)."), ("They stop leukotriene synthesis by 5-lipoxygenase", "That is zileuton (S22)."),
           ("They switch off inflammatory gene transcription", "That is corticosteroids (S12)."), ("They anesthetize the airway stretch receptors", "That is benzonatate (S65).")], "S8"),
        Q(V, "A patient with COPD in an acute flare takes extra puffs of tiotropium and gets no relief. What should you explain?",
          "It prevents exacerbations but does not treat one", "LAMA maintenance can reduce future exacerbations; it is not treatment of an active one (S19).",
          [("It works only after an inhaled steroid is added", "Not required for its effect (S18)."), ("It is a rescue drug but the device was not primed", "It is maintenance therapy (S18; S19)."),
           ("It needs a beta blocker on board to be effective", "Beta blockers oppose beta-2 agonists (S9)."), ("It should be swallowed for a faster onset of relief", "LAMAs are inhaled (S18).")], "S19"),
        Q(V, "A man with COPD and an enlarged prostate starts umeclidinium. Which new symptom most likely comes from the drug?",
          "Difficulty passing urine", "LAMAs can cause urinary retention, dry mouth and constipation (S19).",
          [("Tremor with a fast pulse", "Beta-2 agonist effects (S9)."), ("Vivid, abnormal dreams", "Varenicline (S60)."),
           ("Hoarseness and oral thrush", "Inhaled corticosteroid effects (S13)."), ("Orange-colored urine", "Rifamycins (S47).")], "S19"),
        Q(M, "Why does propranolol worsen the response to albuterol?",
          "It blocks the receptor albuterol activates", "Nonselective beta receptor antagonists oppose the effect (S9).",
          [("It speeds the hepatic clearance of albuterol", "Not the taught interaction (S9)."), ("It raises acetylcholine release in the airway", "Not taught; muscarinic drugs act there (S16)."),
           ("It drives potassium out of the smooth muscle", "Hypokalemia is an albuterol effect (S9)."), ("It increases leukotriene synthesis in mast cells", "Not taught; that step is 5-lipoxygenase (S22).")], "S9"),
    ],
}

# ------------------------------------------------------------------ 3. corticosteroids
C[CS] = {
    "template": "drug_class", "objectives": ["P1.1", *ALLG],
    "sections": {
        "overview": [F("Corticosteroids calm the airway. Inhaled drugs are for daily control; systemic drugs are for exacerbations and selected severe disease.", "S12; S14")],
        "prototype": [
            F("**Budesonide**, fluticasone, beclomethasone, and mometasone are inhaled corticosteroids (ICS).", "S12"),
            F("**Prednisone**, prednisolone, and methylprednisolone are systemic glucocorticoids, oral or intravenous.", "S14"),
        ],
        "moa": [
            F("ICS alter inflammatory gene transcription and reduce airway inflammation and hyperresponsiveness.", "S12"),
            F("Systemic glucocorticoids broadly suppress inflammatory and immune gene expression.", "S14"),
            F("These medications do not directly relax airway smooth muscle: they will not rescue an attack in minutes.", "S13"),
        ],
        "indications": [
            F("ICS: maintenance anti-inflammatory treatment in asthma, and selected chronic obstructive pulmonary disease patients.", "S12"),
            F("Systemic: moderate or severe asthma or chronic obstructive pulmonary disease exacerbations; selected severe disease.", "S14"),
        ],
        "adverse": [
            F("ICS, local: oropharyngeal candidiasis and dysphonia.", "S13"),
            F("ICS: systemic effects rise with dose; pneumonia risk in COPD.", "S13"),
            F("Systemic: hyperglycemia, mood and sleep effects, infection, hypertension, and bone loss with repeated exposure.", "S15"),
        ],
        "contra": [],
        "interactions": [
            F("Strong metabolism inhibitors may increase systemic exposure to an inhaled steroid.", "S13"),
            F("Systemic steroids: caution with other immunosuppressants, nonsteroidal anti-inflammatory drugs, and live vaccines.", "S15"),
        ],
        "pk": [],
        "monitoring": [
            F("Use the shortest effective exposure for exacerbations.", "S15"),
            F("Repeated courses signal the need to reassess maintenance therapy.", "S15"),
        ],
        "pearls": [F("After every ICS dose: rinse, gargle, and spit; use a spacer when appropriate.", "S13")],
    },
    "figures": [
        {"image": "P2L01_steroid.png", "title": "How a steroid calms the airway", "src": "S5; S12; S13; S14",
         "caption": "Schematic (illustrative): corticosteroids change inflammatory gene transcription inside airway cells, so inflammation and hyperresponsiveness fall over time. They do not relax smooth muscle directly.",
         "viz": {"type": "pathway", "title": "corticosteroid action", "h": 250,
                 "point": "A steroid works in the nucleus, not on the muscle. That is why it controls asthma but cannot rescue an attack.",
                 "nodes": [{"id": "trig", "label": "Trigger:\nallergen, virus", "glyph": "signal", "x": 10, "y": 90, "w": 140, "col": "amber"},
                           {"id": "gene", "label": "Inflammatory\ngene transcription", "glyph": "cell", "x": 180, "y": 90, "w": 160, "col": "deep"},
                           {"id": "inf", "label": "Airway\ninflammation", "glyph": "cell", "x": 370, "y": 20, "w": 140, "col": "coral"},
                           {"id": "hyp", "label": "Hyper-\nresponsiveness", "glyph": "effect", "x": 370, "y": 160, "w": 140, "col": "coral"},
                           {"id": "sx", "label": "Attacks", "glyph": "effect", "x": 540, "y": 90, "w": 92, "col": "coral"}],
                 "edges": [["trig", "gene"], ["gene", "inf"], ["gene", "hyp"], ["inf", "sx"], ["hyp", "sx"]],
                 "drugs": [{"label": "Budesonide (ICS)", "at": "gene", "less": ["inf", "hyp", "sx"], "note": "Alters inflammatory gene transcription in the airway. Rinse, gargle and spit to prevent thrush. (S12; S13)"},
                           {"label": "Prednisone (systemic)", "at": "gene", "less": ["inf", "hyp", "sx"], "note": "Broad suppression through the whole body, for exacerbations: shortest effective course. Watch glucose, mood, sleep, infection and blood pressure. (S14; S15)"}],
                 "read": "Pick a steroid to see what falls, and what it costs."}},
    ],
    "comparisons": [
        {"title": "Inhaled vs. systemic steroid", "columns": ["", "Inhaled (ICS)", "Systemic"],
         "rows": [["Job", "Daily maintenance", "Exacerbations; selected severe disease"],
                  ["Examples", "Budesonide, fluticasone, beclomethasone, mometasone", "Prednisone, prednisolone, methylprednisolone"],
                  ["Harms", "Thrush, hoarseness; pneumonia in COPD", "Glucose, mood, sleep, infection, blood pressure, bone"],
                  ["Counsel", "Rinse, gargle, spit; spacer", "Shortest effective course; no live vaccines"]],
         "src": "S12; S13; S14; S15"},
    ],
    "hooks": [{"kind": "why", "text": "Why rinse after an ICS? Drug left in the mouth and throat causes candidiasis and hoarseness; rinsing and spitting takes it away.", "src": "S13; p. 372"}],
    "high_yield": [
        F("ICS are controllers: they do not directly relax smooth muscle.", "S12; S13"),
        F("Rinse, gargle, and spit after every ICS dose.", "S13"),
        F("Repeated steroid bursts mean the maintenance plan is failing.", "S15"),
    ],
    "questions": [
        Q(V, "A patient on fluticasone has white oral plaques and a hoarse voice. What should you counsel?",
          "Rinse, gargle and spit after each dose", "Candidiasis and dysphonia are local ICS effects (S13).",
          [("Stop the inhaler and use albuterol only", "That removes the controller (S12)."), ("Swallow the rinse to treat the esophagus", "Rinse, gargle and spit (S13)."),
           ("Change to prednisone tablets every day", "Systemic exposure adds harm (S15)."), ("Take the inhaler only when symptomatic", "Technique is the fix taught here (S13).")], "S13"),
        Q(V, "A patient has needed three prednisone bursts this year for asthma. What does this mean for the plan?",
          "Maintenance therapy needs to be reassessed", "Repeated courses signal need to reassess maintenance therapy (S15).",
          [("Prednisone should become the daily controller", "Repeated exposure causes bone loss and more (S15)."), ("The inhaled steroid is no longer required now", "ICS is the foundation (S12)."),
           ("Live vaccines should be given between bursts", "Live vaccines are an interaction concern (S15)."), ("Bursts can continue since they are each short", "They signal poor control (S15).")], "S15"),
        Q(M, "Why does an inhaled corticosteroid fail to relieve an acute attack within minutes?",
          "It changes gene transcription, not muscle tone", "ICS alter inflammatory gene transcription and do not directly relax smooth muscle (S12; S13).",
          [("It must be activated by smoke-induced enzymes", "Not taught; smoke speeds theophylline clearance (S27)."), ("It blocks the beta-2 receptors albuterol needs", "Steroids do not block them (S12)."),
           ("It is absorbed only through the gastric lining", "ICS are inhaled (S12)."), ("It binds free IgE, which takes weeks to clear", "That is omalizumab (S33).")], "S12; S13"),
        Q(V, "A 72-year-old with COPD and frequent exacerbations starts an ICS on top of two bronchodilators. Which added risk should you discuss?",
          "Pneumonia", "ICS carry a pneumonia risk in COPD (S13).",
          [("Optic neuritis", "Ethambutol (S51)."), ("Hyperuricemia", "Pyrazinamide (S49)."), ("Urinary retention", "Muscarinic antagonists (S19)."), ("Weight loss", "Roflumilast (S25).")], "S13"),
        Q(M, "Which adverse effect is expected with a systemic glucocorticoid rather than a beta-2 agonist?",
          "Hyperglycemia with poor sleep", "Systemic glucocorticoids cause hyperglycemia and mood and sleep effects (S15).",
          [("Tremor with a rapid pulse", "Beta-2 agonists (S9)."), ("Palpitations soon after dosing", "Beta-2 agonists (S9)."), ("Low potassium at high exposure", "Listed for beta-2 agonists (S9)."), ("Dry mouth with blurred vision", "Ipratropium (S17).")], "S15; S9"),
    ],
}

# ------------------------------------------------------------------ 4. leukotriene, PDE4, theophylline
C[LT] = {
    "template": "drug_class", "objectives": ["P1.1", *ALLG],
    "sections": {
        "overview": [F("Four oral options sit behind the inhalers: leukotriene receptor antagonists, zileuton, roflumilast, and theophylline. All are alternatives or add-ons.", "S20; S22; S24; S26")],
        "prototype": [
            F("**Montelukast** and zafirlukast: cysteinyl leukotriene receptor antagonists. Oral.", "S20"),
            F("**Zileuton:** 5-lipoxygenase inhibitor. Oral.", "S22"),
            F("**Roflumilast:** phosphodiesterase-4 inhibitor. Oral.", "S24"),
            F("**Theophylline:** methylxanthine bronchodilator. Oral, or intravenous as aminophylline.", "S26"),
        ],
        "moa": [
            F("Montelukast, zafirlukast: block cysteinyl leukotriene receptors and reduce bronchoconstriction, edema, and mucus signaling.", "S20"),
            F("Zileuton: inhibits 5-lipoxygenase and reduces leukotriene synthesis, one step earlier.", "S22"),
            F("Roflumilast: raises cyclic adenosine monophosphate in inflammatory cells and reduces inflammation. It is not a direct bronchodilator.", "S24; S25"),
            F("Theophylline: inhibits phosphodiesterases and antagonizes adenosine receptors at therapeutic and toxic concentrations.", "S26"),
        ],
        "indications": [
            F("Montelukast, zafirlukast: alternative or add-on asthma maintenance; exercise- and aspirin-related applications.", "S20"),
            F("Zileuton: alternative maintenance therapy in asthma.", "S22"),
            F("Roflumilast: reduce exacerbations in selected severe chronic obstructive pulmonary disease with chronic bronchitis.", "S24"),
            F("Theophylline: limited adjunctive bronchodilation.", "S26"),
        ],
        "adverse": [
            F("Montelukast: **serious neuropsychiatric effects**; the class also causes headache, and liver effects vary.", "S21"),
            F("Zileuton: liver injury, dyspepsia, headache.", "S23"),
            F("Roflumilast: diarrhea, weight loss, insomnia, and mood or suicidal symptoms.", "S25"),
            F("Theophylline: nausea, tremor, insomnia, then arrhythmia and seizure.", "S27"),
        ],
        "contra": [
            F("Zileuton: contraindicated in active liver disease or persistent ALT ≥3× normal.", "S23"),
            F("Roflumilast: contraindicated in moderate or severe hepatic impairment.", "S25"),
        ],
        "interactions": [
            F("Zafirlukast has metabolism interactions; do a warfarin interaction review.", "S21"),
            F("Zileuton raises theophylline or warfarin exposure through metabolism interactions.", "S23"),
            F("Roflumilast: strong enzyme inducers reduce exposure; inhibitors increase exposure.", "S25"),
            F("Theophylline: many enzyme inhibitors or inducers change its level, and tobacco smoke increases clearance.", "S27"),
        ],
        "pk": [F("Theophylline has a narrow therapeutic range.", "S27")],
        "monitoring": [
            F("Montelukast: discontinue for new neuropsychiatric symptoms.", "S21"),
            F("Zileuton: monitor liver enzymes.", "S23"),
            F("Roflumilast: monitor weight and neuropsychiatric symptoms.", "S25"),
            F("Theophylline: concentration monitoring and interaction review are essential.", "S27"),
        ],
        "pearls": [F("Leukotriene receptor antagonists are less effective than inhaled corticosteroids for most persistent asthma.", "S21")],
    },
    "figures": [
        {"image": "P2L01_leuko.png", "title": "Leukotriene pathway: two places to block", "src": "S20; S22",
         "caption": "Schematic (illustrative): zileuton stops leukotrienes from being made; montelukast and zafirlukast stop them from being heard at the receptor.",
         "viz": {"type": "pathway", "title": "leukotriene pathway", "h": 230,
                 "point": "Zileuton blocks the maker, montelukast blocks the receiver. Same result at the airway.",
                 "nodes": [{"id": "aa", "label": "Arachidonic\nacid", "glyph": "molecule", "x": 10, "y": 80, "w": 130, "col": "amber"},
                           {"id": "lox", "label": "5-lipoxygenase", "glyph": "enzyme", "x": 170, "y": 80, "w": 150, "col": "deep"},
                           {"id": "lt", "label": "Leukotrienes", "glyph": "signal", "x": 350, "y": 10, "w": 130, "col": "coral"},
                           {"id": "rec", "label": "CysLT\nreceptor", "glyph": "membrane", "x": 350, "y": 150, "w": 130, "col": "blue"},
                           {"id": "out", "label": "Constriction,\nedema, mucus", "glyph": "effect", "x": 505, "y": 80, "w": 128, "col": "coral"}],
                 "edges": [["aa", "lox"], ["lox", "lt"], ["lt", "rec"], ["rec", "out"]],
                 "drugs": [{"label": "Zileuton", "at": "lox", "off": ["lt"], "less": ["rec", "out"], "note": "Inhibits 5-lipoxygenase, so fewer leukotrienes are made. Monitor liver enzymes. (S22; S23)"},
                           {"label": "Montelukast", "at": "lt>rec", "off": ["rec"], "less": ["out"], "note": "Leukotrienes are still made but cannot act on the receptor. Stop it for new neuropsychiatric symptoms. (S20; S21)"}],
                 "read": "Pick a drug to see which step it blocks."}},
        {"image": "P2L01_camp.png", "title": "Three drugs, one messenger: cAMP", "src": "S8; S24; S26",
         "caption": "Schematic (illustrative): beta-2 agonists make more cAMP; theophylline and roflumilast slow its breakdown. Roflumilast acts in inflammatory cells, so it is not a bronchodilator.",
         "viz": {"type": "pathway", "title": "cAMP and phosphodiesterase", "h": 260,
                 "point": "Raise cAMP by making more of it or by breaking down less of it. Where it rises decides what you get.",
                 "nodes": [{"id": "b2", "label": "Beta-2\nreceptor", "glyph": "membrane", "x": 10, "y": 100, "w": 130, "col": "teal"},
                           {"id": "camp", "label": "cAMP", "glyph": "molecule", "x": 190, "y": 100, "w": 120, "col": "blue"},
                           {"id": "pde", "label": "PDE breaks\ndown cAMP", "glyph": "enzyme", "x": 175, "y": 195, "w": 150, "col": "coral"},
                           {"id": "sm", "label": "Smooth muscle\nrelaxes", "glyph": "effect", "x": 400, "y": 30, "w": 170, "col": "teal"},
                           {"id": "ic", "label": "Inflammatory\ncells quiet", "glyph": "cell", "x": 400, "y": 170, "w": 170, "col": "sage"}],
                 "edges": [["b2", "camp"], ["camp", "pde"], ["camp", "sm"], ["camp", "ic"]],
                 "drugs": [{"label": "Albuterol", "at": "b2", "more": ["camp"], "on": ["sm"], "note": "Activates beta-2 receptors, increases cAMP and relaxes smooth muscle. (S8)"},
                           {"label": "Theophylline", "at": "pde", "off": ["pde"], "more": ["camp"], "on": ["sm"], "note": "Inhibits phosphodiesterases and blocks adenosine receptors. Narrow therapeutic range: monitor levels. (S26; S27)"},
                           {"label": "Roflumilast", "at": "pde", "off": ["pde"], "more": ["camp"], "on": ["ic"], "note": "Raises cAMP in inflammatory cells. Not a direct bronchodilator. (S24; S25)"}],
                 "read": "Pick a drug to see how it raises cAMP."}},
    ],
    "comparisons": [
        {"title": "Four oral add-ons, told apart", "columns": ["Drug", "Target", "Use", "What stops you"],
         "rows": [["Montelukast", "Leukotriene receptor", "Asthma, exercise, aspirin-related", "New neuropsychiatric symptoms"],
                  ["Zileuton", "5-lipoxygenase", "Asthma alternative", "Liver disease, ALT ≥3× normal"],
                  ["Roflumilast", "PDE-4", "Severe COPD with chronic bronchitis", "Moderate or severe hepatic impairment; weight loss, mood"],
                  ["Theophylline", "PDEs and adenosine receptors", "Limited add-on bronchodilator", "Narrow range: arrhythmia, seizure"]],
         "src": "S20; S21; S22; S23; S24; S25; S26; S27"},
    ],
    "hooks": [
        {"kind": "why", "text": "Why does a smoker who quits become toxic on theophylline? Tobacco smoke speeds clearance; when smoking stops, clearance falls and the same dose gives a higher level.", "src": "S27"},
        {"kind": "mnemonic", "text": "Zi**LEU**ton lowers **LEU**kotriene production and worries the **L**iver; monte**LUKAST** blocks the receptor.", "src": "S20; S22; S23"},
    ],
    "high_yield": [
        F("Montelukast: stop for new mood, sleep, or behavior change.", "S21"),
        F("Zileuton: monitor liver enzymes; contraindicated at ALT ≥3× normal.", "S23"),
        F("Theophylline: narrow range; smoking lowers the level, quitting raises it.", "S27"),
    ],
    "questions": [
        Q(V, "A parent reports new nightmares and agitation in a child who began montelukast two weeks ago. What is the best response?",
          "Stop montelukast and reassess", "Discontinue for new neuropsychiatric symptoms (S21).",
          [("Continue it and recheck in months", "Serious neuropsychiatric effects need action now (S21)."), ("Add bupropion to treat the mood", "Not indicated here (S61)."),
           ("Double the dose to restore control", "This raises exposure (S21)."), ("Check a theophylline concentration", "The child is not taking theophylline (S27).")], "S21"),
        Q(V, "A man stable on theophylline quits smoking. One week later he has nausea, tremor and palpitations. What happened?",
          "Clearance fell and the level rose", "Tobacco smoke increases theophylline clearance, so quitting raises the level (S27).",
          [("Clearance rose and the level fell", "The reverse of what quitting does (S27)."), ("Nicotine withdrawal blocked its uptake", "Not the taught mechanism (S27)."),
           ("Adenosine receptors became more active", "Theophylline antagonizes them (S26)."), ("The drug began to induce its enzymes", "Not taught (S27).")], "S27"),
        Q(M, "Which drug lowers leukotriene synthesis rather than blocking the receptor?",
          "Zileuton", "Zileuton inhibits 5-lipoxygenase (S22).",
          [("Montelukast", "Receptor antagonist (S20)."), ("Zafirlukast", "Receptor antagonist (S20)."), ("Roflumilast", "PDE-4 inhibitor (S24)."), ("Omalizumab", "Binds free IgE (S33).")], "S22"),
        Q(V, "A thin patient with severe COPD and chronic bronchitis is a candidate for roflumilast. What needs follow-up?",
          "Weight and neuropsychiatric symptoms", "Monitor weight and neuropsychiatric symptoms (S25).",
          [("Serum level and smoking status", "Theophylline (S27)."), ("Visual acuity and color vision", "Ethambutol (S51)."),
           ("Uric acid and gout symptoms", "Pyrazinamide (S49)."), ("IgE level and body weight", "Omalizumab dosing, not roflumilast (S33).")], "S25"),
        Q(M, "Why is roflumilast unsuitable for relief of acute bronchospasm?",
          "It calms inflammatory cells, not smooth muscle", "It raises cAMP in inflammatory cells and is not a direct bronchodilator (S24; S25).",
          [("It is inhaled as a powder that acts too slowly", "It is oral (S24)."), ("It blocks beta-2 receptors on the airway muscle", "It does not (S24)."),
           ("It works only when leukotriene levels are high", "It acts on PDE-4, not leukotrienes (S24)."), ("It must be given by vein with a loading dose", "Oral drug (S24).")], "S24; S25"),
    ],
}

# ------------------------------------------------------------------ 5. combination inhalers and devices
C[DEV] = {
    "template": "concept", "objectives": ["P1.1", "G4", "G8"],
    "sections": {
        "definitions": [
            F("**Asthma combination:** inhaled corticosteroid plus long-acting beta-2 adrenergic receptor agonist.", "S29"),
            F("**MART/SMART:** ICS-formoterol used for maintenance and/or relief.", "S29"),
            F("**COPD dual bronchodilation:** long-acting muscarinic receptor antagonist plus long-acting beta-2 adrenergic receptor agonist.", "S29"),
            F("**Triple therapy:** inhaled corticosteroid plus both long-acting bronchodilator classes, for selected exacerbation-prone patients.", "S29"),
        ],
        "how": [
            F("**Metered-dose inhaler:** slow inhalation coordinated with actuation. A spacer may help.", "S30"),
            F("**Dry-powder inhaler:** forceful, deep inhalation. It depends on inspiratory flow.", "S30"),
            F("**Soft-mist inhaler:** slow inhalation through a mechanical mist.", "S30"),
            F("**Nebulizer:** tidal breathing, with a longer administration time.", "S30"),
        ],
        "clinical": [
            F("Technique is part of the prescription: **identify the exact device**, then **prepare and prime as directed**.", "S31"),
            F("**Use the correct inhalation pattern** and **hold the breath when required**.", "S31"),
            F("**Rinse after inhaled corticosteroid**, **clean and store the device**, and **check the dose counter and refill plan**.", "S31"),
            F("**The prescription is not only the drug: device technique, adherence and tobacco cessation are part of it.**", "S69"),
        ],
        "examples": [],
        "traps": [
            F("A weak or very breathless patient may not pull a dry powder in: choose a device that does not depend on inspiratory flow.", "S30"),
            F("Slow for a metered-dose or soft-mist inhaler, fast and deep for a dry powder. Mixing them up wastes the dose.", "S30"),
        ],
    },
    "figures": [
        {"image": "P2L01_device.png", "title": "Match the breath to the device", "src": "S30; S31",
         "caption": "Schematic (illustrative): four devices, three breathing patterns. The wrong pattern wastes the dose even when the drug is right.",
         "viz": {"type": "pathway", "chart": True, "title": "device choice", "h": 330,
                 "point": "Ask two things first: can this patient time a puff, and can they pull hard?",
                 "nodes": [{"id": "pt", "label": "Can the patient\ntime a puff or\npull hard?", "x": 10, "y": 135, "w": 170, "col": "deep"},
                           {"id": "mdi", "label": "Metered-dose:\nslow, timed breath", "x": 250, "y": 10, "w": 180, "col": "teal"},
                           {"id": "dpi", "label": "Dry powder:\nforceful, deep", "x": 250, "y": 90, "w": 180, "col": "coral"},
                           {"id": "smi", "label": "Soft mist:\nslow breath", "x": 250, "y": 170, "w": 180, "col": "blue"},
                           {"id": "neb", "label": "Nebulizer:\nnormal breathing", "x": 250, "y": 250, "w": 180, "col": "sage"},
                           {"id": "lung", "label": "Dose reaches\nthe airway", "x": 490, "y": 135, "w": 140, "col": "teal"}],
                 "edges": [["pt", "mdi"], ["pt", "dpi"], ["pt", "smi"], ["pt", "neb"], ["mdi", "lung"], ["dpi", "lung"], ["smi", "lung"], ["neb", "lung"]],
                 "drugs": [{"label": "Cannot time the puff", "at": None, "less": ["mdi"], "note": "Coordination is the weak point of a metered-dose inhaler. A spacer may help. (S30)"},
                           {"label": "Weak inspiratory flow", "at": None, "less": ["dpi"], "note": "A dry-powder inhaler depends on inspiratory flow. (S30)"},
                           {"label": "Needs tidal breathing", "at": None, "on": ["neb"], "note": "A nebulizer works with normal breathing but takes longer. (S30)"}],
                 "read": "Pick a patient problem to see which device suffers."}},
    ],
    "comparisons": [
        {"title": "Device and breath", "columns": ["Device", "How to breathe", "Weak point"],
         "rows": [["Metered-dose inhaler", "Slow, timed with actuation", "Coordination (spacer may help)"],
                  ["Dry-powder inhaler", "Forceful and deep", "Needs inspiratory flow"],
                  ["Soft-mist inhaler", "Slow", "Mechanical mist must be loaded as directed"],
                  ["Nebulizer", "Tidal breathing", "Longer administration time"]],
         "src": "S30; S31"},
    ],
    "hooks": [
        {"kind": "why", "text": "Why formoterol and not salmeterol for maintenance-and-relief? Relief needs a rapid onset, and formoterol has one.", "src": "S11; S29"},
        {"kind": "mnemonic", "text": "**M**ist, **M**etered: slow. **P**owder: **P**ull hard.", "src": "S30"},
    ],
    "high_yield": [
        F("Dry powder = forceful, deep breath; metered-dose and soft mist = slow breath.", "S30"),
        F("ICS-formoterol can be both maintenance and reliever (MART/SMART).", "S29"),
        F("Watch the patient use the device before you escalate the drug.", "S31"),
    ],
    "questions": [
        Q(V, "A frail patient with severe COPD cannot generate a strong breath in. Which device is the poorest fit?",
          "Dry-powder inhaler", "It depends on inspiratory flow (S30).",
          [("Soft-mist inhaler", "Slow inhalation of a mechanical mist (S30)."), ("Nebulizer with mask", "Tidal breathing is enough (S30)."),
           ("Metered-dose with spacer", "Slow inhalation; a spacer helps (S30)."), ("Nebulizer mouthpiece", "Tidal breathing is enough (S30).")], "S30"),
        Q(V, "A patient with asthma wants one inhaler for daily control and quick relief. Which combination fits?",
          "Budesonide with formoterol", "ICS-formoterol can be used for maintenance and/or relief (S29; S11).",
          [("Fluticasone with salmeterol", "Salmeterol lacks the rapid onset taught for formoterol (S11)."), ("Umeclidinium with vilanterol", "Dual bronchodilation without an ICS (S29)."),
           ("Albuterol with ipratropium", "No anti-inflammatory component (S16)."), ("Tiotropium with olodaterol", "LAMA plus LABA is COPD logic (S29).")], "S29; S11"),
        Q(M, "Which breathing pattern is correct for a metered-dose inhaler?",
          "Slow inhalation timed with the actuation", "Slow inhalation coordinated with actuation (S30).",
          [("Forceful, deep inhalation as fast as possible", "Dry-powder pattern (S30)."), ("Normal tidal breathing over several minutes", "Nebulizer pattern (S30)."),
           ("Rapid shallow breaths without any breath-hold", "Not a taught pattern (S30; S31)."), ("Exhale into the device, then inhale at once", "Not a taught step (S31).")], "S30"),
        Q(V, "A patient with COPD on LAMA plus LABA is hospitalized twice for exacerbations. Which component does triple therapy add?",
          "An inhaled corticosteroid", "Triple therapy is ICS plus both long-acting bronchodilators for exacerbation-prone patients (S29).",
          [("An oral leukotriene blocker", "An asthma option (S20)."), ("A second muscarinic blocker", "Same class; adds toxicity (S19)."),
           ("An injected IgE antibody", "Selected allergic asthma (S33)."), ("A daily systemic steroid", "Shortest exposure, for exacerbations (S15).")], "S29"),
    ],
}

# ------------------------------------------------------------------ 6. biologics
C[BIO] = {
    "template": "drug_class", "objectives": ["P1.1", *ALLG],
    "sections": {
        "overview": [F("**Severe-asthma biologics require phenotype and target matching.** They are add-ons for selected patients, never a replacement for controller therapy.", "S69; S7; S40")],
        "prototype": [
            F("**Omalizumab** (subcutaneous): immunoglobulin E-targeted monoclonal antibody.", "S33"),
            F("**Mepolizumab, reslizumab, benralizumab:** interleukin-5 pathway biologics. Subcutaneous, or intravenous for reslizumab.", "S35; S36"),
            F("**Dupilumab** (subcutaneous): interleukin-4 receptor alpha-targeted antibody.", "S37"),
            F("**Tezepelumab** (subcutaneous): thymic stromal lymphopoietin-targeted antibody.", "S39"),
        ],
        "moa": [
            F("Omalizumab binds free immunoglobulin E and reduces high-affinity receptor signaling.", "S33"),
            F("IL-5 agents target the interleukin-5 ligand or receptor and reduce eosinophilic inflammation.", "S35"),
            F("Benralizumab targets the receptor; mepolizumab and reslizumab target the ligand.", "S36"),
            F("Dupilumab blocks shared receptor signaling for interleukin-4 and interleukin-13.", "S37"),
            F("Tezepelumab blocks an upstream epithelial inflammatory signal.", "S39"),
        ],
        "indications": [
            F("Omalizumab: selected allergic asthma.", "S33"),
            F("IL-5 pathway drugs: selected eosinophilic asthma.", "S35"),
            F("Dupilumab: selected type 2 inflammatory asthma.", "S37"),
            F("Tezepelumab: selected severe asthma across a broader phenotype range.", "S39"),
        ],
        "adverse": [
            F("Omalizumab: **anaphylaxis**, injection reactions, headache.", "S34"),
            F("IL-5 agents: injection or infusion reactions, hypersensitivity, headache. Reslizumab: anaphylaxis.", "S36"),
            F("Dupilumab: injection reactions, conjunctivitis, transient eosinophilia.", "S38"),
            F("Tezepelumab: injection reactions, pharyngitis, hypersensitivity.", "S40"),
        ],
        "contra": [],
        "interactions": [F("Biologics have few major pharmacokinetic interactions.", "S34; S36; S38; S40")],
        "pk": [],
        "monitoring": [
            F("Omalizumab: confirm eligibility; initiate in a healthcare setting.", "S34"),
            F("Dupilumab: do not stop systemic glucocorticoids abruptly; monitor phenotype and response.", "S38"),
            F("Tezepelumab: assess response and continue foundational asthma management.", "S40"),
        ],
        "pearls": [],
    },
    "figures": [
        {"image": "P2L01_biologics.png", "title": "Where each biologic cuts the cascade", "src": "S5; S33; S35; S36; S37; S39",
         "caption": "Schematic (illustrative): an epithelial signal (TSLP) sits upstream; IL-4/IL-13, IL-5 and IgE are separate downstream arms. Blocking one arm helps only if that arm drives the patient’s asthma.",
         "viz": {"type": "pathway", "title": "type 2 inflammation cascade", "h": 330,
                 "point": "Upstream block (TSLP) is broad. Downstream blocks are precise, so the phenotype must match.",
                 "nodes": [{"id": "tslp", "label": "Epithelium\nreleases TSLP", "glyph": "signal", "x": 10, "y": 135, "w": 150, "col": "amber"},
                           {"id": "il4", "label": "IL-4 / IL-13", "glyph": "signal", "x": 215, "y": 30, "w": 150, "col": "blue"},
                           {"id": "il5", "label": "IL-5", "glyph": "signal", "x": 215, "y": 135, "w": 150, "col": "coral"},
                           {"id": "ige", "label": "Free IgE", "glyph": "signal", "x": 215, "y": 240, "w": 150, "col": "sage"},
                           {"id": "act", "label": "Inflammatory\ncell activation", "glyph": "cell", "x": 440, "y": 30, "w": 180, "col": "blue"},
                           {"id": "eos", "label": "Eosinophils", "glyph": "cell", "x": 440, "y": 135, "w": 180, "col": "coral"},
                           {"id": "mast", "label": "Mast cell\nsignaling", "glyph": "cell", "x": 440, "y": 240, "w": 180, "col": "sage"}],
                 "edges": [["tslp", "il4"], ["tslp", "il5"], ["tslp", "ige"], ["il4", "act"], ["il5", "eos"], ["ige", "mast"]],
                 "drugs": [{"label": "Tezepelumab", "at": "tslp", "less": ["il4", "il5", "ige"], "note": "Blocks the upstream epithelial signal, so it fits a broader phenotype range. (S39)"},
                           {"label": "Dupilumab", "at": "il4>act", "less": ["act"], "note": "Blocks the receptor subunit shared by IL-4 and IL-13: type 2 inflammatory asthma. (S37)"},
                           {"label": "Mepolizumab, reslizumab", "at": "il5", "less": ["eos"], "note": "Bind the IL-5 ligand: eosinophilic asthma. Reslizumab is intravenous and can cause anaphylaxis. (S35; S36)"},
                           {"label": "Benralizumab", "at": "il5>eos", "less": ["eos"], "note": "Targets the IL-5 receptor, not the ligand. (S36)"},
                           {"label": "Omalizumab", "at": "ige", "less": ["mast"], "note": "Binds free IgE: allergic asthma. Start it in a healthcare setting because of anaphylaxis. (S33; S34)"}],
                 "read": "Pick a biologic to see its target."}},
    ],
    "comparisons": [
        {"title": "Match the biologic to the phenotype", "columns": ["Biologic", "Target", "Phenotype", "Watch for"],
         "rows": [["Omalizumab", "Free IgE", "Allergic", "Anaphylaxis: start in a healthcare setting"],
                  ["Mepolizumab, reslizumab", "IL-5 ligand", "Eosinophilic", "Reslizumab is IV: anaphylaxis"],
                  ["Benralizumab", "IL-5 receptor", "Eosinophilic", "Hypersensitivity, headache"],
                  ["Dupilumab", "IL-4 receptor alpha (IL-4, IL-13)", "Type 2 inflammatory", "Conjunctivitis, transient eosinophilia"],
                  ["Tezepelumab", "TSLP", "Broader range", "Pharyngitis"]],
         "src": "S33; S34; S35; S36; S37; S38; S39; S40"},
    ],
    "hooks": [
        {"kind": "why", "text": "Why does tezepelumab fit more phenotypes? It blocks a signal at the top of the cascade, before the allergic and eosinophilic arms split.", "src": "S39; S5"},
        {"kind": "mnemonic", "text": "**Ben**ralizumab goes for the re**cep**tor; me**poli**zumab and res**li**zumab grab the **li**gand.", "src": "S36"},
    ],
    "high_yield": [
        F("IgE = omalizumab; IL-5 = mepolizumab, reslizumab, benralizumab; IL-4/13 = dupilumab; TSLP = tezepelumab.", "S33; S35; S37; S39"),
        F("Anaphylaxis: omalizumab and reslizumab.", "S34; S36"),
        F("Never stop systemic steroids abruptly when a biologic starts.", "S38"),
    ],
    "questions": [
        Q(V, "A patient with severe asthma uncontrolled on ICS-LABA has a high blood eosinophil count and no allergic sensitization. Which drug matches the phenotype?",
          "Mepolizumab", "IL-5 pathway biologics are for selected eosinophilic asthma (S35).",
          [("Omalizumab", "For allergic asthma (S33)."), ("Roflumilast", "For severe COPD (S24)."), ("Zafirlukast", "A leukotriene antagonist (S20)."), ("Varenicline", "Tobacco cessation (S59).")], "S35"),
        Q(M, "How does benralizumab differ from mepolizumab?",
          "It targets the IL-5 receptor, not the ligand", "Benralizumab targets the receptor; mepolizumab and reslizumab the ligand (S36).",
          [("It binds free IgE before it reaches mast cells", "Omalizumab (S33)."), ("It blocks the receptor shared by IL-4 and IL-13", "Dupilumab (S37)."),
           ("It neutralizes TSLP released by the epithelium", "Tezepelumab (S39)."), ("It inhibits 5-lipoxygenase within eosinophils", "Zileuton (S22).")], "S36"),
        Q(V, "A patient will receive the first dose of omalizumab. Where should it be given, and why?",
          "In a healthcare setting, for anaphylaxis risk", "Anaphylaxis is a listed effect; initiate in a healthcare setting (S34).",
          [("At home, since reactions are only at the site", "Anaphylaxis can occur (S34)."), ("In an infusion unit, since it is intravenous", "It is subcutaneous (S33)."),
           ("In an eye clinic, for baseline color vision", "Ethambutol monitoring (S51)."), ("In a lab, for liver enzymes before each dose", "Not taught for omalizumab (S34).")], "S34"),
        Q(V, "A patient with steroid-dependent asthma starts dupilumab and plans to stop prednisone tomorrow. What do you advise?",
          "Do not stop the prednisone abruptly", "Do not stop systemic glucocorticoids abruptly (S38).",
          [("Stop it now to limit the drug interaction", "Few major interactions exist (S38)."), ("Switch the prednisone to a live vaccine", "Live vaccines are a steroid concern (S15)."),
           ("Double the prednisone for the first month", "Not taught (S38)."), ("Stop both if the eyes become irritated", "Conjunctivitis is a known effect to manage (S38).")], "S38"),
        Q(M, "Which biologic acts furthest upstream in airway inflammation?",
          "Tezepelumab", "It blocks an upstream epithelial signal, TSLP (S39).",
          [("Omalizumab", "Acts on free IgE (S33)."), ("Reslizumab", "Acts on IL-5 (S36)."), ("Benralizumab", "Acts on the IL-5 receptor (S36)."), ("Dupilumab", "Acts on the IL-4 receptor (S37).")], "S39"),
    ],
}

# ------------------------------------------------------------------ 7. TB drugs
C[TBD] = {
    "template": "drug_class", "objectives": ["P1.2", *ALLG],
    "sections": {
        "overview": [
            F("First-line drugs for drug-susceptible tuberculosis: isoniazid, rifampin, pyrazinamide, and ethambutol.", "S42; S52"),
            F("TB is hard to treat: slow growth reduces susceptibility to many antibacterial medications, and lipid-rich cell walls limit medication penetration.", "S43"),
            F("Some organisms survive inside cells (intracellularly) or persist in less active states.", "S43"),
        ],
        "prototype": [
            F("**Isoniazid:** mycolic acid synthesis inhibitor. Oral or intramuscular.", "S44"),
            F("**Rifampin**, rifapentine, rifabutin: rifamycins. Oral, with intravenous for rifampin.", "S46"),
            F("**Pyrazinamide:** oral.", "S48"),
            F("**Ethambutol:** arabinogalactan synthesis inhibitor. Oral.", "S50"),
        ],
        "moa": [
            F("Isoniazid inhibits synthesis of mycolic acids required for the mycobacterial cell wall.", "S44; S42"),
            F("Rifamycins inhibit deoxyribonucleic acid-dependent ribonucleic acid polymerase (DNA-dependent RNA polymerase).", "S46; S42"),
            F("Pyrazinamide is converted to an active metabolite and has activity in acidic intracellular environments.", "S48; S42"),
            F("Ethambutol inhibits arabinosyl transferase and impairs cell-wall synthesis.", "S50; S42"),
        ],
        "indications": [
            F("Isoniazid: active tuberculosis combination therapy; selected latent tuberculosis infection regimens.", "S44"),
            F("Rifamycins: active tuberculosis combination therapy; selected latent infection regimens.", "S46"),
            F("Pyrazinamide: intensive phase of active tuberculosis treatment.", "S48"),
            F("Ethambutol: initial active tuberculosis therapy until susceptibility permits narrowing.", "S50"),
        ],
        "adverse": [
            F("Isoniazid: potentially fatal hepatitis, peripheral neuropathy, and central nervous system toxicity.", "S45"),
            F("Rifamycins: hepatotoxicity, orange body fluids, flu-like syndrome, cytopenias.", "S47"),
            F("Pyrazinamide: hepatotoxicity, hyperuricemia, arthralgia, gastrointestinal effects.", "S49"),
            F("Ethambutol: optic neuritis with reduced visual acuity and red-green color discrimination change.", "S51"),
        ],
        "contra": [],
        "interactions": [
            F("Isoniazid inhibits metabolism of selected antiseizure medications; alcohol adds liver risk.", "S45"),
            F("Rifamycins: strong enzyme induction lowers exposure to many medications, including hormonal contraceptives.", "S47"),
            F("Pyrazinamide: other hepatotoxic medications and alcohol add risk.", "S49"),
            F("Ethambutol: aluminum-containing antacids reduce absorption.", "S51"),
        ],
        "pk": [],
        "monitoring": [
            F("Isoniazid: give pyridoxine when neuropathy risk is increased; monitor liver symptoms and adherence.", "S45"),
            F("Rifamycins: perform a complete interaction review.", "S47"),
            F("Pyrazinamide: monitor liver risk and gout symptoms.", "S49"),
            F("Ethambutol: obtain baseline and follow-up visual acuity and color vision; adjust for kidney function.", "S51"),
        ],
        "pearls": [
            F("Rifamycins: counsel about harmless body-fluid discoloration and contraception implications.", "S47"),
            F("Pyrazinamide shortens treatment when used in the intensive phase.", "S49"),
        ],
    },
    "figures": [
        {"image": "P2L01_tb.png", "title": "Four drugs, four targets in one bacillus", "src": "S42; S44; S46; S48; S50",
         "caption": "Schematic (illustrative): isoniazid and ethambutol attack different layers of the cell wall, rifampin stops RNA synthesis, and pyrazinamide works on organisms in acidic compartments inside cells.",
         "viz": {"type": "pathway", "title": "tuberculosis drug targets", "h": 330,
                 "point": "Each drug hits a different target, so a mutant that escapes one is still killed by another.",
                 "nodes": [{"id": "myc", "label": "Mycolic acids\n(cell wall)", "glyph": "membrane", "x": 10, "y": 20, "w": 180, "col": "blue"},
                           {"id": "ara", "label": "Arabinogalactan\n(cell wall)", "glyph": "membrane", "x": 10, "y": 100, "w": 180, "col": "teal"},
                           {"id": "rna", "label": "RNA polymerase", "glyph": "enzyme", "x": 10, "y": 180, "w": 180, "col": "coral"},
                           {"id": "acid", "label": "Bacilli in acidic\ncompartments", "glyph": "cell", "x": 10, "y": 260, "w": 180, "col": "amber"},
                           {"id": "wall", "label": "Intact\ncell wall", "glyph": "cell", "x": 270, "y": 60, "w": 150, "col": "blue"},
                           {"id": "live", "label": "TB survives", "glyph": "effect", "x": 480, "y": 140, "w": 150, "col": "deep"}],
                 "edges": [["myc", "wall"], ["ara", "wall"], ["wall", "live"], ["rna", "live"], ["acid", "live"]],
                 "drugs": [{"label": "Isoniazid", "at": "myc", "off": ["myc"], "less": ["wall", "live"], "note": "Blocks mycolic acid synthesis. Hepatitis and neuropathy: give pyridoxine when risk is increased. (S44; S45)"},
                           {"label": "Ethambutol", "at": "ara", "off": ["ara"], "less": ["wall", "live"], "note": "Blocks arabinosyl transferase. Check visual acuity and color vision. (S50; S51)"},
                           {"label": "Rifampin", "at": "rna", "off": ["rna"], "less": ["live"], "note": "Inhibits DNA-dependent RNA polymerase. Orange fluids, strong enzyme induction. (S46; S47)"},
                           {"label": "Pyrazinamide", "at": "acid", "off": ["acid"], "less": ["live"], "note": "Active in acidic intracellular environments; shortens treatment. Hyperuricemia and liver risk. (S48; S49)"}],
                 "read": "Pick a drug to see its target."}},
    ],
    "comparisons": [
        {"title": "The four first-line drugs", "columns": ["Drug", "Target", "Signature toxicity", "Do this"],
         "rows": [["Isoniazid", "Mycolic acid synthesis", "Hepatitis, neuropathy", "Pyridoxine if at risk"],
                  ["Rifampin", "RNA polymerase", "Orange fluids, enzyme induction", "Review every other drug; contraception"],
                  ["Pyrazinamide", "Acidic intracellular organisms", "Hyperuricemia, liver injury", "Ask about gout symptoms"],
                  ["Ethambutol", "Arabinosyl transferase", "Optic neuritis, red-green change", "Baseline and follow-up vision; renal dosing"]],
         "src": "S44; S45; S46; S47; S48; S49; S50; S51"},
    ],
    "hooks": [
        {"kind": "mnemonic", "text": "**R**ifampin: **R**NA polymerase, **R**ed-orange fluids, **R**evs up enzymes. **E**thambutol: **E**yes. **P**yrazinamide: **P**ainful joints. **I**soniazid: **I**njures nerves and liver.", "src": "S45; S46; S47; S49; S51"},
        {"kind": "why", "text": "Why does a patient on rifampin need another form of contraception? Strong enzyme induction lowers hormone exposure, so the pill can fail.", "src": "S47"},
    ],
    "high_yield": [
        F("Isoniazid + neuropathy risk = pyridoxine.", "S45"),
        F("Rifampin lowers hormonal contraceptive levels; orange fluids are harmless.", "S47"),
        F("Ethambutol: visual acuity and red-green color vision, baseline and follow-up.", "S51"),
    ],
    "questions": [
        Q(V, "A patient on four-drug TB therapy says red traffic lights look washed out. Which drug is responsible?",
          "Ethambutol", "Ethambutol causes optic neuritis with red-green color change (S51).",
          [("Isoniazid", "Hepatitis and neuropathy (S45)."), ("Rifampin", "Orange fluids and induction (S47)."), ("Pyrazinamide", "Hyperuricemia (S49)."), ("Rifapentine", "A rifamycin (S47).")], "S51"),
        Q(V, "A woman on an oral contraceptive starts rifampin. What is the key counseling point?",
          "The pill may fail; use another method", "Rifamycins induce enzymes and lower hormonal contraceptive exposure (S47).",
          [("The pill will raise the rifampin level", "Induction lowers other drugs (S47)."), ("Orange urine means the liver is failing", "Discoloration is harmless (S47)."),
           ("Pyridoxine keeps the pill effective", "Pyridoxine prevents isoniazid neuropathy (S45)."), ("Take an antacid to protect the pill", "Antacids matter for ethambutol (S51).")], "S47"),
        Q(V, "A patient with diabetes and heavy alcohol use begins isoniazid. What should be added?",
          "Pyridoxine", "Give pyridoxine when neuropathy risk is increased (S45).",
          [("Allopurinol", "Not taught; hyperuricemia is a pyrazinamide effect (S49)."), ("Prednisone", "Not part of this plan (S14)."), ("Bupropion", "A cessation drug (S61)."), ("Ipratropium", "A bronchodilator (S16).")], "S45"),
        Q(M, "Which drug blocks DNA-dependent RNA polymerase?",
          "Rifampin", "Rifamycins inhibit DNA-dependent RNA polymerase (S46).",
          [("Isoniazid", "Mycolic acid synthesis (S44)."), ("Ethambutol", "Arabinosyl transferase (S50)."), ("Pyrazinamide", "Acidic intracellular activity (S48)."), ("Aztreonam", "Inhaled in cystic fibrosis (S67).")], "S46"),
        Q(M, "Why does pyrazinamide help against organisms the other drugs miss?",
          "It is active in acidic spaces inside cells", "It has activity in acidic intracellular environments (S48).",
          [("It blocks mycolic acid synthesis in the wall", "Isoniazid (S44)."), ("It halts arabinosyl transferase in the wall", "Ethambutol (S50)."),
           ("It induces the enzymes that activate isoniazid", "Induction is a rifamycin effect (S47)."), ("It keeps the other drugs from being cleared", "Not taught (S48).")], "S48"),
        Q(V, "During intensive-phase TB treatment a patient develops a hot, painful great toe. Which drug most likely contributed?",
          "Pyrazinamide", "Pyrazinamide causes hyperuricemia; monitor gout symptoms (S49).",
          [("Ethambutol", "Optic neuritis (S51)."), ("Isoniazid", "Hepatitis and neuropathy (S45)."), ("Rifampin", "Orange fluids, flu-like syndrome (S47)."), ("Pyridoxine", "A vitamin that prevents neuropathy (S45).")], "S49"),
    ],
}

# ------------------------------------------------------------------ 8. TB regimens
C[REG] = {
    "template": "concept", "objectives": ["P1.2", "G3", "G7"],
    "sections": {
        "definitions": [
            F("**Latent tuberculosis infection:** no evidence of active disease. Goal: prevent progression.", "S53"),
            F("**Active tuberculosis disease:** symptoms, imaging, microbiology, or clinical evidence. Goal: cure and prevent transmission/resistance.", "S53"),
        ],
        "how": [
            F("Active disease requires multidrug therapy, because resistance emerges readily when effective combination therapy is not maintained.", "S43; S53"),
            F("**Intensive phase:** multiple active medications rapidly reduce organism burden and protect against resistance. The traditional regimen includes isoniazid, rifampin, pyrazinamide, and ethambutol.", "S52"),
            F("**Continuation phase:** the regimen narrows after susceptibility and response are known. Isoniazid and a rifamycin remain central in the traditional course.", "S52"),
            F("A four-month rifapentine–moxifloxacin regimen is an option for eligible patients.", "S52"),
        ],
        "clinical": [
            F("Latent infection: prefer 3–4 month rifamycin-based regimens.", "S53"),
            F("Expect treatment to be continued for months, guided by susceptibility results and the clinical response.", "S43"),
            F("Monitoring: baseline and symptom-triggered liver assessment, plus medication interaction review, especially for rifamycins.", "S54"),
            F("Monitoring: visual acuity and color vision for ethambutol, pyridoxine when isoniazid neuropathy risk is increased, and kidney-function adjustment where required.", "S54"),
            F("Support: adherence support, drug susceptibility testing, public-health coordination, and respiratory isolation when indicated.", "S54"),
            F("**Four parts to every active pulmonary tuberculosis plan: multidrug therapy, susceptibility testing, adherence support, toxicity monitoring.**", "S69"),
        ],
        "examples": [],
        "traps": [
            F("Exclude active disease before monotherapy or abbreviated latent regimens. One drug for active TB breeds resistance.", "S53; S43"),
            F("Latent infection uses a different regimen, not the four-medication regimen for active disease.", "S42; S53"),
        ],
    },
    "figures": [
        {"image": "P2L01_tbplan.png", "title": "Latent or active? The first question decides everything", "src": "S42; S52; S53",
         "caption": "Schematic (illustrative): rule out active disease first. Latent infection gets a short rifamycin-based regimen; active disease gets four drugs, then a narrower continuation phase.",
         "viz": {"type": "pathway", "chart": True, "title": "latent and active TB plans", "h": 300,
                 "point": "Different goal, different regimen. Never start a latent regimen until active disease is excluded.",
                 "nodes": [{"id": "ask", "label": "Active disease\nexcluded?", "x": 10, "y": 120, "w": 140, "col": "deep"},
                           {"id": "lat", "label": "Latent: prevent\nprogression", "x": 190, "y": 30, "w": 150, "col": "teal"},
                           {"id": "act", "label": "Active: cure, stop\nspread", "x": 190, "y": 210, "w": 150, "col": "coral"},
                           {"id": "rif", "label": "3–4 month\nrifamycin-based", "x": 480, "y": 30, "w": 150, "col": "teal"},
                           {"id": "four", "label": "Intensive:\nfour drugs", "x": 365, "y": 210, "w": 122, "col": "coral"},
                           {"id": "two", "label": "Continuation:\nINH + rifamycin", "x": 508, "y": 210, "w": 126, "col": "amber"}],
                 "edges": [["ask", "lat"], ["ask", "act"], ["lat", "rif"], ["act", "four"], ["four", "two"]],
                 "drugs": [{"label": "Rifampin", "at": None, "on": ["rif", "four", "two"], "note": "The rifamycin appears in both plans: alone or in short regimens for latent infection, and in both phases for active disease. (S46; S52; S53)"},
                           {"label": "Isoniazid", "at": None, "on": ["four", "two"], "note": "Central in both phases of the traditional course; also part of selected latent regimens. (S44; S52)"},
                           {"label": "Pyrazinamide, ethambutol", "at": None, "on": ["four"], "note": "Intensive phase. Ethambutol continues only until susceptibility permits narrowing. (S48; S50)"}],
                 "read": "Pick a drug to see which phases it belongs to."}},
    ],
    "comparisons": [
        {"title": "Latent vs. active TB", "columns": ["", "Latent infection", "Active disease"],
         "rows": [["Evidence", "None of active disease", "Symptoms, imaging, microbiology, or clinical"],
                  ["Goal", "Prevent progression", "Cure; prevent transmission and resistance"],
                  ["Regimen", "3–4 months, rifamycin-based", "Multidrug: intensive, then continuation"]],
         "src": "S52; S53; S54"},
    ],
    "hooks": [{"kind": "why", "text": "Why four drugs at the start? The organism burden is high and susceptibility is unknown. Several active drugs cut the burden fast and protect each other from resistance.", "src": "S52; S43"}],
    "high_yield": [
        F("Rule out active TB before any latent regimen.", "S53"),
        F("Active TB: isoniazid, rifampin, pyrazinamide, ethambutol, then narrow to isoniazid plus a rifamycin.", "S52"),
        F("Latent TB: 3–4 months, rifamycin-based.", "S53"),
    ],
    "questions": [
        Q(V, "An asymptomatic nurse has a positive TB blood test. What must happen before a latent TB regimen starts?",
          "Active disease must be excluded", "Exclude active disease before monotherapy or abbreviated latent regimens (S53).",
          [("Four drugs must be started at once", "That treats active disease (S52)."), ("Color vision must return to normal", "Vision checks are for ethambutol (S51)."),
           ("Isolation must last for two months", "Isolation is for active disease when indicated (S54)."), ("Uric acid must fall below normal", "Not a requirement (S49).")], "S53"),
        Q(V, "Cultures show a fully susceptible isolate, and the patient is improving after the intensive phase. What happens next?",
          "Narrow to isoniazid plus a rifamycin", "The regimen narrows once susceptibility and response are known (S52).",
          [("Continue all four drugs to the end", "The regimen narrows (S52)."), ("Stop all treatment and observe", "Treatment continues for months (S43)."),
           ("Continue ethambutol as single therapy", "Monotherapy breeds resistance (S43; S53)."), ("Change to pyrazinamide for life", "Used in the intensive phase (S48).")], "S52"),
        Q(M, "Why is active TB never treated with one drug?",
          "Resistance emerges readily without combinations", "Resistance emerges when effective combination therapy is not maintained (S43).",
          [("Single drugs cannot be absorbed by mouth alone", "First-line drugs are oral (S44; S48)."), ("One drug cannot be given for more than a week", "Latent regimens last months (S53)."),
           ("Two drugs are needed to block enzyme induction", "Combination does not prevent induction (S47)."), ("Each drug works only in the presence of alcohol", "Alcohol adds liver risk (S45; S49).")], "S43"),
        Q(M, "Which goal belongs to latent rather than active TB treatment?",
          "Prevent progression to disease", "Latent goal: prevent progression (S53).",
          [("Reduce a high organism burden", "Intensive phase of active TB (S52)."), ("Cure the established disease", "Active TB (S53)."),
           ("Prevent ongoing transmission", "Active TB (S53)."), ("Protect against new resistance", "Active multidrug therapy (S52).")], "S53"),
    ],
}

# ------------------------------------------------------------------ 9. tobacco
C[TOB] = {
    "template": "drug_class", "objectives": ["P1.2", *ALLG],
    "sections": {
        "overview": [
            F("**Tobacco cessation is a core pulmonary treatment, not an optional add-on.** Treat nicotine dependence as a chronic condition.", "S56"),
            F("Assess: current products, daily pattern, prior attempts, withdrawal symptoms.", "S56"),
            F("Select: patient preference, contraindications, combination strategy, coverage.", "S56"),
            F("Support: set a plan, behavioral counseling, follow-up, relapse management.", "S56"),
        ],
        "prototype": [
            F("**Nicotine** replacement therapy (NRT): nicotine patch (transdermal), gum and lozenge (buccal), oral inhaler (inhalation), nasal spray (intranasal).", "S57"),
            F("**Varenicline:** partial nicotinic receptor agonist. Oral.", "S59"),
            F("**Bupropion sustained release:** norepinephrine and dopamine reuptake inhibitor. Oral.", "S61"),
        ],
        "moa": [
            F("NRT replaces nicotine with controlled exposure and reduces withdrawal.", "S57"),
            F("Varenicline partially activates alpha-4 beta-2 nicotinic acetylcholine receptors and reduces nicotine reinforcement.", "S59"),
            F("Bupropion inhibits norepinephrine and dopamine reuptake and reduces nicotine withdrawal.", "S61"),
        ],
        "indications": [F("All three are for tobacco cessation.", "S57; S59; S61")],
        "adverse": [
            F("NRT: nausea, hiccups, local irritation, palpitations, and sleep disturbance with the patch.", "S58"),
            F("Varenicline: nausea, insomnia, abnormal dreams, rare hypersensitivity.", "S60"),
            F("Bupropion: insomnia, dry mouth, anxiety, seizure risk, and suicidality in younger patients.", "S62"),
        ],
        "contra": [F("Bupropion is contraindicated with seizures, anorexia/bulimia, and abrupt alcohol/sedative withdrawal.", "S62")],
        "interactions": [
            F("NRT: continued nicotine or tobacco exposure adds toxicity.", "S58"),
            F("Varenicline: alcohol effects may change.", "S60"),
            F("Bupropion: monoamine oxidase inhibitors, other bupropion products, and medications that lower seizure threshold.", "S62"),
        ],
        "pk": [
            F("Varenicline needs dose adjustment for kidney function.", "S60"),
            F("Bupropion: dose earlier in the day.", "S62"),
        ],
        "monitoring": [F("Varenicline: monitor tolerability and behavioral symptoms.", "S60")],
        "pearls": [
            F("Combination NRT: the long-acting patch covers baseline withdrawal; a short-acting formulation handles breakthrough cravings.", "S58"),
            F("Continue the patch after a smoking lapse.", "S58"),
            F("Start varenicline before the planned quit date or use a flexible quit approach.", "S60"),
        ],
    },
    "figures": [
        {"image": "P2L01_nicotine.png", "title": "Three ways to loosen nicotine’s grip", "src": "S57; S59; S61",
         "caption": "Schematic (illustrative): nicotine activates α4β2 receptors and reinforces smoking; when it falls, withdrawal follows. Each drug acts at a different point.",
         "viz": {"type": "pathway", "title": "nicotine dependence", "h": 300,
                 "point": "Withdrawal pulls people back and reinforcement keeps them there. Match the drug to both.",
                 "nodes": [{"id": "cig", "label": "Cigarette\nnicotine", "glyph": "signal", "x": 10, "y": 40, "w": 140, "col": "amber"},
                           {"id": "rec", "label": "α4β2 nicotinic\nreceptor", "glyph": "membrane", "x": 220, "y": 40, "w": 170, "col": "blue"},
                           {"id": "rew", "label": "Reinforcement", "glyph": "effect", "x": 460, "y": 40, "w": 170, "col": "coral"},
                           {"id": "quit", "label": "Quitting: nicotine\nfalls", "glyph": "signal", "x": 10, "y": 200, "w": 160, "col": "deep"},
                           {"id": "wd", "label": "Withdrawal,\ncravings", "glyph": "effect", "x": 460, "y": 200, "w": 170, "col": "coral"}],
                 "edges": [["cig", "rec"], ["rec", "rew"], ["quit", "wd"]],
                 "drugs": [{"label": "Nicotine patch + gum", "at": "quit", "less": ["wd"], "note": "Controlled replacement: the patch covers baseline withdrawal, the short-acting form covers breakthrough cravings. (S57; S58)"},
                           {"label": "Varenicline", "at": "rec", "less": ["rew"], "note": "Partial agonist at the α4β2 receptor: reduces nicotine reinforcement. Nausea and abnormal dreams. (S59; S60)"},
                           {"label": "Bupropion SR", "at": "quit>wd", "less": ["wd"], "note": "Blocks norepinephrine and dopamine reuptake and reduces withdrawal. Never with a seizure or eating disorder. (S61; S62)"}],
                 "read": "Pick a treatment to see what it changes."}},
    ],
    "comparisons": [
        {"title": "Choosing a cessation drug", "columns": ["Drug", "Good to know", "Avoid or adjust"],
         "rows": [["NRT", "Combine patch + short-acting; keep the patch on after a lapse", "Ongoing tobacco adds nicotine toxicity"],
                  ["Varenicline", "Start before the quit date; nausea, abnormal dreams", "Adjust for kidney function"],
                  ["Bupropion SR", "Dose earlier in the day; insomnia, dry mouth", "Seizures, anorexia/bulimia, alcohol or sedative withdrawal, MAO inhibitors"]],
         "src": "S58; S60; S62"},
    ],
    "hooks": [
        {"kind": "why", "text": "Why can varenicline cut the pleasure of a cigarette? A partial agonist sits on the receptor and gives a small signal, so nicotine has less left to reinforce.", "src": "S59"},
        {"kind": "mnemonic", "text": "Bupropion **S**R: no **S**eizures, no **S**tarvation disorders, no **S**udden sedative or alcohol stop.", "src": "S62"},
    ],
    "high_yield": [
        F("Patch for the baseline, gum or lozenge for cravings.", "S58"),
        F("Bupropion: contraindicated with seizures, anorexia/bulimia, abrupt alcohol or sedative withdrawal.", "S62"),
        F("Varenicline: partial α4β2 agonist, nausea and abnormal dreams, renal dosing.", "S59; S60"),
    ],
    "questions": [
        Q(V, "A 28-year-old smoker with bulimia nervosa wants a pill to quit. Which drug is contraindicated?",
          "Bupropion", "Contraindicated in seizures, anorexia/bulimia and abrupt alcohol/sedative withdrawal (S62).",
          [("Varenicline", "Not listed as contraindicated here (S60)."), ("Nicotine gum", "No such contraindication taught (S58)."), ("Nicotine patch", "No such contraindication taught (S58)."), ("Nicotine lozenge", "No such contraindication taught (S58).")], "S62"),
        Q(V, "A patient on a nicotine patch smokes one cigarette at a party. What is the best advice?",
          "Keep using the patch and continue the plan", "Continue the patch after a smoking lapse (S58).",
          [("Remove the patch until the next quit attempt", "A lapse is not a reason to stop (S58)."), ("Wear two patches the next day to compensate", "Adds nicotine toxicity (S58)."),
           ("Switch to bupropion the same evening instead", "Not needed; also dose it earlier in the day (S62)."), ("Stop all treatment, since the attempt failed", "Dependence is chronic; manage relapse (S56).")], "S58"),
        Q(M, "How does varenicline reduce smoking?",
          "Partial agonism at α4β2 nicotinic receptors", "It partially activates α4β2 receptors and reduces reinforcement (S59).",
          [("Full replacement of nicotine through the skin", "Nicotine patch (S57)."), ("Reuptake block of norepinephrine and dopamine", "Bupropion (S61)."),
           ("Muscarinic receptor block in airway muscle", "Ipratropium (S16)."), ("Adenosine receptor block in the brain stem", "Not taught; theophylline blocks adenosine (S26).")], "S59"),
        Q(V, "A patient on the patch has steady relief but sudden cravings after meals. What should be added?",
          "A short-acting nicotine form such as gum", "Patch plus a short-acting form covers baseline and breakthrough cravings (S58).",
          [("A second long-acting patch worn overnight", "Sleep disturbance and toxicity (S58)."), ("Extended-release theophylline every evening", "Not a cessation drug (S26)."),
           ("A benzonatate capsule chewed as it is needed", "Never chewed; an antitussive (S66)."), ("A cigarette after meals until cravings fade", "Adds nicotine exposure (S58).")], "S58"),
        Q(M, "Which adverse effect points to varenicline rather than bupropion?",
          "Abnormal dreams", "Nausea, insomnia and abnormal dreams are varenicline effects (S60).",
          [("Seizure risk", "Bupropion (S62)."), ("Dry mouth", "Bupropion (S62)."), ("Hiccups", "Nicotine replacement (S58)."), ("Anxiety", "Bupropion (S62).")], "S60"),
    ],
}

# ------------------------------------------------------------------ 10. cough and specialized
C[COU] = {
    "template": "concept", "objectives": ["P1.2", "G2", "G6", "G8"],
    "sections": {
        "definitions": [
            F("**Dextromethorphan** acts centrally; **benzonatate** anesthetizes respiratory stretch receptors. Both are oral, nonopioid antitussives.", "S65"),
            F("**Surfactant** (beractant, calfactant, poractant alfa): intratracheal replacement for neonatal respiratory distress syndrome.", "S68"),
            F("**Chemical pleurodesis** (talc): creates pleural inflammation and adhesion to prevent recurrent pneumothorax or pleural effusion.", "S68"),
        ],
        "how": [
            F("Treat the cause before suppressing the symptom: review duration, severity, and red flags.", "S64"),
            F("Identify asthma, chronic obstructive pulmonary disease, infection, gastroesophageal reflux, upper-airway disease, or a medication cause.", "S64"),
            F("**Cystic fibrosis by purpose:** airway hydration and mucus = hypertonic saline, dornase alfa, airway clearance.", "S67"),
            F("Cystic fibrosis protein modulation: potentiator and corrector combinations chosen by genotype.", "S67"),
            F("Cystic fibrosis chronic airway infection: inhaled tobramycin or aztreonam; culture and resistance guide therapy.", "S67"),
        ],
        "clinical": [
            F("Antitussives are for selected bothersome nonproductive cough.", "S65"),
            F("Adverse effects: drowsiness and dizziness; dextromethorphan misuse and serotonin toxicity; benzonatate overdose can be fatal.", "S66"),
            F("Dextromethorphan: monoamine oxidase inhibitors are contraindicated within 14 days. Caution with serotonergic medications and central depressants.", "S66"),
            F("Swallow benzonatate capsules whole and store them securely away from children.", "S66"),
            F("Before any antitussive, review sedation, respiratory depression, interactions, and misuse risk.", "S64"),
            F("**Use cough and specialized pulmonary therapies only with a defined mechanism and a clinical goal in mind.**", "S69"),
        ],
        "examples": [],
        "traps": [
            F("If the cough protects the airway or clears secretions, avoid routine suppression.", "S64"),
            F("Evaluate persistent or red-flag cough instead of renewing the antitussive.", "S66"),
        ],
    },
    "figures": [
        {"image": "P2L01_cough.png", "title": "Two places to quiet a cough", "src": "S64; S65; S66",
         "caption": "Schematic (illustrative): benzonatate numbs the stretch receptors that start the reflex; dextromethorphan acts centrally. Neither treats the cause.",
         "viz": {"type": "pathway", "title": "cough reflex", "h": 220,
                 "point": "Both drugs quiet the reflex. Neither treats the cause, so look for it first.",
                 "nodes": [{"id": "cause", "label": "Cause: asthma,\nreflux, infection", "glyph": "signal", "x": 10, "y": 80, "w": 150, "col": "amber"},
                           {"id": "str", "label": "Stretch\nreceptors", "glyph": "membrane", "x": 190, "y": 80, "w": 130, "col": "blue"},
                           {"id": "cns", "label": "Central\ncough signal", "glyph": "cell", "x": 350, "y": 80, "w": 130, "col": "deep"},
                           {"id": "cough", "label": "Cough", "glyph": "effect", "x": 510, "y": 80, "w": 120, "col": "coral"}],
                 "edges": [["cause", "str"], ["str", "cns"], ["cns", "cough"]],
                 "drugs": [{"label": "Benzonatate", "at": "str", "off": ["str"], "less": ["cough"], "note": "Anesthetizes respiratory stretch receptors. Swallow whole: overdose can be fatal. (S65; S66)"},
                           {"label": "Dextromethorphan", "at": "cns", "less": ["cough"], "note": "Acts centrally. Never within 14 days of a monoamine oxidase inhibitor; serotonin toxicity and misuse. (S65; S66)"}],
                 "read": "Pick a drug to see where it acts."}},
    ],
    "comparisons": [
        {"title": "Cystic fibrosis, sorted by purpose", "columns": ["Purpose", "Therapy", "Guided by"],
         "rows": [["Airway hydration / mucus", "Hypertonic saline, dornase alfa, airway clearance", "Treatment goal: hydrate and clear"],
                  ["Protein modulation", "Potentiator and corrector combinations", "Genotype"],
                  ["Chronic airway infection", "Inhaled tobramycin or aztreonam", "Culture and resistance"]],
         "src": "S67"},
    ],
    "hooks": [{"kind": "why", "text": "Why must benzonatate be swallowed whole? It is a local anesthetic for the airway’s stretch receptors, and an overdose can be fatal. Keep it away from children.", "src": "S65; S66"}],
    "high_yield": [
        F("Dextromethorphan: no monoamine oxidase inhibitor within 14 days.", "S66"),
        F("Benzonatate: swallow whole, lock it away from children.", "S66"),
        F("Neonatal respiratory distress syndrome = intratracheal surfactant.", "S68"),
    ],
    "questions": [
        Q(V, "A patient taking phenelzine, a monoamine oxidase inhibitor, asks for an over-the-counter cough syrup. Which ingredient must be avoided?",
          "Dextromethorphan", "MAO inhibitors are contraindicated within 14 days of dextromethorphan (S66).",
          [("Hypertonic saline", "Hydrates the cystic fibrosis airway (S67)."), ("Dornase alfa", "A cystic fibrosis mucus therapy (S67)."), ("Benzonatate", "It numbs stretch receptors; the MAO inhibitor warning is for dextromethorphan (S65; S66)."), ("Beclomethasone", "An inhaled corticosteroid (S12).")], "S66"),
        Q(V, "You prescribe benzonatate to a parent of a toddler. Which instruction matters most?",
          "Swallow whole and store away from children", "Overdose can be fatal; swallow whole and store securely (S66).",
          [("Chew the capsule for a much faster effect", "Capsules must be swallowed whole (S66)."), ("Share a half capsule if the toddler coughs", "Overdose can be fatal (S66)."),
           ("Rinse and spit after each capsule is taken", "ICS counseling (S13)."), ("Expect orange urine during the first week", "Rifamycins (S47).")], "S66"),
        Q(M, "How does benzonatate suppress cough?",
          "It numbs respiratory stretch receptors", "Benzonatate anesthetizes respiratory stretch receptors (S65).",
          [("It acts on the central cough pathway", "Dextromethorphan acts centrally (S65)."), ("It thins mucus so that it can clear", "Dornase alfa and saline (S67)."),
           ("It relaxes muscle by raising cAMP", "Beta-2 agonists (S8)."), ("It blocks the leukotriene receptor", "Montelukast (S20).")], "S65"),
        Q(V, "A preterm newborn has respiratory distress syndrome. Which therapy replaces what is missing?",
          "Intratracheal poractant alfa", "Surfactant is given by the intratracheal route for neonatal RDS (S68).",
          [("Intrapleural sterile talc", "Pleurodesis (S68)."), ("Inhaled dornase alfa", "Cystic fibrosis (S67)."), ("Nebulized tobramycin", "CF airway infection (S67)."), ("Subcutaneous omalizumab", "Allergic asthma (S33).")], "S68"),
        Q(M, "In cystic fibrosis, what guides the choice of potentiator and corrector combinations?",
          "Genotype", "Protein modulators are chosen by genotype (S67).",
          [("Sputum culture", "Guides inhaled antibiotics (S67)."), ("IgE level", "Omalizumab eligibility (S34)."), ("Eosinophils", "IL-5 biologics (S35)."), ("Quit date", "Varenicline timing (S60).")], "S67"),
    ],
}

# ------------------------------------------------------------------ 11. diuretics (assigned reading only)
C[DIU] = {
    "template": "concept", "objectives": ["G1", "G2", "G6"],
    "sections": {k: [] for k in ("definitions", "how", "clinical", "examples", "traps")},
    "figures": [
        {"image": "P2L01_nephron.png", "title": "Where each diuretic works along the tubule", "src": "p. 267; p. 270; p. 272; p. 274",
         "caption": "Schematic (illustrative): the further upstream a diuretic blocks sodium, the more sodium reaches the collecting tubule, where it is traded for potassium. Only the last group spares potassium.",
         "viz": {"type": "pathway", "title": "diuretic sites of action", "h": 270,
                 "point": "Extra sodium arriving at the collecting tubule costs potassium. Potassium-sparing drugs work at that last stop.",
                 "nodes": [{"id": "pct", "label": "Proximal\ntubule", "glyph": "cell", "x": 10, "y": 40, "w": 132, "col": "teal"},
                           {"id": "tal", "label": "Thick ascending\nlimb", "glyph": "cell", "x": 170, "y": 40, "w": 146, "col": "blue"},
                           {"id": "dct", "label": "Distal\nconvoluted", "glyph": "cell", "x": 344, "y": 40, "w": 132, "col": "amber"},
                           {"id": "cct", "label": "Collecting\ntubule", "glyph": "cell", "x": 502, "y": 40, "w": 130, "col": "coral"},
                           {"id": "k", "label": "K⁺ lost\nin urine", "glyph": "effect", "x": 502, "y": 180, "w": 130, "col": "coral"}],
                 "edges": [["pct", "tal"], ["tal", "dct"], ["dct", "cct"], ["cct", "k"]],
                 "drugs": [{"label": "Acetazolamide", "at": "pct", "more": ["k"], "note": "Blocks bicarbonate reabsorption: metabolic acidosis and potassium wasting. (p. 267; p. 268)"},
                           {"label": "Furosemide", "at": "tal", "more": ["k"], "note": "Blocks the Na⁺/K⁺/2Cl⁻ transporter: the most efficacious diuretics. Potassium and magnesium loss, ototoxicity. (p. 269; p. 270; p. 271)"},
                           {"label": "Hydrochlorothiazide", "at": "dct", "more": ["k"], "note": "Blocks the Na⁺/Cl⁻ transporter: hypokalemia and hyponatremia, but calcium is kept. (p. 272)"},
                           {"label": "Spironolactone", "at": "cct", "less": ["k"], "note": "Blocks aldosterone in the collecting tubule: spares potassium, so watch for hyperkalemia. (p. 273; p. 275)"}],
                 "read": "Pick a diuretic to see its site and what happens to potassium."}},
    ],
    "comparisons": [], "hooks": [], "high_yield": [], "questions": [],
}

ORDER = [AIR, BD, CS, LT, DEV, BIO, TBD, REG, TOB, COU, DIU]
content = {
    "lecture": {"id": "L01", "title": "Pulmonary Pharmacology", "date": "January 7, 2027"},
    "textbook_status": "included", "objectives": objectives, "about": about,
    "classes": [{"name": n, **C[n]} for n in ORDER],
    "notebooklm": {
        "patient": "Rosa, 58, a warehouse worker who smokes a pack a day. She has had asthma since childhood, now has COPD, keeps refilling albuterol, has a positive TB blood test, and has a dry cough she wants a syrup for.",
        "suggested_questions": [
            "Why does Rosa’s asthma mean she can never take a LABA alone?",
            "Walk me through each biologic: target, phenotype, and the one adverse effect to remember.",
            "What must be ruled out before Rosa gets a latent TB regimen, and why?",
            "Compare the four first-line TB drugs by target and signature toxicity.",
            "Which cessation drug would you avoid if Rosa had a seizure disorder?",
            "What happens to a theophylline level when a smoker quits?",
            "Coach me on the breathing pattern for each inhaler device."]},
    "audit_skip": [{"ref": "S2", "starts_with": "General Instructional", "reason": "a heading above the objectives, not a fact"}],
}

import guide_L01 as G  # noqa: E402
import textbook_L01 as TBK  # noqa: E402
content["guide"] = {"summary": [{"text": t, "src": s} for t, s in G.SUMMARY], "teaser": G.TEASER,
                    "cram": [{"prompt": p, "answer": a, "src": s} for p, a, s in G.CRAM], "discrepancies": []}
by = {cl["name"]: cl for cl in content["classes"]}
for cl in content["classes"]:
    cl["flows"] = G.FLOWS.get(cl["name"], [])
for n, secs in TBK.ADD.items():
    for key, facts in secs.items():
        by[n]["sections"][key] += [F(t, s, tb=True) for t, s in facts]
for cl in content["classes"]:
    if "adverse" in cl["sections"]:
        box = lambda f: "boxed warning" in f["text"].lower()  # noqa: E731
        cl["sections"]["adverse"] = sorted(cl["sections"]["adverse"], key=lambda f: not box(f))
for n, cfs in TBK.CONFLICTS.items():
    by[n].setdefault("conflicts", []).extend(cfs)
for q in TBK.QUESTIONS:
    q = dict(q)
    by[q.pop("topic")]["questions"].append({**Q(**q), "tb": True})
for n, tbls in TBK.COMPARISONS.items():
    by[n]["comparisons"].extend(tbls)
for n, hy in TBK.HIGH_YIELD.items():
    by[n]["high_yield"] += [F(t, s, tb=True) for t, s in hy]
for n, hk in TBK.HOOKS.items():
    by[n]["hooks"] += hk
for n, (ch, a, b, why) in TBK.DEEPER.items():
    by[n]["deeper"] = {"chapter": ch, "first": a, "last": b, "why": why}
content["guide"]["discrepancies"] = [{"text": t, "src": s} for t, s in TBK.DISCREPANCIES]
content["guide"]["cram"] += [{"prompt": p, "answer": a, "src": s, "tb": True} for p, a, s in TBK.CRAM]

(HERE / "content.json").write_text(json.dumps(content, indent=1, ensure_ascii=False))
print("wrote content.json", sum(len(c["questions"]) for c in content["classes"]), "questions")
