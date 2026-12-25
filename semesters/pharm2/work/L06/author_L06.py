"""Authoring source for Pharmacology 2 · L06 (Period 6, Movement and neurologic disorders). Run: python3 author_L06.py
Every figure is our own drawing (./figures/P2L06_*.png); the lecture's slide pictures stay private."""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
from authoring import *  # noqa: E402,F403
from names_L06 import *  # noqa: E402,F403
import guide_L06 as G  # noqa: E402
import textbook_L06 as TBK  # noqa: E402

objs = objectives([
    ("P6.1", "Compare dopamine-directed, VMAT2, and other therapies by symptom goal, functional response, and adverse effects."),
    ("P6.2", "Differentiate symptomatic from disease-modifying neurologic therapy and apply patient-specific monitoring to selected conditions."),
])

about = [
    ("Pharmacology II · Period 6, **Movement and neurologic disorders**: Parkinson disease, Huntington disease, tic disorders, multiple sclerosis, amyotrophic lateral sclerosis.", "S1"),
    ("Eight sections: **Movement Disorder Foundations** · **Parkinson Disease Pharmacology** · **Huntington Disease and Chorea** · **Tourette Syndrome and Tic Disorders** · **Drug-Induced Movement Disorders** · **Multiple Sclerosis** · **Amyotrophic Lateral Sclerosis** · **Integration and Monitoring**.", "S4; S8; S25; S30; S38; S42; S49; S57"),
    ("Assigned reading: Katzung 16e, Ch. 28 (parkinsonism and other movement disorders). Ch. 31 (opioids) is also listed for this week; it is taught with Period 7, where the opioid slides are.", "Syllabus"),
]

C = {}

# ------------------------------------------------------------------ 1. foundations
C[BAS] = part("concept", ["P6.1", "P6.2", "G2", "G7"], {
    "definitions": [
        ("**Parkinsonism:** bradykinesia with rigidity and/or resting tremor. It may be idiopathic, medication-induced, vascular, toxic, or part of another disorder.", "S6"),
        ("**Parkinson disease:** a progressive neurodegenerative cause of parkinsonism, with dopamine neuron loss in the substantia nigra. It has motor and nonmotor manifestations.", "S6"),
    ],
    "how": [
        ("Dopamine loss: reduced nigrostriatal dopamine causes bradykinesia, rigidity, tremor, and motor circuit dysfunction.", "S7"),
        ("Relative cholinergic predominance: with less dopamine, muscarinic signaling becomes relatively more influential.", "S7"),
        ("So antimuscarinic therapy mainly helps tremor, and it is limited by toxicity.", "S7"),
        ("Parkinson disease treatment increases dopamine signaling or reduces selected cholinergic effects.", "S59; S5"),
    ],
    "clinical": [
        ("Five strategies. **Replace:** restore deficient signaling. **Stimulate:** activate receptors directly. **Reduce:** decrease transmitter storage or signaling.", "S3"),
        ("**Modify:** slow immune or degenerative disease. **Target:** treat specific symptoms.", "S3"),
        ("**The treatment goal differs by disorder: restore movement, suppress involuntary movement, reduce relapse, or slow progression.**", "S3"),
        ("Every visit: identify the dominant symptom and functional goal, and distinguish disease modification from symptom treatment.", "S58"),
        ("Review cognition, mood, psychosis, sleep, impulse control, swallowing, gait, and falls.", "S58"),
        ("Review kidney and liver function, blood counts, infection risk, pregnancy planning, and interactions.", "S58"),
        ("Ask patients and caregivers about effects the patient may not recognize. Measure function and quality of life, not only symptom counts.", "S58"),
    ],
    "examples": [
        ("Drugs that can worsen parkinsonism are dopamine receptor blockers: first-generation antipsychotics, selected antiemetic medications, some second-generation antipsychotics.", "S24"),
    ],
    "traps": [
        ("Review medication causes before escalating Parkinson therapy. Use lower-risk alternatives when possible.", "S24"),
        ("Do not abruptly stop essential therapy without a plan.", "S24"),
    ],
}, figures=[
    {"image": "P2L06_balance.png", "title": "The dopamine–acetylcholine balance", "src": "S7; S9; S24",
     "caption": "Schematic (illustrative): neurons from the substantia nigra supply dopamine to the striatum. When they are lost, or when a drug blocks the receptor, acetylcholine has relatively more influence.",
     "viz": {"type": "pathway", "title": "basal ganglia balance", "h": 340,
             "point": "Two ways to restore the balance: more dopamine signal, or less acetylcholine signal.",
             "nodes": [node("sn", "Substantia\nnigra", 10, 200, 130, "blue", "nerve"), node("da", "Dopamine", 160, 110, 130, "blue", "molecule"), node("d2", "Dopamine\nreceptor", 310, 50, 130, "teal", "membrane"),
                       node("ach", "Acetylcholine", 160, 260, 130, "amber", "molecule"), node("m", "Muscarinic\nreceptor", 310, 260, 130, "amber", "membrane"), node("move", "Smooth\nmovement", 480, 50, 130, "sage", "muscle"), node("tre", "Tremor", 480, 260, 130, "coral", "effect")],
             "edges": [["sn", "da"], ["da", "d2"], ["d2", "move"], ["ach", "m"], ["m", "tre"]],
             "drugs": [{"label": "Parkinson disease", "at": "sn", "less": ["sn", "da", "d2", "move"], "more": ["tre"], "note": "Dopamine neurons are lost. Acetylcholine becomes relatively more influential. (S6; S7)"},
                       {"label": "Levodopa + carbidopa", "at": "da", "act": "up", "more": ["da", "d2", "move"], "note": "Becomes dopamine in the brain. (S9; S10)"},
                       {"label": "Pramipexole", "at": "d2", "act": "up", "more": ["d2", "move"], "note": "Stimulates the receptor directly, with no conversion needed. (S9; S12)"},
                       {"label": "Trihexyphenidyl", "at": "m", "less": ["m", "tre"], "note": "Reduces cholinergic signaling. Mainly helps tremor. (S7; S9; S20)"},
                       {"label": "Haloperidol", "at": "d2", "less": ["d2", "move"], "note": "Blocks dopamine receptors: it can cause or worsen parkinsonism. (S24)"}],
             "read": "Pick the disease first, then a drug. Which side of the balance does it move?"}},
], comparisons=[
    {"title": "Match the disorder to the strategy", "columns": ["Disorder", "Goal", "Main strategy"],
     "rows": [["Parkinson disease", "Restore movement", "Raise dopamine signaling; sometimes reduce acetylcholine"], ["Huntington chorea", "Suppress extra movement", "Reduce dopamine storage or receptor signaling"], ["Tics", "Reduce impairment", "Behavioral therapy, alpha-2 agonist, dopamine-targeted drug"],
              ["Tardive dyskinesia", "Suppress extra movement", "Valbenazine or deutetrabenazine"], ["Multiple sclerosis", "Reduce relapse", "Immune-modifying therapy"], ["Amyotrophic lateral sclerosis", "Slow progression", "Riluzole, edaravone, tofersen (selected)"]], "src": "S3; S5; S43"},
], hooks=[why("Why do Parkinson and Huntington drugs work in opposite directions? One disease has too little dopamine signal and too little movement. The other has too much movement, so you turn dopamine down.", "S3; S5; S7; S27")],
high_yield=[("New parkinsonism: read the medication list first.", "S24"), ("Dopamine down, acetylcholine relatively up.", "S7")],
questions=[
    Q(M, "Which treatment strategy does riluzole in amyotrophic lateral sclerosis belong to?", "Modify", "Modify: slow immune or degenerative disease (S3; S50).",
      [("Replace", "Restores deficient signaling (S3)."), ("Stimulate", "Activates receptors directly (S3)."), ("Reduce", "Decreases transmitter storage or signaling (S3)."), ("Target", "Treats specific symptoms (S3).")], "S3; S50"),
    Q(V, "A 63-year-old on metoclopramide for months has become slow and stiff. What should be done before starting levodopa?", "Review and address the drug as the cause", "Selected antiemetics block dopamine receptors (S24).",
      [("Double the metoclopramide dose", "It is a likely cause (S24)."), ("Add haloperidol for the stiffness", "It blocks dopamine receptors too (S24)."), ("Start tetrabenazine for the slowness", "It lowers dopamine release (S27)."), ("Begin interferon beta injections", "That is for multiple sclerosis (S45).")], "S24"),
    Q(M, "In Parkinson disease, why does blocking muscarinic receptors help tremor?", "Acetylcholine has become relatively dominant", "Dopamine loss leaves muscarinic signaling more influential (S7).",
      [("Acetylcholine is being lost along with dopamine", "Dopamine is lost (S6)."), ("Muscarinic receptors release dopamine directly", "Not taught (S7)."), ("Acetylcholine is converted into dopamine", "Levodopa is (S10)."), ("Muscarinic receptors break down levodopa", "Enzymes do (S16).")], "S7"),
    Q(M, "Which finding must be present in parkinsonism, along with rigidity or resting tremor?", "Bradykinesia", "Bradykinesia with rigidity and/or resting tremor (S6).",
      [("Chorea", "That is Huntington disease (S26)."), ("Vocal tics", "That is Tourette syndrome (S30)."), ("Spasticity", "Seen in multiple sclerosis (S44)."), ("Dementia", "Not part of the definition (S6).")], "S6"),
    Q(V, "A man with Parkinson disease says his tremor is unchanged, but he can now button his shirt and cook. How should you judge the drug?", "It is working, because function improved", "Measure function and quality of life, not only symptom counts (S58).",
      [("It has failed, because the tremor remains", "Function matters more (S58)."), ("It has failed, because the disease remains", "It treats symptoms (S58)."), ("It is toxic, because he moves too much", "He is functioning (S58)."), ("It is unproven until a scan improves", "Not the measure (S58).")], "S58"),
])

