"""Study-guide extras for Pharmacology 2 · L04 (teaser, summary, flows, cram sheet)."""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
from names_L04 import *  # noqa: F401,F403

TEASER = "Today: one receptor or transporter for each psychiatric drug, and the danger that comes with it. Pick the right antidepressant for the patient, keep lithium in its window, tell serotonin syndrome from NMS, name four movement syndromes by the clock, and never miss clozapine’s red flags."

SUMMARY = [
    ("**Antidepressants** take a brake off the synapse: transporter (SSRI, SNRI, tricyclic, bupropion), enzyme (MAO inhibitor) or alpha-2 receptor (mirtazapine). Benefit is delayed. Screen for **bipolar disorder** and **suicide** first.", "S3; S5; S6"),
    ("**One absolute “no” each:** SSRI with an MAO inhibitor; bupropion with seizures, eating disorders or abrupt alcohol withdrawal; MAO inhibitor with tyramine or decongestants. Tricyclic overdose can be lethal.", "S8; S12; S14; S16"),
    ("**Serotonin syndrome:** rapid, clonus, diarrhea. **NMS:** slower, lead-pipe rigidity, high creatine kinase. Both: stop the drug, cool, support.", "S22; S23; S43; S44"),
    ("**Lithium** leaves through the kidneys. Thiazides, NSAIDs, ACE inhibitors, ARBs and dehydration raise it. Coarse tremor and vomiting come first; seizures and coma last.", "S28; S30"),
    ("**Antipsychotics** block type 2 dopamine receptors: benefit in the mesolimbic pathway, movement effects in the nigrostriatal, prolactin in the tuberoinfundibular. Second generation: weight, glucose, lipids.", "S33; S34; S38"),
    ("**Movement syndromes by the clock:** dystonia (hours), akathisia and parkinsonism (days to weeks), tardive dyskinesia (months to years).", "S42"),
    ("**Clozapine** is for treatment-resistant schizophrenia: neutrophil count, heart, bowels, seizures, weight.", "S46; S47; S48"),
    ("**ADHD:** stimulants work fast and need growth, pulse, pressure and diversion checks. Atomoxetine and viloxazine carry a suicide warning. Guanfacine and clonidine help tics and sleep; taper them.", "S51; S53; S55; S57; S58; S59"),
]

FLOWS = {
    PSY: [("Before the first prescription", ["Confirm the syndrome; look for medical and drug causes", "Ask about bipolar disorder, psychosis, substances", "Ask directly about suicide", "Check past response and risks", "Set the follow-up"], "S6")],
    SSR: [("SSRI or SNRI?", ["Depression or anxiety alone → SSRI", "Depression plus pain → SNRI", "High blood pressure → think twice about an SNRI", "Recheck in weeks, not days"], "S7; S9; S10")],
    TCA: [("Switching to an MAO inhibitor", ["Stop the other antidepressant", "Wait 2 weeks; 4–5 weeks for fluoxetine", "Teach the tyramine and decongestant list", "Start, and watch blood pressure"], "S14; p. 577")],
    OAD: [("Pick by what comes with the depression", ["Smoker, or sexual effects → bupropion", "Seizures or eating disorder → not bupropion", "Not sleeping or eating → mirtazapine", "Insomnia only → low-dose trazodone"], "S15; S16; S17; S19; S20")],
    ADS: [("Hot, agitated patient on a serotonergic drug", ["Look for clonus", "Stop every serotonergic drug", "Airway, fluids, active cooling, benzodiazepine", "Selected cases: serotonin antagonist"], "S22; S23")],
    BIP: [("Lithium patient feels sick", ["Vomiting, diarrhea, coarse tremor?", "Ask about new drugs, fluids, salt", "Hold lithium; check level and kidneys", "Severe: hemodialysis"], "S28; S30")],
    APS: [("Which antipsychotic?", ["Prior response first", "Obesity or diabetes → avoid olanzapine", "High prolactin → aripiprazole", "Misses pills → long-acting injection"], "S37; S38; S39; S40; p. 546; p. 547")],
    EPS: [("New movement on an antipsychotic", ["Rigid, hot, confused? NMS: stop now", "Hours: dystonia → antimuscarinic", "Days to weeks: restless or stiff → lower the dose", "Months to years: tardive → VMAT2 inhibitor"], "S42; S43")],
    CLZ: [("Clozapine visit", ["Neutrophil count done?", "Fever, chest pain, constipation?", "Missed doses or changed smoking?", "Weight, glucose, lipids, blood pressure"], "S47; S48")],
    STM: [("Stimulant visit", ["Is it working through the school or work day?", "Height, weight, appetite, sleep", "Pulse and blood pressure", "Mood, psychosis, early refills"], "S51; S53")],
    NST: [("Choosing a nonstimulant", ["Tics or poor sleep → guanfacine or clonidine", "Misuse risk → atomoxetine or viloxazine", "Check 2D6 and 1A2 interactions", "Ask about suicidal thoughts"], "S55; S57; S58")],
    SAF: [("Five boxes, every visit", ["Clinical", "Neurologic", "Metabolic", "Organ and lab", "Medication use"], "S61")],
}

