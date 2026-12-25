"""Period 6 practice quiz B (L06, movement and neurologic): 30 harder questions. Cases with two or three findings that each matter,
every option a real drug or plan. Same Q() shape as ../P6/bank_a.py."""

def Q(topic, io, kind, stem, correct, distractors, why, takeaway, disc, src):
    return {"topic": topic, "objectives": io, "sg": [], "kind": kind, "stem": stem, "correct": correct,
            "distractors": [{"text": t, "why": w} for t, w in distractors], "why_correct": why,
            "takeaway": takeaway, "discriminator": disc, "src": src}


v, m = "vignette", "mechanism"
CH, SC, BR, SE, RP, AC, PV = ("Choosing by seizure type", "Sodium-channel drugs", "Broad-spectrum drugs", "Status epilepticus & rescue", "Pregnancy & monitoring", "Acute migraine", "Migraine prevention")

v, m = "vignette", "mechanism"
FO, LV, AG, EN, AD, HD, TI, DI, MS, AL = ("Foundations", "Levodopa & complications", "Dopamine agonists", "MAO-B & COMT inhibitors", "Amantadine & antimuscarinics", "Huntington disease", "Tics", "Drug-induced & other movement", "Multiple sclerosis", "ALS")

BANK_A = [
    Q(FO, ["P6.1", "G3"], v, "A 70-year-old on metoclopramide for three months is slow and stiff equally on both sides. The clinic wants to start levodopa. What should come first?", "Stop metoclopramide and wait",
      [("Start levodopa and keep metoclopramide", "It blocks the receptor levodopa needs."), ("Start benztropine for the slowness", "Its benefit is mainly tremor."), ("Start pramipexole at a low dose", "Avoid starting an agonist over 70."), ("Start valbenazine for the stiffness", "It lowers dopamine further.")],
      "Review medication causes before escalating Parkinson therapy. Drug-induced parkinsonism clears over weeks to months.", "New parkinsonism: read the drug list.", "Both sides equal: suspect a drug.", "S24; S6"),
    Q(FO, ["P6.1", "G2"], m, "Why do the drugs for Parkinson disease and for Huntington chorea pull in opposite directions?", "One needs more dopamine signal, the other less",
      [("One needs more serotonin, the other less", "Dopamine is the shared transmitter."), ("One is in the brain, the other in muscle", "Both are in the brain."), ("One is treated by surgery, the other is not", "Not the reason."), ("One needs less acetylcholine, the other more GABA", "Not the taught contrast.")],
      "Parkinson treatment raises dopamine signaling. Chorea treatment reduces dopamine storage or receptor signaling.", "Too little movement: raise. Too much: lower.", "Levodopa worsens chorea.", "S3; S27; S59"),
    # levodopa
    Q(LV, ["P6.1", "G8"], v, "A man says his levodopa “stops working at lunch.” He takes it with a large chicken meal. His morning dose works well. What do you advise first?", "Take it before the meal",
      [("Double the lunchtime dose of levodopa", "The meal is the problem."), ("Take it with even more protein than now", "Protein-rich meals alter absorption."), ("Skip the lunchtime dose on most days", "He needs it."), ("Stop carbidopa and use levodopa alone", "Less would reach the brain.")],
      "Protein-rich meals can alter levodopa absorption, so take it 30 to 60 minutes before meals.", "Levodopa: before food.", "Ask when it fails before raising the dose.", "S11; p. 519"),
    Q(LV, ["P6.1", "G6"], v, "A woman writhes one hour after each levodopa dose and is stiff before the next one. Which plan makes the first problem worse?", "Larger doses, further apart",
      [("Smaller doses, closer together", "This lowers the peak."), ("Adding amantadine to her plan", "It treats dyskinesia."), ("Lowering the levodopa at the peak", "This eases dyskinesia."), ("Changing to another formulation", "It can smooth the level.")],
      "Dyskinesia is linked to peak dopaminergic exposure. A bigger dose makes a bigger peak.", "Peak: writhing. Trough: stiffness.", "Spread the dose out.", "S22"),
    Q(LV, ["P6.1", "G5"], v, "A man with Parkinson disease is admitted for surgery. His levodopa is held for five days. He becomes rigid, hot and confused. What caused this?", "Sudden loss of his dopamine drug",
      [("A sudden excess of dopamine", "He has had none for five days."), ("A first attack of chorea", "He is rigid."), ("An allergy to the anesthetic", "The missing drug explains it."), ("Serotonin syndrome from levodopa", "Levodopa was stopped.")],
      "Avoid abrupt discontinuation. A state like neuroleptic malignant syndrome can follow sudden withdrawal of a dopamine drug.", "Never hold levodopa abruptly.", "Rigid and hot: dopamine lost or blocked.", "S11; p. 533"),
    Q(LV, ["P6.1", "G7"], v, "A 76-year-old with Parkinson disease sees children in the room. She has no fever and her tests are normal. She takes levodopa, pramipexole and trihexyphenidyl. What is the best first step?", "Simplify her drug list",
      [("Add haloperidol at night", "It blocks dopamine receptors."), ("Raise her levodopa dose", "It can worsen hallucinations."), ("Stop all three drugs today", "Never stop suddenly."), ("Add amantadine for her mind", "It causes hallucinations.")],
      "Reducing and simplifying drugs is central to managing psychosis. Reduce trihexyphenidyl and pramipexole, and keep levodopa, the most effective one.", "Psychosis: simplify first.", "If it persists: quetiapine or pimavanserin.", "S13; S21; S23"),
    # agonists
    Q(AG, ["P6.1", "G5"], v, "Which patient is the best candidate for starting pramipexole?", "A 52-year-old with a clear mind",
      [("A 78-year-old with early memory loss", "Avoid over 70 or with cognitive impairment."), ("A 60-year-old who already sees things", "It can worsen hallucinations."), ("A 55-year-old who gambles every week", "Impulse-control disorders."), ("A 49-year-old who fell asleep driving", "Sleep attacks.")],
      "Avoid initial agonist use over 70, with cognitive impairment or with hallucinations.", "Agonist: younger and clear-headed.", "Pramipexole is cleared by the kidney.", "S13; p. 524"),
    Q(AG, ["P6.1", "G4"], v, "A 58-year-old with stage 4 kidney disease needs a tablet that stimulates dopamine receptors. Which one does not depend on the kidney?", "Ropinirole",
      [("Pramipexole", "It is cleared by the kidney."), ("Amantadine", "It builds up in kidney disease, and is not an agonist."), ("Rasagiline", "It inhibits MAO-B; it is not an agonist."), ("Entacapone", "It inhibits COMT; it is not an agonist.")],
      "Ropinirole is cleared by CYP1A2. Pramipexole is cleared by the kidney, so its dose must be adjusted.", "Agonist and bad kidneys: ropinirole.", "Rotigotine is the daily skin patch.", "S12; p. 524"),
    Q(AG, ["P6.1", "G6"], v, "A man will start apomorphine rescue. Which drug should he take beforehand for nausea?", "Trimethobenzamide",
      [("Ondansetron", "Contraindicated with apomorphine."), ("Metoclopramide", "It blocks dopamine."), ("Prochlorperazine", "It blocks dopamine."), ("Granisetron", "It is a 5-HT3 antagonist: contraindicated.")],
      "Start trimethobenzamide 3 days before. All 5-HT3 antagonists are contraindicated.", "Apomorphine: trimethobenzamide.", "With levodopa, ondansetron is fine.", "S13; p. 526"),
    # enzymes
    Q(EN, ["P6.1", "G6"], v, "A man on rasagiline takes three times his dose for a week. After aged cheese and wine he has a pounding headache and a pressure of 220/120. Why?", "At high dose it is not selective",
      [("At high dose the drug blocks dopamine", "It protects dopamine."), ("At high dose the drug inhibits COMT", "A different enzyme."), ("At any dose the drug causes low pressure", "His pressure is high."), ("At high dose the drug becomes levodopa", "Not possible.")],
      "MAO-B selectivity decreases at excessive exposure, bringing hypertensive crisis risk.", "Too much MAO-B inhibitor acts like the old ones.", "Keep to the prescribed dose.", "S15"),
    Q(EN, ["P6.1", "G3"], v, "A man takes only selegiline for early Parkinson disease. A friend suggests adding entacapone for more effect. What is the problem?", "Entacapone works only with levodopa",
      [("Entacapone works only with insulin", "Not taught."), ("Entacapone blocks dopamine receptors", "It inhibits an enzyme."), ("Entacapone always damages the liver", "That is tolcapone."), ("Entacapone needs a skin patch", "It is oral.")],
      "COMT inhibitors are used only with levodopa: alone they have nothing to protect.", "No levodopa, no COMT inhibitor.", "MAO-B inhibitors can stand alone early.", "S14; S16; S17"),
    Q(EN, ["P6.1", "G8"], v, "A woman calls: her urine is orange-brown since a new Parkinson pill. She feels well, and her eyes are white. She takes entacapone. What do you say?", "This is harmless; keep taking it",
      [("Stop it now; this is bleeding", "The color is a known harmless effect."), ("Come in today for liver failure", "That worry belongs to tolcapone with symptoms."), ("Drink cranberry juice for a week", "Not a treatment."), ("Double the dose until it clears", "No reason to.")],
      "COMT inhibitors turn urine orange-brown, which is harmless.", "Orange urine, well patient: reassure.", "Yellow eyes on tolcapone: stop and test.", "S17"),
    Q(EN, ["P6.1", "G4"], v, "A man takes selegiline at bedtime and lies awake until 3 a.m. What is the best change?", "Take it at breakfast and lunch",
      [("Take it with a sleeping pill", "Fix the timing first."), ("Take twice the dose at bedtime", "It worsens insomnia."), ("Take it with dextromethorphan", "Contraindicated."), ("Take it only on alternate nights", "It still falls at night.")],
      "Selegiline metabolites can worsen insomnia, so give it at breakfast and lunch.", "Selegiline: early in the day.", "Its metabolites stimulate.", "S15; p. 525"),
    # amantadine
    Q(AD, ["P6.1", "G6"], v, "A woman with Parkinson disease has a purple net-like pattern on her legs and swollen ankles. She takes levodopa, entacapone and amantadine. Which drug did this?", "Amantadine",
      [("Levodopa", "Not a taught effect."), ("Carbidopa", "Not a taught effect."), ("Entacapone", "It colors urine."), ("Both enzyme blockers", "Not a taught effect.")],
      "Amantadine causes livedo reticularis and edema.", "Purple net: amantadine.", "Agonists cause edema without the net.", "S19"),
    Q(AD, ["P6.1", "G5"], v, "A 74-year-old man has an enlarged prostate, glaucoma and a bothersome tremor. His son asks for “the tremor pill,” benztropine. What is the best reply?", "It could confuse him",
      [("It would cure his tremor and slowness", "It mainly helps tremor."), ("It is safe since it is an old drug", "Its harms are worst in older adults."), ("It would lower his blood sugar", "Not taught."), ("It is safe if he takes it at night", "The effects remain.")],
      "Antimuscarinics also cause urinary retention, blurred vision and confusion. Avoid them in older adults.", "Old, prostate, glaucoma: no benztropine.", "Best fit: young, clear, tremor only.", "S20; S21"),
    # huntington
    Q(HD, ["P6.1", "G6"], v, "A man takes paroxetine for depression, now well controlled. He starts tetrabenazine for Huntington chorea and becomes slow and stiff. What happened?", "Paroxetine raised his tetrabenazine level",
      [("Paroxetine lowered his tetrabenazine level", "It inhibits CYP2D6."), ("Tetrabenazine cured his chorea fully", "Slowness is excess effect."), ("His depression has come back", "He is slow and stiff, not sad."), ("He has developed Wilson disease", "The drug pair explains it.")],
      "CYP2D6 inhibitors such as paroxetine raise tetrabenazine: lower the dose.", "Paroxetine plus tetrabenazine: less tetrabenazine.", "New slowness: too much drug.", "S28; p. 531"),
    Q(HD, ["P6.1", "G3"], v, "A woman with Huntington disease has chorea, paranoia and a past suicide attempt. Which choice fits her best?", "Risperidone",
      [("Tetrabenazine", "Contraindicated with suicidality."), ("Deutetrabenazine", "Contraindicated with suicidality."), ("Levodopa", "It worsens chorea."), ("Pramipexole", "Dopamine-raising drugs worsen chorea.")],
      "A dopamine receptor-blocking medication is an option when psychiatric symptoms also matter.", "Chorea plus psychosis: an antipsychotic.", "Suicidal: no tetrabenazine.", "S28; S29"),
    Q(HD, ["P6.1", "G6"], v, "A 24-year-old has new chorea, weight loss and a fast pulse. Her family has no neurologic disease. She takes an oral contraceptive. What comes next?", "Look for another cause",
      [("Start deutetrabenazine this week", "Treat the cause first."), ("Test her children for the gene", "No cause has been found yet."), ("Start levodopa for her movement", "It worsens chorea."), ("Start riluzole for her weakness", "That is for ALS.")],
      "Other causes of chorea include thyrotoxicosis, lupus and drugs such as an oral contraceptive.", "New chorea: look for a cause.", "Phenytoin and lithium can do it too.", "p. 531"),
    # tics
    Q(TI, ["P6.1", "G7"], v, "A boy’s tics halved two weeks after he started aripiprazole in his worst month. His mother wants a higher dose. What should you remember?", "Tics rise and fall by themselves",
      [("Tics never improve without a drug", "They naturally fluctuate."), ("Tics must be fully gone to succeed", "The goal is less impairment."), ("Tics improve only with a stimulant", "Not taught."), ("Tics always return at a higher dose", "Not taught.")],
      "Tics naturally fluctuate, so apparent medication response can be misleading.", "Judge a tic drug over time.", "Use the lowest effective exposure.", "S31; S35"),
    Q(TI, ["P6.1", "G5"], v, "A girl has mild tics that do not bother her at home or school. Her father asks for a pill. What is the best plan?", "Educate, watch, and offer CBIT if needed",
      [("Start risperidone at a low dose", "Kept for moderate to severe tics."), ("Start tetrabenazine off label", "Not routine first-line therapy."), ("Start clonidine to prevent worse tics", "Treat impairment, not count."), ("Start pimozide before she is a teenager", "It can disturb cardiac rhythm.")],
      "Medication is considered for impairment, pain, injury or social consequences.", "No impairment: no drug.", "First active treatment: CBIT.", "S31; S59"),
    # drug-induced
    Q(DI, ["P6.1", "G3"], v, "A woman’s hands shake when she holds a cup, as her mother’s did. Wine calms it. She has asthma. Which drug fits best?", "Primidone",
      [("Propranolol", "First choice, but not with asthma."), ("Levodopa", "For rest tremor of Parkinson disease."), ("Benztropine", "For parkinsonian tremor."), ("Valbenazine", "For tardive dyskinesia.")],
      "This is essential tremor. Propranolol is first; primidone or topiramate are the alternatives.", "Essential tremor plus asthma: primidone.", "Rest tremor is a different disease.", "p. 529"),
    Q(DI, ["P6.1", "G3"], v, "A man has a creeping discomfort in his legs each evening that eases when he walks. What should you check before giving a drug?", "His iron stores",
      [("His sodium level", "Not the taught cause."), ("His SOD1 gene", "That is ALS."), ("His thyroid antibodies", "Not the taught cause."), ("His ammonia level", "Not the taught cause.")],
      "This is restless legs syndrome: correct iron first, then a long-acting dopamine agonist or gabapentin.", "Restless legs: iron first.", "Akathisia follows an antipsychotic, all day.", "p. 533"),
    Q(DI, ["P6.1", "G3"], v, "A 19-year-old has a tremor, slurred speech and abnormal liver tests. A brown ring circles each cornea. Which treatment fits?", "Penicillamine or trientine",
      [("Levodopa with carbidopa", "It does not remove copper."), ("Tetrabenazine or a relative", "It does not remove copper."), ("High-dose glucocorticoids", "That treats an MS relapse."), ("Propranolol or primidone", "That treats essential tremor.")],
      "Wilson disease: liver plus movement signs and Kayser-Fleischer rings.", "Young, liver, movement: Wilson.", "Zinc is also used.", "p. 534"),
    Q(DI, ["P6.1", "G7"], v, "A man’s antipsychotic dose is halved because of tardive dyskinesia. Two weeks later the movements look worse. What is the best reading?", "A lower dose can unmask it at first",
      [("The lower dose caused a new disease", "It was hidden by the drug."), ("The dose should be doubled for good", "A higher dose only hides it."), ("Benztropine should be added today", "It may worsen it."), ("The movements prove he needs levodopa", "Not a treatment.")],
      "Lowering the dose often makes tardive dyskinesia look worse at first. A higher dose can hide it.", "Worse at first is expected.", "Valbenazine or deutetrabenazine treats it.", "S40; S41; p. 532"),
    # MS
    Q(MS, ["P6.2", "G3"], v, "A woman with multiple sclerosis lost vision in one eye over two days. She already takes glatiramer. What does she need now?", "A short course of high-dose glucocorticoid",
      [("A second injection of glatiramer today", "It does not treat a relapse."), ("A long course of low-dose glucocorticoid", "Relapse treatment is short and high-dose."), ("Riluzole to protect the optic nerve", "That is for ALS."), ("Nothing, since she takes glatiramer", "A relapse has its own treatment.")],
      "Relapse treatment speeds recovery. It is separate from disease modification.", "New deficit: steroid. Then review the long-term drug.", "Steroids do not modify the disease.", "S44"),
    Q(MS, ["P6.2", "G3"], v, "A man has walked worse each year without relapses: primary progressive multiple sclerosis. Which drug is taught for this form?", "Ocrelizumab",
      [("Glatiramer", "For relapsing forms."), ("Interferon beta", "For relapsing forms."), ("Edaravone", "For ALS."), ("Methylprednisolone", "For an acute relapse.")],
      "Ocrelizumab is also used for primary progressive disease.", "Primary progressive: ocrelizumab.", "Screen for infection first.", "S47; S48"),
    Q(MS, ["P6.2", "G5"], v, "A woman with relapsing multiple sclerosis has had severe depression and hepatitis. She prefers injections. Which one fits better, and why?", "Glatiramer, since it spares mood and liver",
      [("Interferon beta, since it spares the liver", "It has liver effects."), ("Interferon beta, since it lifts mood", "Mood must be monitored."), ("Glatiramer, since it never causes reactions", "It can cause anaphylaxis."), ("Tofersen, since it is given once", "That is for ALS.")],
      "Interferon beta needs blood counts, liver tests and mood checks. Glatiramer’s danger is anaphylaxis.", "Mood or liver trouble: not interferon.", "Glatiramer: watch the minutes after the shot.", "S46"),
    # ALS
    Q(AL, ["P6.2", "G5"], v, "A man with ALS reacts badly to sulfites. He already takes riluzole. Which added drug is the problem?", "Edaravone",
      [("Tofersen", "Not a sulfite product as taught."), ("Baclofen", "Not the taught problem."), ("Riluzole", "He tolerates it."), ("Gabapentin", "Not the taught problem.")],
      "Edaravone carries sulfite hypersensitivity risk by mouth and by vein.", "Sulfite allergy: no edaravone.", "Both forms carry the risk.", "S52; S53"),
    Q(AL, ["P6.2", "G8"], v, "A man starting riluzole says, “So my hand strength will come back.” What is the most honest answer?", "It only slows the disease",
      [("It restores strength in most patients", "Its benefit is modest."), ("It cures the disease if started early", "It is not curative."), ("It works only with a gene variant", "That is tofersen."), ("It treats pain rather than the disease", "It slows the disease.")],
      "Riluzole’s benefit is modest and disease-slowing, not restorative.", "ALS drugs slow; they do not cure.", "Breathing and feeding care matter as much.", "S50; S51; S59"),
    Q(AL, ["P6.2", "G6"], v, "A week after an intrathecal dose for SOD1 ALS, a man has a severe headache, a stiff neck and blurred vision. What should you suspect?", "Aseptic meningitis",
      [("A migraine that needs a triptan", "The drug explains it."), ("A flu-like reaction to interferon", "He does not take it."), ("Liver failure from riluzole", "That is not this picture."), ("A sulfite reaction to edaravone", "He got an intrathecal drug.")],
      "Tofersen can cause raised intracranial pressure, aseptic meningitis, myelitis or radiculitis.", "Tofersen: spine and brain lining.", "Report headache, weakness or numbness.", "S55"),
]
