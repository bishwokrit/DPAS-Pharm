"""Study-guide extras for Pharmacology 2 · L01 (teaser, summary, flows, cram sheet)."""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
from names_L01 import *  # noqa: F401,F403

TEASER = "Today: which inhaler comes first in asthma and in COPD, how to match a biologic to its target, the four TB drugs and their signature toxicities, and quitting tobacco. One cited guide and exam-style practice."

SUMMARY = [
    ("Asthma is **inflammation first**: an inhaled corticosteroid is in every maintenance plan. COPD is **bronchodilation first**: a LAMA or LABA, then both.", "S6; S7; S69"),
    ("**SABA** rescues, **LABA/LAMA** maintain, **ICS** controls. A LABA alone in asthma raises the risk of asthma-related death, and frequent SABA use means poor control.", "S9; S11; S12; S19"),
    ("Oral add-ons each carry one warning: **montelukast** neuropsychiatric effects, **zileuton** liver injury, **roflumilast** weight loss and mood, **theophylline** a narrow range that smoking shifts.", "S21; S23; S25; S27"),
    ("Biologics need a match: **omalizumab** IgE, **mepolizumab/reslizumab/benralizumab** IL-5 pathway, **dupilumab** IL-4 receptor alpha, **tezepelumab** TSLP.", "S33; S35; S37; S39"),
    ("Active TB takes **four drugs, then two**; latent TB takes a 3–4 month rifamycin-based regimen, only after active disease is excluded. Watch the liver, nerves, eyes, joints and interactions.", "S52; S53; S54"),
    ("Tobacco cessation is core treatment: **patch plus a short-acting form**, **varenicline**, or **bupropion** (never with seizures or an eating disorder). Suppress a cough only after looking for its cause.", "S56; S58; S62; S64"),
]

FLOWS = {
    AIR: [{"title": "From goal to prescription", "steps": ["Name the goal: open, calm, clear, eradicate, prevent", "Choose the class", "Choose the route and device", "Plan the monitoring"], "src": "S3"}],
    BD: [{"title": "Beta-2 agonist", "steps": ["Beta-2 receptor activated", "Cyclic AMP rises", "Airway smooth muscle relaxes", "Airway opens"], "src": "S8"},
         {"title": "Muscarinic antagonist", "steps": ["Vagus releases acetylcholine", "Muscarinic receptor blocked", "Less vagal bronchoconstriction"], "src": "S16; S18"}],
    CS: [{"title": "Inhaled corticosteroid", "steps": ["Inflammatory gene transcription altered", "Less airway inflammation", "Less hyperresponsiveness", "Fewer attacks over time, not instant relief"], "src": "S12; S13"}],
    LT: [{"title": "Leukotriene blockade", "steps": ["5-lipoxygenase makes leukotrienes (zileuton stops this)", "Leukotrienes bind their receptor (montelukast stops this)", "Less constriction, edema and mucus"], "src": "S20; S22"}],
    DEV: [{"title": "Device check, every visit", "steps": ["Identify the exact device", "Prepare and prime", "Correct inhalation pattern", "Hold the breath when required", "Rinse after an ICS", "Clean, store, check the dose counter"], "src": "S31"}],
    BIO: [{"title": "Choosing a biologic", "steps": ["Severe asthma despite foundational therapy", "Identify the phenotype", "Allergic → omalizumab; eosinophilic → IL-5 pathway", "Type 2 inflammatory → dupilumab; broader range → tezepelumab", "Assess response, keep the controller going"], "src": "S33; S35; S37; S39; S40"}],
    TBD: [{"title": "What to check for each drug", "steps": ["Isoniazid → liver symptoms, pyridoxine", "Rifampin → every other medication, contraception", "Pyrazinamide → liver risk, gout symptoms", "Ethambutol → acuity, color vision, kidney function"], "src": "S45; S47; S49; S51"}],
    REG: [{"title": "Active TB", "steps": ["Intensive phase: isoniazid, rifampin, pyrazinamide, ethambutol", "Susceptibility and response known", "Continuation phase: isoniazid and a rifamycin"], "src": "S52"}],
    TOB: [{"title": "Cessation visit", "steps": ["Assess products, pattern, prior attempts, withdrawal", "Select by preference and contraindications", "Support: plan, counseling, follow-up", "Lapse → keep the patch on, manage relapse"], "src": "S56; S58"}],
    COU: [{"title": "Before you suppress a cough", "steps": ["Duration, severity, red flags", "Find the cause", "Is the cough protecting the airway or clearing secretions?", "Only then: dextromethorphan or benzonatate, with a safety check"], "src": "S64; S65"}],
}