# ------------------------------------------------------------------ 2. levodopa
C[LEV] = part("drug_class", ["P6.1", *ALLG], {
    "overview": [("The most effective motor drug in Parkinson disease. Levodopa is the cargo; carbidopa gets it to the brain.", "S10; S59")],
    "prototype": [("**Levodopa** with **carbidopa** (oral; enteral suspension for selected therapy): the Dopamine Precursor Combination.", "S10")],
    "moa": [
        ("Levodopa enters the brain and becomes dopamine.", "S10"),
        ("Carbidopa reduces peripheral levodopa metabolism. It inhibits the decarboxylase enzyme outside the brain.", "S10; S9"),
    ],
    "indications": [("Most effective symptomatic treatment for Parkinson disease motor symptoms.", "S10")],
    "adverse": [
        ("Nausea and orthostasis.", "S11"),
        ("Dyskinesia and motor fluctuations. Both develop over time.", "S11; S59"),
        ("Hallucinations and confusion.", "S11"),
    ],
    "contra": [("Nonselective monoamine oxidase inhibitors are contraindicated; allow a 14-day washout.", "S11")],
    "interactions": [
        ("Protein-rich meals can alter absorption.", "S11"),
        ("Dopamine blockers oppose its effect.", "S11"),
    ],
    "monitoring": [("Use the lowest exposure that provides acceptable function.", "S11")],
    "pearls": [
        ("Carbidopa limits peripheral effects but does not prevent central complications such as dyskinesia or hallucinations.", "S11"),
        ("Avoid abrupt discontinuation.", "S11"),
    ],
}, figures=[
    {"image": "P2L06_levodopa.png", "title": "Getting levodopa to the brain", "src": "S9; S10; S11; S16",
     "caption": "Schematic (illustrative): levodopa is broken down in the body before it can reach the brain. Carbidopa and the COMT inhibitors each block one of those losses.",
     "viz": {"type": "pathway", "title": "levodopa from blood to brain", "h": 340,
             "point": "Less lost in the body means more dopamine in the brain, and less nausea.",
             "nodes": [node("ld", "Levodopa\nin blood", 10, 110, 140, "blue", "molecule"), node("dc", "Decarboxylase\noutside the brain", 10, 10, 160, "amber", "enzyme"), node("comt", "COMT", 10, 230, 140, "amber", "enzyme"),
                       node("br", "Levodopa\nin brain", 230, 110, 130, "blue", "molecule"), node("da", "Dopamine", 390, 110, 120, "teal", "molecule"), node("on", "Better\nmovement", 500, 40, 120, "sage", "muscle"), node("bad", "Dyskinesia,\nhallucinations", 480, 230, 140, "coral", "effect"), node("nau", "Nausea,\northostasis", 200, 10, 140, "coral", "effect")],
             "edges": [["ld", "dc"], ["dc", "nau"], ["ld", "comt"], ["ld", "br"], ["br", "da"], ["da", "on"], ["da", "bad"]],
             "drugs": [{"label": "Carbidopa", "at": "dc", "off": ["dc"], "less": ["nau"], "more": ["br", "da", "on"], "note": "Blocks the enzyme outside the brain. It does not prevent the central effects. (S9; S10; S11)"},
                       {"label": "Entacapone", "at": "comt", "less": ["comt"], "more": ["br", "da", "on", "bad"], "note": "Slows levodopa metabolism, so each dose lasts longer. Dyskinesia can rise too. (S16; S17)"},
                       {"label": "Too much levodopa", "at": "ld", "act": "up", "more": ["ld", "br", "da", "bad"], "note": "Use the lowest exposure that gives acceptable function. (S11)"}],
             "read": "Pick carbidopa first: what changes in the body, and what changes in the brain?"}},
], hooks=[why("Why not give dopamine itself? It cannot cross into the brain. Levodopa can, and it turns into dopamine once it is there.", "S10; p. 519")],
high_yield=[("Levodopa: most effective for motor symptoms.", "S10"), ("Carbidopa: less nausea, not less dyskinesia.", "S11"), ("Nonselective MAO inhibitor: 14 days apart.", "S11")],
questions=[
    Q(M, "Where does carbidopa act?", "Outside the brain", "It reduces peripheral levodopa metabolism (S9; S10).",
      [("Inside the striatum", "Its action is peripheral (S10)."), ("On dopamine receptors", "It blocks an enzyme (S9)."), ("On storage vesicles", "That is a VMAT2 inhibitor (S27)."), ("In the spinal fluid", "Not taught (S10).")], "S9; S10"),
    Q(M, "What does adding carbidopa to levodopa do?", "It lets more levodopa reach the brain", "It reduces peripheral metabolism (S10).",
      [("It turns dopamine into levodopa", "The reverse happens (S10)."), ("It stimulates dopamine receptors", "That is an agonist (S12)."), ("It stops dyskinesia from forming", "It does not prevent central effects (S11)."), ("It blocks acetylcholine in the brain", "That is an antimuscarinic (S20).")], "S10; S11"),
    Q(V, "A man says his levodopa “does nothing” after a steak dinner but works well after toast. What explains it?", "Protein can alter its absorption", "Protein-rich meals can alter absorption (S11).",
      [("Meat blocks dopamine receptors", "Not taught (S11)."), ("Bread contains extra levodopa", "Not taught."), ("Fat speeds up its breakdown", "Protein is the issue (S11)."), ("Salt raises his blood pressure", "Does not explain it.")], "S11"),
    Q(V, "A woman stops phenelzine today and wants to start levodopa for new Parkinson disease. What is the safest plan?", "Wait 14 days before starting", "Nonselective monoamine oxidase inhibitors are contraindicated; 14-day washout (S11).",
      [("Start today at a low dose", "Still inside the washout (S11)."), ("Start today without carbidopa", "Still inside the washout (S11)."), ("Wait 24 hours before starting", "That is the triptan–ergot rule (P2 L05 S46)."), ("Restart phenelzine with it", "Contraindicated (S11).")], "S11"),
    Q(V, "A man on carbidopa-levodopa has no nausea but now sees children who are not there. Why did carbidopa not prevent this?", "It acts only outside the brain", "It does not prevent central complications (S11).",
      [("It is destroyed in the stomach", "Not taught (S10)."), ("It blocks the dopamine receptor", "It blocks an enzyme (S9)."), ("It causes the hallucinations itself", "Levodopa’s central effect does (S11)."), ("It works only at bedtime", "Not taught (S10).")], "S10; S11"),
    Q(V, "A patient with Parkinson disease is admitted for surgery and the team plans to hold levodopa for several days. What is the concern?", "It should not be stopped abruptly", "Avoid abrupt discontinuation (S11).",
      [("It should be doubled beforehand", "Not taught (S11)."), ("It should be changed to haloperidol", "That blocks dopamine (S24)."), ("It should be given with a steak", "Protein alters absorption (S11)."), ("It should be mixed with phenelzine", "Contraindicated (S11).")], "S11"),
])

