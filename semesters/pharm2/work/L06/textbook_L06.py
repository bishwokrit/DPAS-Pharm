"""Textbook additions for Pharmacology 2 · L06: Katzung 16e, Ch. 28 (pp. 517–536).
Kept to what sharpens the slides or changes a prescribing decision."""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
from names_L06 import *  # noqa: F401,F403

ADD = {
    BAS: {
        "clinical": [
            ("**Drug-induced parkinsonism** (metoclopramide, haloperidol, phenothiazines, VMAT2 inhibitors) appears within 3 or 4 months, is symmetric, and clears over weeks to months after stopping.", "p. 529"),
            ("Mild disease may need no drug. Treat when symptoms cause disability or limit daily life.", "p. 528"),
        ],
        "traps": [("**Atypical parkinsonism syndromes** (multisystem atrophy, supranuclear palsy) are symmetric with little tremor, and respond poorly to these drugs.", "p. 529")],
    },
    LEV: {
        "adverse": [("Dyskinesia occurs in up to 80% of patients after more than 10 years of levodopa.", "p. 522")],
        "contra": [("Do not give levodopa in psychosis or angle-closure glaucoma. Use care with peptic ulcer or a history of melanoma.", "p. 523")],
        "pk": [("Take it 30–60 minutes before meals. The half-life is only 1 to 3 hours. Carbidopa cuts the levodopa dose needed by about 75%.", "p. 519; p. 520")],
        "pearls": [("For nausea, avoid phenothiazine antiemetics: they block dopamine. Extra carbidopa or ondansetron is safer.", "p. 520; p. 521"),
                   ("**Drug holidays** are not recommended: risk of aspiration, clots and depression.", "p. 522")],
    },
    DAG: {
        "adverse": [("Impulse-control disorders affect as many as 45% of patients in some reports. They resolve when the drug is withdrawn.", "p. 525")],
        "contra": [("Also avoid with psychotic illness, recent myocardial infarction, or active peptic ulcer.", "p. 525")],
        "pk": [("Pramipexole is cleared by the kidney: adjust the dose. Ropinirole is cleared by CYP1A2. **Rotigotine** is a daily skin patch.", "p. 524")],
        "pearls": [
            ("**Apomorphine** works within about 10 minutes for up to 2 hours. Start trimethobenzamide 3 days before to prevent nausea.", "p. 526"),
            ("Taper slowly. Stopping suddenly can cause a crisis that looks like neuroleptic malignant syndrome.", "p. 525"),
            ("**Bromocriptine and pergolide** are older ergot agonists. Pergolide left the US market over heart-valve disease.", "p. 523; p. 524"),
        ],
    },
    EXT: {
        "monitoring": [("Tolcapone: signed consent, and liver tests every 2–4 weeks for the first 6 months.", "p. 526")],
        "pk": [("Give selegiline at breakfast and lunch; later doses cause insomnia.", "p. 525"), ("When adding a COMT inhibitor, expect to cut levodopa by about 30%.", "p. 526")],
    },
    AMA: {
        "pk": [("Amantadine’s benefit often fades within a few weeks.", "p. 527")],
        "pearls": [("**Istradefylline** blocks the adenosine A2A receptor. It is an add-on to levodopa that shortens off periods.", "p. 527"),
                   ("Withdraw an antimuscarinic gradually too; stopping suddenly can worsen parkinsonism.", "p. 527")],
    },
    FLU: {
        "clinical": [
            ("Hallucinations or delusions: pimavanserin (avoid with a long QT), or an atypical antipsychotic with low D2 affinity such as quetiapine or clozapine.", "p. 522"),
            ("**Therapy for nonmotor manifestations:** rivastigmine or donepezil for cognition, antidepressants for mood, modafinil for daytime sleepiness.", "p. 528"),
            ("**Surgical procedures:** deep brain stimulation helps severe fluctuations. It is not for dementia or patients who never responded to dopamine drugs.", "p. 527"),
        ],
    },
    HUN: {
        "interactions": [("CYP2D6 inhibitors such as paroxetine raise tetrabenazine: lower its dose. Check the CYP2D6 genotype above 50 mg a day.", "p. 531")],
        "pearls": [("Levodopa and other dopamine-raising drugs worsen chorea.", "p. 531"),
                   ("**Other forms of chorea:** look for thyrotoxicosis, lupus, or a drug (levodopa, phenytoin, lithium, an oral contraceptive) and treat the cause.", "p. 531")],
    },
    TIC: {
        "pk": [("Clonidine helps motor or vocal tics in about 50% of children.", "p. 532")],
        "pearls": [("Older dopamine blockers for tics: pimozide (can disturb cardiac rhythm), fluphenazine, haloperidol.", "p. 532")],
    },
    TDY: {
        "adverse": [("Valbenazine: somnolence, QT prolongation, impaired balance and falls.", "p. 532")],
        "pearls": [
            ("Lowering the antipsychotic dose often makes tardive dyskinesia look worse at first, and a higher dose can hide it. It is often irreversible: prevent it.", "p. 532; p. 533"),
            ("**Neuroleptic malignant syndrome** can follow an antipsychotic, metoclopramide, promethazine, or sudden withdrawal of a dopamine drug. Mortality is up to 20%.", "p. 533"),
        ],
    },
}

