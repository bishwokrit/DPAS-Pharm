"""Authoring source for Pharmacology 2 · L04 (Period 4, Psychiatric pharmacology). Run: python3 author_L04.py
Every figure is our own drawing (./figures/P2L04_*.png); the lecture's slide pictures stay private."""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
from authoring import *  # noqa: E402,F403
from names_L04 import *  # noqa: E402,F403
import guide_L04 as G  # noqa: E402
import textbook_L04 as TBK  # noqa: E402

objs = objectives([
    ("P4.1", "Differentiate antidepressant, mood-stabilizer, antipsychotic, and ADHD medication targets in common presentations."),
    ("P4.2", "Recognize serotonin syndrome, lithium toxicity, movement-related adverse effects, and clozapine monitoring requirements."),
])

about = [
    ("Pharmacology II · Period 4, **Psychiatric pharmacology**: antidepressants, bipolar disorder, antipsychotics, and attention-deficit/hyperactivity disorder medications.", "S1"),
    ("Eight sections: **Antidepressant Foundations** · **Antidepressant Safety** · **Bipolar Disorder Pharmacology** · **Antipsychotic Pharmacology** · **Movement and Emergency Syndromes** · **Clozapine** · **Attention-Deficit/Hyperactivity Disorder** · **Integration and Monitoring**.", "S4; S21; S26; S32; S41; S45; S49; S60"),
    ("Assigned reading: Katzung 16e, Ch. 29 (antipsychotic agents and lithium) and Ch. 30 (antidepressant agents).", "Syllabus"),
]

C = {}

# ------------------------------------------------------------------ 1. targets and the first visit
C[PSY] = part("concept", ["P4.1", "G2", "G7"], {
    "definitions": [
        ("**Medications Change Networks.** Monoamines: serotonin, norepinephrine, dopamine.", "S3"),
        ("What drugs do at receptors: blockade, partial agonism, transport inhibition.", "S3"),
        ("Time: immediate synaptic effects, but a delayed clinical response. Monitor mood, safety, movement, metabolism, organs.", "S3"),
    ],
    "how": [
        ("Released serotonin or norepinephrine is cleared by reuptake through its transporter, or broken down inside the terminal by monoamine oxidase.", "S5"),
        ("Antidepressant Pharmacology, Synaptic Targets: block the transporter, block the enzyme, or block the alpha-2 receptor that inhibits release. All three leave more signal.", "S5"),
        ("Tricyclics also block other targets, varying by medication: muscarinic, histamine type 1, alpha-1 adrenergic, cardiac sodium channels.", "S5"),
    ],
    "clinical": [
        ("**Select the medication by diagnosis, prior response, comorbidity, toxicity profile, access, and patient priorities.**", "S3"),
        ("Before Starting an Antidepressant: confirm the target syndrome, and assess for medical or medication causes.", "S6"),
        ("Screen for four things: bipolar disorder, psychosis, substance use, and prior activation.", "S6"),
        ("Ask directly about suicidal ideation and suicidal behavior.", "S6"),
        ("Review what applies: pregnancy, bleeding risk, seizures, cardiac disease, sodium, liver and kidney function.", "S6"),
        ("Document what came before: previous medication benefit, adverse effects, adherence barriers, family response.", "S6"),
        ("Plan the follow-up for early adverse effects, activation, worsening symptoms, and delayed benefit.", "S6"),
    ],
    "traps": [("A drug that raises serotonin today may not lift mood for weeks. Say so at the first visit, or the patient will stop.", "S3; S5; S6")],
}, figures=[
    {"image": "P2L04_synapse.png", "title": "Three ways to raise the signal", "src": "S5",
     "caption": "Schematic (illustrative): serotonin and norepinephrine are released, act on receptors, then are taken back up or broken down. Each antidepressant class removes one brake.",
     "viz": {"type": "pathway", "title": "antidepressant targets", "h": 340,
             "point": "Different brakes, same result: more signal in the synapse. The clinical response is still delayed.",
             "nodes": [node("a2", "Alpha-2 brake\non release", 10, 30, 150, "amber", "membrane"), node("syn", "Serotonin and\nnorepinephrine", 235, 130, 160, "blue", "molecule"),
                       node("rec", "Postsynaptic\nsignal", 475, 130, 150, "sage", "effect"),
                       node("sert", "Reuptake\ntransporters", 10, 230, 150, "teal", "membrane"), node("mao", "Monoamine\noxidase", 235, 260, 160, "coral", "enzyme")],
             "edges": [["a2", "syn"], ["syn", "rec"], ["sert", "syn"], ["mao", "syn"]],
             "drugs": [{"label": "Sertraline", "at": "sert", "less": ["sert"], "more": ["syn", "rec"], "note": "Blocks the serotonin transporter only. (S5; S7)"},
                       {"label": "Venlafaxine", "at": "sert", "less": ["sert"], "more": ["syn", "rec"], "note": "Blocks the serotonin and norepinephrine transporters. Tricyclics do too, plus other receptors. (S5; S9)"},
                       {"label": "Phenelzine", "at": "mao", "off": ["mao"], "more": ["syn", "rec"], "note": "Inhibits monoamine oxidase: less breakdown of serotonin, norepinephrine, and dopamine. (S5; S13)"},
                       {"label": "Mirtazapine", "at": "a2", "off": ["a2"], "more": ["syn", "rec"], "note": "Blocks presynaptic alpha-2 receptors, increasing norepinephrine and serotonin release. (S5; S17)"}],
             "read": "Pick a drug: which brake does it take off?"}},
], comparisons=[
    {"title": "One line for each antidepressant target", "columns": ["Class", "Blocks", "Raises"],
     "rows": [["SSRI", "Serotonin transporter", "Serotonin"], ["SNRI", "Serotonin and norepinephrine transporters", "Both"], ["Tricyclic", "Both transporters, plus muscarinic, histamine, alpha-1, sodium channels", "Both"],
              ["MAO inhibitor", "Monoamine oxidase", "Serotonin, norepinephrine, dopamine"], ["Bupropion", "Norepinephrine and dopamine reuptake", "Norepinephrine, dopamine"], ["Mirtazapine", "Presynaptic alpha-2, plus histamine and serotonin type 2 and 3", "Norepinephrine, serotonin"]], "src": "S5"},
], hooks=[why("Why screen for bipolar disorder before every antidepressant? The patient in front of you looks depressed either way. In bipolar I disorder, an antidepressant alone can tip them into mania.", "S6; S25")],
high_yield=[("Before any antidepressant: ask about bipolar disorder and suicide.", "S6"), ("Synapse changes at once; mood changes later.", "S3")],
questions=[
    Q(V, "A 24-year-old with new depression once went a week on two hours of sleep, spending wildly. What must be settled before starting sertraline?", "Whether he has bipolar disorder", "Screen for bipolar disorder first (S6; S25).",
      [("Whether he has high cholesterol", "Not the key screen (S6)."), ("Whether he has narrow-angle glaucoma", "More relevant to anticholinergics (S12)."), ("Whether he has liver enzyme induction", "Not the key screen (S6)."), ("Whether he has a penicillin allergy", "Unrelated.")], "S6; S25"),
    Q(M, "Which antidepressant raises serotonin and norepinephrine by taking a brake off their release?", "Mirtazapine", "It blocks presynaptic alpha-2 receptors (S5; S17).",
      [("Escitalopram", "Blocks the serotonin transporter (S7)."), ("Duloxetine", "Blocks two transporters (S9)."), ("Tranylcypromine", "Blocks the enzyme (S13)."), ("Bupropion", "Blocks norepinephrine and dopamine reuptake (S15).")], "S5; S17"),
    Q(M, "Why should a patient not judge fluoxetine after five days?", "Benefit is delayed and takes weeks", "Synaptic effects are immediate, the clinical response is delayed (S3; S8).",
      [("The dose has already been absorbed poorly", "No sign of that (S8)."), ("She should take it only on bad days", "It is a daily drug (S8)."), ("Fluoxetine has clearly failed for her", "Five days is too soon (S3)."), ("An MAO inhibitor should be added now", "Contraindicated (S8; S14).")], "S3; S8"),
    Q(M, "How does phenelzine raise monoamine levels?", "It slows their breakdown", "It inhibits monoamine oxidase (S5; S13).",
      [("It blocks their reuptake", "That is an SSRI, SNRI or tricyclic (S5)."), ("It imitates their shape", "It is an enzyme inhibitor (S13)."), ("It blocks alpha-2 receptors", "That is mirtazapine (S17)."), ("It opens calcium channels", "Not taught (S13).")], "S5; S13"),
])