# ------------------------------------------------------------------ 3. dopamine agonists
C[DAG] = part("drug_class", ["P6.1", *ALLG], {
    "overview": [("They skip the conversion step and press the receptor directly. The price is behavior: sleep attacks, hallucinations, and impulse-control disorders.", "S12; S13; S59")],
    "prototype": [
        ("**Pramipexole**, ropinirole (oral); rotigotine (transdermal); apomorphine (subcutaneous): Dopamine Receptor Agonists.", "S12"),
    ],
    "moa": [("Directly stimulate dopamine receptors.", "S12")],
    "indications": [
        ("Early or adjunct Parkinson disease treatment.", "S12"),
        ("Apomorphine: for selected off episodes.", "S12"),
    ],
    "adverse": [
        ("Nausea, orthostasis, edema.", "S13"),
        ("Hallucinations and sleep attacks.", "S13"),
        ("Impulse-control disorders.", "S13"),
    ],
    "contra": [
        ("Apomorphine: 5-HT₃ antagonists (ondansetron and relatives) are contraindicated.", "S13"),
        ("Avoid initial use in patients over 70 or with cognitive impairment or hallucinations.", "S13"),
    ],
    "interactions": [
        ("Dopamine antagonists oppose the effect.", "S13"),
        ("Central depressants add sedation.", "S13"),
    ],
    "monitoring": [("Patients and families need explicit impulse-control and sleep-attack counseling.", "S13")],
}, comparisons=[
    {"title": "Levodopa or a dopamine agonist first?", "columns": ["", "Levodopa + carbidopa", "Dopamine agonist"],
     "rows": [["Motor benefit", "Most effective", "Less"], ["Dyskinesia over time", "More", "Less"], ["Hallucinations, sleepiness, edema", "Less", "More"], ["Impulse-control disorders", "Less", "More"], ["Over 70 or cognitive impairment", "Preferred", "Avoid starting"]], "src": "S10; S13; S59; p. 523; p. 525; p. 529"},
], hooks=[why("Why ask about gambling at a neurology visit? A dopamine agonist also acts on reward. Patients may not see the change, or may be too embarrassed to say. Ask, and ask the family.", "S13; S23; p. 525")],
high_yield=[("New gambling on pramipexole: it is the drug.", "S13; S23"), ("Apomorphine + ondansetron: never.", "S13"), ("Over 70 or confused: do not start an agonist.", "S13")],
questions=[
    Q(M, "Which dopamine agonist is given as a skin patch?", "Rotigotine", "Transdermal (S12).",
      [("Ropinirole", "Oral (S12)."), ("Pramipexole", "Oral (S12)."), ("Apomorphine", "Subcutaneous (S12)."), ("Rasagiline", "An MAO-B inhibitor (S14).")], "S12"),
    Q(V, "Since starting ropinirole, a retired teacher has lost his savings to online betting. His wife is shocked. What is the best explanation?", "An impulse-control effect of the drug", "Dopamine agonists cause impulse-control disorders (S13; S23).",
      [("A sign that the dose is too low", "It is an adverse effect (S13)."), ("An early sign of Huntington disease", "The drug explains it (S13)."), ("A normal reaction to retirement", "The timing fits the drug (S13)."), ("A withdrawal effect of levodopa", "He is on ropinirole (S13).")], "S13; S23"),
    Q(V, "A patient about to use rescue apomorphine asks for something for nausea. Which drug must not be given?", "Ondansetron", "5-HT₃ antagonists are contraindicated with apomorphine (S13).",
      [("Trimethobenzamide", "This is the recommended antiemetic (p. 526)."), ("Carbidopa", "Reduces levodopa nausea (S10)."), ("Entacapone", "Not contraindicated here (S16)."), ("Amantadine", "Not contraindicated here (S18).")], "S13; p. 526"),
    Q(V, "A 76-year-old with new Parkinson disease and mild cognitive impairment needs treatment for slowness. Which choice fits best?", "Carbidopa-levodopa", "Avoid starting an agonist over 70 or with cognitive impairment (S13); levodopa is most effective (S10).",
      [("Pramipexole", "Avoid initial use here (S13)."), ("Ropinirole", "Avoid initial use here (S13)."), ("Benztropine", "Avoid in cognitive impairment (S21)."), ("Trihexyphenidyl", "Avoid in cognitive impairment (S21).")], "S10; S13; S21"),
    Q(V, "A delivery driver on pramipexole fell asleep at a red light without warning. What should you have told him?", "Sudden sleep can occur without warning", "Sleep attacks need explicit counseling (S13; S23).",
      [("The drug works only while he drives", "Not taught."), ("Sleepiness proves the drug is failing", "It is an adverse effect (S13)."), ("Coffee fully prevents the problem", "Not taught (S13)."), ("The effect happens only at bedtime", "It can be sudden (S23).")], "S13; S23"),
    Q(M, "How does pramipexole differ from levodopa in how it works?", "It acts on the receptor without conversion", "It directly stimulates dopamine receptors (S12).",
      [("It must be converted by decarboxylase", "That is levodopa (S9; S10)."), ("It blocks the breakdown of dopamine", "That is an MAO-B inhibitor (S14)."), ("It blocks the muscarinic receptor", "That is an antimuscarinic (S20)."), ("It empties the storage vesicles", "That is a VMAT2 inhibitor (S27).")], "S10; S12"),
])

# ------------------------------------------------------------------ 4. MAO-B and COMT inhibitors
C[EXT] = part("drug_class", ["P6.1", *ALLG], {
    "overview": [("Both slow a breakdown enzyme so dopamine lasts longer. MAO-B inhibitors protect dopamine; COMT inhibitors protect levodopa.", "S14; S16")],
    "prototype": [
        ("**Rasagiline**, selegiline, safinamide (oral): Monoamine Oxidase Type B Inhibitors.", "S14"),
        ("**Entacapone**, opicapone, tolcapone (oral): Catechol-O-Methyltransferase Inhibitors.", "S16"),
    ],
    "moa": [
        ("MAO-B inhibitors reduce dopamine breakdown by inhibiting monoamine oxidase type B.", "S14"),
        ("COMT inhibitors reduce levodopa metabolism and prolong levodopa effect.", "S16"),
        ("Safinamide has additional glutamate effects.", "S15"),
    ],
    "indications": [
        ("MAO-B: early monotherapy or adjunct treatment. Safinamide is only an adjunct to levodopa.", "S14"),
        ("COMT: an adjunct for wearing-off motor fluctuations. Use only with levodopa.", "S16; S17"),
    ],
    "adverse": [
        ("MAO-B: nausea, insomnia, dyskinesia, hallucinations, orthostasis. Selegiline metabolites can worsen insomnia.", "S15"),
        ("COMT: dyskinesia, diarrhea, orthostasis, hallucinations, and orange-brown urine (harmless).", "S17"),
        ("Tolcapone can cause severe liver injury and requires stringent monitoring.", "S17"),
    ],
    "contra": [("MAO-B: meperidine, tramadol, and dextromethorphan are contraindicated.", "S15")],
    "interactions": [
        ("MAO-B: serotonin syndrome and hypertensive crisis risk. Levodopa adverse effects may increase.", "S15"),
        ("COMT: levodopa exposure increases. Other catechol-O-methyltransferase substrates require review.", "S17"),
    ],
    "pearls": [("MAO-B selectivity decreases at excessive exposure, so a high dose acts like a nonselective inhibitor.", "S15")],
}, figures=[
    {"image": "P2L06_enzymes.png", "title": "Two enzymes that waste the signal", "src": "S9; S14; S15; S16; S17",
     "caption": "Schematic (illustrative): COMT breaks down levodopa in the body and the brain. MAO-B breaks down dopamine at the nerve ending. Blocking either one lengthens each dose.",
     "viz": {"type": "pathway", "title": "COMT and MAO-B", "h": 340,
             "point": "Protect levodopa or protect dopamine: both stretch the dose, and both can raise dyskinesia.",
             "nodes": [node("ld", "Levodopa", 30, 40, 130, "blue", "molecule"), node("comt", "COMT", 30, 200, 130, "amber", "enzyme"), node("da", "Dopamine", 250, 40, 130, "teal", "molecule"), node("mao", "MAO-B", 250, 200, 130, "amber", "enzyme"),
                       node("rec", "Dopamine\nreceptor", 460, 40, 130, "teal", "membrane"), node("dys", "Dyskinesia,\nhallucinations", 460, 200, 140, "coral", "effect")],
             "edges": [["ld", "da"], ["da", "rec"], ["comt", "ld"], ["mao", "da"], ["rec", "dys"]],
             "drugs": [{"label": "Rasagiline", "at": "mao", "off": ["mao"], "more": ["da", "rec", "dys"], "note": "Can be used alone early. Never with meperidine, tramadol, or dextromethorphan. (S14; S15)"},
                       {"label": "Entacapone", "at": "comt", "off": ["comt"], "more": ["ld", "da", "rec", "dys"], "note": "Only with levodopa. Orange-brown urine. (S16; S17)"},
                       {"label": "Tolcapone", "at": "comt", "off": ["comt"], "more": ["ld", "da", "rec", "dys"], "note": "Same idea, but it can cause severe liver injury. (S16; S17)"}],
             "read": "Pick a drug: which enzyme stops, and what lasts longer?"}},
], comparisons=[
    {"title": "MAO-B or COMT inhibitor?", "columns": ["", "MAO-B inhibitor", "COMT inhibitor"],
     "rows": [["Protects", "Dopamine", "Levodopa"], ["Used alone?", "Yes, early (not safinamide)", "Never"], ["Main danger", "Serotonin syndrome, hypertensive crisis", "More dyskinesia; tolcapone liver injury"], ["Tell the patient", "No cough syrup with dextromethorphan", "Urine turns orange-brown"]], "src": "S14; S15; S16; S17"},
], hooks=[mnemonic("**T**olcapone is **T**oxic to the liver. **E**ntacapone is the **E**asier one.", "S17; p. 526")],
high_yield=[("COMT inhibitor alone does nothing: it needs levodopa.", "S17"), ("MAO-B inhibitor: no tramadol, meperidine, dextromethorphan.", "S15"), ("Tolcapone: liver tests.", "S17")],
questions=[
    Q(M, "Which MAO-B inhibitor is used only as an add-on to levodopa?", "Safinamide", "Adjunct to levodopa (S14).",
      [("Selegiline", "Early alone or adjunct (S14)."), ("Rasagiline", "Early alone or adjunct (S14)."), ("Phenelzine", "A nonselective inhibitor (P2 L04 S13)."), ("Opicapone", "A COMT inhibitor (S16).")], "S14"),
    Q(V, "A man on rasagiline has a cough and reaches for an over-the-counter syrup. Which ingredient must he avoid?", "Dextromethorphan", "Contraindicated with MAO-B inhibitors (S15).",
      [("Honey and lemon", "No taught interaction."), ("Menthol vapor", "No taught interaction."), ("Benzocaine spray", "No taught interaction."), ("Saline solution", "No interaction.")], "S15"),
    Q(V, "A woman whose levodopa fades an hour before each dose starts a new pill. Her urine is now orange-brown and she feels well. What do you tell her?", "This is a harmless effect of entacapone", "COMT inhibitors color the urine (S17).",
      [("This is blood from a bladder infection", "The color fits the drug (S17)."), ("This is liver failure from rasagiline", "Not a taught effect (S15)."), ("This is muscle breakdown from amantadine", "Not a taught effect (S19)."), ("This is a reason to stop levodopa today", "Do not stop abruptly (S11).")], "S16; S17"),
    Q(M, "Why is entacapone useless without levodopa?", "Its job is to slow levodopa’s breakdown", "It reduces levodopa metabolism (S16; S17).",
      [("It is turned into dopamine by levodopa", "It is an enzyme inhibitor (S16)."), ("It needs levodopa to leave the stomach", "Not taught (S16)."), ("It stimulates receptors too weakly", "It does not stimulate them (S16)."), ("It blocks the receptors levodopa opens", "It does not block them (S16).")], "S16; S17"),
    Q(V, "Before and during tolcapone therapy, which tests matter most?", "Liver tests", "Severe liver injury; stringent monitoring (S17).",
      [("Thyroid tests", "Not taught for it (S17)."), ("Blood glucose", "Not taught for it (S17)."), ("Serum sodium", "Not taught for it (S17)."), ("Serum calcium", "Not taught for it (S17).")], "S17"),
    Q(M, "What happens when a selegiline dose is pushed far above normal?", "It loses its selectivity for type B", "Selectivity decreases at excessive exposure (S15).",
      [("It becomes a COMT inhibitor", "Different enzyme (S16)."), ("It begins to block dopamine", "Not taught (S15)."), ("It turns back into levodopa", "Not taught (S14)."), ("It stops entering the brain", "Not taught (S15).")], "S15"),
])

