"""Second midterm mock (Periods 1-7): 70 questions, none of them in the first one. 30 are new and need two or more periods to answer;
40 are drawn from the seven period quizzes (both the first set and the harder set), leaving out every question the first mock already uses."""
import copy
import importlib.util
import random
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location("midb_first", HERE.parent / "MID" / "bank.py")
FIRST = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(FIRST)
Q, v, m = FIRST.Q, "vignette", "mechanism"
TELL, LEVEL, HEART, MIND, ORGAN, SAME = ("Poisonings told apart", "Drug levels & enzymes", "Heart, pressure & salt", "Mood & behavior changes",
                                         "Kidney, liver, lung & bowel", "Shared mechanisms")

BANK_CROSS = [
    # ---------------------------------------------------------------- toxidromes
    Q(TELL, ["P2.2", "P7.2"], v, "A farmer is found with pinpoint pupils, wheezing, drooling and a slow pulse. Naloxone does nothing. Which drug does he need first?", "Atropine",
      [("Flumazenil", "It reverses benzodiazepines."), ("More naloxone", "Drooling and wheezing are not an opioid picture."), ("Physostigmine", "It would raise acetylcholine even more."), ("Methadone", "It is an opioid agonist.")],
      "Small pupils plus secretions, wheeze and a slow pulse mean excess acetylcholine. Atropine blocks the muscarinic part.", "Small pupils and wet: atropine. Small pupils and dry: naloxone.", "Pralidoxime is added to free the enzyme.", "L02 S16; L07 S20"),
    Q(TELL, ["P2.2", "P7.2"], v, "A 19-year-old is agitated with wide pupils and a fast pulse. His skin is dry, and he cannot pass urine. What did he most likely take?", "Diphenhydramine",
      [("Cocaine", "It does not hold back urine or dry the skin."), ("Heroin", "Pupils would be small and breathing slow."), ("Pyridostigmine", "It causes secretions and a slow pulse."), ("Methamphetamine", "Not a drug that blocks muscarinic receptors.")],
      "Dry skin and urinary retention are the muscarinic block. Stimulants also widen pupils and speed the pulse.", "Dry and retaining: antimuscarinic.", "Fast pulse and wide pupils alone do not separate the two.", "L02 S13; S17; L03 S30; L07 S38"),
    Q(TELL, ["P3.2", "P7.2"], v, "A man in jail for one day is yawning. His nose runs, his pupils are wide, and he has gooseflesh and diarrhea. He knows where he is. What is it?", "Opioid withdrawal",
      [("Alcohol withdrawal delirium", "He is oriented."), ("Opioid overdose", "That gives small pupils and slow breathing."), ("Muscarinic poisoning", "That gives small pupils and a slow pulse."), ("Benzodiazepine overdose", "That gives sleep, not yawning and diarrhea.")],
      "Yawning, runny nose, gooseflesh, wide pupils and diarrhea with a clear mind are opioid withdrawal.", "Everything the opioid held down comes back up.", "Lost tolerance makes the next dose the dangerous one.", "L03 S37; L07 S23"),
    Q(TELL, ["P5.1", "P7.3"], v, "A woman with epilepsy had her dose raised slightly last week. Now she staggers, is confused, and her eyes flicker sideways. Which drug fits?", "Phenytoin",
      [("Levetiracetam", "Irritability is its usual clue."), ("Ethosuximide", "Not the taught cause of this triad."), ("Valproate", "Think liver, pancreas and platelets."), ("Phencyclidine", "Nystagmus, yes, but no dose was raised.")],
      "Phenytoin elimination is nonlinear, so a small rise can cause nystagmus, ataxia and confusion.", "Small step, big jump: phenytoin.", "Phencyclidine also gives nystagmus, with agitation.", "L05 S33; L07 S52"),
    Q(TELL, ["P2.2", "P3.1", "P4.1"], m, "An 80-year-old is confused, constipated and cannot pass urine. She takes amitriptyline, oxybutynin and doxylamine. What do all three do?", "Block muscarinic receptors",
      [("Block dopamine receptors", "That gives stiffness and restlessness."), ("Raise acetylcholine levels", "That would give diarrhea and drooling."), ("Open chloride channels", "That is a benzodiazepine or barbiturate."), ("Block serotonin receptors", "Not the shared cause.")],
      "Antimuscarinic effects add up across an antidepressant, a bladder drug and a nonprescription sleep aid.", "Add up the whole list, nonprescription too.", "Nortriptyline carries less of this burden than amitriptyline.", "L02 S15; S17; L03 S30; L04 S12"),
    Q(TELL, ["P3.1", "P4.1"], v, "A woman swallowed amitriptyline and lorazepam together. She is very drowsy. Why is flumazenil a poor choice?", "It could unmask a seizure",
      [("It could stop her breathing", "It reverses sedation."), ("It could raise the lorazepam level", "It blocks the site; it does not change the level."), ("It could reverse the amitriptyline", "It does not act on it."), ("It could cause serotonin syndrome", "It has no serotonin effect.")],
      "Tricyclics cause seizures. In a mixed overdose, flumazenil takes away the benzodiazepine’s protection.", "Mixed overdose with a seizure drug: no flumazenil.", "Arrhythmia is the other risk in mixed overdose.", "L03 S14; L04 S12"),
    # ---------------------------------------------------------------- levels and enzymes
    Q(LEVEL, ["P1.2", "P7.2"], v, "A woman is stable on methadone. A week after starting treatment for tuberculosis she is sweating, yawning and craving. What happened?", "Rifampin lowered her methadone",
      [("Isoniazid raised her methadone", "A high level would make her sleepy."), ("Ethambutol blocked her receptors", "It has no opioid effect."), ("Pyrazinamide caused gout pain", "That is joint pain, not craving."), ("Methadone cured her craving", "Her craving has returned.")],
      "Rifampin is a strong enzyme inducer, and methadone has many metabolism interactions. Her level fell: withdrawal.", "Rifampin: check every other drug.", "The same thing happens to the pill.", "L01 S47; L07 S14; S23"),
    Q(LEVEL, ["P4.2", "P5.1"], v, "A man stable on clozapine develops focal seizures. Which seizure drug adds the most risk to his white cells?", "Carbamazepine",
      [("Levetiracetam", "Its warning is mood and irritability."), ("Lacosamide", "Its warning is cardiac conduction."), ("Gabapentin", "Its warnings are sedation and swelling."), ("Topiramate", "Its warnings are stones, acidosis and the eye.")],
      "Clozapine can cause severe neutropenia. Carbamazepine can rarely cause agranulocytosis, and it also induces enzymes.", "Clozapine: no second drug that hits the marrow.", "Clozapine itself can cause seizures, so check its dose too.", "L04 S47; L05 S34"),
    Q(LEVEL, ["P1.2", "P3.2"], v, "A man on disulfiram has latent tuberculosis. He is given isoniazid, pyridoxine, albuterol, tiotropium and a nicotine patch. Which one interacts with disulfiram?", "Isoniazid",
      [("Pyridoxine", "It protects his nerves."), ("Albuterol", "Not a taught interaction."), ("Tiotropium", "Not a taught interaction."), ("Nicotine patch", "Not a taught interaction.")],
      "Disulfiram interacts with isoniazid, warfarin and phenytoin. Isoniazid and disulfiram can both injure the liver.", "Disulfiram: check isoniazid, warfarin, phenytoin.", "Alcohol in any product is still the first thing to ask about.", "L01 S45; L03 S47"),
    Q(LEVEL, ["P1.2", "P5.1"], v, "A woman takes levetiracetam, gabapentin and varenicline. Her creatinine clearance has fallen to 24. What should you do with these drugs?", "Lower the dose of all three",
      [("Lower only the levetiracetam", "The other two need it as well."), ("Lower only the gabapentin", "The other two need it as well."), ("Stop all three today", "Stopping seizure drugs suddenly risks seizures."), ("Keep all three as they are", "All three are adjusted for the kidney.")],
      "Levetiracetam, gabapentin and varenicline are each adjusted for kidney function.", "New kidney number: go down the whole list.", "Never stop a seizure drug suddenly.", "L01 S60; L05 S17; S19; S35"),
    Q(LEVEL, ["P4.2", "P5.1"], v, "A man gained 15 kg in a year. He takes olanzapine, valproate, topiramate, lamotrigine and bupropion. Which two should you suspect?", "Olanzapine and valproate",
      [("Topiramate and bupropion", "Topiramate takes weight off."), ("Lamotrigine and topiramate", "Topiramate takes weight off."), ("Olanzapine and topiramate", "Only one of these adds weight."), ("Valproate and bupropion", "Only one of these adds weight.")],
      "Olanzapine and valproate both add weight. Topiramate causes weight loss.", "Weight up: olanzapine, valproate, mirtazapine.", "Check glucose and lipids with olanzapine.", "L04 S38; L05 S25; S29"),
    # ---------------------------------------------------------------- heart, pressure, salt
    Q(HEART, ["P4.1", "P7.2"], v, "A man takes methadone for opioid use disorder. He is depressed. Which antidepressant should you avoid most?", "Citalopram",
      [("Sertraline", "Not the one singled out for the QT."), ("Mirtazapine", "Watch sedation, but not singled out for the QT."), ("Fluoxetine", "Not the one singled out for the QT."), ("Duloxetine", "Its concerns are pressure, liver and kidney.")],
      "Methadone prolongs the QT and can cause torsades. Citalopram adds its own repolarization risk.", "Methadone plus citalopram: two QT drugs.", "Count QT drugs the way you count sedatives.", "L04 S8; L07 S14"),
    Q(HEART, ["P2.1", "P2.2"], v, "An 81-year-old on metoprolol starts donepezil. Two weeks later she faints. Her pulse is 42. What is the best explanation?", "Both drugs slow the heart",
      [("Both drugs dry the mouth", "Neither blocks muscarinic receptors."), ("Both drugs raise pressure", "Neither does."), ("Donepezil blocks beta receptors", "It inhibits acetylcholinesterase."), ("Metoprolol raises acetylcholine", "It blocks beta-1 receptors.")],
      "Donepezil raises acetylcholine, which slows the pulse. Metoprolol slows it too.", "Donepezil and a beta blocker: check the pulse.", "Syncope on donepezil is a drug effect until proven otherwise.", "L02 S21; S39"),
    Q(HEART, ["P4.1", "P5.2"], v, "A woman’s blood pressure has climbed since spring. She takes venlafaxine, erenumab, folic acid, vitamin D and montelukast. Which two should you suspect?", "Venlafaxine and erenumab",
      [("Montelukast and folic acid", "Neither is taught to raise pressure."), ("Erenumab and montelukast", "Only one of these raises pressure."), ("Venlafaxine and folic acid", "Only one of these raises pressure."), ("Folic acid and vitamin D", "Not the taught pair.")],
      "Venlafaxine raises pressure through norepinephrine. Erenumab carries a hypertension warning.", "New high pressure: read the drug list first.", "Erenumab also constipates.", "L04 S10; L05 S56"),
    Q(HEART, ["P2.1", "P4.1"], v, "A man takes doxazosin for his prostate. He is given trazodone for sleep, and that night he faints on the way to the bathroom. Why?", "Both drugs drop standing pressure",
      [("Both drugs block the bladder", "Doxazosin helps urine flow."), ("Both drugs cause low sodium", "Not the taught effect."), ("Trazodone reversed doxazosin", "The effects add."), ("Doxazosin caused a seizure", "Not a taught effect.")],
      "Doxazosin causes orthostasis and first-dose syncope. Trazodone causes orthostasis too.", "Alpha blocker plus trazodone: a fall at night.", "Priapism is trazodone’s other warning.", "L02 S35; L04 S20"),
    Q(HEART, ["P4.1", "P5.1"], v, "A 74-year-old on oxcarbazepine starts sertraline. Ten days later she is confused, and her sodium is 119. What explains it?", "Both drugs lower sodium",
      [("Both drugs raise potassium", "Not a taught effect."), ("Sertraline raised her calcium", "Not a taught effect."), ("Oxcarbazepine raised her ammonia", "That is valproate."), ("She has serotonin syndrome", "There is no clonus, and the sodium explains it.")],
      "SSRIs and oxcarbazepine each cause hyponatremia. Together in an older adult the risk adds up.", "Confused on an SSRI: check sodium.", "Valproate’s confusion comes from ammonia.", "L04 S8; L05 S34; S25"),
    # ---------------------------------------------------------------- mood and behavior
    Q(MIND, ["P1.1", "P5.1"], v, "Since last month a 9-year-old has been irritable and aggressive. He takes albuterol, a steroid inhaler, montelukast and levetiracetam. Which two could be the cause?", "Montelukast and levetiracetam",
      [("Albuterol and the steroid inhaler", "Tremor and thrush are the usual effects."), ("Montelukast and albuterol", "Only one of these is a mood drug."), ("Levetiracetam and albuterol", "Only one of these is a mood drug."), ("The inhalers and levetiracetam", "Only one of these is a mood drug.")],
      "Montelukast can cause serious neuropsychiatric effects. Levetiracetam can cause irritability and aggression.", "New behavior, two suspects: ask about each start date.", "Montelukast is stopped for this. Do not stop a seizure drug suddenly.", "L01 S21; L05 S17"),
    Q(MIND, ["P1.1", "P4.1"], v, "A thin man with severe COPD takes roflumilast. He has lost weight, sleeps badly and is depressed. Which antidepressant suits him best?", "Mirtazapine",
      [("Bupropion", "It can worsen insomnia."), ("Fluoxetine", "It can worsen insomnia."), ("Venlafaxine", "It can activate and does not help appetite."), ("Tranylcypromine", "Kept for selected resistant cases.")],
      "Mirtazapine brings sleep and appetite. First ask whether roflumilast caused all three problems.", "Not sleeping, not eating: mirtazapine.", "Roflumilast itself causes weight loss, insomnia and low mood.", "L01 S25; L04 S18"),
    Q(MIND, ["P4.2", "P6.1"], v, "A man on ropinirole for Parkinson disease also takes aripiprazole. His wife finds he has lost their savings at a casino. What do you suspect?", "Either drug could be driving it",
      [("Only his age explains it", "Two of his drugs cause this."), ("He needs a higher ropinirole dose", "That would make it worse."), ("Aripiprazole always prevents this", "It can cause impulse-control symptoms."), ("Neither drug can affect gambling", "Both can.")],
      "Dopamine agonists and dopamine partial agonists can both cause impulse-control problems.", "Ask about gambling, spending, eating and sex.", "Patients rarely connect it to a drug.", "L04 S40; L06 S13"),
    Q(MIND, ["P4.1", "P6.2"], v, "A woman with Huntington disease has troublesome chorea. She is depressed, untreated, and has thought about suicide. Which drug is contraindicated now?", "Tetrabenazine",
      [("Sertraline", "It treats the depression."), ("Olanzapine", "Dopamine blockers are used when psychiatric symptoms matter."), ("Risperidone", "Same reason."), ("Mirtazapine", "It treats the depression.")],
      "Tetrabenazine empties dopamine stores and can cause depression and suicidality.", "Treat the mood before the movement.", "Deutetrabenazine has the same contraindication.", "L04 S6; L06 S28; S29"),
    Q(MIND, ["P4.2", "P7.3"], v, "A man in recovery from amphetamine use disorder has ADHD. His liver, heart and mood are normal. Which drug is the best first choice?", "Atomoxetine",
      [("Lisdexamfetamine", "It is an amphetamine."), ("Methylphenidate", "A stimulant with misuse risk."), ("Dextroamphetamine", "It is an amphetamine."), ("Modafinil", "Not a taught ADHD drug.")],
      "Atomoxetine blocks norepinephrine reuptake and is not a stimulant, so misuse risk is low.", "Misuse history: a nonstimulant.", "Its benefit is slower than a stimulant’s.", "L04 S54; S55; L07 S40"),
    # ---------------------------------------------------------------- organs
    Q(ORGAN, ["P3.2", "P6.1"], v, "A man with Parkinson disease has a creatinine clearance of 25. He wants a drug to help him stay sober. Which plan is right?", "Lower amantadine; avoid acamprosate",
      [("Lower acamprosate; avoid amantadine", "Acamprosate is contraindicated at 30 or below."), ("Keep amantadine; start acamprosate", "Both leave by the kidney."), ("Raise amantadine; avoid naltrexone", "Its dose must fall."), ("Stop amantadine today; use disulfiram", "Amantadine must be tapered.")],
      "Acamprosate is contraindicated at a clearance of 30 or less. Amantadine needs a kidney dose.", "Acamprosate: kidney. Naltrexone: liver.", "Naltrexone is the one to consider if he takes no opioids.", "L03 S45; L06 S19"),
    Q(ORGAN, ["P3.2", "P5.1"], v, "A man with cirrhosis is in alcohol withdrawal. He also needs a long-term drug for focal seizures. Which pair fits his liver best?", "Lorazepam, then levetiracetam",
      [("Diazepam, then valproate", "Both are poor choices in liver disease."), ("Chlordiazepoxide, then valproate", "Both are poor choices in liver disease."), ("Lorazepam, then valproate", "Avoid valproate in major liver disease."), ("Diazepam, then carbamazepine", "Diazepam leans on the liver; carbamazepine carries liver risk.")],
      "Lorazepam relies less on oxidative liver metabolism. Levetiracetam is adjusted for the kidney, not the liver.", "Bad liver: lorazepam and levetiracetam.", "Oxazepam is the other withdrawal choice.", "L03 S39; L05 S17; S25; S41"),
    Q(ORGAN, ["P4.2", "P7.1"], v, "A man on clozapine is sent home with oxycodone after surgery. Five days later he has had no stool, and his belly is swollen and tender. What now?", "Send him for urgent evaluation",
      [("Tell him to eat more bran", "A swollen, tender belly is a red flag."), ("Add benztropine for the cramps", "An antimuscarinic slows the bowel more."), ("Recheck him in one month", "This can kill within days."), ("Raise the oxycodone dose", "It slows the bowel more.")],
      "Clozapine can cause severe constipation and ileus. An opioid adds to it.", "Clozapine and constipation: take it seriously.", "Opioids need a bowel plan from day one.", "L04 S47; S48; L07 S10; S18"),
    Q(ORGAN, ["P1.1", "P6.3"], v, "A woman has asthma, diabetes and multiple sclerosis. She has a new relapse and gets high-dose methylprednisolone. What needs the closest watch this week?", "Her blood glucose",
      [("Her uric acid", "That is pyrazinamide."), ("Her color vision", "That is ethambutol."), ("Her neutrophil count", "That is clozapine."), ("Her serum sodium", "That is oxcarbazepine or an SSRI.")],
      "The same steroid class treats an asthma flare and a relapse. It raises glucose and disturbs mood and sleep.", "Steroid burst: glucose, mood, sleep, infection.", "It speeds recovery from the relapse but does not change the disease.", "L01 S15; L06 S44"),
    # ---------------------------------------------------------------- mechanisms
    Q(SAME, ["P1.2", "P7.2"], m, "What do varenicline, buprenorphine and aripiprazole have in common?", "Each one partly activates its receptor",
      [("Each one fully blocks its receptor", "That describes naltrexone."), ("Each one empties storage vesicles", "That describes tetrabenazine."), ("Each one opens a chloride channel", "That describes the GABA-A drugs."), ("Each one inhibits an enzyme", "That describes rasagiline.")],
      "A partial agonist gives some effect and keeps the full agonist off: nicotine, opioids or dopamine.", "Partial agonist: a little on, never fully on.", "Buspirone is one too, at serotonin 1A.", "L01 S59; L03 S19; L04 S39; L07 S25"),
    Q(SAME, ["P4.1", "P7.3"], m, "An overdose of cocaine can widen the QRS. What does cocaine block in the heart to cause this?", "Sodium channels",
      [("Mu opioid receptors", "Cocaine does not act there."), ("Muscarinic receptors", "That speeds the pulse; it does not widen the QRS."), ("Serotonin transporters", "It does, but that does not widen the QRS."), ("Dopamine transporters", "It does, but that gives the reward.")],
      "Cocaine blocks sodium channels as well as monoamine transporters. Sodium bicarbonate treats that cardiotoxicity.", "Wide QRS from cocaine: bicarbonate.", "Tricyclic overdose also slows cardiac conduction.", "L07 S37; S38; L04 S12"),
    Q(SAME, ["P3.1", "P5.1"], m, "Which of these calms the brain without acting on the GABA-A receptor, despite its name?", "Gabapentin",
      [("Phenobarbital", "It holds the GABA-A channel open longer."), ("Zolpidem", "It acts at the benzodiazepine site."), ("Clonazepam", "It makes the channel open more often."), ("Diazepam", "It makes the channel open more often.")],
      "Gabapentin binds the alpha-2-delta part of calcium channels, so less excitatory transmitter is released.", "Gabapentin: calcium channel, not GABA.", "It still adds to opioid sedation.", "L03 S5; S16; L05 S18; S19"),
    Q(SAME, ["P2.2", "P6.1"], m, "Which two drugs both work by slowing the breakdown of a transmitter?", "Donepezil and rasagiline",
      [("Bethanechol and ropinirole", "Both activate receptors directly."), ("Trospium and haloperidol", "Both block receptors."), ("Amphetamine and cocaine", "Both act on transporters."), ("Valbenazine and donepezil", "Valbenazine blocks vesicle loading.")],
      "Donepezil inhibits acetylcholinesterase. Rasagiline inhibits monoamine oxidase type B.", "Block the enzyme, keep the transmitter.", "Entacapone blocks an enzyme too, for levodopa.", "L02 S20; L06 S14; S16"),
    Q(SAME, ["P2.1", "P4.2"], m, "Clonidine lowers blood pressure and also helps ADHD and tics. Which action explains all of these?", "Less norepinephrine is released",
      [("Beta-1 receptors are blocked", "That is metoprolol."), ("More dopamine is released", "That is amphetamine."), ("Acetylcholine is broken down", "Not a clonidine effect."), ("Alpha-1 receptors are blocked", "That is prazosin.")],
      "Clonidine activates alpha-2 receptors, which turn down central sympathetic signaling.", "Alpha-2 is the brake on norepinephrine.", "Guanfacine works the same way.", "L02 S6; S31; L04 S58; L06 S32"),
]

PER_PERIOD = {"P1": 6, "P2": 5, "P3": 5, "P4": 6, "P5": 6, "P6": 6, "P7": 6}
_used = {q["stem"] for q in FIRST.BANK_CROSS + FIRST.BANK_DRAWN}
_rng = random.Random(1809)
BANK_DRAWN = []
for _pid, _n in PER_PERIOD.items():
    _taken = []
    for _part, _k in ((f"{_pid}B", _n // 2), (_pid, _n - _n // 2)):  # half from the harder quiz, half from the first
        _pool = [q for q in FIRST._bank(_part) if q["stem"] not in _used and q["correct"] not in {t["correct"] for t in _taken}]
        _taken += FIRST._pick(_pool, _k, _rng)
    for _q in _taken:
        _q = copy.deepcopy(_q)
        _q["topic"] = f"Period {_pid[1:]}"
        if not re.match(r"L\d\d|P2 L|p\.", _q["src"]):
            _q["src"] = f"L0{_pid[1:]} {_q['src']}"
        BANK_DRAWN.append(_q)
