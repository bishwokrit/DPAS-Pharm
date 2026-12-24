"""Textbook additions for Pharmacology 2 · L01: Katzung 16e, Ch. 20 (pp. 363–384), Ch. 47 (pp. 886–897), Ch. 15 (pp. 261–286).
Kept to what sharpens the slides or changes a prescribing decision. Ch. 15 has no slide, so it is one short part."""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
from names_L01 import *  # noqa: F401,F403

ADD = {
    AIR: {
        "how": [
            ("**Pathogenesis of asthma:** allergen crosslinks IgE on mast cells; histamine, tryptase, leukotrienes and prostaglandin D2 cause the early response. A late response follows in 3–6 hours.", "p. 364"),
            ("T2 cytokines (IL-4, IL-5, IL-13) drive the late phase: eosinophils, IgE and mucus.", "p. 364"),
        ],
        "clinical": [
            ("Step up when rescue is needed more than twice a week, night symptoms occur more than twice a month, or FEV1 is below 80% of predicted.", "p. 376"),
            ("**Management of acute asthma:** oxygen, frequent or continuous aerosolized albuterol, and a systemic steroid. Adding ipratropium to the nebulizer is recommended.", "p. 378; p. 383"),
            ("**COPD exacerbations** are treated much like asthma, plus routine antibiotics because bacterial infection is frequent.", "p. 379"),
        ],
        "traps": [
            ("COPD is usually neutrophilic and answers poorly even to high-dose ICS. A high blood eosinophil count points to patients more likely to benefit.", "p. 378"),
        ],
    },
    BD: {
        "adverse": [("Beta-2 agonists push potassium into cells and commonly raise lactic acid, which can add to dyspnea.", "p. 368")],
        "pk": [
            ("Inhaled albuterol peaks within 15 minutes and lasts 3–4 hours. A nebulizer needs a much higher dose and works no better than a metered-dose inhaler.", "p. 368"),
            ("Salmeterol and formoterol last 12 hours. Indacaterol, olodaterol and vilanterol are once daily.", "p. 368"),
            ("Tiotropium and umeclidinium last 24 hours; aclidinium lasts 12 hours and is taken twice daily.", "p. 371"),
        ],
        "contra": [
            ("Do not combine a short-acting with a long-acting inhaled antimuscarinic: side effects add up.", "p. 372"),
            ("Nirmatrelvir/ritonavir may raise salmeterol levels: do not use them together.", "p. 368"),
        ],
        "pearls": [("Home action plan for a severe attack: up to four puffs of albuterol every 20 minutes over 1 hour, and head for emergency care if the first four do not help.", "p. 376")],
    },
    CS: {
        "adverse": [("Long-term ICS may add osteoporosis and cataract risk; children grow about 1 cm less in the first year, with little effect on adult height.", "p. 372")],
        "monitoring": [
            ("For a severe exacerbation: prednisone 30–60 mg a day by mouth; most patients can stop in 5–10 days.", "p. 372"),
            ("Moving from chronic oral to inhaled steroid: taper the oral drug slowly to avoid adrenal insufficiency.", "p. 372"),
        ],
        "pearls": [("ICS control asthma but do not cure it: symptoms usually return within weeks of stopping.", "p. 372")],
    },
    LT: {
        "adverse": [("Montelukast carries a **boxed warning** (2020) for serious neuropsychiatric events, including suicidality, nightmares and behavior problems.", "p. 374")],
        "indications": [
            ("**Aspirin-exacerbated respiratory disease:** blocking COX-1 shifts arachidonic acid to leukotrienes, so any COX-1 NSAID can trigger it. Leukotriene drugs blunt the reaction.", "p. 373; p. 374"),
            ("Cromolyn and nedocromil prevent mast cell release but never bronchodilate. They are mostly of historic interest in asthma.", "p. 373"),
        ],
        "pk": [("Montelukast is once daily, needs no liver monitoring, and is approved from 12 months of age.", "p. 373; p. 374")],
    },
    DEV: {
        "clinical": [
            ("When a standard ICS dose is not enough, adding a LABA works better than doubling the ICS.", "p. 377"),
        ],
        "how": [("About 80–90% of an aerosol dose lands in the mouth and throat. A slow breath in and a hold of 5 seconds or more put more into the bronchi.", "p. 367")],
    },
    BIO: {
        "pk": [
            ("Dosing: omalizumab every 2–4 weeks by IgE level and weight, dupilumab every other week, tezepelumab every 4 weeks.", "p. 374; p. 375"),
        ],
        "contra": [("Mepolizumab has been linked to herpes zoster: consider the varicella-zoster vaccine 4 weeks before starting at age 50 or older.", "p. 378")],
    },
    TBD: {
        "adverse": [
            ("Isoniazid hepatitis rises with age (2.3% at 50 and above) and alcohol use. A mild, symptom-free enzyme rise does not require stopping.", "p. 889"),
            ("Pyrazinamide raises uric acid in everyone: not a reason to stop if there are no symptoms.", "p. 891"),
        ],
        "interactions": [("**Rifabutin** is a weaker inducer, so it often replaces rifampin in patients on HIV protease inhibitors or integrase inhibitors.", "p. 892")],
        "pk": [
            ("Isoniazid is cleared by acetylation. Slow acetylators have higher levels and more neuropathy.", "p. 887; p. 889"),
            ("Creatinine clearance below 30 mL/min: give ethambutol and pyrazinamide three times a week. Isoniazid and rifampin need no renal change.", "p. 887; p. 889; p. 890; p. 891"),
        ],
    },
    REG: {
        "how": [
            ("Traditional course: 2 months of four drugs, then 4 months of isoniazid and rifampin. The shorter option is rifapentine, moxifloxacin, isoniazid and pyrazinamide for 4 months.", "p. 886; p. 888"),
        ],
        "clinical": [
            ("Latent TB choices: rifampin daily for 4 months, rifapentine plus isoniazid weekly for 3 months, or isoniazid alone, usually 9 months.", "p. 888; p. 889; p. 890"),
            ("**Second-line drugs** are for resistance, treatment failure or intolerance. Multidrug-resistant TB: bedaquiline, pretomanid and linezolid for 6 months.", "p. 891; p. 893"),
            ("**Nontuberculous mycobacteria:** M avium complex is treated with azithromycin or clarithromycin plus ethambutol, often with a rifamycin.", "p. 895"),
            ("**Leprosy** is treated with dapsone, rifampin and clofazimine. Dapsone causes hemolysis in G6PD deficiency; clofazimine discolors the skin.", "p. 895; p. 896"),
        ],
    },
    TOB: {}, COU: {},
    DIU: {
        "definitions": [
            ("**Loop diuretics** (furosemide, bumetanide, torsemide) block sodium-potassium-chloride transport in the thick ascending limb. They are the most efficacious diuretics.", "p. 269; p. 270"),
            ("**Thiazides** (hydrochlorothiazide, chlorthalidone) block sodium-chloride transport in the distal convoluted tubule.", "p. 271; p. 272"),
            ("**Potassium-sparing diuretics** work in the collecting tubule: spironolactone and eplerenone block aldosterone; amiloride and triamterene block sodium channels.", "p. 273; p. 274"),
        ],
        "how": [
            ("Extra sodium reaching the collecting tubule is exchanged for potassium. That is why loop agents, thiazides and acetazolamide waste potassium.", "p. 268"),
        ],
        "clinical": [
            ("Edema of heart failure is generally managed with a loop diuretic. Acute pulmonary edema is a key indication.", "p. 270; p. 278"),
            ("Loops lose calcium, thiazides keep it: saline plus a loop for hypercalcemia, a thiazide to prevent calcium stones.", "p. 270; p. 272"),
        ],
        "traps": [
            ("Potassium-sparing diuretic plus an ACE inhibitor, an ARB or renal insufficiency: hyperkalemia can be fatal.", "p. 275"),
            ("NSAIDs can blunt loop and thiazide diuretics by cutting renal prostaglandins.", "p. 270; p. 272"),
            ("Adding a thiazide to a loop can cause a dramatic diuresis: hypovolemia and kidney injury, so monitor closely.", "p. 285"),
        ],
    },
}