# ------------------------------------------------------------------ 2. SSRIs and SNRIs
C[SSR] = part("drug_class", ["P4.1", *ALLG], {
    "overview": [("The usual starting point for depression and anxiety. An SNRI is an SSRI plus norepinephrine: it adds pain relief, and it adds blood pressure.", "S7; S9; S10")],
    "prototype": [
        ("**Sertraline**, fluoxetine, escitalopram, citalopram, paroxetine, fluvoxamine (oral): Selective Serotonin Reuptake Inhibitors.", "S7"),
        ("**Venlafaxine**, desvenlafaxine, duloxetine, levomilnacipran (oral): Serotonin-Norepinephrine Reuptake Inhibitors.", "S9"),
    ],
    "moa": [
        ("SSRI: block serotonin transporters and so increase serotonin signaling.", "S7"),
        ("SNRI: block serotonin and norepinephrine transporters.", "S9"),
    ],
    "indications": [
        ("SSRI: depressive, anxiety, obsessive-compulsive, trauma-related, and selected other disorders.", "S7"),
        ("SNRI: depressive and anxiety disorders, and selected pain indications.", "S9"),
    ],
    "adverse": [
        ("SSRI: gastrointestinal effects, sexual dysfunction, activation or insomnia, hyponatremia, bleeding risk.", "S8"),
        ("SNRI: nausea, sexual dysfunction, activation, blood-pressure increase, discontinuation symptoms.", "S10"),
    ],
    "contra": [("Citalopram has cardiac repolarization concerns (long QT).", "S8")],
    "interactions": [
        ("SSRI: no monoamine oxidase inhibitors; caution with other serotonergic medications. Metabolism interactions vary.", "S8"),
        ("SNRI: the same for monoamine oxidase inhibitors and serotonergic medications; metabolism interactions vary.", "S10"),
    ],
    "pk": [("Discontinuation symptoms vary by drug. Fluoxetine has a long half-life, so it causes the fewest.", "S8")],
    "monitoring": [
        ("Clinical benefit is delayed.", "S8"),
        ("SNRI: monitor blood pressure.", "S10"),
    ],
    "pearls": [("With duloxetine, consider the liver and kidney. With venlafaxine, expect prominent discontinuation symptoms.", "S10")],
}, comparisons=[
    {"title": "Which SSRI or SNRI, and what to watch", "columns": ["Drug", "Stands out for", "Watch"],
     "rows": [["Fluoxetine", "Long half-life", "Few discontinuation symptoms; long washout"], ["Citalopram", "Cardiac repolarization", "Avoid with other QT risks"], ["Paroxetine", "Short half-life", "Discontinuation; avoid in pregnancy"],
              ["Venlafaxine", "Raises blood pressure", "Prominent discontinuation symptoms"], ["Duloxetine", "Depression plus pain", "Liver and kidney disease"]], "src": "S8; S9; S10; p. 574; p. 577"},
], hooks=[why("Why does an SSRI upset the stomach first? Serotonin works in the gut too, and the gut feels the extra signal within days. Mood takes weeks.", "S8; p. 574"),
          mnemonic("SSRI trouble: **S**tomach, **S**ex, **S**leep, **S**odium, **S**erotonin syndrome.", "S8; S22")],
high_yield=[("SSRI + MAO inhibitor: never.", "S8; S14"), ("Older adult on an SSRI with new confusion: check sodium.", "S8"), ("Depression plus chronic pain: think duloxetine; check blood pressure and liver.", "S9; S10")],
questions=[
    Q(V, "A 78-year-old started escitalopram three weeks ago and is now confused and unsteady. Which laboratory test is most useful first?", "Serum sodium", "SSRIs can cause hyponatremia (S8).",
      [("Serum lithium", "She does not take it (S30)."), ("Neutrophil count", "That is for clozapine (S47)."), ("Serum calcium", "That is for lithium (S30)."), ("Prolactin level", "That is for antipsychotics (S36).")], "S8"),
    Q(V, "A man with depression and painful diabetic neuropathy wants one drug for both. His liver and kidneys are normal. Which fits best?", "Duloxetine", "SNRIs treat depression and selected pain (S9; S10).",
      [("Citalopram", "No pain indication here (S7)."), ("Bupropion", "Not a listed pain drug (S15)."), ("Mirtazapine", "Chosen for sleep and appetite (S17)."), ("Lithium", "A mood stabilizer (S29).")], "S9; S10"),
    Q(V, "Two weeks after starting venlafaxine, a woman’s blood pressure has risen from 124/78 to 152/94. What explains it?", "Added norepinephrine signaling", "SNRIs increase blood pressure (S9; S10).",
      [("Loss of serotonin signaling", "Serotonin rises (S9)."), ("Blockade of alpha-1 receptors", "That lowers pressure (S12)."), ("Sodium loss through the kidney", "Not the mechanism (S10)."), ("Blockade of dopamine receptors", "That is an antipsychotic (S35).")], "S9; S10"),
    Q(M, "Why does fluoxetine cause fewer discontinuation symptoms than paroxetine?", "It leaves the body slowly", "Fluoxetine has a long half-life (S8; S24).",
      [("It does not enter the brain", "It treats depression (S7)."), ("It acts on dopamine instead", "It is an SSRI (S7)."), ("It is given only by injection", "It is oral (S7)."), ("It blocks monoamine oxidase", "It blocks the transporter (S7).")], "S8; S24"),
    Q(M, "What is the concern when citalopram is combined with another drug that prolongs the QT interval?", "A dangerous heart rhythm", "Citalopram has cardiac repolarization concerns (S8).",
      [("A drop in the white count", "That is clozapine (S47)."), ("An acute dystonic reaction", "That is dopamine blockade (S42)."), ("A loss of kidney function", "That is lithium (S30)."), ("A severe drug-related rash", "That is lamotrigine (S31).")], "S8"),
])

# ------------------------------------------------------------------ 3. tricyclics and MAO inhibitors
C[TCA] = part("drug_class", ["P4.1", "P4.2", *ALLG], {
    "overview": [("Older, effective, and unforgiving. A tricyclic overdose can kill; an MAO inhibitor needs a strict diet and drug list.", "S12; S14")],
    "prototype": [
        ("**Amitriptyline**, nortriptyline, imipramine, clomipramine, desipramine (oral): Tricyclic Antidepressants.", "S11"),
        ("**Phenelzine** and tranylcypromine (oral), selegiline (transdermal): Monoamine Oxidase Inhibitors.", "S13"),
    ],
    "moa": [
        ("Tricyclics block both transporters, serotonin and norepinephrine. They also have variable effects on muscarinic, histamine and alpha-1 receptors and the cardiac sodium channel.", "S11"),
        ("MAO inhibitors inhibit the enzyme monoamine oxidase, so the metabolism of dopamine, norepinephrine and serotonin is reduced.", "S13"),
    ],
    "indications": [
        ("Tricyclics: depression first; also selected applications in pain, migraine, sleep, enuresis and obsessive-compulsive disorder.", "S11"),
        ("MAO inhibitors: selected treatment-resistant or atypical depressive disorders.", "S13"),
    ],
    "adverse": [
        ("Tricyclics: anticholinergic effects, sedation, orthostasis, weight gain, cardiac conduction toxicity, seizure.", "S12"),
        ("MAO inhibitors: orthostasis, weight gain, sexual dysfunction, sleep disturbance, hypertensive crisis, serotonin syndrome.", "S14"),
    ],
    "contra": [("MAO inhibitors are contraindicated with most other antidepressants.", "S14")],
    "interactions": [
        ("Tricyclics: monoamine oxidase inhibitors, other anticholinergic or sedative medications, cardiac-risk medications.", "S12"),
        ("MAO inhibitors: serotonergic medications, sympathomimetics, and tyramine-containing foods depending on product and dose.", "S14"),
    ],
    "monitoring": [
        ("Tricyclic overdose can be lethal: limit the supply when suicide is a concern.", "S12; S6"),
        ("A baseline cardiac assessment may be appropriate before a tricyclic.", "S12"),
        ("MAO inhibitors require medication washout periods and detailed interaction counseling.", "S14"),
    ],
    "pearls": [("Nortriptyline and desipramine have less anticholinergic burden than the tertiary amines (amitriptyline, imipramine, clomipramine).", "S12")],
}, comparisons=[
    {"title": "MAO inhibitor: two different emergencies", "columns": ["", "Hypertensive crisis", "Serotonin syndrome"],
     "rows": [["Trigger", "Tyramine food or a sympathomimetic", "Another serotonergic drug"], ["What builds up", "Norepinephrine", "Serotonin"], ["Clue", "Severe headache, very high pressure", "Clonus, hyperreflexia, fever, diarrhea"], ["Prevent", "Diet list, no decongestants", "Washout before switching"]], "src": "S14; S22; p. 577"},
    {"title": "Tricyclic blockade, sign by sign", "columns": ["Blocks", "Patient has"],
     "rows": [["Muscarinic receptors", "Dry mouth, constipation, retention, confusion"], ["Histamine type 1", "Sedation, weight gain"], ["Alpha-1", "Orthostasis, falls"], ["Cardiac sodium channels", "Conduction toxicity, lethal in overdose"]], "src": "S5; S11; S12"},
], hooks=[why("Why is a month of amitriptyline dangerous in a suicidal patient? The same drug blocks cardiac sodium channels. A few days’ supply taken at once can stop conduction.", "S12; p. 575"),
          mnemonic("Tricyclic toxicity is the three **C**s: **c**oma, **c**onvulsions, **c**ardiac conduction.", "S12; p. 575")],
high_yield=[("Tricyclic overdose = cardiac conduction toxicity and seizures.", "S12"), ("MAO inhibitor + decongestant or aged cheese = hypertensive crisis.", "S14")],
questions=[
    Q(V, "A man on phenelzine takes a cold tablet containing pseudoephedrine. An hour later he has a pounding headache and a pressure of 226/130. What happened?", "A hypertensive crisis", "Sympathomimetics interact with MAO inhibitors (S14).",
      [("Neuroleptic malignant syndrome", "He takes no dopamine blocker (S43)."), ("An acute dystonic reaction", "That is muscle contraction (S42)."), ("Lithium toxicity", "He does not take it (S28)."), ("A discontinuation reaction", "He did not stop a drug (S24).")], "S14"),
    Q(V, "A 74-year-old with an enlarged prostate starts amitriptyline for nerve pain. That night he cannot urinate. Which receptor is blocked?", "Muscarinic", "Tricyclics cause anticholinergic effects (S11; S12).",
      [("Histamine", "That causes sedation (S11)."), ("Alpha-1", "That causes orthostasis (S11)."), ("Dopamine", "That is an antipsychotic (S35)."), ("Alpha-2", "That is mirtazapine (S17).")], "S11; S12"),
    Q(V, "A teenager is found confused with a seizure and a wide QRS after swallowing her father’s pills. Which drug is most likely?", "Imipramine", "Tricyclic overdose: conduction toxicity and seizure (S12).",
      [("Sertraline", "Much safer in overdose (p. 576)."), ("Buspirone", "Does not do this."), ("Escitalopram", "Much safer in overdose (p. 576)."), ("Atomoxetine", "Not the classic picture (S55).")], "S12; p. 576"),
    Q(M, "Why is nortriptyline often preferred to amitriptyline in an older adult?", "It has less anticholinergic burden", "Nortriptyline and desipramine have less (S12).",
      [("It has no effect on the heart", "All tricyclics carry cardiac risk (S12)."), ("It works without a prescription", "It does not."), ("It is safe with MAO inhibitors", "It is not (S12)."), ("It cannot be taken in overdose", "It can be lethal (S12).")], "S12"),
    Q(V, "A patient on tranylcypromine asks about a new low mood and wants to add sertraline today. What is the best answer?", "They cannot be combined", "Contraindicated with most antidepressants; washout needed (S14).",
      [("Start it at half the usual dose", "Still contraindicated (S14)."), ("Start it with a low-tyramine diet", "Diet does not prevent serotonin syndrome (S14)."), ("Take them twelve hours apart", "Washout takes weeks (S14; p. 577)."), ("Start it and check the pressure", "Still contraindicated (S14).")], "S14; p. 577"),
])

