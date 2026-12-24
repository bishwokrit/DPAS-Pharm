"""Textbook additions for Pharmacology 2 · L03: Katzung 16e, Ch. 22 (pp. 399–414) and Ch. 23 (pp. 415–427).
Kept to what sharpens the slides or changes a prescribing decision."""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
from names_L03 import *  # noqa: F401,F403

ADD = {
    SED: {"clinical": [("**Basic pharmacology of sedative-hypnotics:** at hypnotic doses healthy people breathe normally, but patients with lung disease can develop respiratory depression at usual doses.", "p. 407")]},
    BZD: {
        "indications": [("**Treatment of anxiety states:** benzodiazepines act fast, but an SSRI or SNRI is now often first choice for generalized anxiety.", "p. 409"),
                        ("**Other therapeutic uses:** seizures, anesthesia, muscle spasm, and alcohol withdrawal.", "p. 408; p. 410")],
        "pk": [("Lorazepam and oxazepam have no active metabolites. Diazepam and chlordiazepoxide do, so they accumulate.", "p. 403; p. 404")],
        "monitoring": [("Older patients: about half the usual adult dose is safer and usually as effective.", "p. 410")],
    },
    FLU: {
        "pk": [("Flumazenil’s half-life is 0.7–1.3 hours, shorter than every benzodiazepine, so sedation commonly returns.", "p. 408")],
        "adverse": [("With a benzodiazepine plus tricyclic antidepressant overdose, flumazenil can bring on seizures and arrhythmias.", "p. 408")],
    },
    ZBA: {
        "contra": [("Barbiturates are absolutely contraindicated in acute intermittent porphyria.", "p. 411")],
        "pk": [("Zaleplon is the shortest-acting (1–2 hours), zolpidem 1.5–3.5 hours, eszopiclone about 6 hours.", "p. 404")],
    },
    OTH: {
        "interactions": [("Fluvoxamine raises ramelteon levels more than 50-fold. Grapefruit juice, erythromycin and ketoconazole raise buspirone.", "p. 402; p. 403")],
        "pk": [("Buspirone needs 3–4 weeks to work, so it cannot treat acute anxiety.", "p. 403")],
    },
    INS: {"clinical": [("Insomnia that does not improve after 7–10 days of treatment may mean a primary psychiatric or medical illness: evaluate again.", "p. 410")]},
    ETH: {
        "clinical": [
            ("**Methanol** causes visual disturbance (“like a snowstorm”) and anion gap acidosis. **Ethylene glycol** causes acidosis, urine oxalate crystals and kidney injury.", "p. 424; p. 425"),
            ("Both are treated with **fomepizole**, which blocks alcohol dehydrogenase. Hemodialysis removes the toxins in severe cases.", "p. 424; p. 425"),
        ],
        "traps": [
            ("**Alcohol-drug interactions:** three or more drinks a day raises the risk of liver injury from acetaminophen.", "p. 421"),
            ("Alcohol in pregnancy can cause fetal alcohol syndrome: growth restriction, small head, flattened midface.", "p. 420"),
        ],
    },
    WDR: {
        "indications": [("Timing: first symptoms 6–8 hours after the last drink, seizures over the first 1–5 days, delirium tremens typically at 48–72 hours.", "p. 422")],
        "monitoring": [("Thiamine deficiency can cause Wernicke-Korsakoff syndrome: eye-movement weakness, unsteady walk, confusion, then possibly coma.", "p. 419; p. 422")],
    },
    AUD: {
        "pk": [("Naltrexone: 50 mg by mouth once a day, or an intramuscular dose every 4 weeks.", "p. 423")],
        "contra": [("Avoid naltrexone together with disulfiram: both can injure the liver.", "p. 423")],
        "pearls": [("**Treatment of alcoholism** starts with psychosocial therapy; these drugs are add-ons.", "p. 423")],
    },
    SAF: {"clinical": [("**Drug interactions:** the additive ones matter most: alcohol, opioids, antihistamines, anticonvulsants, tricyclic antidepressants.", "p. 411")]},
}

DISCREPANCIES = [
    ("**Acamprosate and the kidney:** the slides give exact cutoffs (contraindicated at creatinine clearance ≤30; reduce above 30–50). The textbook says only to avoid it in severe renal impairment. Learn the numbers.", "S45; p. 423"),
    ("**Disulfiram after stopping:** the slides say reactions are possible for 14 days; the textbook says several days. Counsel 14 days.", "S47; p. 423"),
    ("**Thiamine:** the slides say give it when deficiency risk is present; the textbook says to start it in all cases of alcohol withdrawal.", "S40; p. 422"),
]

COMPARISONS = {
    ETH: [{"title": "The other alcohols", "columns": ["Swallowed", "Found in", "Clue", "Treatment"],
           "rows": [["Methanol", "Windshield-washing fluid, canned heat", "Visual loss, anion gap acidosis", "Fomepizole; dialysis if severe"],
                    ["Ethylene glycol", "Antifreeze", "Oxalate crystals, kidney injury, anion gap acidosis", "Fomepizole; dialysis if severe"],
                    ["Isopropyl alcohol", "Rubbing alcohol", "Coma, stomach irritation, eyes and kidneys usually spared", "Supportive"]], "src": "p. 424; p. 425"}],
}