# ------------------------------------------------------------------ 5. amantadine and antimuscarinics
C[AMA] = part("drug_class", ["P6.1", *ALLG], {
    "overview": [("Two niche tools. Amantadine calms levodopa dyskinesia. Antimuscarinics help tremor. Both can confuse an older patient.", "S18; S19; S20; S21")],
    "prototype": [
        ("**Amantadine** (oral): N-Methyl-D-Aspartate Receptor Antagonist with Dopaminergic Effects.", "S18"),
        ("**Trihexyphenidyl** (oral), benztropine (oral; intramuscular for benztropine): Central Antimuscarinic Medications.", "S20"),
    ],
    "moa": [
        ("Amantadine reduces N-methyl-D-aspartate receptor signaling and may increase dopamine release.", "S18"),
        ("Antimuscarinics reduce striatal muscarinic receptor signaling.", "S20"),
    ],
    "indications": [
        ("Amantadine: Parkinson disease symptoms and levodopa-induced dyskinesia.", "S18"),
        ("Antimuscarinics: selected tremor-predominant Parkinson disease and drug-induced parkinsonism.", "S20"),
    ],
    "adverse": [
        ("Amantadine: confusion, hallucinations, edema, insomnia, and livedo reticularis (a purple, net-like skin pattern).", "S19"),
        ("Antimuscarinics: memory impairment, confusion, blurred vision, dry mouth, urinary retention, constipation.", "S21"),
    ],
    "contra": [("Avoid antimuscarinics in older adults or cognitive impairment when possible.", "S21")],
    "interactions": [
        ("Amantadine: other central nervous system medications add confusion.", "S19"),
        ("Antimuscarinics: other antimuscarinic medications add toxicity.", "S21"),
    ],
    "pk": [("Kidney function changes amantadine exposure. Adjust for kidney function.", "S19")],
    "pearls": [
        ("Taper amantadine rather than stop abruptly after sustained use.", "S19"),
        ("Antimuscarinic benefit is mainly tremor, not bradykinesia.", "S21"),
    ],
}, hooks=[why("Why is an antimuscarinic a poor choice for a 78-year-old? It blocks acetylcholine everywhere: memory, bladder, bowel, eyes. The tremor may ease while the patient becomes confused.", "S21")],
high_yield=[("Dyskinesia from levodopa: amantadine.", "S18; S22"), ("Purple net-like legs: amantadine.", "S19"), ("Tremor, young and clear-headed: trihexyphenidyl or benztropine.", "S20; S21")],
questions=[
    Q(M, "Which receptor does amantadine quiet?", "The NMDA glutamate receptor", "It reduces N-methyl-D-aspartate receptor signaling (S18).",
      [("The muscarinic receptor", "That is benztropine (S20)."), ("The alpha-2 receptor", "Clonidine stimulates it (S32)."), ("The serotonin 1B receptor", "That is a triptan target (P2 L05 S45)."), ("The GABA type A receptor", "Not its target (S18).")], "S18"),
    Q(V, "A woman on long-term levodopa has writhing movements at the peak of each dose. Which add-on can calm them?", "Amantadine", "Used for levodopa-induced dyskinesia (S18; S22).",
      [("Entacapone", "It can raise dyskinesia (S17)."), ("Rasagiline", "It can raise dyskinesia (S15)."), ("Benztropine", "Helps tremor (S20; S21)."), ("Pramipexole", "Not the taught choice (S22).")], "S18; S22"),
    Q(V, "Two months after a Parkinson drug was added, a man has a lacy purple pattern on his legs and swollen ankles. Which drug fits?", "Amantadine", "Livedo reticularis and edema (S19).",
      [("Entacapone", "Orange-brown urine (S17)."), ("Selegiline", "Insomnia (S15)."), ("Benztropine", "Dry mouth, retention (S21)."), ("Levodopa", "Not its pattern (S11).")], "S19"),
    Q(V, "An 81-year-old with an enlarged prostate and memory trouble has a mild tremor. Why avoid trihexyphenidyl?", "It can cause confusion and urinary retention", "Avoid in older adults or cognitive impairment (S21).",
      [("It can cause severe liver injury within days", "That is tolcapone (S17)."), ("It can cause gambling and sleep attacks", "Dopamine agonists do (S13)."), ("It can cause a tyramine reaction with cheese", "Not taught for it (S21)."), ("It can cause flu-like symptoms after a dose", "That is interferon beta (S46).")], "S21"),
    Q(M, "A man takes trihexyphenidyl. His tremor is better but he is still slow. Why?", "It mainly helps tremor, not bradykinesia", "Its benefit is mainly tremor (S21).",
      [("It mainly helps bradykinesia, not tremor", "The reverse (S21)."), ("It blocks the dopamine he still has", "It blocks muscarinic receptors (S20)."), ("It works only in Huntington disease", "Used in Parkinson disease (S20)."), ("It must be injected to have an effect", "It is oral (S20).")], "S20; S21"),
    Q(M, "Which patient factor most changes how you dose amantadine?", "Kidney function", "Adjust for kidney function (S19).",
      [("Liver function", "Not the taught factor (S19)."), ("Thyroid function", "Not the taught factor (S19)."), ("Body height", "Not the taught factor (S19)."), ("Skin type", "Not the taught factor (S19).")], "S19"),
])

# ------------------------------------------------------------------ 6. fluctuations and behavior
C[FLU] = part("concept", ["P6.1", "G3", "G6", "G7", "G8"], {
    "definitions": [
        ("**Wearing off:** the benefit ends before the next dose.", "S22"),
        ("**Unpredictable off:** variable absorption and disease progression.", "S22"),
        ("**Dyskinesia:** often linked to peak dopaminergic exposure.", "S22"),
    ],
    "clinical": [
        ("Wearing off: adjust dose timing or formulation, or add a metabolism inhibitor.", "S22"),
        ("Unpredictable off: rescue strategies may be used, such as apomorphine.", "S22; S12"),
        ("Dyskinesia: adjust the levodopa pattern or use amantadine.", "S22"),
        ("Medication reduction and simplification are often central to managing psychosis, sleep, and impulse problems.", "S23"),
        ("Ask patients and family members directly; patients may not recognize or disclose these effects.", "S23"),
    ],
    "examples": [
        ("Hallucinations and confusion can arise from the disease, dopaminergic therapy, antimuscarinic therapy, or a medical illness.", "S23"),
        ("Dopamine receptor agonists can cause sudden sleep episodes.", "S23"),
        ("Impulse-control disorders can include gambling, spending, sexual behavior, eating, or repetitive purposeless activity.", "S23"),
    ],
    "traps": [("Ask when the problem happens. Stiff before the next pill means too little. Writhing an hour after the pill means too much.", "S22")],
}, comparisons=[
    {"title": "Read the clock, then choose the fix", "columns": ["Problem", "When", "Why", "Fix"],
     "rows": [["Wearing off", "Before the next dose", "Benefit ends early", "Dose timing, formulation, metabolism inhibitor"], ["Unpredictable off", "Any time", "Variable absorption, progression", "Rescue strategy"], ["Dyskinesia", "Often at the peak", "Too much dopaminergic exposure", "Adjust levodopa pattern, or amantadine"]], "src": "S22"},
], hooks=[why("Why not just raise the dose when a patient says “it wears off”? A bigger dose makes a bigger peak, and the peak is where dyskinesia happens. Spread the dose or make it last longer.", "S22")],
high_yield=[("Off before the pill: too little. Writhing after the pill: too much.", "S22"), ("New psychosis in Parkinson disease: simplify the drugs, look for illness.", "S23")],
questions=[
    Q(M, "What causes an unpredictable off period?", "Variable absorption and disease progression", "Unpredictable off (S22).",
      [("Too much dopamine at the peak of a dose", "That is dyskinesia (S22)."), ("A dose that ends a little too early", "That is wearing off (S22)."), ("A sudden allergy to carbidopa tablets", "Not taught (S22)."), ("An excess of acetylcholine in the gut", "Not taught (S22).")], "S22"),
    Q(V, "A man on levodopa three times daily is stiff for the last hour before every dose, with no extra movements. What is a reasonable change?", "Add a drug that slows levodopa’s metabolism", "Wearing off: adjust timing or formulation, or add a metabolism inhibitor (S22).",
      [("Add a drug that blocks dopamine receptors", "That worsens parkinsonism (S24)."), ("Add a drug that empties dopamine vesicles", "That lowers dopamine (S27)."), ("Stop levodopa until the stiffness clears", "Avoid abrupt discontinuation (S11)."), ("Take all three doses together at breakfast", "That makes one peak and longer offs (S22).")], "S22"),
    Q(V, "A 72-year-old on levodopa, pramipexole, amantadine and benztropine is hallucinating. He has no infection. What is the best first step?", "Reduce and simplify his medications", "Reduction and simplification are often central (S23).",
      [("Add haloperidol at a full dose", "It can worsen parkinsonism (S24)."), ("Add a second dopamine agonist", "Agonists cause hallucinations (S13)."), ("Raise the benztropine dose", "It can cause confusion (S21)."), ("Stop every drug the same day", "Avoid abrupt discontinuation (S11; S19).")], "S23"),
    Q(M, "Dyskinesia in a patient on levodopa is most often linked to which moment?", "The peak of dopaminergic exposure", "Often linked to peak exposure (S22).",
      [("The end of the dosing interval", "That is wearing off (S22)."), ("The first day of treatment", "It develops over time (S59)."), ("The hour before each dose", "That is wearing off (S22)."), ("The night after a missed dose", "Not the usual link (S22).")], "S22"),
    Q(V, "The daughter of a man on ropinirole reports he spends hours sorting screws for no purpose. He says he is fine. How should you interpret this?", "A possible impulse-control effect he may not see", "Repetitive purposeless activity counts, and patients may not recognize it (S23).",
      [("A useful hobby that needs no further questions", "Purposeless and new (S23)."), ("A sign that his dose must be raised at once", "Reduction is the direction (S23)."), ("A normal part of aging in a retired person", "The drug is likely (S23)."), ("A focal seizure needing a loading dose", "Not the pattern (S23).")], "S23"),
])