# ------------------------------------------------------------------ 4. other antidepressants
C[OAD] = part("drug_class", ["P4.1", *ALLG], {
    "overview": [("Choose these for what comes with the depression: smoking or sexual side effects (bupropion), poor sleep and appetite (mirtazapine), insomnia (trazodone).", "S15; S16; S17; S19")],
    "prototype": [
        ("**Bupropion** (oral): Norepinephrine-Dopamine Reuptake Inhibitor (NDRI).", "S15"),
        ("**Mirtazapine** (oral): Noradrenergic and Specific Serotonergic Antidepressant (NaSSA).", "S17"),
        ("**Trazodone**, vortioxetine, vilazodone (oral): Serotonin Modulators.", "S19"),
    ],
    "moa": [
        ("Bupropion inhibits norepinephrine and dopamine reuptake. No serotonin effect means fewer sexual effects.", "S15; S16"),
        ("Mirtazapine blocks the presynaptic alpha-2 adrenergic receptor, plus selected histamine and serotonin receptors.", "S17"),
        ("Serotonin modulators combine serotonin-reuptake effects with medication-specific serotonin-receptor actions.", "S19"),
    ],
    "indications": [
        ("Bupropion: depression, seasonal affective disorder, and tobacco cessation.", "S15"),
        ("Mirtazapine: depression with insomnia or low appetite, when those are clinically important.", "S17"),
        ("Serotonin modulators: depression; trazodone for insomnia.", "S19"),
    ],
    "adverse": [
        ("Bupropion: insomnia, activation, dry mouth, hypertension, seizure risk.", "S16"),
        ("Mirtazapine: sedation, increased appetite, weight gain, dry mouth.", "S18"),
        ("Serotonin modulators: gastrointestinal effects, dizziness; sexual effects vary. Trazodone: orthostasis and priapism.", "S20"),
    ],
    "contra": [("Bupropion is contraindicated in three settings: seizure disorders; anorexia or bulimia, current or prior; abrupt withdrawal of alcohol, sedative or antiepileptic drugs.", "S16")],
    "interactions": [
        ("Bupropion: monoamine oxidase inhibitors, other bupropion products, medications that lower the seizure threshold.", "S16"),
        ("Mirtazapine: other central depressants add sedation.", "S18"),
        ("Serotonin modulators: other serotonergic medications and metabolism interactions.", "S20"),
    ],
    "monitoring": [("Mirtazapine: monitor weight and metabolic consequences.", "S18")],
    "pearls": [
        ("Bupropion has a lower sexual adverse-effect burden.", "S16"),
        ("The serotonin modulators are not one identical mechanism: do not treat them as the same drug.", "S20"),
        ("Trazodone’s hypnotic use often occurs below antidepressant exposure: the sleep dose does not treat depression.", "S20"),
    ],
}, comparisons=[
    {"title": "Match the antidepressant to the patient", "columns": ["Patient", "Choose", "Avoid"],
     "rows": [["Wants to quit smoking", "Bupropion", "—"], ["Sexual effects on an SSRI", "Bupropion or mirtazapine", "Another SSRI or SNRI"], ["Bulimia or seizures", "An SSRI", "Bupropion"], ["Not sleeping, losing weight", "Mirtazapine", "Bupropion"], ["Obesity, high glucose", "Bupropion", "Mirtazapine"], ["Suicide risk by overdose", "An SSRI", "Tricyclic"]], "src": "S12; S15; S16; S17; S18; p. 573"},
], hooks=[why("Why is bupropion banned in bulimia? The drug lowers the seizure threshold, and purging already disturbs the electrolytes.", "S16; p. 572"),
          mnemonic("**Mirta**zapine: **m**ore eating, **m**ore sleeping.", "S17; S18")],
high_yield=[("Bupropion: no seizures, no eating disorder, no abrupt alcohol or sedative withdrawal.", "S16"), ("Trazodone: orthostasis and priapism.", "S20"), ("Smoking-cessation bupropion and antidepressant bupropion are the same drug. Never give both.", "S16")],
questions=[
    Q(V, "A 29-year-old with depression wants to quit smoking. She was treated for bulimia at 19 and is well now. Why is bupropion a poor choice?", "It raises her seizure risk", "Contraindicated with prior bulimia (S16).",
      [("It causes marked weight gain", "That is mirtazapine (S18)."), ("It worsens tobacco craving", "It treats it (S15)."), ("It causes severe sedation", "It is activating (S16)."), ("It lowers her blood pressure", "It can raise it (S16).")], "S16"),
    Q(V, "A frail 80-year-old with depression is sleeping three hours a night and has lost 15 pounds. Which drug fits best?", "Mirtazapine", "Helps when insomnia or low appetite matters (S17).",
      [("Bupropion", "Insomnia; does not help appetite (S16)."), ("Fluoxetine", "Can cause insomnia (S8)."), ("Atomoxetine", "Reduces appetite (S55)."), ("Venlafaxine", "Nausea and activation (S10).")], "S17"),
    Q(V, "A man taking a new sleep medicine has a painful erection lasting five hours. Which drug is responsible?", "Trazodone", "Trazodone can cause priapism (S20).",
      [("Mirtazapine", "Sedation and appetite (S18)."), ("Bupropion", "Causes insomnia (S16)."), ("Guanfacine", "Lowers pressure and pulse (S59)."), ("Paroxetine", "Tends to delay sexual response (S8).")], "S20"),
    Q(M, "Why does bupropion cause fewer sexual side effects than sertraline?", "It does not raise serotonin", "It acts on norepinephrine and dopamine (S15; S16).",
      [("It is taken once a week", "It is a daily drug (S15)."), ("It does not reach the brain", "It treats depression (S15)."), ("It blocks histamine strongly", "That is mirtazapine (S17)."), ("It lowers dopamine levels", "It raises dopamine (S15).")], "S15; S16"),
    Q(M, "What is the danger of taking bupropion for depression and a second bupropion product to stop smoking?", "Seizure from a double dose", "Other bupropion products interact (S16).",
      [("Loss of the antidepressant effect", "It would add, not cancel (S16)."), ("Severe drop in white cells", "That is clozapine (S47)."), ("Permanent movement disorder", "That is dopamine blockade (S42)."), ("Rapid rise in lithium levels", "He does not take lithium (S30).")], "S16"),
])

# ------------------------------------------------------------------ 5. antidepressant safety
C[ADS] = part("concept", ["P4.2", "G6", "G7"], {
    "definitions": [
        ("**Serotonin Syndrome**, mental status: agitation, confusion, delirium.", "S22"),
        ("Autonomic: diaphoresis, hyperthermia, tachycardia, diarrhea.", "S22"),
        ("Neuromuscular: clonus, hyperreflexia, tremor, muscle rigidity.", "S22"),
    ],
    "how": [
        ("Too much serotonin signaling, usually from two serotonergic drugs together. The risk is higher with multiple agents.", "S5; S22"),
        ("Discontinuation Symptoms: dizziness, flu-like symptoms, insomnia, sensory disturbances, anxiety or irritability, gastrointestinal symptoms.", "S24"),
        ("The risk is higher with a short half-life.", "S24"),
    ],
    "clinical": [
        ("Serotonin Syndrome Response, step one: stop the serotonergic medications and identify all exposures.", "S23"),
        ("Then provide support: airway, circulation, temperature, fluids.", "S23"),
        ("Benzodiazepines help with agitation and neuromuscular activity when appropriate.", "S23"),
        ("In selected cases, consider a serotonin receptor antagonist.", "S23"),
        ("Discontinuation: taper when appropriate. If symptoms appear, restarting and a slower taper may help.", "S24"),
        ("Antidepressant-Induced Mood Switching: decreased need for sleep, elevated or irritable mood, pressured speech, racing thoughts, impulsivity, or marked activation means reassess.", "S25"),
        ("In bipolar I disorder, avoid antidepressant monotherapy.", "S25"),
    ],
    "traps": [
        ("Severe hyperthermia needs aggressive supportive care. Antipyretics do not correct it, because the heat is muscle-generated.", "S23"),
        ("Three look-alikes not to confuse with serotonin syndrome: neuroleptic malignant syndrome, malignant hyperthermia, anticholinergic toxicity.", "S23"),
        ("Distinguish discontinuation from relapse: it comes within a day or two of stopping and feels physical.", "S24; p. 574"),
        ("Transient early activation is not hypomania or mania. Differentiate with family history, previous episodes, substance use, and medication exposure.", "S25"),
    ],
}, figures=[
    {"image": "P2L04_ssnms.png", "title": "Serotonin syndrome or NMS?", "src": "S22; S43; S44",
     "caption": "Schematic (illustrative): both bring fever, confusion and unstable vital signs. The exposure, the speed and the reflexes tell them apart.",
     "viz": {"type": "pathway", "chart": True, "title": "telling the two apart", "h": 330,
             "point": "Jumpy reflexes and a busy gut: serotonin. Stiff as lead and slow reflexes: dopamine blockade.",
             "nodes": [node("fev", "Fever, confusion,\nunstable vitals", 10, 125, 165, "amber"), node("ss1", "Rapid onset", 235, 30, 150, "coral"), node("ss2", "Clonus, hyperreflexia,\nactive gut", 440, 30, 190, "coral"),
                       node("nm1", "Slower onset", 235, 220, 150, "blue"), node("nm2", "Lead-pipe rigidity,\nhyporeflexia", 440, 220, 190, "blue")],
             "edges": [["fev", "ss1"], ["ss1", "ss2"], ["fev", "nm1"], ["nm1", "nm2"]],
             "drugs": [{"label": "Sertraline + phenelzine", "at": "ss1", "on": ["fev", "ss1", "ss2"], "note": "Serotonergic exposure: often rapid, with clonus. (S14; S44)"},
                       {"label": "Haloperidol", "at": "nm1", "on": ["fev", "nm1", "nm2"], "note": "Dopamine blockade: often slower, with severe rigidity and a high creatine kinase. (S36; S43; S44)"},
                       {"label": "Dopaminergic therapy stopped", "at": "nm1", "on": ["fev", "nm1", "nm2"], "note": "Withdrawal of dopamine therapy can cause the same picture. Restore it. (S43; S44)"}],
             "read": "Pick an exposure and follow it to the exam."}},
], comparisons=[
    {"title": "Hot, confused patient: which syndrome?", "columns": ["", "Serotonin syndrome", "Neuroleptic malignant syndrome", "Anticholinergic toxicity"],
     "rows": [["Cause", "Serotonergic drugs", "Dopamine blockade or withdrawal", "Tricyclics, antihistamines"], ["Onset", "Rapid", "Often slower", "Rapid"], ["Muscles", "Clonus, hyperreflexia", "Lead-pipe rigidity, hyporeflexia", "Normal tone"], ["Skin and gut", "Sweaty, diarrhea", "Sweaty", "Dry, constipated"], ["First step", "Stop the drug, support", "Stop the drug, support", "Stop the drug, support"]], "src": "S12; S22; S23; S43; S44"},
], hooks=[why("Why does acetaminophen fail in serotonin syndrome? The brain’s thermostat is normal. The heat comes from muscles that will not stop working, so you cool and relax the patient.", "S23")],
high_yield=[("Clonus = serotonin syndrome until proven otherwise.", "S22; S44"), ("Dizzy, flu-like, “electric” after missed doses = discontinuation.", "S24"), ("Little sleep and full of energy on an antidepressant = think mania.", "S25")],
questions=[
    Q(V, "A woman on paroxetine is given a second serotonergic drug. Six hours later she is sweating, agitated, has diarrhea, and her ankle beats rhythmically when flexed. What is this?", "Serotonin syndrome", "Clonus, autonomic signs, rapid onset (S22; S44).",
      [("Neuroleptic malignant syndrome", "Slower, with lead-pipe rigidity (S44)."), ("Discontinuation syndrome", "She has not stopped a drug (S24)."), ("Lithium toxicity", "She does not take it (S28)."), ("Acute dystonia", "Sustained contraction, no fever (S42).")], "S22; S44"),
    Q(V, "A patient with severe serotonin syndrome is rigid with a temperature of 41°C. What will lower the temperature?", "Cooling and controlling the muscles", "Aggressive support; antipyretics do not work (S23).",
      [("Acetaminophen every four hours", "The heat is muscle-generated (S23)."), ("Aspirin given by the rectal route", "An antipyretic will not help (S23)."), ("Haloperidol for the agitation", "Can cause a similar syndrome (S36)."), ("Restarting the serotonergic drug", "It must be stopped (S23).")], "S23"),
    Q(V, "Two days after running out of venlafaxine, a man is dizzy, nauseated and feels electric zaps. His mood is unchanged. What is the best step?", "Restart it and taper slowly", "Discontinuation symptoms: restart, slower taper (S24).",
      [("Treat it as a relapse of depression", "Too fast, and physical (S24)."), ("Start an MAO inhibitor today", "Dangerous combination (S14)."), ("Give a dose of haloperidol", "Not indicated (S24)."), ("Tell him the drug is addictive", "Not what this shows (S24).")], "S24"),
    Q(V, "Three weeks into sertraline, a patient sleeps two hours, talks nonstop and has quit her job to start four businesses. What should you suspect?", "A switch into mania", "Decreased need for sleep, pressured speech, impulsivity (S25).",
      [("A full response to treatment", "This is not recovery (S25)."), ("Serotonin syndrome", "No clonus, fever or autonomic signs (S22)."), ("Mild early jitteriness", "This is marked and lasting (S25)."), ("Discontinuation symptoms", "She is still taking it (S24).")], "S25"),
    Q(M, "What causes the extreme heat in serotonin syndrome?", "Muscles that keep contracting", "The heat is muscle-generated (S23).",
      [("An infection in the blood", "Not the mechanism (S23)."), ("A higher brain set point", "Then antipyretics would work (S23)."), ("Blocked sweat glands", "Patients sweat heavily (S22)."), ("An overactive thyroid", "Not the mechanism (S23).")], "S23"),
])

