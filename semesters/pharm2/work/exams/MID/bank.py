"""Midterm mock (Periods 1-7): 70 questions. 30 are new and need two or more periods to answer (the point of a cumulative exam);
40 are drawn from the seven period quizzes, spread across each quiz's topics. The questions are copied, so the quizzes stay as they are."""
import copy
import importlib.util
import random
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
PER_PERIOD = {"P1": 5, "P2": 5, "P3": 5, "P4": 5, "P5": 6, "P6": 7, "P7": 7}


def Q(topic, io, kind, stem, correct, distractors, why, takeaway, disc, src):
    return {"topic": topic, "objectives": io, "sg": [], "kind": kind, "stem": stem, "correct": correct,
            "distractors": [{"text": t, "why": w} for t, w in distractors], "why_correct": why,
            "takeaway": takeaway, "discriminator": disc, "src": src}


v, m = "vignette", "mechanism"
AIR, SER, SED, STOP, MOVE, PICK, MECH = ("Airway & lung across periods", "Serotonin & MAO inhibitors", "Sedation & breathing", "Seizure risk & stopping drugs",
                                         "Movement side effects", "One drug, two problems", "Mechanisms compared")

BANK_CROSS = [
    # ---------------------------------------------------------------- airway
    Q(AIR, ["P2.1", "P5.2"], v, "A 26-year-old with asthma has migraine ten days a month. She is overweight and uses reliable contraception. Which preventive drug fits best?", "Topiramate",
      [("Propranolol", "It blocks beta-2 receptors: bronchospasm."), ("Valproate", "It adds weight and carries major fetal risk."), ("Amitriptyline", "It can add weight."), ("Nadolol", "It blocks beta-2 receptors too.")],
      "Topiramate prevents migraine and brings weight loss. Nonselective beta blockers can cause bronchospasm.", "Asthma and migraine: not propranolol.", "Topiramate takes weight off; valproate adds it.", "L02 S40; S41; L05 S28; S29; S59"),
    Q(AIR, ["P1.1", "P5.1"], v, "A man takes theophylline for COPD and quits smoking on his own. Three weeks later he vomits and has a seizure. What happened?", "His theophylline level rose",
      [("His theophylline level fell", "Smoking lowers the level; quitting raises it."), ("He is in nicotine withdrawal", "That does not cause a seizure."), ("He has a new form of epilepsy", "The drug explains the seizure."), ("He is allergic to theophylline", "This is toxicity, not allergy.")],
      "Tobacco smoke increases theophylline clearance. Quitting raises the level, and toxicity brings arrhythmia and seizure.", "Quit smoking: theophylline and clozapine rise.", "Smoke speeds clearance; quitting removes that.", "L01 S27; L04 S47"),
    Q(AIR, ["P1.2", "P4.1"], v, "A 34-year-old wants help to quit smoking. She takes bupropion XL for depression. What should you avoid?", "Adding bupropion SR to her drugs",
      [("Adding a nicotine patch each day", "This is an accepted choice."), ("Adding varenicline this week", "Not contraindicated with bupropion."), ("Adding a nicotine gum for cravings", "This is an accepted choice."), ("Adding counseling to her drug plan", "Counseling helps.")],
      "The smoking-cessation product and the antidepressant are the same drug. Never give both.", "Two bupropions: seizure risk.", "Same drug, two names.", "L01 S62; L04 S16"),
    Q(AIR, ["P1.2", "P5.1"], v, "A woman takes an estrogen-containing contraceptive. She is starting rifampin for tuberculosis. Which other drug could cause the same problem with her pill?", "Carbamazepine",
      [("Levetiracetam", "It has few major interactions."), ("Gabapentin", "It is not an enzyme inducer."), ("Ethosuximide", "It has few major interactions."), ("Lacosamide", "It has a low interaction burden.")],
      "Rifampin and enzyme-inducing antiseizure drugs both speed hormone breakdown, so the pill can fail.", "Inducer plus the pill: use a backup.", "Levetiracetam does not induce.", "L01 S47; L05 S13; S35"),
    Q(AIR, ["P2.1", "P1.1"], v, "A man with COPD uses tiotropium. He now asks for oxybutynin for urinary urgency. What should you expect from the pair?", "More dry mouth and constipation",
      [("More wheezing and mucus", "Both drugs dry secretions."), ("More tremor and low potassium", "That is a beta-2 agonist."), ("More drooling and diarrhea", "That is a cholinesterase inhibitor."), ("More bruising and bleeding", "Not a taught effect.")],
      "Both block muscarinic receptors, so dry mouth, constipation and urinary retention add up.", "Count every antimuscarinic.", "Inhaled ones still count.", "L01 S17; S19; L02 S15"),
    # ---------------------------------------------------------------- serotonin / MAO
    Q(SER, ["P6.1", "P7.1"], v, "A man takes rasagiline for Parkinson disease. After a knee injury he needs a pain drug. Which one is contraindicated?", "Tramadol",
      [("Acetaminophen", "Not a taught contraindication."), ("Ibuprofen", "Not a taught contraindication."), ("Topical lidocaine", "Not a taught contraindication."), ("Ice and rest", "Not a drug.")],
      "MAO-B inhibitors are contraindicated with tramadol, meperidine and dextromethorphan. Tramadol itself adds serotonin.", "MAO inhibitor plus tramadol: never.", "The danger is serotonin syndrome.", "L06 S15; L07 S16"),
    Q(SER, ["P1.2", "P6.1"], v, "A woman on selegiline has a cough from a cold. Which product should she keep away from?", "Dextromethorphan syrup",
      [("Benzonatate capsules", "Works on stretch receptors in the airway."), ("Honey in warm water", "Not a taught risk."), ("Saline nose spray", "Not a taught risk."), ("Plain throat lozenges", "Not a taught risk.")],
      "Dextromethorphan is contraindicated with MAO inhibitors within 14 days: serotonin toxicity.", "MAO inhibitor: no “DM” cough products.", "Benzonatate numbs; dextromethorphan acts centrally.", "L01 S66; L06 S15"),
    Q(SER, ["P4.1", "P7.1"], v, "A man on sertraline took a pill at a party. He is hot, sweating and confused, with clonus in both ankles. What is happening?", "Serotonin syndrome from MDMA",
      [("Opioid overdose from heroin", "That slows breathing and shrinks pupils."), ("Muscarinic poisoning", "That gives drooling and small pupils."), ("Alcohol withdrawal delirium", "Clonus points to serotonin."), ("Acute dystonia from sertraline", "That is a sustained contraction.")],
      "MDMA releases serotonin, and the SSRI adds more. Clonus is the clue.", "Clonus: serotonin syndrome.", "Neuroleptic malignant syndrome is slow and stiff.", "L04 S22; S44; L07 S41; S42"),
    Q(SER, ["P4.1", "P7.1"], v, "A 40-year-old stopped phenelzine five days ago. He now asks to start an amphetamine for ADHD. What is the right answer?", "Wait until 14 days have passed",
      [("Start today at the full dose", "The MAO inhibitor still acts."), ("Start today at half the dose", "The dose does not fix the risk."), ("Never use a stimulant again", "It is possible after the washout."), ("Start today with an SSRI", "It adds serotonin.")],
      "Amphetamines need a 14-day washout after an MAO inhibitor: hypertensive crisis.", "MAO inhibitor: 14 days.", "The same wait covers SSRIs, tramadol and levodopa.", "L04 S14; L07 S40"),
    # ---------------------------------------------------------------- sedation
    Q(SED, ["P3.1", "P7.2"], v, "A man takes alprazolam and oxycodone. He is found blue and barely breathing. Naloxone improves his breathing, but he stays asleep. Why?", "Naloxone does not reverse alprazolam",
      [("Naloxone needs a full day to act", "It acts within minutes."), ("Naloxone makes oxycodone stronger", "It blocks the receptor."), ("Naloxone has caused a new seizure", "Not the pattern."), ("Naloxone works only when swallowed", "It is given by nose or injection.")],
      "Naloxone antagonizes opioids only. It does not reverse nonopioid sedatives.", "Awake is not the goal. Breathing is.", "Flumazenil could bring on a seizure in a chronic user.", "L03 S14; L07 S22"),
    Q(SED, ["P3.1", "P5.1"], v, "A woman has taken clonazepam every day for years. She arrives very drowsy after extra tablets. Why is flumazenil risky?", "It can bring on a seizure",
      [("It can stop her breathing", "It reverses sedation."), ("It can raise her pressure", "Not the taught danger."), ("It can harm her liver", "Not the taught danger."), ("It can block opioid relief", "That is naltrexone.")],
      "In chronic benzodiazepine use, flumazenil can precipitate withdrawal seizures.", "Daily user plus flumazenil: seizure.", "Support breathing instead.", "L03 S14"),
    Q(SED, ["P5.1", "P7.1"], v, "A man takes gabapentin for nerve pain and has kidney disease. He is given hydromorphone after surgery. Why is he at special risk?", "Both can build up and slow breathing",
      [("Both can raise his pressure", "Not the taught risk."), ("Both can cause a severe rash", "Not the taught risk."), ("Both can block pain relief", "Hydromorphone relieves pain."), ("Both can lengthen the QT", "That is methadone.")],
      "Gabapentin needs a kidney dose, hydromorphone’s metabolites build up, and together they add respiratory depression.", "Kidney failure plus two sedatives.", "Fentanyl has no important kidney-cleared metabolite.", "L05 S19; L07 S10; S17"),
    Q(SED, ["P3.2", "P7.2"], v, "A man in withdrawal shakes, sweats and has a fever. He stopped both alcohol and heroin two days ago. Which withdrawal is more likely to kill him?", "Alcohol, from seizures and delirium",
      [("Heroin, from seizures and delirium", "Opioid withdrawal is usually not fatal by itself."), ("Heroin, from slowed breathing", "That is overdose, not withdrawal."), ("Alcohol, from slowed breathing", "That is intoxication."), ("Neither, since both are only mental", "Both have physical signs.")],
      "Alcohol withdrawal can progress to seizures and delirium. Opioid withdrawal is usually not fatal by itself.", "Alcohol withdrawal: benzodiazepine now.", "Opioid withdrawal: fluids, and treat the disorder.", "L03 S37; S38; L07 S23"),
    Q(SED, ["P3.2", "P7.2"], v, "A woman wants naltrexone to help her stop drinking. She takes oxycodone each day for back pain. What do you do?", "Do not start naltrexone while she takes it",
      [("Start naltrexone at a low oral dose", "Any dose can bring on withdrawal."), ("Start the monthly injection right away", "It would precipitate withdrawal for weeks."), ("Start it and double her oxycodone", "Naltrexone blocks the opioid."), ("Start it only on the days she drinks", "She is still opioid dependent.")],
      "Naltrexone blocks opioid receptors, so it precipitates withdrawal and blocks her pain relief.", "On opioids: no naltrexone.", "Acamprosate does not touch opioid receptors.", "L03 S43; L07 S30"),
    # ---------------------------------------------------------------- seizure risk and stopping
    Q(STOP, ["P4.1", "P5.1"], v, "A 24-year-old with epilepsy is depressed. Which antidepressant is contraindicated?", "Bupropion",
      [("Sertraline", "Not contraindicated in epilepsy."), ("Mirtazapine", "Not the taught contraindication."), ("Escitalopram", "Not contraindicated in epilepsy."), ("Fluoxetine", "Not contraindicated in epilepsy.")],
      "Bupropion lowers the seizure threshold and is contraindicated in seizure disorders.", "Bupropion: no seizures, no eating disorder.", "Tricyclics also cause seizures, in overdose.", "L01 S62; L04 S16"),
    Q(STOP, ["P2.1", "P6.1"], v, "A boy with tics runs out of clonidine on a trip. That night he has a bad headache and a pressure of 190/110. What explains it?", "Rebound after a sudden stop",
      [("A worsening of his tics", "Tics do not raise pressure like this."), ("A late clonidine overdose", "That lowers pressure."), ("An allergy to clonidine", "Not the pattern."), ("A new serotonin syndrome", "Not a serotonergic drug.")],
      "Clonidine must never be stopped suddenly: rebound hypertension.", "Clonidine: taper.", "Stopping a sedative suddenly brings seizures instead.", "L02 S32; L06 S32"),
    Q(STOP, ["P5.1", "P4.1"], v, "A woman on lamotrigine for bipolar disorder starts valproate. Two weeks later a rash spreads and her lips blister. Why now?", "Valproate raised her lamotrigine level",
      [("Valproate lowered her lamotrigine level", "It inhibits the enzyme."), ("Lamotrigine raised her valproate level", "The effect runs the other way."), ("Her lithium has become toxic", "She takes none."), ("Her mood disorder caused a rash", "The drug explains it.")],
      "Valproate markedly increases lamotrigine exposure, and so the risk of serious rash.", "Valproate plus lamotrigine: start very low.", "Rash on lamotrigine: stop it.", "L04 S31; L05 S25; S27"),
    Q(STOP, ["P5.1", "P6.1"], v, "Which of these can be stopped on one day without a taper after a year of daily use?", "Montelukast",
      [("Levodopa", "Sudden stopping can cause a severe crisis."), ("Lorazepam", "Sudden stopping can cause seizures."), ("Clonidine", "Sudden stopping causes rebound hypertension."), ("Phenytoin", "Sudden stopping can cause status epilepticus.")],
      "The other four all have a taught danger when stopped suddenly.", "Taper: levodopa, sedatives, clonidine, antiseizure drugs.", "Ask what the body has adapted to.", "L02 S32; L03 S15; L05 S35; L06 S11"),
    # ---------------------------------------------------------------- movement
    Q(MOVE, ["P4.2", "P6.1"], v, "A man with schizophrenia has had chewing movements of his jaw for months. Benztropine was added and the movements are worse. What fits best?", "Stop benztropine and consider valbenazine",
      [("Double the benztropine this week", "It may worsen tardive dyskinesia."), ("Add levodopa for his parkinsonism", "He has extra movement, not too little."), ("Add propranolol for his akathisia", "He is not restless."), ("Stop his antipsychotic this very day", "Decide by psychiatric stability.")],
      "This is tardive dyskinesia: a VMAT2 inhibitor treats it, and antimuscarinics may worsen it.", "Tardive: valbenazine, not benztropine.", "Acute dystonia is the one benztropine helps.", "L04 S42; L06 S39; S40; S41"),
    Q(MOVE, ["P4.2", "P6.1"], v, "A woman with Parkinson disease becomes nauseated on levodopa. Which drug would make her movement worse?", "Metoclopramide",
      [("Extra carbidopa", "It reduces nausea and is safe."), ("Ondansetron", "Safe with levodopa."), ("Trimethobenzamide", "Used with apomorphine."), ("Taking it with food", "It may change absorption, not block dopamine.")],
      "Selected antiemetics block dopamine receptors and worsen parkinsonism.", "Parkinson disease: no dopamine blockers.", "Ondansetron is safe, except with apomorphine.", "L06 S13; S24; p. 520"),
    Q(MOVE, ["P2.2", "P6.1"], v, "An 80-year-old takes donepezil. A clinician wants to add trihexyphenidyl for a mild tremor. What is the main objection?", "The two drugs work against each other",
      [("The two drugs both raise dopamine", "Neither does."), ("The two drugs both slow the liver", "Not taught."), ("Together they cure her memory loss", "Neither cures it."), ("Together they cause a severe rash", "Not taught.")],
      "Donepezil raises acetylcholine; trihexyphenidyl blocks its receptor and brings confusion in an older adult.", "Never pair donepezil with an antimuscarinic.", "Oxybutynin is the same mistake.", "L02 S15; S21; L06 S20; S21"),
    Q(MOVE, ["P2.1", "P4.2"], v, "Three days after starting haloperidol, a man paces all night and says he cannot sit still. Which drug fits best?", "Propranolol",
      [("More haloperidol", "It makes akathisia worse."), ("Levodopa", "Not a treatment for akathisia."), ("Valbenazine", "That is for tardive dyskinesia."), ("Donepezil", "That is for Alzheimer disease.")],
      "Akathisia is treated by a dose change or a beta blocker.", "Cannot sit still: propranolol.", "It looks like agitation. More drug makes it worse.", "L04 S42; L06 S39"),
    # ---------------------------------------------------------------- one drug, two problems
    Q(PICK, ["P2.1", "P5.2"], v, "A 45-year-old has high blood pressure, a tremor and frequent migraine. Her lungs are normal. Which one drug could help all three?", "Propranolol",
      [("Topiramate", "Not taught for blood pressure."), ("Sumatriptan", "Treats attacks only; avoid in uncontrolled hypertension."), ("Prazosin", "Not taught for migraine or tremor."), ("Venlafaxine", "It can raise blood pressure.")],
      "Nonselective beta blockers treat hypertension and tremor and prevent migraine.", "Pressure, tremor, migraine: propranolol.", "With asthma the answer changes.", "L02 S40; L05 S59"),
    Q(PICK, ["P4.1", "P5.1"], v, "A 50-year-old man has bipolar disorder, focal seizures and migraine. He has a healthy liver. Which one drug treats all three?", "Valproate",
      [("Lithium", "It does not treat seizures or migraine."), ("Levetiracetam", "It can worsen mood."), ("Ethosuximide", "It treats only absence seizures."), ("Quetiapine", "Not an antiseizure drug.")],
      "Valproate treats several seizure types and bipolar disorder, and prevents migraine.", "Mood, seizure, migraine: valproate.", "In a patient who could become pregnant, avoid it.", "L04 S31; L05 S24"),
    Q(PICK, ["P4.2", "P6.1"], v, "An 8-year-old has ADHD and motor tics that bother him. His mother wants to avoid a stimulant. Which drug treats both?", "Guanfacine",
      [("Atomoxetine", "Treats ADHD, not a taught drug for tics."), ("Risperidone", "Kept for moderate to severe tics."), ("Ropinirole", "It treats Parkinson disease."), ("Benztropine", "It does not treat tics.")],
      "Alpha-2 agonists treat ADHD and tics, especially together.", "Tics plus ADHD: guanfacine or clonidine.", "Watch pulse, pressure and sleepiness.", "L04 S58; L06 S32"),
    Q(PICK, ["P2.1", "P3.1"], v, "A man has pollen allergy, an enlarged prostate and poor sleep. Which nonprescription sleep aid is the worst choice?", "Diphenhydramine",
      [("Melatonin", "It has no antimuscarinic effect."), ("Light exercise", "Not a drug."), ("A fixed bedtime", "Not a drug."), ("Less caffeine", "Not a drug.")],
      "First-generation antihistamines also block muscarinic receptors, so he may not be able to pass urine.", "Prostate: no diphenhydramine.", "Sedation comes with antimuscarinic effects.", "L02 S13; L03 S29"),
    # ---------------------------------------------------------------- mechanisms
    Q(MECH, ["P3.1", "P7.1"], m, "Which pair both calm the brain, but through two different receptors?", "Lorazepam and morphine",
      [("Lorazepam and diazepam", "Both act at the GABA-A receptor."), ("Morphine and fentanyl", "Both act at the mu receptor."), ("Cocaine and amphetamine", "Both raise monoamines."), ("Naloxone and naltrexone", "Both block opioid receptors.")],
      "Benzodiazepines strengthen GABA-A; opioids activate mu receptors. Two brakes on breathing at once.", "Different receptors, one danger.", "That is why the pair kills.", "L03 S6; S50; L07 S9; S10"),
    Q(MECH, ["P2.1", "P7.1"], m, "Which drug raises norepinephrine by reversing its transporter instead of blocking a receptor?", "Amphetamine",
      [("Propranolol", "It blocks beta receptors."), ("Prazosin", "It blocks alpha-1 receptors."), ("Clonidine", "It activates alpha-2 receptors."), ("Phentolamine", "It blocks alpha receptors.")],
      "Amphetamine reverses the monoamine transporters, so norepinephrine leaves the nerve.", "Amphetamine: transporter in reverse.", "Cocaine blocks the same transporter.", "L02 S34; S40; L07 S37; S39"),
    Q(MECH, ["P5.1", "P7.1"], m, "Which two drugs act on glutamate’s NMDA receptor by blocking it?", "Amantadine and ketamine",
      [("Gabapentin and ketamine", "Gabapentin binds a calcium channel."), ("Amantadine and psilocybin", "Psilocybin acts at serotonin 2A."), ("Riluzole and naloxone", "Naloxone blocks opioid receptors."), ("Topiramate and morphine", "Morphine activates mu receptors.")],
      "Amantadine reduces NMDA receptor signaling; ketamine blocks its channel.", "NMDA block: ketamine, phencyclidine, amantadine.", "Memantine, from Period 2, does it too.", "L06 S18; L07 S51"),
    Q(MECH, ["P1.2", "P7.1"], m, "Nicotine, morphine and cocaine are all rewarding. What do they share?", "More dopamine in the nucleus accumbens",
      [("Less dopamine in the substantia nigra", "That is Parkinson disease."), ("More acetylcholine at the skeletal muscle", "That is pyridostigmine."), ("Less serotonin in the synapse", "Not the shared path."), ("More GABA in the spinal cord", "Not the shared path.")],
      "Each one raises dopamine in the reward circuit by its own route.", "Many doors, one dopamine room.", "Varenicline works at nicotine’s own receptor.", "L01 S59; L07 S34; S35"),
]


def _bank(pid):
    spec = importlib.util.spec_from_file_location(f"mid_{pid}", HERE.parent / pid / "bank_a.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.BANK_A


def _pick(bank, n, rng):
    """Round-robin across topics so every topic of the quiz has a chance."""
    by = {}
    for q in bank:
        by.setdefault(q["topic"], []).append(q)
    for qs in by.values():
        rng.shuffle(qs)
    topics = sorted(by)
    rng.shuffle(topics)
    out = []
    while len(out) < n:
        for t in topics:
            if by[t] and len(out) < n:
                out.append(by[t].pop())
    return out


_rng = random.Random(304)
BANK_DRAWN = []
for _pid, _n in PER_PERIOD.items():
    for _q in _pick(_bank(_pid), _n, _rng):
        _q = copy.deepcopy(_q)
        _q["topic"] = f"Period {_pid[1:]}"
        if not re.match(r"L\d\d|P2 L|p\.", _q["src"]):
            _q["src"] = f"L0{_pid[1:]} {_q['src']}"
        BANK_DRAWN.append(_q)