CRAM = [
    ("Asthma foundation", "Inhaled corticosteroid", "S7; S69"),
    ("COPD foundation", "Long-acting bronchodilator (LAMA, LABA)", "S7; S69"),
    ("Five goals", "Open, calm, clear, eradicate, prevent", "S3"),
    ("SABA", "Albuterol: rescue; frequent need = poor control", "S8; S9"),
    ("Beta-2 agonist effects", "Tremor, tachycardia, palpitations, hypokalemia", "S9; S11"),
    ("LABA alone in asthma", "Raises asthma-related death risk", "S11"),
    ("Rapid-onset LABA", "Formoterol", "S11"),
    ("Ipratropium", "SAMA: COPD relief, add-on in acute severe asthma", "S16"),
    ("LAMA", "Tiotropium: prevents, does not treat, an exacerbation", "S18; S19"),
    ("ICS local effects", "Thrush, dysphonia: rinse, gargle, spit", "S13"),
    ("ICS in COPD", "Pneumonia risk", "S13"),
    ("Systemic steroid", "Glucose, mood, sleep, infection, BP, bone", "S15"),
    ("Montelukast", "Stop for new neuropsychiatric symptoms", "S21"),
    ("Zileuton", "Liver enzymes; no if ALT ≥3× normal", "S23"),
    ("Roflumilast", "Severe COPD with chronic bronchitis; weight, mood", "S24; S25"),
    ("Theophylline", "Narrow range; smoking speeds clearance", "S27"),
    ("Dry-powder inhaler", "Forceful, deep breath", "S30"),
    ("Metered-dose inhaler", "Slow breath with actuation; spacer", "S30"),
    ("Omalizumab", "IgE; anaphylaxis, healthcare setting", "S33; S34"),
    ("IL-5 ligand vs. receptor", "Mepolizumab, reslizumab vs. benralizumab", "S36"),
    ("Dupilumab", "IL-4 receptor alpha; conjunctivitis, eosinophilia", "S37; S38"),
    ("Tezepelumab", "TSLP, upstream; broader range", "S39"),
    ("Isoniazid", "Mycolic acid; hepatitis, neuropathy → pyridoxine", "S44; S45"),
    ("Rifampin", "RNA polymerase; orange, strong inducer", "S46; S47"),
    ("Pyrazinamide", "Acidic sites; hyperuricemia, liver", "S48; S49"),
    ("Ethambutol", "Arabinosyl transferase; optic neuritis, renal dosing", "S50; S51"),
    ("Latent TB", "Exclude active; 3–4 months rifamycin-based", "S53"),
    ("Combination NRT", "Patch + gum or lozenge; keep patch after a lapse", "S58"),
    ("Varenicline", "Partial α4β2 agonist; nausea, abnormal dreams", "S59; S60"),
    ("Bupropion no-go", "Seizures, anorexia/bulimia, alcohol or sedative withdrawal", "S62"),
    ("Dextromethorphan", "No MAO inhibitor within 14 days", "S66"),
    ("Benzonatate", "Swallow whole; overdose can be fatal", "S66"),
    ("Surfactant", "Beractant, calfactant, poractant alfa: neonatal RDS", "S68"),
    ("Talc", "Pleurodesis", "S68"),
]