# ------------------------------------------------------------------ 6. lithium and mood stabilizers
C[BIP] = part("drug_class", ["P4.1", "P4.2", *ALLG], {
    "overview": [("Match the drug to the phase: mania, bipolar depression, or maintenance. Lithium covers the most ground, with the narrowest window.", "S27; S28")],
    "prototype": [
        ("**Lithium** (oral): the Mood-Stabilizing Ion.", "S29"),
        ("**Valproate**, **lamotrigine**, **carbamazepine**: Antiseizure Medications in Bipolar Disorder.", "S31"),
    ],
    "moa": [("Lithium alters intracellular signaling and second-messenger pathways; the exact therapeutic mechanism is multifactorial.", "S29")],
    "indications": [
        ("Bipolar Disorder, Medication Roles. Acute mania: lithium, valproate, or a second-generation antipsychotic; combination therapy when severe.", "S27"),
        ("Bipolar depression: medication-specific second-generation antipsychotics, lamotrigine for selected use; lithium’s role varies by patient.", "S27"),
        ("Maintenance: lithium, lamotrigine, valproate, or selected antipsychotics. Prior response guides selection.", "S27"),
        ("Lithium: maintenance treatment and acute mania; selected uses in bipolar depression or augmentation.", "S29"),
        ("Valproate: acute mania and maintenance. Lamotrigine: bipolar depression and maintenance emphasis. Carbamazepine: selected acute mania and maintenance use.", "S31"),
    ],
    "adverse": [
        ("Lithium: tremor, gastrointestinal effects, polyuria, hypothyroidism, hyperparathyroidism, kidney effects.", "S30"),
        ("Valproate: liver, platelet, metabolic, pancreatic, and major reproductive risks.", "S31"),
        ("Lamotrigine: serious skin reactions.", "S31"),
        ("Carbamazepine: enzyme induction, plus sodium, blood, liver, skin, and genetic risks.", "S31"),
    ],
    "contra": [("Lithium has teratogenic and neonatal risks: assess and counsel about pregnancy.", "S28; S30")],
    "interactions": [
        ("Raise lithium: thiazide diuretics, nonsteroidal anti-inflammatory drugs, angiotensin-converting enzyme inhibitors, angiotensin II receptor blockers, dehydration.", "S30"),
        ("Sodium depletion raises lithium too.", "S28"),
    ],
    "pk": [("Lithium distributes in total body water and is eliminated almost entirely by the kidneys. Reduced kidney clearance increases exposure.", "S28")],
    "monitoring": [
        ("Lithium labs: serum lithium, kidney, thyroid, calcium. Also monitor sodium/fluid status, pregnancy, and interacting medications.", "S30"),
        ("Signs of toxicity: gastrointestinal symptoms and coarse tremor, then ataxia and confusion, then seizures and coma. Do not wait for every sign.", "S28"),
        ("Suspected lithium toxicity requires urgent assessment, and severe toxicity may require hemodialysis.", "S28; S30"),
        ("Lamotrigine: slow titration; discontinue for a suspected drug-related rash.", "S31"),
    ],
    "pearls": [("**Lithium: Narrow Therapeutic Window.** Keep sodium and fluid intake stable; avoid dehydration.", "S28")],
}, figures=[
    {"image": "P2L04_lithium.png", "title": "What pushes lithium over the edge", "src": "S28; S30",
     "caption": "Schematic (illustrative): lithium leaves almost entirely through the kidneys. Anything that lowers clearance raises the level, and the signs climb from gut to brain.",
     "viz": {"type": "pathway", "title": "lithium toxicity", "h": 330,
             "point": "The kidney handles lithium like sodium: when the body holds on to one, it holds on to both.",
             "nodes": [node("kid", "Kidney\nclearance", 10, 30, 150, "teal", "kidney"), node("lev", "Lithium\nlevel", 245, 30, 150, "amber", "molecule"), node("gi", "Vomiting, diarrhea,\ncoarse tremor", 460, 30, 170, "blue", "effect"),
                       node("atx", "Ataxia,\nconfusion", 460, 220, 170, "coral", "effect"), node("sz", "Seizures,\ncoma", 235, 220, 170, "coral", "effect")],
             "edges": [["kid", "lev"], ["lev", "gi"], ["gi", "atx"], ["atx", "sz"]],
             "drugs": [{"label": "Thiazide", "at": "kid", "less": ["kid"], "more": ["lev", "gi"], "note": "Raises lithium exposure. So do ACE inhibitors and angiotensin II receptor blockers. (S28; S30)"},
                       {"label": "NSAID", "at": "kid", "less": ["kid"], "more": ["lev", "gi"], "note": "An over-the-counter cause of toxicity. (S28; S30)"},
                       {"label": "Dehydration", "at": "kid", "less": ["kid"], "more": ["lev", "gi", "atx"], "note": "Vomiting, heat or sodium depletion raises the level further. (S28; S30)"},
                       {"label": "Hemodialysis", "at": "lev", "less": ["lev", "gi", "atx", "sz"], "note": "Severe toxicity may require it. (S28; S30)"}],
             "read": "Add a cause and watch the level."}},
], comparisons=[
    {"title": "Four mood stabilizers", "columns": ["Drug", "Best for", "Fear", "Monitor"],
     "rows": [["Lithium", "Mania, maintenance", "Toxicity; kidney, thyroid, parathyroid", "Level, kidney, thyroid, calcium"], ["Valproate", "Mania, maintenance", "Liver, pancreas, platelets; pregnancy", "Liver tests, platelets, weight"],
              ["Lamotrigine", "Bipolar depression, maintenance", "Serious rash", "Skin; titrate slowly"], ["Carbamazepine", "Selected mania", "Low sodium, blood counts, skin; induces enzymes", "Sodium, blood count, liver, genetic risk"]], "src": "S30; S31"},
], hooks=[why("Why does a thiazide raise lithium? The diuretic makes the body short of sodium. The kidney grabs sodium back, and takes lithium with it.", "S28; S30; p. 553"),
          mnemonic("Lithium = **LMNOP**: **L**ithium, **M**ovement (tremor), **N**ephro (polyuria), hyp**O**thyroid, **P**regnancy.", "S30")],
high_yield=[("Lithium + thiazide, NSAID, ACE inhibitor or ARB = toxicity.", "S30"), ("Vomiting and a coarse tremor on lithium: check a level now.", "S28"), ("Lamotrigine + rash = stop.", "S31")],
questions=[
    Q(V, "A woman stable on lithium starts ibuprofen for knee pain. A week later she has diarrhea, a coarse tremor and an unsteady walk. What is the cause?", "Lithium toxicity", "NSAIDs raise lithium exposure (S28; S30).",
      [("Serotonin syndrome", "No serotonergic exposure or clonus (S22)."), ("An ibuprofen allergy", "Does not cause this picture."), ("A relapse into mania", "Not tremor and ataxia (S25)."), ("Tardive dyskinesia", "Months to years of dopamine blockade (S42).")], "S28; S30"),
    Q(V, "Five weeks into lamotrigine, a patient has a spreading rash and mouth sores. What should you do?", "Stop lamotrigine now", "Discontinue for a suspected drug-related rash (S31).",
      [("Halve the dose and wait", "Stop it (S31)."), ("Add an antihistamine", "Treats the itch, not the danger (S31)."), ("Speed up the titration", "That raises the risk (S31)."), ("Check a lithium level", "Not the drug at fault (S31).")], "S31"),
    Q(V, "A 26-year-old woman with bipolar disorder hopes to become pregnant this year. Which mood stabilizer carries major reproductive risk and is best avoided?", "Valproate", "Major reproductive risks (S31).",
      [("Lamotrigine", "Its main fear is rash (S31)."), ("Quetiapine", "Not listed for this (S38)."), ("Lurasidone", "Not listed for this (S38)."), ("Aripiprazole", "Not listed for this (S40).")], "S31"),
    Q(M, "Why can a stomach virus cause lithium toxicity?", "Fluid and sodium loss reduce its clearance", "Dehydration and sodium depletion raise exposure (S28).",
      [("The virus blocks its breakdown in the liver", "It is cleared by the kidneys (S28)."), ("Fever makes the gut absorb far more lithium", "Not taught (S28)."), ("Lithium is trapped inside inflamed bowel", "Not taught (S28)."), ("Vomiting turns lithium into an active form", "It is an ion (S29).")], "S28"),
    Q(V, "A man on lithium for ten years has fatigue, weight gain and constipation. His lithium level is normal. Which test is most likely to explain it?", "Thyroid function", "Lithium causes hypothyroidism (S30).",
      [("Neutrophil count", "For clozapine (S47)."), ("Creatine kinase", "For neuroleptic malignant syndrome (S43)."), ("Prolactin level", "For dopamine blockers (S36)."), ("Platelet count", "For valproate (S31).")], "S30"),
])