CONFLICTS = {
    AIR: [{"topic": "Is albuterol alone ever enough in asthma?",
           "slides": {"text": "Symptom relief stays part of an ICS-containing plan.", "src": "S7"},
           "textbook": {"text": "Many patients with only occasional symptoms need no more than an as-needed bronchodilator; GINA recommends ICS at least as needed, and guidelines diverge.", "src": "p. 376"}}],
    REG: [{"topic": "Isoniazid alone for latent TB",
           "slides": {"text": "Prefer 3–4 month rifamycin-based regimens.", "src": "S53"},
           "textbook": {"text": "Isoniazid alone, usually 9 months, is also indicated.", "src": "p. 888"}}],
}

DISCREPANCIES = [
    ("**Albuterol alone in mild asthma:** the slides keep every asthma plan ICS-containing; the textbook allows as-needed albuterol for occasional symptoms and notes that guidelines differ. Answer with an ICS-containing plan.", "S7; p. 376"),
    ("**Latent TB:** the slides prefer 3–4 month rifamycin-based regimens; the textbook also lists 9 months of isoniazid. Answer with the shorter rifamycin-based choice.", "S53; p. 888"),
    ("**Isoniazid and phenytoin:** the chapter text says isoniazid raises phenytoin levels, but the chapter’s summary table says it lowers them. The text matches the slides: isoniazid inhibits metabolism, so levels rise.", "S45; p. 888; p. 896"),
    ("**Omalizumab dosing:** one page says every 2–4 weeks, another says twice weekly. Every 2–4 weeks matches the summary table.", "p. 374; p. 377; p. 380"),
]