CRAM = [
    ("Methanol poisoning", "Visual loss + acidosis → fomepizole", "p. 424"),
    ("Ethylene glycol poisoning", "Oxalate crystals, kidneys → fomepizole", "p. 425"),
    ("Withdrawal clock", "6–8 h symptoms; 48–72 h delirium", "p. 422"),
    ("Flumazenil half-life", "About 1 hour: resedation", "p. 408"),
    ("Barbiturates and porphyria", "Absolutely contraindicated", "p. 411"),
    ("Generalized anxiety first choice", "SSRI or SNRI", "p. 409"),
]

V, M = "vignette", "mechanism"
QUESTIONS = [
    dict(topic=ETH, kind=V, stem="A man drank windshield-washing fluid. He says his vision looks like a snowstorm, and he has an anion gap acidosis. Which drug should be started?", correct="Fomepizole",
         why_correct="It blocks alcohol dehydrogenase in methanol poisoning (p. 424).",
         distractors=[("Flumazenil", "Benzodiazepine-site antagonist (S13)."), ("Disulfiram", "Blocks the wrong enzyme (S46)."), ("Naltrexone", "Blocks opioid receptors (S42)."), ("Lorazepam", "Does not stop toxin formation (S38).")], src="p. 424"),
    dict(topic=ETH, kind=M, stem="Why does fomepizole protect a patient who swallowed ethylene glycol?", correct="It stops formation of toxic metabolites",
         why_correct="It inhibits alcohol dehydrogenase, so toxic acids are not made (p. 424; p. 425).",
         distractors=[("It binds the poison inside the stomach", "It is an enzyme inhibitor (p. 424)."), ("It speeds acetaldehyde breakdown", "It blocks the first enzyme (p. 424)."), ("It restores GABA-A inhibition", "That is a benzodiazepine (S38)."), ("It dissolves the oxalate crystals", "It prevents them forming (p. 425).")], src="p. 424; p. 425"),
    dict(topic=FLU, kind=M, stem="Why does sedation often return after one dose of flumazenil?", correct="Its half-life is shorter than the sedative’s",
         why_correct="Flumazenil lasts about an hour; benzodiazepines last longer (p. 408).",
         distractors=[("It becomes a benzodiazepine in the liver", "It is cleared by the liver (p. 408)."), ("It activates the barbiturate binding site", "It acts at the benzodiazepine site (S13)."), ("It uses up the brain’s store of GABA", "Not taught (S13)."), ("It binds the receptor and never lets go", "It is competitive and short-lived (S13).")], src="p. 408"),
    dict(topic=WDR, kind=M, stem="Why is lorazepam safer than diazepam in cirrhosis?", correct="It has no active metabolites to build up",
         why_correct="It is conjugated directly to an inactive product (S39; p. 403).",
         distractors=[("It is cleared unchanged by the lungs", "It is conjugated in the liver (p. 403)."), ("It does not act on GABA-A receptors", "It does (S38)."), ("It cannot cause respiratory depression", "It can (S39)."), ("It raises the clearance of ethanol", "It does not (S33).")], src="S39; p. 403"),
    dict(topic=ZBA, kind=M, stem="Of the nonbenzodiazepine hypnotics, why does zaleplon leave the least residue by morning?", correct="Its half-life is only 1–2 hours",
         why_correct="Zaleplon is the shortest-acting of the group (p. 404).",
         distractors=[("It does not enter the brain at all", "It is a hypnotic (S17)."), ("It is reversed by breakfast foods", "Not taught (S17)."), ("It blocks orexin during the day", "It acts on GABA-A (S17)."), ("It induces its own metabolism", "That is a barbiturate trait (S26).")], src="p. 404"),
]

DEEPER = {
    BZD: (22, 399, 411, "Benzodiazepine kinetics, uses and toxicity"),
    OTH: (22, 402, 410, "Buspirone, ramelteon and the orexin antagonists"),
    ETH: (23, 415, 425, "Ethanol’s effects on every organ, and the other alcohols"),
    WDR: (23, 422, 423, "The withdrawal timeline and detoxification"),
    AUD: (23, 423, 425, "Naltrexone, acamprosate and disulfiram"),
}

_B = "Beyond PA scope: "
READING_SKIP = [
    {"heading": "CHEMICAL CLASSIFICATION", "reason": _B + "chemical structures"},
    {"heading": "CONJUGATION", "reason": "a label inside the metabolism figure; its point (lorazepam and oxazepam have no active metabolites) is taught"},
    {"heading": "GABA Receptor Heterogeneity & Pharmacologic Selectivity", "reason": _B + "receptor subunit genetics with no prescribing decision attached"},
    {"heading": "GENERIC NAME AVAILABLE AS", "reason": "a brand-name table header, not a section"},
]