# ------------------------------------------------------------------ 7. antipsychotics
C[APS] = part("drug_class", ["P4.1", "P4.2", *ALLG], {
    "overview": [("**Dopamine Pathways and Antipsychotic Effects:** one receptor, four pathways. The benefit comes from one of them; the rest are side effects.", "S33")],
    "prototype": [
        ("**Haloperidol**, fluphenazine, chlorpromazine, perphenazine: First-Generation Antipsychotics. Oral, intramuscular, intravenous for selected agents.", "S35"),
        ("**Risperidone**, olanzapine, quetiapine, ziprasidone, lurasidone, paliperidone: Second-Generation Antipsychotics. Oral, intramuscular, long-acting injection for selected agents.", "S37"),
        ("**Aripiprazole**, brexpiprazole, cariprazine: Dopamine Partial Agonist Antipsychotics. Oral, long-acting injection for selected agents.", "S39"),
    ],
    "moa": [
        ("First generation: prominent dopamine type 2 receptor antagonism.", "S34; S35"),
        ("Second generation: antagonism or inverse agonism at dopamine and serotonin receptors. Receptor profiles vary and are medication-specific.", "S34; S37"),
        ("Partial agonists: partial dopamine receptor agonism with serotonin-receptor effects. They turn a high signal down and a low signal up.", "S39; S40"),
        ("Mesolimbic pathway: type 2 blockade reduces positive symptoms such as hallucinations and delusions.", "S33"),
        ("Mesocortical pathway: too much blockade may worsen negative and cognitive symptoms.", "S33"),
        ("Nigrostriatal pathway: blockade can cause movement disorders. Tuberoinfundibular: dopamine normally inhibits prolactin, so blockade raises it.", "S33"),
    ],
    "indications": [
        ("First generation: schizophrenia, other psychotic disorders, and selected uses in acute agitation or as an antiemetic.", "S35"),
        ("Second generation: bipolar disorder, schizophrenia, depression with psychotic features, and selected other indications.", "S37"),
        ("Partial agonists: schizophrenia, bipolar disorder, and selected antidepressant augmentation.", "S39"),
    ],
    "adverse": [
        ("First generation: movement disorders, hyperprolactinemia, neuroleptic malignant syndrome, cardiac repolarization prolongation. Orthostasis and anticholinergic effects vary.", "S36"),
        ("Second generation: weight and metabolic effects, movement disorders, hyperprolactinemia, sedation, orthostasis. Cardiac effects vary.", "S38"),
        ("Partial agonists: akathisia, activation or insomnia, nausea, impulse-control symptoms.", "S40"),
    ],
    "interactions": [
        ("First generation: other dopamine blockers, rate- or cardiac-risk medications, central depressants.", "S36"),
        ("Second generation: other dopamine blockers, metabolism inhibitors or inducers, central depressants.", "S38"),
        ("Partial agonists: metabolism inhibitors or inducers.", "S40"),
    ],
    "monitoring": [("Risk differs substantially by medication: compare movement, metabolic, prolactin, anticholinergic and cardiac effects.", "S38")],
    "pearls": [
        ("First- vs. Second-Generation: movement and prolactin effects often limit the first. The second has generally lower movement risk but a greater metabolic burden for many agents.", "S34"),
        ("High-potency agents: more movement effects. Low-potency agents: more sedative, orthostatic and anticholinergic effects.", "S36"),
        ("Partial agonists trade one burden for another: lower prolactin and metabolic effects for some agents, but prominent akathisia.", "S40"),
        ("Calling partial agonists “dopamine stabilizers” explains nothing: give the mechanism.", "S40"),
    ],
}, figures=[
    {"image": "P2L04_dopamine.png", "title": "One receptor, four pathways", "src": "S33; S40",
     "caption": "Schematic (illustrative): blocking dopamine type 2 receptors quiets psychosis in one pathway and causes the side effects in the others.",
     "viz": {"type": "pathway", "chart": True, "title": "dopamine pathways", "h": 340,
             "point": "The drug cannot choose its pathway. That is why benefit and side effects arrive together.",
             "nodes": [node("ml", "Mesolimbic", 10, 15, 160, "teal"), node("ml2", "Fewer hallucinations,\nfewer delusions", 420, 15, 205, "sage"),
                       node("mc", "Mesocortical", 10, 95, 160, "blue"), node("mc2", "Negative symptoms\nmay worsen", 420, 95, 205, "amber"),
                       node("ns", "Nigrostriatal", 10, 175, 160, "coral"), node("ns2", "Movement\ndisorders", 420, 175, 205, "coral"),
                       node("ti", "Tuberoinfundibular", 10, 255, 160, "deep"), node("ti2", "Prolactin up", 420, 255, 205, "coral")],
             "edges": [["ml", "ml2"], ["mc", "mc2"], ["ns", "ns2"], ["ti", "ti2"]],
             "drugs": [{"label": "Haloperidol", "at": "ns", "on": ["ml", "ml2", "mc", "mc2", "ns", "ns2", "ti", "ti2"], "note": "Prominent type 2 blockade in all four: movement and prolactin effects often limit it. (S33; S34; S36)"},
                       {"label": "Olanzapine", "at": "ml", "on": ["ml", "ml2"], "note": "Generally lower movement risk, but a greater metabolic burden. (S34; S38)"},
                       {"label": "Aripiprazole", "at": "ti", "on": ["ml", "ml2"], "note": "Partial agonist: lower prolactin burden, but akathisia can be prominent. (S39; S40)"}],
             "read": "Pick a drug and see which pathways it reaches."}},
], comparisons=[
    {"title": "Three groups of antipsychotics", "columns": ["", "First generation", "Second generation", "Partial agonist"],
     "rows": [["Example", "Haloperidol", "Olanzapine, risperidone", "Aripiprazole"], ["At the type 2 receptor", "Strong block", "Block, plus serotonin", "Partial agonist"], ["Movement effects", "Highest", "Lower", "Akathisia"], ["Prolactin", "High", "Varies; risperidone high", "Low"], ["Weight, glucose, lipids", "Lower for many", "Highest: olanzapine, clozapine", "Lower for some"]], "src": "S34; S36; S38; S40; p. 546; p. 555"},
    {"title": "High vs. low potency (first generation)", "columns": ["", "High potency", "Low potency"],
     "rows": [["Example", "Haloperidol, fluphenazine", "Chlorpromazine"], ["Expect", "Movement effects", "Dry mouth, sedation, orthostasis"]], "src": "S36; p. 549; p. 555"},
], hooks=[why("Why does an antipsychotic cause breast milk? Dopamine is the brake on prolactin. Block the receptor in the pituitary and the brake is gone.", "S33"),
          mnemonic("**H**aloperidol is **h**igh potency: **h**ard to move. **Ch**lorpromazine is low potency: dry, drowsy, dizzy.", "S36")],
high_yield=[("Mesolimbic = benefit. Nigrostriatal = movement. Tuberoinfundibular = prolactin.", "S33"), ("Second generation: check weight, glucose and lipids.", "S38; S61"), ("Aripiprazole + cannot sit still = akathisia.", "S40")],
questions=[
    Q(V, "A woman on risperidone has missed three periods and has milky nipple discharge. A pregnancy test is negative. Which pathway is responsible?", "The tuberoinfundibular pathway", "Blockade there raises prolactin (S33; S38).",
      [("The mesolimbic pathway", "That gives the benefit (S33)."), ("The nigrostriatal pathway", "That affects movement (S33)."), ("The mesocortical pathway", "That affects negative symptoms (S33)."), ("The noradrenergic synapse", "Not a dopamine pathway (S33).")], "S33; S38"),
    Q(V, "A man with schizophrenia has a BMI of 36 and prediabetes. Which antipsychotic is most likely to worsen both?", "Olanzapine", "Greatest weight and metabolic effects (S38; p. 546).",
      [("Aripiprazole", "Small increases (S40; p. 546)."), ("Ziprasidone", "Least weight gain of the group (p. 546)."), ("Lurasidone", "Small increases (p. 546)."), ("Haloperidol", "Movement effects dominate (S36).")], "S38; p. 546"),
    Q(M, "How does aripiprazole differ from haloperidol at the dopamine receptor?", "It activates it partly instead of only blocking", "Partial agonism versus antagonism (S35; S39).",
      [("It destroys the receptor instead of blocking", "It binds reversibly (S39)."), ("It binds serotonin receptors and never dopamine", "It acts on both (S39)."), ("It blocks the dopamine transporter instead", "That is a stimulant (S50)."), ("It drains dopamine from storage vesicles", "That is closer to a VMAT2 inhibitor (S42).")], "S35; S39"),
    Q(M, "Why does haloperidol cause less fainting and dry mouth than chlorpromazine?", "It is a high-potency drug", "Low potency: more anticholinergic, sedative, orthostatic effects (S36).",
      [("It does not enter the brain", "It treats psychosis (S35)."), ("It is a partial agonist", "It is an antagonist (S35)."), ("It activates alpha receptors", "It does not (S36)."), ("It is cleared within minutes", "Not taught (S35).")], "S36"),
    Q(V, "Since starting an augmenting drug for depression, a retired teacher has gambled away her savings. She never gambled before. Which drug is likely?", "Aripiprazole", "Impulse-control symptoms (S40).",
      [("Lithium", "Not a listed effect (S30)."), ("Mirtazapine", "Appetite and sedation (S18)."), ("Lamotrigine", "Rash (S31)."), ("Trazodone", "Orthostasis, priapism (S20).")], "S40"),
])