# ------------------------------------------------------------------ 7. Huntington
C[HUN] = part("drug_class", ["P6.1", *ALLG], {
    "overview": [("Huntington chorea is treated by turning dopamine down. The danger is mood: these patients already carry a high suicide risk.", "S26; S27; S28")],
    "prototype": [("**Tetrabenazine**, deutetrabenazine, valbenazine (oral): Vesicular Monoamine Transporter Type 2 (VMAT2) Inhibitors.", "S27")],
    "moa": [("Reduce monoamine storage in synaptic vesicles and decrease dopamine release.", "S27")],
    "indications": [
        ("Chorea associated with Huntington disease.", "S27"),
        ("Chorea: a vesicular monoamine transporter type 2 inhibitor, or a selected dopamine receptor-blocking medication when psychiatric symptoms also matter.", "S29"),
        ("Other symptoms: antidepressant, antipsychotic, or other symptom-targeted treatment.", "S29"),
    ],
    "adverse": [
        ("Depression and suicidal ideation.", "S28"),
        ("Akathisia, parkinsonism, sedation.", "S28"),
        ("Cardiac repolarization effects (long QT).", "S28"),
    ],
    "contra": [("Tetrabenazine and deutetrabenazine are contraindicated with suicidality or inadequately treated depression in Huntington disease.", "S28")],
    "interactions": [
        ("Monoamine oxidase inhibitors.", "S28"),
        ("Dopamine blockers and central depressants. Metabolism interactions vary.", "S28"),
    ],
    "monitoring": [
        ("Assess depression and suicide risk before and during therapy.", "S28"),
        ("Titrate to function, not complete elimination of all movement.", "S28"),
    ],
    "pearls": [
        ("Huntington disease has three faces. Motor: chorea, dystonia, impaired coordination, later rigidity and bradykinesia.", "S26"),
        ("Psychiatric: depression, irritability, impulsivity, psychosis, suicide risk. Cognitive: executive dysfunction, progressive cognitive decline, loss of independence.", "S26"),
        ("Avoid worsening swallowing, gait, cognition, or parkinsonism.", "S29"),
        ("Huntington chorea and tardive dyskinesia can be treated with vesicular monoamine transporter type 2 inhibitors, but the risk context differs.", "S59"),
    ],
}, figures=[
    {"image": "P2L06_vmat.png", "title": "Empty the vesicle, quiet the movement", "src": "S26; S27; S28; S29",
     "caption": "Schematic (illustrative): VMAT2 loads dopamine into vesicles. When it is inhibited, less dopamine is stored and less is released, so chorea eases. Too little dopamine brings parkinsonism.",
     "viz": {"type": "pathway", "title": "VMAT2 and dopamine release", "h": 340,
             "point": "Less stored, less released, less chorea. Overshoot and the patient becomes slow or depressed.",
             "nodes": [node("da0", "Dopamine\nin the ending", 30, 20, 140, "blue", "molecule"), node("vm", "VMAT2", 220, 20, 130, "amber", "membrane"), node("ves", "Filled\nvesicle", 410, 20, 130, "blue", "cell"), node("rel", "Dopamine\nreleased", 220, 130, 140, "teal", "molecule"),
                       node("rec", "Dopamine\nreceptor", 220, 240, 130, "teal", "membrane"), node("cho", "Chorea", 440, 240, 130, "coral", "muscle")],
             "edges": [["da0", "vm"], ["vm", "ves"], ["ves", "rel"], ["rel", "rec"], ["rec", "cho"]],
             "drugs": [{"label": "Tetrabenazine", "at": "vm", "less": ["vm", "ves", "rel", "rec", "cho"], "note": "Never with suicidality or untreated depression in Huntington disease. (S27; S28)"},
                       {"label": "Valbenazine", "at": "vm", "less": ["vm", "ves", "rel", "rec", "cho"], "note": "Same target. Check mood and cardiac repolarization. (S27; S28)"},
                       {"label": "Dopamine blocker", "at": "rec", "less": ["rec", "cho"], "note": "A selected choice when psychiatric symptoms also matter. (S5; S29)"}],
             "read": "Pick tetrabenazine and follow the dopamine: where does it stop?"}},
], hooks=[why("Why ask about suicide before treating a movement? Huntington disease itself carries suicide risk, and a VMAT2 inhibitor lowers monoamines. The two add up.", "S26; S27; S28")],
high_yield=[("Tetrabenazine: ask about suicide first.", "S28"), ("Goal: function, not zero movement.", "S28"), ("New slowness on a VMAT2 inhibitor: too much drug.", "S28")],
questions=[
    Q(M, "What does the VMAT2 transporter normally do?", "It loads monoamines into vesicles", "Its inhibitors reduce storage (S27).",
      [("It breaks monoamines down", "That is monoamine oxidase (S14)."), ("It carries levodopa into the brain", "Not VMAT2 (S27)."), ("It clears dopamine from the synapse", "Not VMAT2 (S27)."), ("It converts levodopa to dopamine", "That is the decarboxylase (S9).")], "S27"),
    Q(V, "A man with Huntington disease has disabling chorea. He admits to a suicide plan last week. Which drug is contraindicated?", "Tetrabenazine", "Contraindicated with suicidality in Huntington disease (S28).",
      [("Sertraline", "An antidepressant may be needed (S29)."), ("Olanzapine", "A dopamine blocker is an option (S29; p. 531)."), ("Riluzole", "Used in ALS (S50)."), ("Carbidopa", "Not the contraindicated drug here (S28).")], "S28"),
    Q(M, "How does deutetrabenazine reduce chorea?", "Less dopamine is stored and released", "It inhibits VMAT2 (S27).",
      [("More dopamine is made in the brain", "That is levodopa (S10)."), ("More acetylcholine is broken down", "Not the mechanism (S27)."), ("Dopamine receptors are stimulated", "That is an agonist (S12)."), ("Muscarinic receptors are blocked", "That is an antimuscarinic (S20).")], "S27"),
    Q(V, "Three weeks after a tetrabenazine increase, a woman’s chorea is gone, but she is slow, stiff and tearful. What is the best interpretation?", "The dose has overshot", "Parkinsonism and depression are adverse effects; titrate to function (S28).",
      [("The dose is exactly right", "The goal is function (S28)."), ("The dose is still too low", "She has excess effect (S28)."), ("The disease has been cured", "It is symptomatic treatment (S27)."), ("She now has a new allergy", "Not the pattern (S28).")], "S28"),
    Q(V, "A man with Huntington disease has mild chorea that does not bother him, but severe irritability and delusions. Which choice addresses both?", "A dopamine receptor-blocking medication", "Selected when psychiatric symptoms also matter (S29).",
      [("A dopamine receptor-stimulating drug", "It can worsen psychosis (S13)."), ("A COMT inhibitor with levodopa", "Raises dopamine (S16)."), ("A central antimuscarinic drug", "Adds confusion (S21)."), ("A free-radical scavenger", "Used in ALS (S52).")], "S29"),
    Q(M, "A patient on a VMAT2 inhibitor needs an antibiotic that prolongs the QT interval. Why pause?", "Both can affect cardiac repolarization", "VMAT2 inhibitors have repolarization effects (S28).",
      [("Both can empty the dopamine vesicles", "Only the VMAT2 inhibitor does (S27)."), ("Both can cause orange-brown urine", "That is a COMT inhibitor (S17)."), ("Both can block acetylcholine release", "Not taught (S28)."), ("Both can cause livedo reticularis", "That is amantadine (S19).")], "S28"),
])

