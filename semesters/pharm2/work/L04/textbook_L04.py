"""Textbook additions for Pharmacology 2 · L04: Katzung 16e, Ch. 29 (pp. 537–557) and Ch. 30 (pp. 558–581).
Kept to what sharpens the slides or changes a prescribing decision."""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
from names_L04 import *  # noqa: F401,F403

ADD = {
    PSY: {
        "definitions": [("**Boxed warning on all antidepressants:** suicidal thoughts rise in patients younger than 25. Untreated depression is dangerous too, so follow closely.", "p. 574")],
        "clinical": [
            ("**Choosing an antidepressant:** none is consistently better for depression. Decide by adverse effects, interactions, cost, past response and preference.", "p. 572"),
            ("**Dosing:** give a trial 8–12 weeks at a therapeutic dose. Raise the dose if there is little benefit after 4 weeks.", "p. 571; p. 573"),
            ("After a response, continue for at least 6–12 months to prevent relapse.", "p. 571"),
        ],
    },
    SSR: {
        "adverse": [("Paroxetine is linked to cardiac septal defects with first-trimester exposure. Weight gain is also more likely with it.", "p. 574")],
        "interactions": [("**Enzyme inhibitors:** fluoxetine and paroxetine strongly block 2D6 and can raise tricyclic levels to toxic range. Fluvoxamine blocks 1A2 and 3A4.", "p. 576")],
        "pearls": [("SSRIs are the most prescribed first-line choice: easy to use, tolerable, and safe in overdose.", "p. 572")],
    },
    TCA: {
        "monitoring": [("**Overdose of tricyclic antidepressants:** less than a week’s supply can kill. Treat with cardiac monitoring, airway support and sodium bicarbonate.", "p. 575; p. 576")],
        "contra": [("Washout: stop serotonergic antidepressants 2 weeks before an MAO inhibitor, and fluoxetine 5 weeks before.", "p. 577")],
        "interactions": [("Foods to avoid with an MAO inhibitor: aged cheese, tap beer, soy products, dried sausage.", "p. 577")],
    },
    OAD: {"pearls": [("Bupropion is not thought to work for anxiety disorders and can be poorly tolerated in anxious patients.", "p. 573")]},
    BIP: {
        "pk": [("Lithium’s half-life is about 20 hours. Draw the level 10–12 hours after the last dose, about 5 days after starting.", "p. 553; p. 555")],
        "monitoring": [("Any level over 2 mEq/L suggests toxicity, but treat the patient: levels may look modest in chronic toxicity.", "p. 554")],
        "contra": [("Sick sinus syndrome is a definite contraindication to lithium.", "p. 554")],
        "adverse": [("Lithium can cause nephrogenic diabetes insipidus: thirst and large volumes of urine. Amiloride helps.", "p. 553")],
        "pearls": [("**Valproic acid** is an appropriate first-line drug for mania, and may do better than lithium in mixed states and rapid cycling.", "p. 554")],
    },
    APS: {
        "pearls": [("**Drug choice** rests mainly on adverse effects. For positive symptoms, first- and second-generation drugs work equally well in about 70% of patients.", "p. 546")],
        "monitoring": [("**Metabolic checks:** weight at every visit; fasting glucose and lipids every 3–6 months. Clozapine and olanzapine are the worst, ziprasidone the mildest.", "p. 546; p. 549")],
        "pk": [("**Parenteral preparations:** long-acting injections (haloperidol, fluphenazine, risperidone, paliperidone, olanzapine, aripiprazole) suit patients who cannot or will not take tablets.", "p. 547"),
               ("**Dosage schedules:** start divided and low, then move to one dose at night once the daily dose is settled. Simpler schedules improve adherence.", "p. 547; p. 548")],
    },
    EPS: {"clinical": [("Tardive dyskinesia, first steps: lower or switch the antipsychotic, then remove anticholinergic drugs. Valbenazine and deutetrabenazine are the VMAT2 inhibitors.", "p. 548")]},
    CLZ: {"adverse": [("Agranulocytosis occurs in about 1–2% of patients, usually between weeks 6 and 18. Seizures occur in 2–5%.", "p. 548; p. 549")]},
    SAF: {"clinical": [("**Maintenance treatment** is usual in schizophrenia and in bipolar I disorder: each relapse can worsen the outlook.", "p. 548; p. 553")]},
}

DISCREPANCIES = [
    ("**Clozapine blood counts:** the textbook gives a fixed schedule (weekly for 6 months, then every 3 weeks). The slides say to follow the required monitoring framework. For the exam, know the test: the absolute neutrophil count.", "S48; p. 549"),
    ("**Akathisia:** the slides treat it with a dose change or beta blockade. The textbook also mentions antimuscarinics and diphenhydramine. Answer with the slides.", "S42; p. 548"),
    ("**Lithium in pregnancy:** the slides list teratogenic and neonatal risks; the textbook says newer data suggest the risk is relatively low. Counsel and monitor either way.", "S30; p. 554"),
]

CRAM = [
    ("Antidepressant boxed warning", "Suicidality under age 25", "p. 574"),
    ("Fluoxetine → MAO inhibitor", "Wait 5 weeks (the book says 4–5)", "p. 577"),
    ("Tricyclic overdose drug", "Sodium bicarbonate", "p. 576"),
    ("Lithium level timing", "10–12 hours after the dose", "p. 553"),
    ("Lithium toxic level", "Over 2 mEq/L", "p. 554"),
    ("Least weight gain, second generation", "Ziprasidone", "p. 546"),
]