# ------------------------------------------------------------------ 8. movement syndromes and NMS
C[EPS] = part("concept", ["P4.2", "G6", "G7"], {
    "definitions": [
        ("**Extrapyramidal Syndromes** are four different problems. Name each one, because timing and treatment differ.", "S42; S62"),
        ("Acute dystonia, hours to days: sustained muscle contraction.", "S42"),
        ("Akathisia, days to weeks: inner restlessness.", "S42"),
        ("Parkinsonism, days to weeks: bradykinesia, rigidity, tremor.", "S42"),
        ("Tardive dyskinesia, months to years: persistent involuntary movement.", "S42"),
    ],
    "how": [
        ("All four start with blockade in the nigrostriatal pathway. Tardive dyskinesia involves adaptations with prolonged exposure.", "S33"),
        ("Neuroleptic Malignant Syndrome, clinical features: severe rigidity, hyperthermia, altered mental status, autonomic instability, elevated creatine kinase and complications.", "S43"),
    ],
    "clinical": [
        ("Dystonia: treat with an antimuscarinic or antihistamine.", "S42"),
        ("Akathisia: dose change, beta blockade, or other strategy.", "S42"),
        ("Parkinsonism: reduce the dopamine blockade, or give targeted treatment.", "S42"),
        ("Tardive dyskinesia: vesicular monoamine transporter type 2 (VMAT2) inhibition.", "S42"),
        ("NMS response: stop the causative drug; restore withdrawn dopaminergic therapy.", "S43"),
        ("Support the airway and circulation; provide cooling and fluids; treat complications.", "S43"),
        ("Severe NMS: consider a dopamine agonist or muscle-directed treatment.", "S43"),
    ],
    "traps": [
        ("Akathisia looks like worsening agitation. Raising the antipsychotic dose makes it worse.", "S42"),
        ("Serotonin syndrome: rapid onset, clonus and hyperreflexia, gastrointestinal activity, serotonergic exposure.", "S44"),
        ("NMS: often slower onset, lead-pipe rigidity and hyporeflexia, dopamine blockade or withdrawal of dopamine therapy.", "S44"),
    ],
}, figures=[
    {"image": "P2L04_eps.png", "title": "When did it start?", "src": "S42",
     "caption": "Schematic (illustrative): the four movement syndromes by time since the drug was started. Timing gives the name, and the name gives the treatment.",
     "viz": {"type": "pathway", "chart": True, "title": "extrapyramidal timeline", "h": 330,
             "point": "Early ones respond to simple treatment. The late one may not go away, so look for it early.",
             "nodes": [node("dys", "Hours to days:\nacute dystonia", 10, 30, 180, "coral"), node("aka", "Days to weeks:\nakathisia", 235, 30, 170, "amber"), node("par", "Days to weeks:\nparkinsonism", 455, 30, 175, "blue"),
                       node("tar", "Months to years:\ntardive dyskinesia", 440, 220, 190, "deep")],
             "edges": [["dys", "aka"], ["aka", "par"], ["par", "tar"]],
             "drugs": [{"label": "Antimuscarinic", "at": "dys", "on": ["dys"], "note": "Or an antihistamine, for sustained contraction of the neck, jaw or eyes. (S42)"},
                       {"label": "Beta blockade", "at": "aka", "on": ["aka"], "note": "Or change the dose. Never raise it. (S42)"},
                       {"label": "Lower dose", "at": "par", "on": ["par"], "note": "Reduce the blockade or use targeted treatment. (S42)"},
                       {"label": "VMAT2 inhibition", "at": "tar", "on": ["tar"], "note": "Valbenazine and deutetrabenazine reduce dopamine release. (S42; p. 548)"}],
             "read": "Pick a treatment: which syndrome is it for?"}},
], comparisons=[
    {"title": "Name it, then treat it", "columns": ["Syndrome", "When", "Patient says or shows", "Treat"],
     "rows": [["Acute dystonia", "Hours to days", "Neck twisted, eyes rolled up", "Antimuscarinic or antihistamine"], ["Akathisia", "Days to weeks", "“I can’t sit still”", "Lower dose, beta blocker"], ["Parkinsonism", "Days to weeks", "Slow, stiff, tremor", "Reduce blockade, targeted treatment"], ["Tardive dyskinesia", "Months to years", "Lip smacking, tongue movements", "VMAT2 inhibitor"], ["NMS", "Often days", "Rigid, hot, confused, high creatine kinase", "Stop drug, cool, support"]], "src": "S42; S43; S44; p. 548"},
], hooks=[why("Why is benztropine wrong for tardive dyskinesia? Early syndromes come from too little dopamine signal. In the late one the receptors have become oversensitive, and less acetylcholine tips the balance further.", "S33; S42; p. 548"),
          mnemonic("**ADAPT**: **A**cute **D**ystonia (hours), **A**kathisia (days), **P**arkinsonism (weeks), **T**ardive (months to years).", "S42")],
high_yield=[("Rigid + hot + high creatine kinase on a dopamine blocker = NMS. Stop the drug.", "S43"), ("Restless on an antipsychotic: do not raise the dose.", "S42"), ("Late, persistent mouth movements = tardive dyskinesia = VMAT2 inhibitor.", "S42")],
questions=[
    Q(V, "Six hours after intramuscular haloperidol, a 22-year-old’s neck is twisted to one side and his eyes are fixed upward. What should you give?", "An antimuscarinic drug", "Acute dystonia (S42).",
      [("A VMAT2 inhibitor", "For tardive dyskinesia (S42)."), ("A second dose of haloperidol", "It caused this (S42)."), ("A beta blocker", "For akathisia (S42)."), ("A serotonin antagonist", "For serotonin syndrome (S23).")], "S42"),
    Q(V, "Ten days after starting an antipsychotic, a woman paces all day and says she wants to crawl out of her skin. Her voices are gone. What is the best next step?", "Lower the dose", "Akathisia: dose change or beta blockade (S42).",
      [("Raise the dose", "Worsens akathisia (S42)."), ("Add a stimulant", "Adds activation (S51)."), ("Start lithium", "This is not mania (S42)."), ("Give fluids and cool her", "That is for NMS (S43).")], "S42"),
    Q(V, "A man who has taken perphenazine for 12 years smacks his lips and pushes out his tongue without noticing. Which treatment targets this?", "A VMAT2 inhibitor", "Tardive dyskinesia (S42).",
      [("An antimuscarinic", "For acute dystonia (S42)."), ("A dopamine agonist", "For severe NMS (S43)."), ("An antihistamine", "For acute dystonia (S42)."), ("A higher dose", "It continues the cause (S42).")], "S42"),
    Q(V, "A patient on fluphenazine is stiff as a pipe, febrile, sweating and confused. His creatine kinase is 18,000. What comes first?", "Stop the drug and support him", "Neuroleptic malignant syndrome (S43).",
      [("Give an extra dose of the drug", "It is the cause (S43)."), ("Give an antipyretic and observe", "Needs cooling and support (S43)."), ("Taper the drug over two weeks", "Stop it now (S43)."), ("Start an SSRI for the agitation", "Not a treatment (S43).")], "S43"),
    Q(M, "Which exam finding favors neuroleptic malignant syndrome over serotonin syndrome?", "Lead-pipe rigidity with slow reflexes", "Rigidity and hyporeflexia (S44).",
      [("Clonus with very brisk reflexes", "Serotonin syndrome (S44)."), ("Diarrhea with active bowels", "Serotonin syndrome (S44)."), ("Onset within a few hours", "Serotonin syndrome (S44)."), ("A recent rise in SSRI dose", "Serotonergic exposure (S44).")], "S44"),
])