COMPARISONS = {
    TDY: [{"title": "Other movement disorders in the reading", "columns": ["Disorder", "Clue", "Treatment"],
           "rows": [["Essential tremor", "Hands shake when held out, often familial; alcohol eases it", "Propranolol first; primidone or topiramate"], ["Rest tremor", "Shakes at rest", "Usually parkinsonism"], ["Intention tremor", "Shakes on reaching; alcohol or phenytoin toxicity", "Remove the drug"],
                    ["Restless legs syndrome", "Creeping discomfort at rest, urge to move", "Correct iron; long-acting dopamine agonist or gabapentin"], ["Focal dystonia", "Twisted neck, eyelid spasm", "Botulinum toxin"], ["Ballismus", "Flinging limbs", "As for chorea"],
                    ["Wilson disease", "Young, liver plus movement signs, Kayser-Fleischer rings", "Trientine or penicillamine; zinc"]],
           "src": "p. 529; p. 530; p. 531; p. 533; p. 534"}],
}

DISCREPANCIES = [
    ("**Valbenazine for tics:** the slides list it as a selected, off-label specialist option. The textbook says it did not beat placebo. Both agree it is not routine.", "S36; S37; p. 532"),
    ("**Tardive dyskinesia and antimuscarinics:** both sources warn they may worsen it. The textbook allows them for tardive dystonia, a different syndrome.", "S39; p. 532; p. 533"),
    ("**Levodopa and MAO inhibitors:** the slides say nonselective inhibitors, 14 days. The textbook says MAO-A inhibitors, 2 weeks. Same rule: MAO-B inhibitors are used with levodopa.", "S11; p. 523; p. 525"),
]

CRAM = [
    ("Levodopa and meals", "30–60 minutes before", "p. 520"),
    ("Apomorphine antiemetic", "Trimethobenzamide", "p. 526"),
    ("Tolcapone liver tests", "Every 2–4 weeks at first", "p. 526"),
    ("Parkinson psychosis", "Pimavanserin, quetiapine or clozapine", "p. 522"),
    ("Essential tremor", "Propranolol", "p. 529"),
    ("Restless legs", "Check iron; dopamine agonist or gabapentin", "p. 533"),
]

V, M = "vignette", "mechanism"
QUESTIONS = [
    dict(topic=LEV, kind=V, stem="A man on carbidopa-levodopa is vomiting after each dose. A covering clinician orders prochlorperazine, a phenothiazine. What is the problem?", correct="It blocks dopamine and worsens parkinsonism",
         why_correct="Avoid phenothiazine antiemetics (S11; S24; p. 521).",
         distractors=[("It raises dopamine and worsens the nausea", "It blocks dopamine (p. 521)."), ("It speeds levodopa through the stomach", "Not the problem (p. 521)."), ("It turns his urine an orange-brown color", "That is a COMT inhibitor (S17)."), ("It has no effect on nausea or movement", "It affects both (p. 521).")], src="S11; S24; p. 521"),
    dict(topic=FLU, kind=V, stem="A woman with Parkinson disease has fixed delusions despite a simplified regimen. She has a long QT interval. Which choice fits best?", correct="Low-dose quetiapine",
         why_correct="An atypical drug with low D2 affinity; pimavanserin is avoided with a long QT (p. 522).",
         distractors=[("Pimavanserin at bedtime", "Avoid with QT prolongation (p. 522)."), ("Low-dose haloperidol", "Worsens parkinsonism (S24)."), ("Low-dose fluphenazine", "Worsens parkinsonism (S24)."), ("Low-dose metoclopramide", "A dopamine blocker, not a treatment (S24; p. 529).")], src="S23; S24; p. 522"),
    dict(topic=TDY, kind=V, stem="A 50-year-old’s hands shake when she pours tea, as her mother’s did. She is not slow or stiff, and one glass of wine calms it. Which drug fits first?", correct="Propranolol",
         why_correct="This is essential tremor (p. 529).",
         distractors=[("Levodopa", "For parkinsonism (S10)."), ("Trihexyphenidyl", "For parkinsonian tremor (S20)."), ("Tetrabenazine", "For chorea (S27)."), ("Riluzole", "For ALS (S50).")], src="p. 529; p. 530"),
    dict(topic=HUN, kind=M, stem="A woman on tetrabenazine starts paroxetine for depression and becomes sedated and stiff. Why?", correct="Paroxetine blocks the enzyme that clears it",
         why_correct="CYP2D6 inhibitors raise tetrabenazine (S28; p. 531).",
         distractors=[("Paroxetine speeds the enzyme that clears it", "It inhibits it (p. 531)."), ("Paroxetine empties the dopamine vesicles", "That is tetrabenazine (S27)."), ("Paroxetine turns into active tetrabenazine", "It does not."), ("Paroxetine raises kidney clearance of both", "Not the mechanism (p. 531).")], src="S28; p. 531"),
]

DEEPER = {
    LEV: (28, 519, 523, "Levodopa: kinetics, dosing, adverse effects and contraindications"),
    DAG: (28, 523, 526, "Dopamine agonists, impulse control and apomorphine"),
    EXT: (28, 525, 526, "MAO-B and COMT inhibitors in detail"),
    HUN: (28, 530, 531, "Huntington disease and other chorea"),
    TDY: (28, 532, 534, "Drug-induced dyskinesias, restless legs and Wilson disease"),
}

_P7 = "Ch. 31 (opioids) is listed this week but taught with Period 7, where the opioid slides are"
READING_SKIP = [{"heading": h, "reason": _P7} for h in ("Classification & Chemistry", "Endogenous Opioid Peptides", "Ion Channels & Novel Analgesic Targets", "MISCELLANEOUS", "ANTITUSSIVES")]