CRAM = [
    ("SSRI blocks", "Serotonin transporter", "S7"),
    ("SNRI adds", "Norepinephrine: pain relief, higher pressure", "S9; S10"),
    ("SSRI in an older adult: confusion", "Hyponatremia", "S8"),
    ("SSRI with QT concern", "Citalopram", "S8"),
    ("Fewest discontinuation symptoms", "Fluoxetine (long half-life)", "S8"),
    ("Worst discontinuation in the SNRIs", "Venlafaxine", "S10"),
    ("Tricyclic overdose", "Cardiac conduction toxicity, seizure", "S12"),
    ("Least anticholinergic tricyclics", "Nortriptyline, desipramine", "S12"),
    ("MAO inhibitor + tyramine", "Hypertensive crisis", "S14"),
    ("Bupropion: never in", "Seizures, bulimia, anorexia, abrupt alcohol withdrawal", "S16"),
    ("Mirtazapine", "Sleep and appetite up", "S17; S18"),
    ("Trazodone", "Orthostasis, priapism", "S20"),
    ("Serotonin syndrome sign", "Clonus", "S22"),
    ("Fever in serotonin syndrome", "Cool; antipyretics fail", "S23"),
    ("Bipolar I + antidepressant alone", "Avoid: mania", "S25"),
    ("Lithium leaves by", "Kidney", "S28"),
    ("Raises lithium", "Thiazide, NSAID, ACE inhibitor, ARB, dehydration", "S30"),
    ("Lithium labs", "Level, kidney, thyroid, calcium", "S30"),
    ("Lamotrigine fear", "Rash: stop it", "S31"),
    ("Valproate fear", "Liver, pancreas, platelets, pregnancy", "S31"),
    ("Carbamazepine", "Enzyme inducer; low sodium", "S31"),
    ("Mesolimbic block", "Fewer hallucinations", "S33"),
    ("Tuberoinfundibular block", "High prolactin", "S33"),
    ("High potency, first generation", "More movement effects", "S36"),
    ("Second generation", "Weight, glucose, lipids", "S38"),
    ("Aripiprazole", "Partial agonist; akathisia; impulse control", "S39; S40"),
    ("Acute dystonia", "Hours to days: antimuscarinic", "S42"),
    ("Akathisia", "Days to weeks: lower dose, beta blocker", "S42"),
    ("Tardive dyskinesia", "Months to years: VMAT2 inhibitor", "S42"),
    ("NMS", "Lead-pipe rigidity, heat, high creatine kinase", "S43; S44"),
    ("Clozapine blood test", "Absolute neutrophil count", "S47"),
    ("Clozapine red flags", "Fever, chest pain, constipation", "S48"),
    ("Methylphenidate", "Blocks catecholamine reuptake", "S50"),
    ("Amphetamine", "Releases catecholamines; psychosis or mania", "S52; S53"),
    ("Atomoxetine", "Suicidal ideation, liver; 2D6", "S55"),
    ("Viloxazine", "No MAO inhibitor, no 1A2 narrow drugs", "S57"),
    ("Guanfacine, clonidine", "Tics, sleep; taper", "S58; S59"),
]