# ------------------------------------------------------------------ 9. clozapine
C[CLZ] = part("drug_class", ["P4.2", *ALLG], {
    "overview": [("The drug for when others fail. It is uniquely effective in treatment-resistant illness, and it demands the most monitoring.", "S62; S47")],
    "prototype": [("**Clozapine** (oral): a Second-Generation Antipsychotic.", "S46")],
    "moa": [("Complex effects at serotonin and dopamine receptors. Its type 2 occupancy in the striatum (striatal) is relatively low, hence few movement effects.", "S46")],
    "indications": [("Two uses: schizophrenia that is treatment-resistant, and recurrent suicidal behavior in schizophrenia or schizoaffective disorder (reduction of risk).", "S46")],
    "adverse": [
        ("Severe neutropenia; myocarditis and cardiomyopathy; seizure.", "S47"),
        ("Metabolic effects, severe constipation and ileus, sialorrhea (drooling), orthostasis.", "S47"),
    ],
    "interactions": [
        ("Other marrow-suppressive, sedating, anticholinergic, or seizure-threshold-lowering medications.", "S47"),
        ("Smoking changes its metabolism: tobacco speeds clearance, so the level climbs when a patient quits.", "S47; p. 576"),
    ],
    "monitoring": [
        ("Clozapine requires absolute neutrophil count monitoring, according to the required framework.", "S47; S48"),
        ("Titrate slowly. Actively monitor for infection, cardiac symptoms, seizures, bowel function and metabolic risk.", "S47"),
        ("Ask at every visit about fever, infection signs, and medication interruptions.", "S48"),
        ("Chest pain, dyspnea, tachycardia: think myocarditis/cardiomyopathy.", "S48"),
        ("Track constipation frequency and urgent bowel red flags.", "S48"),
        ("At each visit record blood pressure, weight and waist; follow glucose, lipids and smoking status.", "S48"),
    ],
    "pearls": [("Clozapine Safety Priorities also include seizure risk, sedation, orthostasis, sialorrhea, and adherence.", "S48")],
}, comparisons=[
    {"title": "Clozapine: the complaint and the danger behind it", "columns": ["Patient says", "Think", "Do"],
     "rows": [["“I have a fever and sore throat”", "Severe neutropenia", "Neutrophil count today"], ["“My chest hurts, my heart races”", "Myocarditis", "Urgent cardiac evaluation"], ["“I haven’t gone in five days”", "Ileus", "Urgent bowel assessment"], ["“I quit smoking last week”", "Rising clozapine level", "Watch for sedation and seizures"], ["“I missed a week of pills”", "Interruption", "Call before restarting"]], "src": "S47; S48; p. 576"},
], hooks=[why("Why is constipation an emergency with clozapine? The drug is strongly anticholinergic. The bowel can stop completely, and patients may not complain.", "S47; S48; p. 555"),
          mnemonic("Clozapine **C**s: **c**ount (neutrophils), **c**ardiac, **c**onvulsions, **c**onstipation, **c**alories.", "S47")],
high_yield=[("Clozapine + fever = neutrophil count now.", "S48"), ("Two failed antipsychotics, or recurrent suicidal behavior in schizophrenia: consider clozapine.", "S46; p. 547"), ("Severe constipation on clozapine can kill.", "S47")],
questions=[
    Q(V, "A man on clozapine for two months calls with a temperature of 38.9°C and a sore throat. What is the priority?", "An absolute neutrophil count today", "Severe neutropenia; fever is a red flag (S47; S48).",
      [("A routine visit in two weeks", "Too late (S48)."), ("A higher dose of clozapine today", "Not indicated (S47)."), ("A prolactin level this month", "Not the danger (S47)."), ("A throat lozenge and good rest", "Misses neutropenia (S48).")], "S47; S48"),
    Q(V, "A woman with schizophrenia still hears voices after full trials of risperidone and olanzapine. Which drug has the best evidence now?", "Clozapine", "Treatment-resistant schizophrenia (S46).",
      [("Haloperidol", "Another standard drug (S35)."), ("Quetiapine", "Another standard drug (S37)."), ("Lithium", "Not an antipsychotic (S29)."), ("Ziprasidone", "Another standard drug (S37).")], "S46"),
    Q(V, "Three weeks into clozapine, a 30-year-old has chest pain, breathlessness and a pulse of 128. What must be ruled out?", "Myocarditis", "Chest pain, dyspnea, tachycardia (S48).",
      [("Akathisia", "Restlessness, not chest pain (S42)."), ("Sialorrhea", "Drooling (S47)."), ("Hypothyroidism", "That is lithium (S30)."), ("Dystonia", "Muscle contraction (S42).")], "S48"),
    Q(M, "Why does clozapine cause few movement disorders?", "It occupies few striatal type 2 receptors", "Relatively low striatal occupancy (S46).",
      [("It does not bind dopamine receptors", "It does, less in the striatum (S46)."), ("It is destroyed before the striatum", "Not taught (S46)."), ("It is given with a VMAT2 inhibitor", "Not routine (S42)."), ("It raises prolactin in its place", "Not the reason (S46).")], "S46"),
])

# ------------------------------------------------------------------ 10. stimulants
C[STM] = part("drug_class", ["P4.1", *ALLG], {
    "overview": [("Both kinds raise norepinephrine and dopamine. Methylphenidate blocks the way back in; amphetamine also pushes more out.", "S50; S52")],
    "prototype": [
        ("**Methylphenidate** and dexmethylphenidate: Central Nervous System Stimulants. Oral, transdermal for selected products.", "S50"),
        ("**Mixed amphetamine salts**, dextroamphetamine, lisdexamfetamine: Amphetamine Stimulants. Oral; transdermal (dextroamphetamine).", "S52"),
    ],
    "moa": [
        ("Methylphenidate blocks the dopamine and norepinephrine transporters, which increases catecholamine signaling.", "S50"),
        ("Amphetamines: increase catecholamine release and reverse transporter function.", "S52"),
    ],
    "indications": [
        ("Methylphenidate: attention-deficit/hyperactivity disorder and selected narcolepsy applications.", "S50"),
        ("Amphetamines: the same two, attention-deficit/hyperactivity disorder and selected narcolepsy applications.", "S52"),
    ],
    "adverse": [
        ("Methylphenidate: reduced appetite, insomnia, increased heart rate and blood pressure, anxiety; tics may change.", "S51"),
        ("Amphetamines: reduced appetite, insomnia, increased heart rate and blood pressure, anxiety, psychosis or mania.", "S53"),
    ],
    "interactions": [
        ("Both: no monoamine oxidase inhibitors; caution with other sympathomimetics.", "S51; S53"),
        ("Amphetamine: urine pH changes elimination.", "S53"),
    ],
    "monitoring": [
        ("CNS Stimulant Safety: monitor pulse, blood pressure, growth, appetite and sleep. Ask about adherence, misuse and diversion.", "S51"),
        ("Amphetamine Safety: the same checks (growth, cardiovascular effects, sleep, diversion, misuse) plus mood and psychosis.", "S53"),
    ],
    "pearls": [("Formulation duration guides dosing: match it to the school or work day.", "S51")],
}, figures=[
    {"image": "P2L04_adhd.png", "title": "Four ways to treat ADHD", "src": "S50; S52; S54; S58",
     "caption": "Schematic (illustrative): stimulants raise dopamine and norepinephrine, atomoxetine raises norepinephrine, and the alpha-2 agonists strengthen prefrontal regulation directly.",
     "viz": {"type": "pathway", "title": "ADHD drug targets", "h": 340,
             "point": "Stimulants act on both catecholamines and work fast. The nonstimulants skip the misuse risk but work differently.",
             "nodes": [node("rel", "Catecholamine\nrelease", 10, 30, 150, "coral", "molecule"), node("tr", "Reuptake\ntransporters", 10, 210, 150, "teal", "membrane"),
                       node("ca", "Norepinephrine,\ndopamine", 235, 120, 160, "blue", "molecule"), node("pfc", "Prefrontal\nattention network", 465, 120, 165, "sage", "effect"),
                       node("sym", "Heart rate,\nblood pressure", 465, 250, 165, "amber", "effect")],
             "edges": [["rel", "ca"], ["tr", "ca"], ["ca", "pfc"], ["ca", "sym"]],
             "drugs": [{"label": "Methylphenidate", "at": "tr", "less": ["tr"], "more": ["ca", "pfc", "sym"], "note": "Blocks norepinephrine and dopamine transporters. (S50; S51)"},
                       {"label": "Amphetamine", "at": "rel", "more": ["rel", "ca", "pfc", "sym"], "note": "Increases release and reverses the transporter. (S52; S53)"},
                       {"label": "Atomoxetine", "at": "tr", "less": ["tr"], "more": ["ca", "pfc", "sym"], "note": "Blocks norepinephrine transporters only. Delayed benefit. (S54; S55)"},
                       {"label": "Guanfacine", "at": "pfc", "more": ["pfc"], "less": ["sym"], "note": "Alpha-2 agonist: strengthens prefrontal regulation; lowers pulse and pressure. (S58; S59)"}],
             "read": "Pick a drug. What happens to attention, and to the pulse?"}},
], hooks=[why("Why can a drug that speeds the heart calm a restless child? In the prefrontal cortex, more dopamine and norepinephrine means better control of attention and impulse.", "S50; S58")],
high_yield=[("Stimulant visit: height, weight, pulse, pressure, sleep, diversion.", "S51; S53"), ("Methylphenidate blocks reuptake; amphetamine adds release.", "S50; S52")],
questions=[
    Q(M, "How does amphetamine differ from methylphenidate?", "It also makes neurons release catecholamines", "It increases release and reverses the transporter (S50; S52).",
      [("It blocks dopamine receptors after release", "That is an antipsychotic (S35)."), ("It acts on serotonin transporters and nothing else", "It raises catecholamines (S52)."), ("It lowers norepinephrine in the frontal cortex", "It raises it (S52)."), ("It works by activating alpha-2 receptors directly", "That is guanfacine (S58).")], "S50; S52"),
    Q(V, "An 8-year-old doing well on methylphenidate has dropped from the 50th to the 20th weight percentile in a year. What is the likely reason?", "The drug suppresses his appetite", "Monitor growth and appetite (S51).",
      [("The drug damages his thyroid gland", "That is lithium (S30)."), ("The drug blocks fat absorption", "Not taught (S51)."), ("The drug causes chronic diarrhea", "Not a listed effect (S51)."), ("The drug lowers his blood glucose", "Not a listed effect (S51).")], "S51"),
    Q(V, "A college student on mixed amphetamine salts becomes convinced that classmates are filming her. She has never been ill before. What is the best step?", "Stop it and evaluate for psychosis", "Amphetamines can cause psychosis or mania (S53).",
      [("Double the dose to improve focus", "It would worsen (S53)."), ("Switch to a longer-acting amphetamine", "Same drug effect (S53)."), ("Add a decongestant for alertness", "A sympathomimetic (S53)."), ("Reassure her and recheck in a year", "This is urgent (S53).")], "S53"),
    Q(M, "What do repeated early refills of lisdexamfetamine suggest you should assess?", "Diversion and misuse", "Monitor for both (S53).",
      [("Neutrophil count", "That is clozapine (S47)."), ("Tyramine intake", "That is an MAO inhibitor (S14)."), ("Lithium clearance", "Unrelated (S28)."), ("Prolactin level", "That is an antipsychotic (S36).")], "S53"),
])