HIGH_YIELD = {
    DIU: [
        ("Loop = thick ascending limb, strongest. Thiazide = distal tubule, keeps calcium. Spironolactone = collecting tubule, keeps potassium.", "p. 269; p. 272; p. 273"),
        ("Loops, thiazides and acetazolamide waste potassium; the potassium-sparing group can push it dangerously high.", "p. 268; p. 275"),
    ],
}

HOOKS = {
    DIU: [{"kind": "mnemonic", "text": "**Loops lose** calcium; thiazides **tie it up** in the blood.", "src": "p. 270; p. 272"}],
}

COMPARISONS = {
    DIU: [
        {"title": "Diuretic classes from the reading", "columns": ["Class (example)", "Site", "Best known for", "Watch for"],
         "rows": [["Carbonic anhydrase inhibitors (acetazolamide)", "Proximal tubule", "Glaucoma, acute mountain sickness", "Metabolic acidosis, renal stones; avoid in cirrhosis"],
                  ["SGLT2 inhibitors (dapagliflozin)", "Proximal tubule", "Diabetes, heart failure, kidney protection", "Genital fungal infection"],
                  ["Loop diuretics (furosemide)", "Thick ascending limb", "Pulmonary edema, heart failure, hypercalcemia", "Low potassium and magnesium, ototoxicity, gout"],
                  ["Thiazides (hydrochlorothiazide)", "Distal convoluted tubule", "Hypertension, calcium stones, nephrogenic diabetes insipidus", "Low potassium and sodium, high glucose, lipids and uric acid"],
                  ["Potassium-sparing (spironolactone)", "Collecting tubule", "Aldosteronism, heart failure", "Hyperkalemia; gynecomastia (not eplerenone)"],
                  ["Osmotic diuretics (mannitol, IV)", "Proximal tubule, descending limb", "Raised intracranial pressure", "Pulmonary edema in heart failure"],
                  ["Antidiuretic hormone antagonists (tolvaptan)", "Collecting tubule", "Hyponatremia, SIADH", "Sodium rising too high; liver tests"]],
         "src": "p. 267; p. 268; p. 269; p. 271; p. 272; p. 273; p. 275; p. 276; p. 277; p. 282"},
        {"title": "Diuretics by clinical setting", "columns": ["Setting", "What the reading says"],
         "rows": [["Edematous states: heart failure", "Loop first; too much diuresis lowers cardiac output"],
                  ["Hepatic cirrhosis", "Overzealous use of any diuretic is dangerous"],
                  ["Hypercalcemia", "Loop diuretic with saline"],
                  ["Nephrolithiasis", "Thiazide for calcium stones from hypercalciuria"],
                  ["Diabetes insipidus (nephrogenic)", "Thiazide"],
                  ["Nonedematous: hypertension", "Thiazide"]],
         "src": "p. 270; p. 271; p. 272; p. 278"},
    ],
}

CRAM = [
    ("When to step up asthma", "Rescue >2×/week, nights >2×/month, FEV1 <80%", "p. 376"),
    ("Acute severe asthma", "Oxygen, albuterol, systemic steroid (+ ipratropium)", "p. 378; p. 383"),
    ("Four-month TB regimen", "Rifapentine, moxifloxacin, isoniazid, pyrazinamide", "p. 886"),
    ("Rifabutin", "Weaker inducer: use with HIV protease inhibitors", "p. 892"),
    ("Loop vs. thiazide and calcium", "Loops lose it, thiazides keep it", "p. 270; p. 272"),
    ("Potassium-sparing + ACE inhibitor", "Hyperkalemia", "p. 275"),
]

