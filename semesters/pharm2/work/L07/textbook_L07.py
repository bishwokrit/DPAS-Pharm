"""Textbook additions for Pharmacology 2 · L07: Katzung 16e, Ch. 31 (pp. 582–605), Ch. 32 (pp. 606–622), Ch. 63 (pp. 1187–1191).
Kept to what sharpens the slides or changes a prescribing decision."""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
from names_L07 import *  # noqa: F401,F403

ADD = {
    BAS: {
        "how": [("**Endogenous opioid peptides:** endorphins favor the mu receptor, enkephalins delta, and dynorphins kappa. They are the body’s own pain control.", "p. 583")],
    },
    MOR: {
        "pk": [("**Codeine** must be turned into morphine by CYP2D6. Poor metabolizers get no relief; ultra-rapid metabolizers can stop breathing.", "p. 585")],
        "contra": [("Avoid a full agonist together with a partial agonist: pain relief falls and withdrawal can start.", "p. 596"),
                   ("Head injury: slow breathing raises carbon dioxide, which raises the pressure in the skull.", "p. 596")],
        "interactions": [("**Meperidine** builds up normeperidine in kidney failure, which can cause seizures. Any opioid with an MAO inhibitor risks a hyperpyrexic coma.", "p. 584; p. 597")],
        "pearls": [
            ("Little or no tolerance: miosis, constipation, convulsions. High tolerance: pain relief, sedation, slowed breathing.", "p. 590"),
            ("**Opioid-induced hyperalgesia:** the longer the opioid, the more it hurts. More drug makes it worse.", "p. 590"),
            ("**Antitussives:** codeine calms cough at a low dose. **Diarrhea:** loperamide and diphenoxylate stay mostly out of the brain.", "p. 599; p. 601"),
        ],
    },
    FEN: {
        "pk": [("A fentanyl patch may take 24–48 hours to peak. It is reserved for patients already on at least 60 mg of oral morphine a day.", "p. 594"),
               ("Methadone is cleared by CYP2B6 and CYP3A4. For pain it is dosed about every 8 hours; for opioid use disorder, once daily.", "p. 597; p. 616")],
    },
    ATY: {"pearls": [("Naloxone only weakly reverses tramadol’s pain relief, because much of it does not come from the mu receptor.", "p. 600")]},
    OVD: {
        "pk": [("Naloxone lasts only 1 to 2 hours. A patient can wake, look normal, and slip back into coma.", "p. 601; p. 602")],
        "pearls": [("**Nalmefene** is an overdose antagonist with a longer half-life, 8–10 hours.", "p. 601"),
                   ("**Methylnaltrexone, naloxegol, naldemedine** block opioid receptors in the gut only. They treat opioid constipation without causing withdrawal.", "p. 602; p. 603")],
    },
    OUD: {
        "pk": [("Heroin or morphine withdrawal starts within 6–10 hours, peaks at 36–48 hours and mostly ends by 5 days. Methadone withdrawal is milder but can last 2 weeks.", "p. 595")],
        "pearls": [("**Neonatal abstinence syndrome:** a baby exposed to opioids before birth has irritability, shrill crying, diarrhea or seizures.", "p. 596"),
                   ("**Clonidine** eases withdrawal symptoms. It does not treat craving.", "p. 620"),
                   ("Buprenorphine holds the receptor so tightly that naloxone may not fully reverse it.", "p. 600")],
    },
    REW: {
        "definitions": [("**Dependence versus addiction:** dependence happens to everyone with enough exposure. Addiction happens to some.", "p. 606")],
        "clinical": [("Relapse has three common triggers: re-exposure to the drug, stress, and a familiar place or cue.", "p. 610")],
        "examples": [("**Nonaddictive drugs of abuse:** LSD, psilocybin, ketamine and PCP change perception but do not drive the reward pathway the same way.", "p. 612; p. 613")],
    },
    COC: {"pearls": [("No drug reverses cocaine. Treatment is supportive.", "p. 614")]},
    AMP: {"pearls": [("**GHB** (gamma-hydroxybutyric acid): sleepiness and amnesia; colorless, so used in drug-facilitated assault. Sodium oxybate, its medical form, treats narcolepsy.", "p. 617")]},
    THC: {
        "pk": [("Inhaled THC works within minutes, and effects peak at 1–2 hours.", "p. 616")],
        "pearls": [("**Cannabis use disorder** has no approved drug treatment. Care is supportive.", "p. 1190")],
    },
    PSY: {"pk": [("LSD starts in about 30 minutes and lasts 6–12 hours. Flashbacks can come back years later.", "p. 619")]},
}

COMPARISONS = {
    REW: [{"title": "How fast does each drug capture its users?", "columns": ["Drug", "Main target", "Relative risk of addiction (1 low, 5 high)"],
           "rows": [["Cocaine, amphetamine", "Monoamine transporters", "5"], ["Opioids", "Mu receptor", "4"], ["Nicotine", "Nicotinic receptor", "4"], ["Cannabinoids", "Cannabinoid 1 receptor", "2"], ["LSD, PCP", "Serotonin 2A; NMDA", "1"]], "src": "p. 608"}],
}