# ------------------------------------------------------------------ 8. tics
C[TIC] = part("drug_class", ["P6.1", *ALLG], {
    "overview": [("Treat the impairment, not the tic count. Behavioral therapy comes first, then the gentlest drug that fits the patient’s other problems.", "S31; S59")],
    "prototype": [
        ("**Clonidine** (oral, transdermal), **guanfacine** (oral): Alpha-2 Adrenergic Receptor Agonists.", "S32"),
        ("**Aripiprazole**, risperidone (oral): Dopamine Receptor-Targeted Antipsychotics.", "S34"),
        ("Tetrabenazine, deutetrabenazine, valbenazine (oral): Vesicular Monoamine Transporter Type 2 Inhibitors.", "S36"),
    ],
    "moa": [
        ("Alpha-2 agonists reduce central sympathetic outflow and modulate prefrontal networks.", "S32"),
        ("Antipsychotics: partial dopamine agonism or dopamine receptor antagonism, with serotonin effects.", "S34"),
        ("VMAT2 inhibitors reduce monoamine storage and presynaptic dopamine release.", "S36"),
    ],
    "indications": [
        ("Alpha-2 agonist: tic disorders, especially with attention-deficit/hyperactivity disorder or hyperarousal.", "S32"),
        ("Antipsychotic: moderate to severe tic disorders when benefits justify risk.", "S34"),
        ("VMAT2 inhibitor: selected specialist off-label treatment of severe tics.", "S36"),
    ],
    "adverse": [
        ("Alpha-2 agonist: sedation, hypotension, bradycardia, dry mouth.", "S33"),
        ("Antipsychotic: akathisia or movement effects, weight and metabolic effects, sedation. Prolactin elevation varies.", "S35"),
        ("VMAT2 inhibitor: depression, akathisia, parkinsonism, sedation, cardiac effects.", "S37"),
    ],
    "interactions": [
        ("Alpha-2 agonist: other central depressants and blood-pressure-lowering medications.", "S33"),
        ("Antipsychotic: other dopamine blockers; metabolism interactions.", "S35"),
        ("VMAT2 inhibitor: monoamine oxidase inhibitors, dopamine blockers, metabolism interactions.", "S37"),
    ],
    "monitoring": [
        ("Antipsychotic: use the lowest effective exposure and monitor movement, metabolic, prolactin, mood, and impulse-control effects.", "S35"),
    ],
    "pearls": [
        ("Medication is considered for functional impairment, pain, injury, school or work disruption, and social consequences.", "S31"),
        ("Comprehensive Behavioral Intervention for Tics (CBIT) is preferred initially when available.", "S31"),
        ("Also look for attention-deficit/hyperactivity disorder, obsessive-compulsive symptoms, anxiety, and sleep problems.", "S31"),
        ("Tic treatment is guided by impairment and comorbidity rather than elimination of every tic.", "S59"),
        ("Tics naturally fluctuate, so apparent medication response can be misleading.", "S31"),
        ("Select therapy according to the most impairing symptoms and adverse-effect tolerance.", "S31"),
        ("Taper an alpha-2 agonist rather than stop abruptly. Benefit may be modest, but the adverse-effect burden is often lower than with dopamine-targeted therapy.", "S33"),
        ("VMAT2 inhibitors for tics: evidence and approval differ from tardive dyskinesia and Huntington chorea. Do not present them as routine first-line therapy.", "S37"),
    ],
}, hooks=[why("Why wait before praising a new tic drug? Tics wax and wane by themselves. Patients usually come in at their worst week, so the next weeks look better with or without a drug.", "S31")],
high_yield=[("Tics plus ADHD: guanfacine or clonidine.", "S32"), ("First: behavioral therapy (CBIT).", "S31"), ("Never stop clonidine suddenly: taper.", "S33")],
questions=[
    Q(M, "How do clonidine and guanfacine help tics?", "They reduce central sympathetic outflow", "They also modulate prefrontal networks (S32).",
      [("They block dopamine at its receptor", "Antipsychotics do (S34)."), ("They empty the dopamine vesicles", "VMAT2 inhibitors do (S36)."), ("They raise dopamine in the striatum", "Not the mechanism (S32)."), ("They block muscarinic receptors", "Not the mechanism (S32).")], "S32"),
    Q(V, "A 9-year-old has tics, poor attention and trouble settling. Behavioral therapy is not available. Which drug fits best first?", "Guanfacine", "Alpha-2 agonists suit tics with ADHD or hyperarousal (S32).",
      [("Risperidone", "For moderate to severe tics when benefits justify risk (S34)."), ("Tetrabenazine", "Specialist, off-label, severe tics (S36)."), ("Levodopa", "Raises dopamine (S10)."), ("Benztropine", "Not a tic drug (S20).")], "S32; S33"),
    Q(V, "A 12-year-old blinks and sniffs often. He is not bothered, his grades are good, and friends do not mention it. What is best?", "No tic drug is needed now", "Medication is guided by impairment (S31; S59).",
      [("Start aripiprazole at once", "No impairment (S31; S34)."), ("Start tetrabenazine at once", "Not routine first line (S37)."), ("Start clonidine until tics stop", "Zero tics is not the goal (S59)."), ("Start two drugs at a low dose", "No impairment (S31).")], "S31; S59"),
    Q(V, "A boy whose tics are controlled on clonidine runs out during a holiday. What is the risk of stopping suddenly?", "A rebound rise in blood pressure", "Taper rather than stop abruptly (S33; P2 L02 S32).",
      [("A permanent loss of hearing", "Not taught (S33)."), ("A severe injury to the liver", "Not taught (S33)."), ("A sudden drop in white cells", "Not taught (S33)."), ("A lasting rise in prolactin", "Antipsychotics (S35).")], "S33; P2 L02 S32"),
    Q(M, "A teenager starts risperidone in his worst week of tics, and two weeks later he is much better. Why be cautious about crediting the drug?", "Tics naturally fluctuate", "Apparent response can be misleading (S31).",
      [("Risperidone takes a full year", "Not taught (S34)."), ("Risperidone worsens all tics", "It treats them (S34)."), ("Tics always vanish at his age", "Not taught (S31)."), ("Tics are caused by the drug", "He had them before (S31).")], "S31"),
    Q(V, "A 15-year-old on aripiprazole for severe tics needs follow-up. Which set of checks fits?", "Weight, glucose, movements and mood", "Monitor movement, metabolic, prolactin, mood and impulse control (S35).",
      [("Bicarbonate, stones and eye pressure", "That is topiramate (P2 L05 S29)."), ("Neutrophils, heart muscle and bowels", "That is clozapine (P2 L04 S47)."), ("Lithium level, thyroid and calcium", "That is lithium (P2 L04 S30)."), ("Liver tests, urine color and diarrhea", "That is a COMT inhibitor (S17).")], "S35"),
])

# ------------------------------------------------------------------ 9. drug-induced movement disorders
C[TDY] = part("drug_class", ["P6.1", *ALLG], {
    "overview": [("Four syndromes from the same drugs, four different treatments. The trap is tardive dyskinesia: the drug that fixes dystonia can make it worse.", "S39")],
    "prototype": [("**Valbenazine**, deutetrabenazine (oral): Vesicular Monoamine Transporter Type 2 Inhibitors for Tardive Dyskinesia.", "S40")],
    "moa": [("Reduce vesicular monoamine storage and dopamine release.", "S40")],
    "indications": [
        ("**Tardive dyskinesia:** valbenazine or deutetrabenazine. Antimuscarinics may worsen it.", "S39; S40"),
        ("**Acute dystonia:** stop or reduce the cause; benztropine or diphenhydramine.", "S39"),
        ("**Akathisia:** adjust the cause; propranolol or other selected treatment.", "S39"),
        ("**Parkinsonism:** adjust the cause; amantadine or a selected antimuscarinic.", "S39"),
    ],
    "adverse": [
        ("Somnolence, akathisia, parkinsonism.", "S41"),
        ("Depression risk varies. Cardiac repolarization effects.", "S41"),
    ],
    "interactions": [
        ("Monoamine oxidase inhibitors; metabolism inhibitors or inducers; other dopamine-reducing therapy.", "S41"),
    ],
    "monitoring": [("Use structured movement assessment.", "S41")],
    "pearls": [("Continue or modify the causative antipsychotic according to psychiatric stability and shared decision-making.", "S41")],
}, figures=[
    {"image": "P2L06_syndromes.png", "title": "Same cause, four treatments", "src": "S39; S40; P2 L04 S42",
     "caption": "Schematic (illustrative): name the syndrome before you treat. Benztropine helps the first, but it may worsen the last.",
     "viz": {"type": "pathway", "title": "drug-induced movement disorders", "chart": True, "h": 360,
             "point": "Muscle spasm, restlessness, stiffness, or writhing: each has its own drug.",
             "nodes": [node("dys", "Acute dystonia:\nmuscle spasm", 10, 10, 140, "coral", "muscle"), node("aka", "Akathisia:\ncannot sit still", 170, 90, 140, "amber", "effect"), node("par", "Parkinsonism:\nslow and stiff", 330, 170, 140, "blue", "brain"), node("tar", "Tardive dyskinesia:\nlate, writhing", 480, 250, 150, "deep", "clock")],
             "edges": [["dys", "aka"], ["aka", "par"], ["par", "tar"]],
             "drugs": [{"label": "Benztropine", "at": "dys", "act": "up", "on": ["dys"], "more": ["tar"], "note": "Or diphenhydramine. For dystonia. It may worsen tardive dyskinesia. (S39)"},
                       {"label": "Propranolol", "at": "aka", "act": "up", "on": ["aka"], "note": "In selected patients, after adjusting the cause. (S39)"},
                       {"label": "Amantadine", "at": "par", "act": "up", "on": ["par"], "note": "Or a selected antimuscarinic, after adjusting the cause. (S39)"},
                       {"label": "Valbenazine", "at": "tar", "act": "up", "on": ["tar"], "note": "Or deutetrabenazine. (S39; S40)"}],
             "read": "Pick a drug and see which syndrome it belongs to."}},
], hooks=[mnemonic("**D**ystonia: **D**iphenhydramine. **A**kathisia: **P**ropranolol to stop the **P**acing. **T**ardive: a **T**ransporter inhibitor (VMAT2).", "S39")],
high_yield=[("Tardive dyskinesia: valbenazine, never benztropine.", "S39"), ("Neck twisted after haloperidol: benztropine or diphenhydramine.", "S39"), ("Pacing after an antipsychotic: propranolol, not more antipsychotic.", "S39")],
questions=[
    Q(V, "After 11 years of an antipsychotic, a woman’s lips smack and her tongue darts. A colleague suggests benztropine. What do you say?", "Use valbenazine; benztropine may worsen it", "Tardive dyskinesia (S39; S40).",
      [("Use benztropine; it treats all four syndromes", "It may worsen this one (S39)."), ("Use propranolol; this is akathisia", "She is not pacing (S39)."), ("Use levodopa; this is parkinsonism", "She is not slow and stiff (S6; S39)."), ("Use more antipsychotic; this is psychosis", "It is a drug effect (S39).")], "S39; S40"),
    Q(V, "Four hours after an injection of haloperidol, a young man’s neck is painfully twisted. What do you give?", "Diphenhydramine", "Benztropine or diphenhydramine for acute dystonia (S39).",
      [("Deutetrabenazine", "For tardive dyskinesia (S40)."), ("Propranolol", "For akathisia (S39)."), ("Amantadine", "For parkinsonism (S39)."), ("Haloperidol", "It is the cause (S39).")], "S39"),
    Q(V, "A man started risperidone last week. He paces, cannot sit through a meal and says he is “crawling inside.” Which treatment fits after adjusting the cause?", "Propranolol", "Akathisia (S39).",
      [("Benztropine", "For dystonia (S39)."), ("Valbenazine", "For tardive dyskinesia (S40)."), ("Levodopa", "Not a taught treatment here (S39)."), ("Deutetrabenazine", "It can cause akathisia (S41).")], "S39"),
    Q(V, "A stable patient with schizophrenia develops tardive dyskinesia. Valbenazine is added. What about the antipsychotic?", "Decide by psychiatric stability, with the patient", "Continue or modify by stability and shared decisions (S41).",
      [("Stop it today, whatever the psychiatric risk", "Not automatic (S41)."), ("Double it, since symptoms are now worse", "Not taught (S41)."), ("Keep it, and never discuss it with the patient", "Shared decision-making (S41)."), ("Replace it with a dopamine agonist", "Can worsen psychosis (S13).")], "S41"),
    Q(M, "How do you follow a patient on deutetrabenazine for tardive dyskinesia?", "With a structured movement assessment", "Use structured movement assessment (S41).",
      [("With a weekly neutrophil count", "That is clozapine (P2 L04 S47)."), ("With a monthly brain scan", "Not taught (S41)."), ("With a serum drug level", "Not taught (S41)."), ("With a lumbar puncture", "Not taught (S41).")], "S41"),
])