V, M = "vignette", "mechanism"
QUESTIONS = [
    dict(topic=AIR, kind=V, stem="A patient with severe acute asthma is hypoxemic and working hard to breathe. Which set of treatments fits the reading?",
         correct="Oxygen, frequent albuterol, systemic steroid",
         why_correct="Severe attacks require oxygen, frequent or continuous albuterol and systemic steroid (p. 378).",
         distractors=[("Oxygen, inhaled salmeterol, oral montelukast", "Neither drug is a rescue treatment (S10; S20)."), ("Omalizumab, oral theophylline, daily tiotropium", "None is acute rescue (S19; S33)."),
                      ("Epinephrine inhaler, then observe at home", "Severe attacks need hospital care (p. 378)."), ("Inhaled budesonide alone, repeated hourly", "ICS do not relax the muscle (S13).")], src="p. 378"),
    dict(topic=TBD, kind=V, stem="A patient with HIV on a protease inhibitor needs TB treatment. Which rifamycin is usually chosen, and why?",
         correct="Rifabutin, a weaker enzyme inducer",
         why_correct="Rifabutin is a less potent inducer and is often used in place of rifampin with protease inhibitors (p. 892).",
         distractors=[("Rifampin, which has no CYP effect", "Rifampin is a strong inducer (S47)."), ("Rifapentine, which blocks CYP3A4", "It is a potent inducer (p. 890)."),
                      ("Rifampin, given with an antacid", "Antacids matter for ethambutol (S51)."), ("Rifabutin, a strong CYP inhibitor", "It is an inducer, only weaker (p. 892).")], src="p. 892"),
    dict(topic=DIU, kind=V, stem="A patient with heart failure on lisinopril starts spironolactone. Which lab change is most dangerous?",
         correct="High potassium", why_correct="A potassium-sparing diuretic plus an ACE inhibitor can cause severe hyperkalemia (p. 275).",
         distractors=[("Low potassium", "Loop and thiazide effect (p. 271; p. 272)."), ("High calcium", "Thiazides retain calcium (p. 272)."), ("Low magnesium", "Loop diuretic effect (p. 271)."), ("Low uric acid", "Loops and thiazides raise uric acid (p. 271; p. 272).")], src="p. 275"),
    dict(topic=DIU, kind=M, stem="Why does a thiazide help prevent calcium kidney stones while furosemide does not?",
         correct="Thiazides increase tubular calcium reabsorption", why_correct="Thiazides enhance calcium reabsorption; loop diuretics increase calcium excretion (p. 270; p. 272).",
         distractors=[("Thiazides make the urine strongly alkaline", "Acetazolamide alkalinizes urine (p. 267)."), ("Thiazides bind calcium within the gut lumen", "They act in the distal tubule (p. 272)."),
                      ("Furosemide blocks aldosterone at its receptor", "That is spironolactone (p. 273)."), ("Furosemide lowers calcium entry into urine", "It increases calcium excretion (p. 270).")], src="p. 270; p. 272"),
    dict(topic=DIU, kind=M, stem="Which diuretic works in the thick ascending limb and is the most efficacious class?",
         correct="Furosemide", why_correct="Loop diuretics act in the thick ascending limb and are the most efficacious (p. 269).",
         distractors=[("Acetazolamide", "Proximal tubule (p. 267)."), ("Spironolactone", "Collecting tubule (p. 273)."), ("Tolvaptan", "Blocks ADH in the collecting tubule (p. 276)."), ("Chlorthalidone", "Distal convoluted tubule (p. 271).")], src="p. 269"),
]

DEEPER = {
    BD: (20, 366, 372, "Beta agonists, methylxanthines and antimuscarinics in depth"),
    CS: (20, 372, 377, "Corticosteroid dosing, step-down and adherence"),
    BIO: (20, 374, 378, "Every asthma biologic with approvals and dosing"),
    TBD: (47, 886, 891, "First-line TB drugs: resistance, kinetics and dosing"),
    REG: (47, 888, 896, "TB regimens, second-line drugs, nontuberculous mycobacteria and leprosy"),
    DIU: (15, 261, 285, "Diuretics: tubule physiology, every class and clinical use"),
}

_BEYOND = "Beyond PA scope: "
READING_SKIP = [
    {"heading": "KANAMYCIN & AMIKACIN", "reason": _BEYOND + "a specialist choice for drug-resistant TB; aminoglycosides belong to the antimicrobial course"},
    {"heading": "PEPTIDES", "reason": _BEYOND + "natriuretic peptides without a proven outcome benefit; heart failure drugs are Period 12"},
    {"heading": "RENAL AUTACOIDS", "reason": _BEYOND + "local kidney signaling with no prescribing decision attached"},
    {"heading": "FUTURE DIRECTIONS OF ASTHMA THERAPY", "reason": _BEYOND + "research phenotypes and drugs not yet on the market"},
    {"heading": "PROSPECTS FOR PREVENTION", "reason": _BEYOND + "research on infant microbial exposure; no drug decision"},
    {"heading": "UREARETICS", "reason": _BEYOND + "preclinical drugs only"},
]
