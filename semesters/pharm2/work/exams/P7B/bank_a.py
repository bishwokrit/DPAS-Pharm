"""Period 7 practice quiz B (L07, opioids and substance use): 30 harder questions. Cases with two or three findings that each matter,
every option a real drug or plan. Same Q() shape as ../P7/bank_a.py."""

def Q(topic, io, kind, stem, correct, distractors, why, takeaway, disc, src):
    return {"topic": topic, "objectives": io, "sg": [], "kind": kind, "stem": stem, "correct": correct,
            "distractors": [{"text": t, "why": w} for t, w in distractors], "why_correct": why,
            "takeaway": takeaway, "discriminator": disc, "src": src}


v, m = "vignette", "mechanism"
CH, SC, BR, SE, RP, AC, PV = ("Choosing by seizure type", "Sodium-channel drugs", "Broad-spectrum drugs", "Status epilepticus & rescue", "Pregnancy & monitoring", "Acute migraine", "Migraine prevention")

v, m = "vignette", "mechanism"
RX, FM, AT, OD, OU, RW, ST, CB, PD, HR = ("Receptors & full agonists", "Fentanyl & methadone", "Tramadol & tapentadol", "Overdose & naloxone", "Opioid use disorder drugs", "Reward & relapse", "Stimulants", "Cannabinoids", "Psychedelics, dissociatives & inhalants", "Assessment & harm reduction")