# ------------------------------------------------------------------ 10. MS
C[MSD] = part("drug_class", ["P6.2", *ALLG], {
    "overview": [("Ask three separate questions: is this a relapse, is the disease being modified, and which symptom hurts daily life? Each has its own drugs.", "S44; S59")],
    "prototype": [
        ("**Interferon beta** products, **glatiramer** acetate (subcutaneous, intramuscular): Injectable Disease-Modifying Therapies.", "S45"),
        ("Oral therapies: fumarates, sphingosine-1-phosphate receptor modulators, teriflunomide, cladribine.", "S47"),
        ("Monoclonal antibodies: natalizumab, anti-CD20 therapies (such as ocrelizumab), alemtuzumab.", "S47"),
    ],
    "moa": [
        ("Interferon beta alters immune signaling. Glatiramer modifies antigen-specific immune responses.", "S45"),
        ("The oral therapies have different mechanisms and monitoring.", "S47"),
    ],
    "indications": [
        ("**Acute relapse:** a short course of high-dose glucocorticoid. It speeds recovery; it does not provide long-term disease modification.", "S44"),
        ("**Disease modification:** reduce relapse and new disease activity. Risk and monitoring vary substantially.", "S44"),
        ("**Symptom control:** spasticity, fatigue, pain, bladder dysfunction, gait and function.", "S44"),
        ("Interferon beta and glatiramer: relapsing forms of multiple sclerosis.", "S45"),
        ("Ocrelizumab: also primary progressive multiple sclerosis.", "S47"),
    ],
    "adverse": [
        ("Interferon beta: flu-like symptoms and liver/blood effects.", "S46"),
        ("Glatiramer: immediate post-injection reaction, and anaphylaxis.", "S46"),
        ("Injection reactions with both.", "S46"),
        ("Antibodies: different infection, autoimmune, and infusion risks.", "S47"),
    ],
    "interactions": [("Other immune-modifying therapy increases infection burden.", "S46")],
    "monitoring": [
        ("Interferon: blood counts, liver tests, mood. Both injectables: injection reactions and disease activity.", "S46"),
        ("Infection screening and vaccination review before relevant immunosuppression.", "S48"),
        ("Blood counts and liver tests according to the medication.", "S48"),
        ("Cardiac, eye, blood-pressure, or immune monitoring for selected agents.", "S48"),
        ("Pregnancy planning and contraception requirements vary.", "S48"),
        ("Progressive multifocal leukoencephalopathy risk is especially important for selected therapies.", "S48"),
    ],
    "pearls": [("Do not apply one monitoring plan to every disease-modifying medication.", "S48")],
}, figures=[
    {"image": "P2L06_ms.png", "title": "Three questions, three kinds of drug", "src": "S43; S44; S45; S46; S47",
     "caption": "Schematic (illustrative): a relapse is treated for days, the disease is modified for years, and symptoms are treated as they appear.",
     "viz": {"type": "pathway", "title": "multiple sclerosis goals", "chart": True, "h": 330,
             "point": "A steroid shortens a relapse. It does not prevent the next one.",
             "nodes": [node("q1", "New deficit\ntoday?", 10, 10, 160, "coral", "effect"), node("a1", "Acute relapse:\nspeed recovery", 330, 10, 230, "coral", "clock"), node("q2", "Relapses\nover time?", 10, 120, 160, "blue", "clock"), node("a2", "Fewer relapses,\nless new activity", 330, 120, 230, "blue", "shield"),
                       node("q3", "Which symptom\nlimits life?", 10, 230, 160, "sage", "muscle"), node("a3", "Spasticity, fatigue,\npain, bladder", 330, 230, 230, "sage", "effect")],
             "edges": [["q1", "a1"], ["q2", "a2"], ["q3", "a3"]],
             "drugs": [{"label": "High-dose glucocorticoid", "at": "a1", "act": "up", "on": ["a1"], "note": "Short course. Speeds recovery only. (S44)"},
                       {"label": "Interferon beta", "at": "a2", "act": "up", "on": ["a2"], "note": "Flu-like symptoms. Check blood counts, liver tests, mood. (S45; S46)"},
                       {"label": "Glatiramer", "at": "a2", "act": "up", "on": ["a2"], "note": "Immediate post-injection reaction; anaphylaxis is possible. (S45; S46)"},
                       {"label": "Ocrelizumab", "at": "a2", "act": "up", "on": ["a2"], "note": "An anti-CD20 antibody, also for primary progressive disease. (S47)"},
                       {"label": "Symptom drugs", "at": "a3", "act": "up", "on": ["a3"], "note": "Chosen by the symptom. They do not change the disease. (S44)"}],
             "read": "Pick a drug: which question does it answer?"}},
], comparisons=[
    {"title": "Interferon beta or glatiramer?", "columns": ["", "Interferon beta", "Glatiramer"],
     "rows": [["Action", "Alters immune signaling", "Modifies antigen-specific immune responses"], ["After the shot", "Flu-like symptoms", "Immediate post-injection reaction"], ["Danger", "Liver and blood effects; mood", "Anaphylaxis"], ["Check", "Blood counts, liver tests, mood", "Injection sites, disease activity"]], "src": "S45; S46"},
], hooks=[why("Why keep taking a drug that does not make her feel better? Disease-modifying therapy prevents the next relapse. She will not feel it working, so say so before she stops.", "S44")],
high_yield=[("Relapse: high-dose glucocorticoid, short course.", "S44"), ("Interferon beta: flu-like, liver, blood counts, mood.", "S46"), ("Primary progressive: ocrelizumab.", "S47")],
questions=[
    Q(M, "How does glatiramer act in multiple sclerosis?", "It modifies antigen-specific immunity", "Glatiramer modifies antigen-specific immune responses (S45).",
      [("It scavenges free radicals in nerve", "That is edaravone (S52)."), ("It silences one gene’s message", "That is tofersen (S54)."), ("It relaxes muscle in spasticity", "That is symptom control (S44)."), ("It destroys cells that carry CD20", "That is ocrelizumab (S47).")], "S45"),
    Q(V, "A woman with multiple sclerosis wakes with new leg weakness. Steroids are started. She asks if this will prevent future attacks. What is the best answer?", "No, it only speeds this recovery", "Steroids do not provide long-term disease modification (S44).",
      [("Yes, one course protects her for years", "It does not (S44)."), ("Yes, if she takes a small dose daily", "Not taught (S44)."), ("No, it only treats pain and fatigue", "It treats the relapse (S44)."), ("No, it makes future attacks more likely", "Not taught (S44).")], "S44"),
    Q(V, "Hours after each weekly injection for multiple sclerosis, a man has chills, aches and fever that pass by morning. Which drug fits?", "Interferon beta", "Flu-like symptoms (S46).",
      [("Glatiramer", "An immediate reaction instead (S46)."), ("Ocrelizumab", "An infusion (S47)."), ("Teriflunomide", "An oral drug (S47)."), ("Natalizumab", "Not the taught pattern (S47).")], "S45; S46"),
    Q(V, "Which treatment has a role in primary progressive multiple sclerosis?", "Ocrelizumab", "Ocrelizumab: primary progressive disease (S47).",
      [("Glatiramer", "Relapsing forms (S45)."), ("Interferon beta", "Relapsing forms (S45)."), ("Riluzole", "Used in ALS (S50)."), ("Prednisone daily", "Relapse treatment only (S44).")], "S45; S47"),
    Q(V, "A patient on interferon beta reports feeling hopeless. Her injections are otherwise fine. What does this suggest?", "Her mood needs review as a drug effect", "Interferon monitoring includes mood (S46).",
      [("Her disease has been fully cured", "Not taught (S44)."), ("Her dose should be doubled today", "Not taught (S46)."), ("Her symptoms cannot be the drug", "Mood is monitored (S46)."), ("Her glatiramer has been mislabeled", "No reason to think so.")], "S46"),
    Q(M, "Why can one monitoring checklist not serve every multiple sclerosis drug?", "The drugs differ in mechanism and risk", "Do not apply one plan to all (S47; S48).",
      [("The drugs all share a single target", "They differ (S47)."), ("The disease never needs monitoring", "It does (S46; S48)."), ("The drugs have no serious effects", "They do (S46; S47)."), ("The tests are the same for everyone", "They vary (S48).")], "S47; S48"),
])