V, M = "vignette", "mechanism"
QUESTIONS = [
    dict(topic=TCA, kind=M, stem="Why is sodium bicarbonate given in tricyclic overdose?", correct="It frees the heart’s sodium channels",
         why_correct="It displaces the drug from cardiac sodium channels (p. 576).",
         distractors=[("It blocks reuptake of serotonin", "That is the drug’s own action (S11)."), ("It speeds breakdown in the liver", "Not the mechanism (p. 576)."), ("It reverses sedation in the brain", "Not the mechanism (p. 576)."), ("It binds the tablets in the gut", "Not the mechanism (p. 576).")], src="p. 576"),
    dict(topic=TCA, kind=M, stem="Why must fluoxetine be stopped longer than other SSRIs before starting an MAO inhibitor?", correct="It and its metabolite last for weeks",
         why_correct="Long half-life: wait 5 weeks (p. 577).",
         distractors=[("It permanently blocks the enzyme", "It blocks the transporter (S7)."), ("It contains a large dose of tyramine", "It does not."), ("It is stored inside the thyroid gland", "Not taught (S8)."), ("It is absorbed only every few days", "Not taught (S8).")], src="S8; p. 577"),
    dict(topic=BIP, kind=M, stem="Why does a thiazide raise the lithium level?", correct="It lowers lithium’s renal clearance",
         why_correct="Clearance falls by about 25% with thiazides (p. 553).",
         distractors=[("It blocks lithium’s liver enzymes", "Lithium is not metabolized by the liver (S28)."), ("It doubles lithium’s absorption", "Not the mechanism (p. 553)."), ("It frees lithium from proteins", "Not the mechanism (p. 553)."), ("It turns lithium into a salt", "Not the mechanism (p. 553).")], src="S30; p. 553"),
    dict(topic=EPS, kind=M, stem="How does valbenazine help tardive dyskinesia?", correct="It reduces the release of dopamine",
         why_correct="It inhibits vesicular monoamine transporter type 2 (S42; p. 548).",
         distractors=[("It blocks muscarinic receptors", "That can worsen it (p. 548)."), ("It activates dopamine receptors", "It lowers the signal (p. 548)."), ("It inhibits monoamine oxidase", "That is phenelzine (S13)."), ("It blocks serotonin reuptake", "That is an SSRI (S7).")], src="S42; p. 548"),
    dict(topic=APS, kind=M, stem="Why does olanzapine need regular glucose and lipid checks?", correct="It often causes large metabolic changes",
         why_correct="Clozapine and olanzapine raise weight and lipids the most (S38; p. 546).",
         distractors=[("It is cleared only by the pancreas", "Not taught."), ("It contains sugar as a filler", "Not the reason."), ("It blocks insulin from being injected", "Not the reason."), ("It works only when glucose is high", "Not the reason.")], src="S38; p. 546"),
]

DEEPER = {
    PSY: (30, 571, 574, "Choosing, dosing and continuing an antidepressant"),
    SSR: (30, 574, 577, "SSRI and SNRI adverse effects and enzyme interactions"),
    TCA: (30, 574, 577, "Tricyclic overdose and MAO inhibitor interactions"),
    BIP: (29, 550, 555, "Lithium from dosing to toxicity"),
    APS: (29, 546, 550, "Choosing and monitoring an antipsychotic"),
    EPS: (29, 548, 549, "Tardive dyskinesia step by step"),
}

_B = "Beyond PA scope: "
READING_SKIP = [
    {"heading": "THE SEROTONIN HYPOTHESIS OF SCHIZOPHRENIA", "reason": _B + "disease theory with no prescribing decision attached"},
    {"heading": "THE DOPAMINE HYPOTHESIS OF SCHIZOPHRENIA", "reason": _B + "disease theory; the dopamine pathways that matter clinically are taught from slide 33"},
    {"heading": "THE GLUTAMATE HYPOTHESIS OF SCHIZOPHRENIA", "reason": _B + "disease theory with no prescribing decision attached"},
    {"heading": "Nature of Psychosis & Schizophrenia", "reason": _B + "disease theory with no prescribing decision attached"},
    {"heading": "Chemical Types", "reason": _B + "chemical structures"},
    {"heading": "Cognitive Remediation", "reason": _B + "psychosocial rehabilitation, no drug decision"},
    {"heading": "Benefits & Limitations of Drug Treatment", "reason": _B + "a history of psychiatric care, no drug decision"},
    {"heading": "Nature of Bipolar Affective Disorder", "reason": _B + "genetics and disease theory"},
    {"heading": "Metabolism None", "reason": "a table row read as a heading (lithium is not metabolized), not a section"},
    {"heading": "PATHOPHYSIOLOGY OF MAJOR DEPRESSION", "reason": _B + "disease theory with no prescribing decision attached"},
    {"heading": "Neurotrophic Hypothesis", "reason": _B + "disease theory with no prescribing decision attached"},
    {"heading": "Monoamines & Other Neurotransmitters", "reason": _B + "disease theory; the drug targets are taught from slide 5"},
    {"heading": "Pathophysiology of Depression", "reason": _B + "disease theory with no prescribing decision attached"},
    {"heading": "BASIC PHARMACOLOGY OF ANTIDEPRESSANTS CHEMISTRY & SUBGROUPS", "reason": _B + "chemical structures; the classes are taught from the slides"},
    {"heading": "PHARMACODYNAMICS", "reason": _B + "transporter and receptor binding detail; each class’s target is taught from the slides"},
    {"heading": "Enzyme Substrates Inhibitors Inducers", "reason": "a table header, not a section; the interactions that change prescribing are taught"},
]