# ------------------------------------------------------------------ 11. nonstimulants
C[NST] = part("drug_class", ["P4.1", *ALLG], {
    "overview": [("Choose a nonstimulant when misuse, tics, sleep trouble or stimulant side effects decide the plan. Expect to wait longer for the benefit.", "S55; S58")],
    "prototype": [
        ("**Atomoxetine** (oral): Selective Norepinephrine Reuptake Inhibitor.", "S54"),
        ("**Viloxazine** extended release (oral): Serotonergic-Noradrenergic Nonstimulant.", "S56"),
        ("**Guanfacine** and **clonidine**, extended release (oral): Alpha-2 Adrenergic Receptor Agonists.", "S58"),
    ],
    "moa": [
        ("Atomoxetine blocks norepinephrine transporters.", "S54"),
        ("Viloxazine modulates norepinephrine and serotonin signaling. Do not classify it as a routine antidepressant serotonin-norepinephrine reuptake inhibitor.", "S56"),
        ("Alpha-2 agonists turn down central sympathetic signaling and strengthen regulation by the prefrontal cortical network.", "S58"),
    ],
    "indications": [
        ("Atomoxetine and viloxazine: attention-deficit/hyperactivity disorder.", "S54; S56"),
        ("Alpha-2 agonists: attention-deficit/hyperactivity disorder, and most useful when hyperarousal, tics or sleep are relevant.", "S58"),
    ],
    "adverse": [
        ("Atomoxetine: suicidal ideation in children and adolescents, and a liver injury warning.", "S55"),
        ("Atomoxetine also: gastrointestinal effects, reduced appetite, sleepiness or insomnia, heart-rate and blood-pressure increase.", "S55"),
        ("Viloxazine: suicidal thoughts and behaviors, somnolence, fatigue, reduced appetite, insomnia, heart-rate increase.", "S57"),
        ("Alpha-2 agonists: sedation, hypotension, bradycardia, dizziness, dry mouth.", "S59"),
    ],
    "contra": [("Viloxazine: monoamine oxidase inhibitors are contraindicated, and so are sensitive or narrow-therapeutic-index cytochrome P450 1A2 substrates.", "S57")],
    "interactions": [
        ("Atomoxetine: strong cytochrome P450 2D6 inhibitors increase exposure. No monoamine oxidase inhibitors.", "S55"),
        ("Alpha-2 agonists: other central depressants; rate- or blood-pressure-lowering medications.", "S59"),
    ],
    "monitoring": [
        ("Atomoxetine: monitor suicidal ideation and mood first, then liver symptoms, pulse, blood pressure, growth, and sexual/urinary effects.", "S55"),
        ("Viloxazine: monitor suicidal ideation and behavior and mood activation, then pulse, blood pressure, appetite, sleep.", "S57"),
        ("Alpha-2 agonists: monitor pulse, blood pressure and sedation; ask about school-day function and adherence.", "S59"),
    ],
    "pearls": [
        ("Atomoxetine: delayed benefit compared with stimulants.", "S55"),
        ("Alpha-2 agonists: taper rather than stop abruptly.", "S59"),
    ],
}, comparisons=[
    {"title": "Which ADHD drug for which patient?", "columns": ["Patient", "Good fit", "Why"],
     "rows": [["Fast effect needed, no misuse risk", "Methylphenidate or amphetamine", "Works right away"], ["Diversion or misuse is a concern", "Atomoxetine, viloxazine, guanfacine", "Not stimulants"], ["Tics or poor sleep", "Guanfacine or clonidine", "Calms hyperarousal"], ["Takes paroxetine or fluoxetine", "Avoid or adjust atomoxetine", "2D6 inhibition raises it"], ["Takes theophylline", "Avoid viloxazine", "1A2 substrate, narrow window"]], "src": "S50; S52; S55; S57; S58; p. 576"},
    {"title": "What happens to pulse and pressure?", "columns": ["Up", "Down"], "rows": [["Methylphenidate, amphetamines", "Guanfacine"], ["Atomoxetine, viloxazine (pulse)", "Clonidine"]], "src": "S51; S53; S55; S57; S59"},
], hooks=[why("Why taper guanfacine? The drug has been holding sympathetic outflow down. Stop at once and pressure and pulse rebound.", "S58; S59")],
high_yield=[("Atomoxetine and viloxazine: ask about suicidal thoughts.", "S55; S57"), ("Alpha-2 agonist: helps tics and sleep; taper to stop.", "S58; S59")],
questions=[
    Q(V, "A 10-year-old with ADHD has motor tics and cannot fall asleep. Which drug addresses all three?", "Guanfacine", "Useful when tics, sleep, or hyperarousal matter (S58).",
      [("Dextroamphetamine", "Insomnia (S53)."), ("Atomoxetine", "Insomnia possible; not chosen for tics (S55)."), ("Methylphenidate", "Insomnia; tics may change (S51)."), ("Bupropion", "Activation and insomnia (S16).")], "S58"),
    Q(V, "A 12-year-old started atomoxetine three weeks ago. What must you ask about directly at this visit?", "Thoughts of suicide", "Suicidal ideation in children and adolescents (S55).",
      [("Milky nipple discharge", "That is dopamine blockade (S36)."), ("Aged cheese in the diet", "That is an MAO inhibitor (S14)."), ("Excess saliva at night", "That is clozapine (S47)."), ("Lip and tongue movements", "That is tardive dyskinesia (S42).")], "S55"),
    Q(V, "A man taking paroxetine starts atomoxetine and develops a racing heart and nausea at a low dose. Why?", "Paroxetine slows its breakdown", "Strong 2D6 inhibitors increase exposure (S55; p. 576).",
      [("Paroxetine is a stimulant", "It is an SSRI (S7)."), ("Atomoxetine blocks its own uptake", "Not taught (S55)."), ("The two drugs bind in the gut", "Not taught (S55)."), ("Atomoxetine is an MAO inhibitor", "It is a reuptake inhibitor (S54).")], "S55; p. 576"),
    Q(M, "How do guanfacine and clonidine improve attention?", "They activate alpha-2 receptors in the brain", "Less sympathetic signaling, better prefrontal regulation (S58).",
      [("They block alpha-2 receptors in the brain", "That is mirtazapine (S17)."), ("They reverse the dopamine transporter", "That is amphetamine (S52)."), ("They block the norepinephrine transporter", "That is atomoxetine (S54)."), ("They inhibit monoamine oxidase in neurons", "That is phenelzine (S13).")], "S58"),
    Q(V, "A boy taking clonidine for ADHD ran out two days ago. He now has a headache, a racing pulse and high blood pressure. What should have been done?", "The dose should have been tapered", "Taper rather than stop abruptly (S59).",
      [("The dose should have been doubled", "Does not prevent it (S59)."), ("A stimulant should have been added", "Raises pressure (S51)."), ("He should have eaten less tyramine", "For MAO inhibitors (S14)."), ("He should have had weekly blood counts", "For clozapine (S47).")], "S59"),
])

# ------------------------------------------------------------------ 12. dashboard
C[SAF] = part("concept", ["P4.1", "P4.2", "G7", "G8"], {
    "definitions": [("**Psychiatric Medication Safety Dashboard:** five boxes to check at every visit.", "S61")],
    "how": [
        ("Clinical: mood, psychosis, anxiety, sleep, function, suicidal ideation.", "S61"),
        ("Neurologic: akathisia, dystonia, parkinsonism, tardive movement, seizure.", "S61"),
        ("Metabolic: weight, blood pressure, glucose, lipids, appetite and growth.", "S61"),
        ("Organ and lab: kidney, thyroid, calcium, blood counts, liver, cardiac risk.", "S61"),
        ("Medication use: adherence, interactions, withdrawal, diversion, pregnancy, access.", "S61"),
    ],
    "clinical": [
        ("What separates the antidepressant classes: transporter, enzyme, receptor, and off-target effects differ.", "S62"),
        ("Antipsychotic efficacy and toxicity arise from multiple effects: dopamine, serotonin, autonomic, metabolic, and cardiac.", "S62"),
        ("On any antidepressant: screen for bipolar disorder; monitor for serotonin syndrome, activation, suicidal ideation and discontinuation symptoms.", "S62"),
        ("ADHD medications (attention-deficit/hyperactivity disorder) require cardiovascular, growth, sleep, mood, adherence, and diversion monitoring.", "S62"),
    ],
    "traps": [
        ("Lithium is highly sensitive to kidney function, fluid, sodium, and interacting medications: its therapeutic window is narrow.", "S62"),
        ("Clozapine works in treatment-resistant illness but requires intensive monitoring.", "S62"),
    ],
}, comparisons=[
    {"title": "One drug, one test you cannot forget", "columns": ["Drug", "Check"],
     "rows": [["SNRI", "Blood pressure"], ["SSRI in an older adult", "Sodium"], ["Tricyclic", "Heart (baseline ECG when at risk)"], ["Lithium", "Level, kidney, thyroid, calcium"], ["Valproate", "Liver, platelets, pregnancy"], ["Second-generation antipsychotic", "Weight, glucose, lipids, movement"], ["Clozapine", "Neutrophil count, bowels, heart"], ["Stimulant", "Growth, pulse, pressure"], ["Atomoxetine, viloxazine", "Suicidal thoughts"]], "src": "S8; S10; S12; S30; S31; S38; S47; S51; S55; S57; S61"},
], hooks=[why("Why weigh a psychiatric patient at every visit? The drug that quiets the voices can bring on diabetes. Weight moves first.", "S38; S61; p. 549")],
high_yield=[("Every psychiatric visit: suicide, movement, weight, labs, adherence.", "S61")],
questions=[
    Q(V, "A patient takes lithium, olanzapine and sertraline. Which set of tests covers the main organ risks?", "Lithium level, kidney, thyroid, calcium, glucose, lipids", "Lithium and metabolic monitoring (S30; S38; S61).",
      [("Neutrophil count, troponin, stool test, waist size", "Clozapine monitoring (S48)."), ("Prolactin, cortisol, iron, folate, vitamin D, zinc", "Not the main risks (S61)."), ("Urine drug screen, alcohol level, chest x-ray", "Not the main risks (S61)."), ("Creatine kinase, blood cultures, spinal fluid", "Only if acutely ill (S43).")], "S30; S38; S61"),
    Q(M, "Which single question belongs at every psychiatric medication visit, whatever the drug?", "Are you having thoughts of suicide?", "Suicidal ideation is on the clinical dashboard (S61; S62).",
      [("Have you eaten any aged cheese?", "Only for MAO inhibitors (S14)."), ("Have you had a sore throat or fever?", "Mainly for clozapine (S48)."), ("Have you changed your salt intake?", "Mainly for lithium (S28)."), ("Have your tics changed this month?", "Mainly for stimulants (S51).")], "S61; S62"),
])

ORDER = [PSY, SSR, TCA, OAD, ADS, BIP, APS, EPS, CLZ, STM, NST, SAF]
write(HERE, {"id": "L04", "title": "Psychiatric Pharmacology", "date": "January 28, 2027"}, objs, about, C, ORDER, {
    "patient": "Marcus, 34, has bipolar I disorder treated with lithium. He takes ibuprofen for his back, was started on sertraline alone by another clinic after stopping his antipsychotic, and now has a coarse tremor, loose stools and has slept two hours a night for a week.",
    "suggested_questions": [
        "What are the two separate medication problems in Marcus’s case?",
        "How do I tell serotonin syndrome from neuroleptic malignant syndrome at the bedside?",
        "Match each antidepressant class to its target and its one absolute “no.”",
        "Walk through the four extrapyramidal syndromes by timing and treatment.",
        "Which complaints from a clozapine patient need same-day action?",
        "Which ADHD drug fits a child with tics, and which fits a teenager with misuse risk?",
        "Build a monitoring plan for lithium, valproate, lamotrigine and carbamazepine."]},
    G, TBK, audit_skip=[{"ref": "S2", "starts_with": "General Instructional", "reason": "a heading above the objectives, not a fact"}])