DISCREPANCIES = [
    ("**Methadone’s half-life:** the slides say long and variable. The textbook gives 25–52 hours in one chapter and 4–130 hours in another. Learn “long and unpredictable.”", "S14; p. 597; p. 620"),
    ("**Fentanyl and the kidney:** the slides list no important active metabolites. The textbook agrees, and clears it by CYP3A4, which is why inhibitors raise it.", "S12; S17; p. 584"),
    ("**Starting naltrexone:** the slides ask for 7–14 days without opioids. Use the slide number.", "S30"),
]

CRAM = [
    ("Codeine needs", "CYP2D6, to become morphine", "p. 585"),
    ("Meperidine in kidney failure", "Seizures from normeperidine", "p. 584"),
    ("Naloxone lasts", "1–2 hours", "p. 601"),
    ("Opioid constipation, resistant", "Methylnaltrexone, naloxegol, naldemedine", "p. 602"),
    ("Heroin withdrawal", "Starts 6–10 h, peaks 36–48 h, mostly gone by 5 days", "p. 595"),
    ("No tolerance to", "Miosis, constipation, convulsions", "p. 590"),
]

V, M = "vignette", "mechanism"
QUESTIONS = [
    dict(topic=MOR, kind=V, stem="A child is given codeine after a tonsillectomy and becomes very sleepy, with shallow breathing. The dose was correct. What is the best explanation?", correct="The child turns codeine into morphine very fast",
         why_correct="Ultra-rapid CYP2D6 metabolism (p. 585).",
         distractors=[("The child cannot turn codeine into morphine", "That gives no pain relief (p. 585)."), ("The child is allergic to all of the opioids", "Not an allergy."), ("The child clears morphine far too quickly", "Would shorten the effect."), ("The child has withdrawal from an old dose", "Breathing would not slow (S23).")], src="p. 585"),
    dict(topic=OVD, kind=V, stem="A man with cancer takes daily opioids. Laxatives have failed. Which drug can relieve the constipation without bringing back his pain?", correct="Methylnaltrexone",
         why_correct="It blocks opioid receptors in the gut and does not enter the brain (p. 602; p. 603).",
         distractors=[("Naloxone by vein", "It would reverse his pain relief (S22)."), ("Oral naltrexone", "It blocks opioid analgesia (S30)."), ("Buprenorphine", "It may displace the full agonist (S26)."), ("Loperamide", "It slows the gut (p. 599).")], src="S22; S30; p. 602; p. 603"),
    dict(topic=OUD, kind=V, stem="A newborn is irritable with a shrill cry, diarrhea and a seizure on day two. The mother took opioids through pregnancy. What is this?", correct="Neonatal abstinence syndrome",
         why_correct="Withdrawal after exposure in the womb (p. 596).",
         distractors=[("Neonatal opioid overdose", "Would be quiet with slow breathing (S20)."), ("Neonatal serotonin syndrome", "No serotonergic drug."), ("Neonatal cannabis effect", "Not this pattern."), ("Neonatal naloxone allergy", "Not given.")], src="S23; p. 596"),
    dict(topic=REW, kind=M, stem="Which statement separates dependence from addiction?", correct="Dependence occurs in anyone; addiction in some",
         why_correct="Dependence follows enough exposure in everyone; addiction affects a fraction (S3; p. 606).",
         distractors=[("Dependence means use despite harm; addiction does not", "The reverse (S3)."), ("Dependence needs illegal use; addiction does not", "It can occur in treatment (S3)."), ("Dependence never causes any withdrawal at all", "It does (S3)."), ("Dependence and addiction are the same thing", "They are not interchangeable (S57).")], src="S3; S57; p. 606"),
]

DEEPER = {
    BAS: (31, 583, 589, "Receptors, endogenous opioids and how tolerance forms"),
    MOR: (31, 590, 598, "Organ effects, cautions and the individual opioids"),
    OVD: (31, 601, 602, "Naloxone, naltrexone and the gut-only blockers"),
    OUD: (32, 620, 621, "Drugs used to treat dependence and addiction"),
    REW: (32, 606, 612, "How drugs change the reward circuit"),
    THC: (63, 1187, 1190, "Cannabinoids: receptors, products and clinical use"),
}

READING_SKIP = [
    {"heading": "Animal Models in Addiction Research", "reason": "Beyond PA scope: laboratory methods, no prescribing decision"},
    {"heading": "DAG NAPELipid Lipid", "reason": "a label inside a figure, not a section"},
    {"heading": "Classification & Chemistry", "reason": "Beyond PA scope: chemistry; the terms opioid, opiate and narcotic and the receptor classes are taught in the first part"},
    {"heading": "MISCELLANEOUS", "reason": "the section on tramadol and tapentadol, taught in the part of that name"},
]