# ------------------------------------------------------------------ 11. ALS
C[ALS] = part("drug_class", ["P6.2", *ALLG], {
    "overview": [("Three drugs that slow, not cure. Breathing, feeding, and comfort care do just as much for the patient.", "S50; S56; S59")],
    "prototype": [
        ("**Riluzole** (oral): Glutamate-Modulating Medication.", "S50"),
        ("**Edaravone** (intravenous, oral suspension): Free-Radical Scavenger.", "S52"),
        ("**Tofersen** (intrathecal): Antisense Oligonucleotide.", "S54"),
    ],
    "moa": [
        ("Riluzole reduces glutamatergic signaling through multiple proposed mechanisms.", "S50"),
        ("Edaravone scavenges free radicals; the exact therapeutic mechanism is unknown.", "S52"),
        ("Tofersen targets superoxide dismutase 1 messenger ribonucleic acid, reducing protein production.", "S54"),
    ],
    "indications": [
        ("Riluzole and edaravone: disease-slowing treatment of amyotrophic lateral sclerosis.", "S50; S52"),
        ("Tofersen: eligible amyotrophic lateral sclerosis with a pathogenic superoxide dismutase 1 (SOD1) gene variant.", "S54"),
    ],
    "adverse": [
        ("Riluzole: nausea, weakness, liver injury. Neutropenia is uncommon.", "S51"),
        ("Edaravone: contusion, gait disturbance, headache, hypersensitivity.", "S53"),
        ("Tofersen: pain, fatigue, and increased white blood cells in cerebrospinal fluid.", "S55"),
        ("Tofersen, serious: myelitis or radiculitis, raised intracranial pressure, aseptic meningitis.", "S55"),
    ],
    "contra": [("Edaravone: sulfite hypersensitivity (oral and intravenous).", "S53")],
    "interactions": [
        ("Riluzole: smoking and metabolism interactions can change exposure.", "S51"),
        ("Edaravone and tofersen: few major pharmacokinetic or traditional metabolism interactions.", "S53; S55"),
    ],
    "monitoring": [
        ("Riluzole: monitor liver tests and clinical tolerability.", "S51"),
        ("Edaravone: monitor hypersensitivity and formulation-specific risk. Discuss treatment burden and eligible-patient evidence.", "S53"),
        ("Tofersen: requires genetic confirmation and specialist intrathecal administration.", "S55"),
    ],
    "pearls": [
        ("Amyotrophic lateral sclerosis medications slow disease in selected patients but are not curative.", "S59"),
        ("Riluzole’s benefit is modest and disease-slowing, not restorative.", "S51"),
        ("Tofersen has accelerated approval based on neurofilament reduction; clinical benefit requires confirmation.", "S55"),
        ("Respiratory care: noninvasive ventilation, secretion and cough support, advance planning.", "S56"),
        ("Nutrition and communication: swallow assessment, feeding support, communication devices.", "S56"),
        ("Symptoms and support: spasticity, sialorrhea, pseudobulbar affect, pain, caregiver and palliative support.", "S56"),
    ],
}, comparisons=[
    {"title": "The three ALS drugs", "columns": ["Drug", "Target", "Route", "Who", "Watch"],
     "rows": [["Riluzole", "Glutamate signaling", "Oral", "ALS", "Liver tests; smoking changes exposure"], ["Edaravone", "Free radicals", "Intravenous, oral suspension", "ALS", "Sulfite allergy"], ["Tofersen", "SOD1 messenger RNA", "Intrathecal", "SOD1 variant only", "Myelitis, meningitis, raised pressure"]], "src": "S50; S51; S52; S53; S54; S55"},
], hooks=[why("Why order a gene test before tofersen? It silences one gene’s message. Without the SOD1 variant, it has nothing useful to silence.", "S54; S55")],
high_yield=[("Riluzole: liver tests.", "S51"), ("Edaravone: ask about sulfite allergy.", "S53"), ("Tofersen: SOD1 variant, intrathecal.", "S54")],
questions=[
    Q(M, "Which neurotransmitter’s signaling does riluzole reduce?", "Glutamate", "Reduces glutamatergic signaling (S50).",
      [("Dopamine", "That is a VMAT2 inhibitor (S27)."), ("Acetylcholine", "That is an antimuscarinic (S20)."), ("Serotonin", "Not its action (S50)."), ("Histamine", "Not its action (S50).")], "S50"),
    Q(V, "A man with amyotrophic lateral sclerosis asks if riluzole will bring back the strength in his hands. What is the honest answer?", "No, it slows the disease modestly", "Disease-slowing, not restorative (S51).",
      [("Yes, within about two weeks", "It does not restore (S51)."), ("Yes, if he also stops smoking", "Smoking changes exposure only (S51)."), ("No, it treats only his pain", "It slows disease (S50)."), ("No, it works only by injection", "It is oral (S50).")], "S50; S51"),
    Q(V, "Which test must be back before tofersen is considered?", "A genetic test for the SOD1 variant", "Requires genetic confirmation (S54; S55).",
      [("A serum level of riluzole", "Not needed (S55)."), ("A skin test for sulfites", "That concern is edaravone (S53)."), ("A stool test for infection", "Not taught (S55)."), ("A dopamine transporter scan", "Not an ALS test (S55).")], "S54; S55"),
    Q(V, "A woman with amyotrophic lateral sclerosis gets hives from sulfites in wine. Which drug should be avoided?", "Edaravone", "Sulfite hypersensitivity (S53).",
      [("Riluzole", "Liver is the concern (S51)."), ("Tofersen", "Intrathecal risks (S55)."), ("Amantadine", "Not an ALS drug (S18)."), ("Baclofen", "Not the taught concern.")], "S53"),
    Q(M, "How does tofersen work?", "It lowers production of one protein", "It targets SOD1 messenger RNA (S54).",
      [("It blocks a glutamate receptor", "Riluzole reduces glutamate signaling (S50)."), ("It mops up free radicals", "That is edaravone (S52)."), ("It replaces lost dopamine", "That is levodopa (S10)."), ("It destroys B lymphocytes", "Anti-CD20 therapy (S47).")], "S54"),
    Q(V, "A patient on tofersen has severe headache, vomiting and new leg weakness. What is the concern?", "A serious inflammatory or pressure effect", "Myelitis, raised pressure, aseptic meningitis (S55).",
      [("A harmless effect of the injection route", "These are serious (S55)."), ("A sign that the drug is working well", "It is not (S55)."), ("A low sodium from too much water", "Not taught (S55)."), ("A sulfite allergy in the oral form", "That is edaravone (S53).")], "S55"),
])

ORDER = [BAS, LEV, DAG, EXT, AMA, FLU, HUN, TIC, TDY, MSD, ALS]
write(HERE, {"id": "L06", "title": "Movement and Neurologic Disorders", "date": "February 11, 2027"}, objs, about, C, ORDER, {
    "patient": "Walter, 73, has had Parkinson disease for eight years. He takes carbidopa-levodopa and pramipexole, stiffens an hour before each dose, writhes at the peak, and his wife has found casino receipts.",
    "suggested_questions": [
        "What are the three separate problems in Walter’s case, and which drug or timing explains each?",
        "Follow levodopa from the gut to the receptor and name every drug that acts along the way.",
        "Why is a dopamine agonist a poor first choice for a 76-year-old with memory trouble?",
        "Tell acute dystonia, akathisia, parkinsonism and tardive dyskinesia apart, and treat each one.",
        "When is a VMAT2 inhibitor contraindicated, and why?",
        "Which multiple sclerosis drugs treat a relapse, and which prevent one?",
        "Compare riluzole, edaravone and tofersen."]},
    G, TBK, audit_skip=[{"ref": "S2", "starts_with": "General Instructional", "reason": "a heading above the objectives, not a fact"}])