BANK_A = [
    Q(RX, ["P7.1", "G6"], v, "A man takes long-acting morphine for cancer pain. A clinician adds buprenorphine “for extra relief.” An hour later he sweats, vomits and hurts more. Why?", "Buprenorphine displaced morphine and activates less",
      [("Buprenorphine sped up the removal of morphine", "It acts at the receptor."), ("Buprenorphine and morphine caused an overdose", "He is in withdrawal, not sedated."), ("Morphine blocked the effect of buprenorphine", "Buprenorphine binds more tightly."), ("Morphine turned into a toxic metabolite", "That takes kidney failure, not an hour.")],
      "Avoid a full agonist together with a partial agonist: pain relief falls and withdrawal can start.", "Never add a partial agonist to a full one.", "High affinity, half the signal.", "S25; S26; p. 596"),
    Q(RX, ["P7.1", "G5"], v, "A woman with a head injury and a falling level of alertness has severe pain. Why is morphine dangerous here?", "Slow breathing raises the pressure in her skull",
      [("Morphine thins the blood around the brain", "Not taught."), ("Morphine wakes her and hides the injury", "It sedates."), ("Morphine opens her pupils too widely", "It makes them small."), ("Morphine causes a severe loss of sodium", "That is MDMA.")],
      "Slowed breathing raises carbon dioxide, which raises the pressure in the skull.", "Head injury: opioids with great care.", "Small pupils also hide a sign.", "S10; p. 596"),
    Q(RX, ["P7.1", "G6"], v, "A dialysis patient given meperidine for three days starts to twitch and then seizes. What built up?", "Normeperidine",
      [("Naloxone", "He was given none."), ("Morphine", "Codeine becomes morphine; meperidine does not."), ("Dynorphin", "A natural opioid peptide."), ("Acetaldehyde", "That comes from alcohol.")],
      "Meperidine builds up normeperidine in kidney failure, which can cause seizures.", "Meperidine and kidneys: seizure.", "Morphine’s metabolites sedate or excite.", "S17; p. 584"),
    Q(RX, ["P7.1", "G4"], v, "Two sisters take the same codeine dose. One gets no relief. The other is hard to wake. Which difference explains both?", "How fast each one makes morphine",
      [("How fast each one empties the stomach", "Not the taught difference."), ("How many GABA receptors each has", "Not the opioid target."), ("How much naloxone each one makes", "The body makes none."), ("How well each kidney clears codeine", "Not the taught difference.")],
      "Codeine is turned into morphine by CYP2D6. Poor metabolizers get no relief; ultra-rapid metabolizers can stop breathing.", "Codeine: only as good as CYP2D6.", "Tramadol also varies with metabolism.", "p. 585"),
    Q(RX, ["P7.1", "G8"], v, "A man on hydrocodone for years has no nausea, still has small pupils, and still strains at stool. Which pattern of tolerance is this?", "Expected: pupils and bowel barely adapt",
      [("Unusual: all opioid effects adapt equally", "They do not."), ("Unusual: the bowel adapts before the pain", "The bowel barely adapts."), ("A sign that he takes a second opioid", "This is the usual pattern."), ("A sign that he has stopped the drug", "Then his pupils would be wide.")],
      "Little or no tolerance: miosis and constipation. High tolerance: pain relief, sedation and slowed breathing.", "Pupils and bowel never forget.", "So the laxative never stops.", "S18; p. 590; p. 591"),
    # fentanyl / methadone
    Q(FM, ["P7.1", "G5"], v, "A patient on oral morphine 90 mg a day moves to a fentanyl patch. Six hours later he still hurts and asks for a second patch. What do you say?", "The patch may take 24 to 48 hours to peak",
      [("The patch has failed, so add a second", "Stacking patches risks an overdose."), ("The patch works faster with a heating pad", "Heat increases absorption dangerously."), ("The patch works only in new patients", "It is for opioid-tolerant patients."), ("The patch must be cut and taped again", "Not taught, and unsafe.")],
      "A patch may take 24–48 hours to peak, so relief is late and overdose is late too.", "Slow patch: do not stack.", "He qualifies: at least 60 mg a day.", "S11; S12; p. 594"),
    Q(FM, ["P7.1", "G6"], v, "During induction of anesthesia, fentanyl is pushed quickly. The mask suddenly cannot move air, and the chest feels like wood. What is this?", "Chest-wall rigidity from fentanyl",
      [("Bronchospasm from histamine release", "The chest wall itself is stiff."), ("Acute dystonia from an antipsychotic", "He was given none."), ("Withdrawal from an unknown opioid", "Not this picture."), ("Serotonin syndrome from fentanyl", "No clonus, and it came at once.")],
      "Rapid high exposure to fentanyl can cause chest-wall rigidity.", "Fast fentanyl: stiff chest.", "Slow breathing is a second danger.", "S12"),
    Q(FM, ["P7.2", "G6"], v, "A man stable on methadone for opioid use disorder starts a new antipsychotic and faints twice. His pulse was fast and irregular. Which cause fits best?", "Two drugs that both lengthen the QT",
      [("Two drugs that both raise blood sugar", "Not the cause of these faints."), ("One drug that blocked his methadone", "That would bring withdrawal."), ("One drug that lowered his tolerance", "Not how he presents."), ("Two drugs that both lower sodium", "Not the taught link.")],
      "Methadone prolongs the QT and can cause torsades. Other cardiac-risk drugs add to it.", "Methadone plus fainting: get a tracing.", "First-generation antipsychotics also lengthen it.", "S14; S28"),
    Q(FM, ["P7.1", "G4"], v, "A clinic gives methadone once a day for opioid use disorder. A pain service gives the same drug every 8 hours. Why the difference?", "Pain relief fades before the drug leaves",
      [("Methadone for pain is a different molecule", "It is the same drug."), ("Methadone never relieves pain for long", "It does, for hours."), ("The kidney clears it faster in pain", "It is cleared by liver enzymes."), ("Withdrawal returns every eight hours", "Once a day holds withdrawal.")],
      "For pain it is dosed about every 8 hours; for opioid use disorder once daily. The long half-life still accumulates.", "Relief is short, the drug is long.", "That gap is why it accumulates.", "S13; S14; p. 597; p. 616"),
    # tramadol
    Q(AT, ["P7.1", "G6"], v, "A woman overdoses on tramadol. Naloxone wakes her a little, but she then has a convulsion. What is the best explanation?", "Tramadol acts at more than mu receptors",
      [("Naloxone made tramadol a full agonist", "It only blocks receptors."), ("She took a benzodiazepine by mistake", "That prevents seizures."), ("Her opioid tolerance was very high", "That does not cause seizures."), ("Naloxone does not enter the brain", "It does.")],
      "Tramadol also affects monoamine reuptake. It causes seizures that naloxone does not address.", "Tramadol: half opioid, half antidepressant.", "Naloxone only weakly reverses its relief.", "S15; S16; p. 600"),
    Q(AT, ["P7.1", "G3"], v, "A clinician picks tapentadol for a man on venlafaxine “because it is safer than an opioid.” Which reply is right?", "It is an opioid, and it adds serotonin risk",
      [("It is not an opioid, so it is a good choice", "It is a mu agonist."), ("It is safer, but only under age twelve", "Not taught."), ("It is an antagonist and will block his pain", "It is an agonist."), ("It is safe if he stops eating cheese", "That is about MAO inhibitors.")],
      "Atypical opioids are not safer substitutes, and serotonergic drugs interact.", "Atypical is not safe.", "Slow breathing, seizure and serotonin.", "S15; S16"),
    # overdose
    Q(OD, ["P7.2", "G6"], v, "A man gets three naloxone doses with good breathing support. His pupils are normal and he does not wake. An empty bottle of a sleep drug is nearby. What next?", "Support breathing; suspect a sedative",
      [("Keep giving naloxone every two minutes", "It does not reverse other sedatives."), ("Give naltrexone, since it lasts longer", "Not for rescue."), ("Give buprenorphine to wake him up", "It can add sedation."), ("Send him home when his color improves", "He is still unconscious.")],
      "Naloxone gives no reversal of nonopioid sedatives.", "No response: think of another sedative.", "Air treats every sedative.", "S20; S22"),
    Q(OD, ["P7.2", "G5"], v, "Four people use the same supply after a party. Who is most likely to die?", "A man released from jail yesterday",
      [("A man who uses the same dose daily", "He has kept his tolerance."), ("A man who carries naloxone with friends", "That lowers his risk."), ("A man on a stable methadone dose", "He has tolerance."), ("A man who tests his supply with others", "That lowers his risk.")],
      "Reduced tolerance after incarceration, hospitalization or detoxification sharply increases overdose risk.", "Just out: highest risk.", "Lost tolerance, same old dose.", "S20; S32"),
    Q(OD, ["P7.2", "G4"], v, "A woman overdosed on a long-acting opioid. Which antagonist lasts long enough to need fewer repeat doses?", "Nalmefene",
      [("Naloxone", "It lasts only 1 to 2 hours."), ("Methylnaltrexone", "It does not enter the brain."), ("Flumazenil", "It reverses benzodiazepines."), ("Naloxegol", "It acts in the gut only.")],
      "Nalmefene is an overdose antagonist with a half-life of 8–10 hours.", "Longer antagonist: nalmefene.", "Longer also means longer withdrawal.", "p. 601"),
    Q(OD, ["P7.1", "G3"], v, "A woman with cancer takes high-dose morphine. Laxatives have failed for two weeks. Which drug can help without bringing back her pain?", "Methylnaltrexone",
      [("Naloxone by vein", "It would reverse her pain relief."), ("Oral naltrexone", "It enters the brain."), ("Loperamide", "It worsens constipation."), ("Diphenoxylate", "It worsens constipation.")],
      "Methylnaltrexone, naloxegol and naldemedine block opioid receptors in the gut only.", "Gut-only blocker: relief stays.", "It does not cause withdrawal.", "S18; p. 602; p. 603"),
    # OUD
    Q(OU, ["P7.2", "G5"], v, "A woman takes prescribed clonazepam and has opioid use disorder. A colleague refuses to start buprenorphine “until she is off benzodiazepines.” What is the best response?", "Start it, and manage the combined risk",
      [("Agree, and wait for a full year", "Withholding it leaves her in danger."), ("Start it, and stop clonazepam today", "Sudden stopping can cause seizures."), ("Give monthly naltrexone tomorrow", "She is not opioid-free."), ("Give flumazenil and then start it", "It can cause seizures.")],
      "Do not withhold buprenorphine solely because benzodiazepines are used; manage risk.", "Untreated disorder is the bigger risk.", "Warn about sedation; give naloxone.", "S26; S32"),
    Q(OU, ["P7.2", "G4"], v, "A man last used heroin 3 hours ago. He feels well and wants buprenorphine now. What should happen?", "Wait until he is clearly in withdrawal",
      [("Give the full daily dose right now", "It would precipitate withdrawal."), ("Give monthly naltrexone right now", "It would cause severe withdrawal."), ("Give naloxone, then the full dose", "It would cause withdrawal."), ("Send him home and offer nothing", "Treatment is first-line care.")],
      "Heroin withdrawal starts within 6–10 hours. Buprenorphine given too early precipitates withdrawal.", "Feels fine: too early.", "Yawning, gooseflesh, big pupils: ready.", "S23; S26; p. 595"),
    Q(OU, ["P7.2", "G3"], v, "A woman used high-dose fentanyl for years. Buprenorphine failed twice, and she did well on methadone before. She can visit a program daily. Which drug fits best?", "Methadone",
      [("Naltrexone", "It needs full withdrawal and offers no agonist."), ("Buprenorphine", "It has failed twice."), ("Clonidine", "It eases symptoms, not craving."), ("Tramadol", "Not a treatment for this disorder.")],
      "Methadone is useful with high tolerance or prior treatment response.", "High tolerance, prior success: methadone.", "Check the QT and go slowly.", "S27; S28; S31"),
    Q(OU, ["P7.2", "G6"], v, "A newborn is irritable, cries in a high pitch and has diarrhea. The mother took methadone through pregnancy. What is the cause?", "Withdrawal from opioids after birth",
      [("An overdose of opioids in the milk", "Overdose would slow breathing."), ("An allergy to the mother’s milk", "The exposure explains it."), ("A cannabis effect on the bowel", "Not this drug."), ("A serotonin syndrome at birth", "Methadone withdrawal fits.")],
      "Neonatal abstinence syndrome: irritability, shrill crying, diarrhea or seizures.", "Exposed baby, shrill cry: withdrawal.", "The mother’s treatment still matters.", "p. 596"),
    # reward
    Q(RW, ["P7.1", "G2"], v, "A man eight months in recovery walks past the building where he used cocaine. His heart races and he craves it. What best explains this?", "A learned cue has triggered craving",
      [("Cocaine has remained in his fat for months", "Not taught."), ("Physical withdrawal has just begun", "It ended months ago."), ("His tolerance has suddenly increased", "Tolerance is lost."), ("His dopamine receptors have been blocked", "He takes no blocker.")],
      "Reward strengthens learned associations. Cue-driven craving can persist after withdrawal ends.", "Place, person, stress: relapse triggers.", "Plan for cues, not only for symptoms.", "S35; p. 610"),
    # stimulants
    Q(ST, ["P7.1", "G6"], v, "A woman at a rave drank liters of water. She is hot, confused and then seizes. Which lab result best fits?", "Low sodium",
      [("Low potassium", "That is a beta-2 agonist."), ("High ammonia", "That is valproate."), ("High calcium", "Not taught here."), ("Low platelets", "That is valproate.")],
      "MDMA causes hyponatremia, and excessive water intake makes it worse.", "MDMA plus water: low sodium.", "Heat and exertion add to it.", "S41; S42"),
    Q(ST, ["P7.1", "G6"], v, "A man with agitation from cocaine has been given lorazepam. His heart tracing now shows dangerously slowed conduction. What should be added?", "Sodium bicarbonate",
      [("More nasal naloxone", "It reverses opioids."), ("Oral methylphenidate", "Another stimulant."), ("Oral potassium", "Not the taught treatment."), ("Intravenous flumazenil", "It would reverse lorazepam: seizure.")],
      "Cocaine blocks sodium channels in the heart. Sodium bicarbonate treats that cardiotoxicity.", "Slow conduction on cocaine: bicarbonate.", "Lorazepam treated the agitation.", "S37; S38"),
    Q(ST, ["P7.1", "G6"], v, "A student stops daily methamphetamine. He sleeps 16 hours, eats a lot and says life is pointless. What matters most?", "Ask about suicidal thoughts",
      [("Give naloxone for withdrawal", "It reverses opioids."), ("Treat him for alcohol withdrawal", "That is shaking and sweating."), ("Restart methamphetamine slowly", "Not a treatment."), ("Reassure him that this is only sleep", "Low mood can be dangerous.")],
      "Stimulant withdrawal brings fatigue, sleep change and depressed mood. Screen for suicidal ideation.", "The crash is a mood danger.", "Opioid withdrawal is diarrhea and gooseflesh.", "S40; S55"),
    Q(ST, ["P7.1", "G6"], v, "A woman wakes at a friend’s home with no memory after one clear, tasteless drink. She was very sleepy. Which drug fits best?", "GHB",
      [("MDMA", "It stimulates."), ("Cocaine", "It stimulates."), ("Psilocybin", "It alters perception."), ("Mescaline", "It alters perception.")],
      "GHB causes sleepiness and amnesia and is colorless, so it is used in drug-facilitated assault.", "Clear drink, lost memory: GHB.", "Its medical form treats narcolepsy.", "p. 617"),
    # cannabinoids
    Q(CB, ["P7.1", "G7"], v, "A child on valproate for Lennox-Gastaut syndrome starts cannabidiol. Which test do you follow most closely?", "Liver tests",
      [("Heart tracing", "That is methadone."), ("Serum sodium", "That is oxcarbazepine or MDMA."), ("Eye pressure", "That is topiramate."), ("Blood counts", "Not the taught monitor for this pair.")],
      "Cannabidiol can injure the liver, more so with valproate.", "Cannabidiol plus valproate: liver.", "Cannabidiol plus clobazam: sleepiness.", "S47; S48"),
    Q(CB, ["P7.1", "G3"], v, "A man with AIDS keeps losing weight and has no appetite. He asks for “any cannabinoid.” Which one fits, and why?", "Dronabinol, since it activates the receptor",
      [("Cannabidiol, since it activates the receptor", "It does not."), ("Cannabidiol, since it raises appetite", "It reduces appetite."), ("Nabilone, since it lowers appetite", "Not its effect."), ("Phencyclidine, since it blocks NMDA", "It has no therapeutic use.")],
      "Dronabinol is used for AIDS-related anorexia. Cannabidiol lowers appetite.", "Appetite: dronabinol.", "Warn about dizziness and driving.", "S45; S46; S48"),
    # psychedelics
    Q(PD, ["P7.1", "G6"], v, "A man fights four officers, feels no pain from a broken wrist, and his eyes jerk up and down. What is the best first treatment?", "Sedation with close monitoring",
      [("A quiet room and calm talk alone", "That fits a psychedelic trip."), ("Repeated doses of nasal naloxone", "He is not breathing slowly."), ("A slow taper of the same drug", "Not a treatment."), ("Water and a cool walk outside", "He could be injured further.")],
      "This is phencyclidine. Severe agitation may require sedation and medical monitoring. Look for injuries.", "Violent with nystagmus: PCP.", "Panic in a colorful world: psilocybin.", "S51; S52"),
    Q(PD, ["P7.1", "G6"], v, "A 20-year-old took mushrooms. She sees the walls breathe and is terrified. Her temperature and breathing are normal. What is the best care?", "A quiet room and reassurance",
      [("Naloxone every two to three minutes", "Not an opioid."), ("Sodium bicarbonate by vein", "That is for cocaine’s heart effect."), ("Physical restraint in a bright room", "It increases panic."), ("A second dose to even out the trip", "Not a treatment.")],
      "Psychedelics are managed with supportive care in a low-stimulation environment.", "Bad trip: lower the lights.", "Symptoms that persist need evaluation.", "S50"),
    # harm reduction / assessment
    Q(HR, ["P7.2", "G7"], v, "A confused man is brought in with an unknown pill. The team argues about which drug it was. What should be done first?", "Check breathing, temperature and glucose",
      [("Send the pill away and wait for a result", "Stabilize first."), ("Ask about housing and treatment access", "Important, but later."), ("Give buprenorphine in case it was heroin", "Wrong use and timing."), ("Offer a sterile equipment kit", "Important, but later.")],
      "Stabilize airway, breathing, circulation, temperature, glucose and seizures before naming the drug.", "Stabilize first, name it later.", "Unknown products may hold several drugs.", "S55"),
    Q(HR, ["P7.2", "G8"], v, "A clinic will give buprenorphine only to patients with three negative urine tests. Why does this policy cause harm?", "Medication is first-line care, not a reward",
      [("Urine tests cannot detect any opioid", "Not the point, and not taught."), ("Buprenorphine works only in active users", "Not true."), ("Patients who test negative never need medicine", "Relapse risk remains high."), ("Buprenorphine must be given with alcohol", "Alcohol makes it dangerous.")],
      "Medication treatment is first-line care, not a reward for abstinence. It reduces mortality.", "Treat first. Abstinence can follow.", "Add naloxone and safer-use supplies.", "S32; S57"),
]
