"""Authoring source for Pharmacology 2 · L03 (Period 3, Sedative-hypnotics and alcohol). Run: python3 author_L03.py
Every figure is our own drawing (./figures/P2L03_*.png); the lecture's slide pictures stay private."""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
from authoring import *  # noqa: E402,F403
from names_L03 import *  # noqa: E402,F403
import guide_L03 as G  # noqa: E402
import textbook_L03 as TBK  # noqa: E402

objs = objectives([
    ("P3.1", "Differentiate anxiolysis, sedation, hypnosis, and respiratory toxicity using GABA-related pharmacology and patient risk."),
    ("P3.2", "Compare alcohol intoxication, withdrawal, and use-disorder medication strategies with emphasis on safe monitoring."),
])

about = [
    ("Pharmacology II · Period 3, **Sedative-hypnotic and alcohol pharmacology**: what calms the brain, what stops breathing, and how to treat alcohol safely.", "S1"),
    ("Eight sections: **Sedative-Hypnotic Foundations** · **Benzodiazepines** · **Other Anxiolytic and Hypnotic Medications** · **Insomnia Treatment Logic** · **Ethanol Pharmacology** · **Alcohol Withdrawal** · **Alcohol Use Disorder Treatment** · **Integration and Safety**.", "S1; S4; S8; S16; S27; S31; S36; S41; S49"),
    ("Assigned reading: Katzung 16e, Ch. 22 (sedative-hypnotic drugs) and Ch. 23 (the alcohols).", "Syllabus"),
]

C = {}

# ------------------------------------------------------------------ 1. foundations
C[SED] = part("concept", ["P3.1", "G2"], {
    "definitions": [
        ("**Clinical Effect Is Dose and Context Dependent.** Anxiolysis: reduced anxiety without a required sleep effect.", "S3"),
        ("Sedation: calming and reduced responsiveness. Hypnosis: facilitation of sleep onset or maintenance.", "S3"),
        ("Toxicity: airway obstruction, respiratory depression, coma.", "S3"),
        ("Think of one scale of central nervous system depression: sedation, hypnosis, anesthesia and coma are different degrees of it.", "S52"),
    ],
    "how": [
        ("Gamma-aminobutyric acid (GABA) opens the GABA type A receptor. Chloride enters and the neuron quiets down.", "S5"),
        ("Benzodiazepines open the channel more **often** (frequency). Barbiturates hold it open **longer** (duration). Both usually need GABA to be present.", "S5; S52"),
        ("**The important exception:** at high exposure, a barbiturate can open the channel without any GABA. That is why it has a narrower safety margin.", "S5; S25; S52"),
        ("Benzodiazepine alone: the dose curve flattens past hypnosis. Barbiturate or ethanol: it climbs on to anesthesia, coma and death.", "S6"),
    ],
    "clinical": [
        ("**Medication, dose, co-exposures, age, liver function, and sleep-disordered breathing change risk.**", "S3"),
        ("**Sedation Is Not Analgesia.** Sedative-hypnotic effects: anxiolysis, sedation, hypnosis; amnesia may occur. There is no reliable analgesia.", "S7"),
        ("Pain control requires an analgesic strategy. Adding an opioid to a sedative (combining them) only intensifies the airway and respiratory risk.", "S7"),
    ],
    "traps": [("A flatter curve is not overdose-proof. Add an opioid or alcohol to a benzodiazepine and breathing can stop.", "S6")],
}, figures=[
    {"image": "P2L03_gaba.png", "title": "Same receptor, two ways to open it", "src": "S5; S13; S25",
     "caption": "Schematic (illustrative): GABA opens a chloride channel and quiets the neuron. Benzodiazepines open it more often, barbiturates keep it open longer, and flumazenil blocks only the benzodiazepine site.",
     "viz": {"type": "pathway", "title": "the GABA-A receptor", "h": 330,
             "point": "Flumazenil works only at the benzodiazepine site. It cannot touch a barbiturate.",
             "nodes": [node("gaba", "GABA", 10, 130, 110, "blue", "molecule"), node("rec", "GABA-A\nreceptor", 160, 130, 130, "teal", "membrane"),
                       node("freq", "Opens more\noften", 340, 30, 130, "teal", "signal"), node("dur", "Stays open\nlonger", 340, 230, 130, "coral", "signal"), node("cl", "Chloride in,\nneuron quiet", 500, 130, 130, "deep", "effect")],
             "edges": [["gaba", "rec"], ["rec", "freq"], ["rec", "dur"], ["freq", "cl"], ["dur", "cl"]],
             "drugs": [{"label": "Lorazepam", "at": "rec>freq", "more": ["freq", "cl"], "note": "A benzodiazepine: more frequent openings, and GABA must be present. (S5; S9)"},
                       {"label": "Phenobarbital", "at": "rec>dur", "more": ["dur", "cl"], "note": "A barbiturate: longer openings. High exposure can open the channel without GABA. (S5; S25)"},
                       {"label": "Flumazenil", "at": "freq", "off": ["freq"], "note": "Blocks the benzodiazepine binding site. It does not reverse barbiturates, opioids, or ethanol. (S13; S14)"}],
             "read": "Pick a drug: more often, or longer?"}},
    {"image": "P2L03_ladder.png", "title": "How far down does each drug go?", "src": "S3; S6; S52",
     "caption": "Schematic (illustrative): the steps of central nervous system depression. A benzodiazepine alone tends to level off near hypnosis; barbiturates, ethanol and combinations go further.",
     "viz": {"type": "pathway", "chart": True, "title": "steps of CNS depression", "h": 330,
             "point": "It is the combination that kills.",
             "nodes": [node("anx", "Anxiolysis", 10, 20, 170, "teal"), node("sed", "Sedation", 235, 20, 170, "teal"), node("hyp", "Hypnosis", 460, 20, 170, "blue"),
                       node("ane", "General anesthesia", 460, 220, 170, "amber"), node("com", "Coma, breathing\nstops", 160, 220, 200, "coral")],
             "edges": [["anx", "sed"], ["sed", "hyp"], ["hyp", "ane"], ["ane", "com"]],
             "drugs": [{"label": "Diazepam alone", "at": "anx", "on": ["anx", "sed", "hyp"], "note": "The curve flattens beyond hypnosis, but severe respiratory depression is still possible. (S6)"},
                       {"label": "Pentobarbital", "at": "ane", "on": ["anx", "sed", "hyp", "ane", "com"], "note": "Barbiturates and ethanol climb steadily to coma and death. (S6)"},
                       {"label": "Diazepam + opioid", "at": "com", "on": ["sed", "hyp", "com"], "note": "Combining raises the risk of airway obstruction and respiratory depression. (S6; S7)"}],
             "read": "Pick a drug and see how far it goes."}},
], comparisons=[
    {"title": "Benzodiazepine vs. barbiturate", "columns": ["", "Benzodiazepine", "Barbiturate"],
     "rows": [["Channel", "Opens more often", "Stays open longer"], ["Needs GABA?", "Yes", "Not at high exposure"], ["Alone in overdose", "Curve flattens", "Coma, respiratory arrest"], ["Reversal", "Flumazenil, selected cases", "None: supportive care"], ["Liver enzymes", "—", "Potent induction"]], "src": "S5; S6; S13; S14; S25; S26"},
], hooks=[mnemonic("**Fre**nzodiazepines raise **fre**quency; barbi**durates** raise **dura**tion.", "S5; S52"),
          why("Why give an analgesic to a sedated patient? A sedated patient can still hurt. The drug quiets the response, not the pain.", "S7")],
high_yield=[("Benzodiazepine = frequency. Barbiturate = duration, narrower safety margin.", "S52"), ("Sedative + opioid = respiratory risk.", "S6; S7")],
questions=[
    Q(M, "How do benzodiazepines and barbiturates differ at the GABA-A receptor?", "One raises frequency; the other raises duration", "Benzodiazepines: opening frequency; barbiturates: duration (S5; S52).",
      [("One blocks chloride; the other blocks sodium", "Both increase chloride entry (S5)."), ("One needs glutamate; the other needs GABA", "Neither uses glutamate (S5)."), ("One closes the channel; the other opens it", "Both favor opening (S5)."), ("One acts in the liver; the other in the brain", "Both act at the brain receptor (S5).")], "S5; S52"),
    Q(V, "A patient sedated with midazolam for a fracture reduction grimaces and pulls away. What is missing from the plan?", "An analgesic", "Sedatives give no reliable analgesia (S7).",
      [("A second sedative", "Stacks respiratory risk (S50)."), ("A dose of flumazenil", "Reverses sedation, not pain (S13)."), ("A barbiturate", "Not an analgesic (S7)."), ("An antihistamine", "Not an analgesic (S30).")], "S7"),
    Q(M, "Why can a barbiturate overdose stop breathing even when little GABA is released?", "It can open the channel directly", "High exposure can directly activate the channel (S5; S25).",
      [("It destroys the chloride channel", "It opens it (S5)."), ("It blocks opioid receptors", "That is naltrexone (S42)."), ("It blocks orexin receptors", "That is suvorexant (S23)."), ("It raises acetaldehyde", "That is disulfiram (S46).")], "S5; S25"),
    Q(V, "Four patients take the same evening dose of diazepam. Who is at the greatest risk of respiratory depression?", "A man with sleep apnea on oxycodone", "Opioids and sleep-disordered breathing raise the risk (S3; S7).",
      [("A woman who drinks two coffees a day", "Not a depressant."), ("A runner who takes daily loratadine", "Low risk here (S3)."), ("A student who takes buspirone at noon", "Minimal sedation (S20)."), ("A teacher who has mild hand tremor", "Not a taught risk (S3).")], "S3; S7"),
])

# ------------------------------------------------------------------ 2. benzodiazepines
C[BZD] = part("drug_class", ["P3.1", *ALLG], {
    "overview": [("One mechanism, many jobs. Pick the benzodiazepine by how fast it starts, how long it lasts, and what the liver can handle.", "S9; S11; S12; S39")],
    "prototype": [
        ("**Lorazepam**, alprazolam, diazepam, clonazepam (oral): Benzodiazepines for Anxiety.", "S9"),
        ("**Midazolam** (intravenous, intramuscular), **temazepam** and **triazolam** (oral): Benzodiazepines for Sleep or Procedures.", "S11"),
    ],
    "moa": [
        ("Positive allosteric modulation of gamma-aminobutyric acid type A receptors increases channel-opening frequency.", "S9"),
        ("Same mechanism for the sleep and procedure drugs: positive allosteric modulation of gamma-aminobutyric acid type A receptors.", "S11"),
    ],
    "indications": [
        ("Short-term anxiety treatment and selected panic-disorder applications.", "S9"),
        ("Selected insomnia, procedural sedation, premedication, and amnesia applications.", "S11"),
    ],
    "adverse": [
        ("Sedation, psychomotor impairment, anterograde amnesia, falls.", "S10"),
        ("Abuse, misuse, addiction, dependence, and withdrawal.", "S10"),
        ("Sleep or procedure use: next-day impairment, amnesia, falls, airway obstruction, respiratory depression and arrest.", "S12"),
    ],
    "interactions": [
        ("Respiratory and cognitive toxicity add up with opioids, ethanol, antihistamines and other central depressants.", "S10"),
        ("Around procedures: opioids, ethanol, propofol, and other central depressants.", "S12"),
    ],
    "monitoring": [
        ("Use the lowest effective exposure. Physical dependence can develop within days to weeks.", "S10"),
        ("Obstructive sleep apnea, older adults, impaired clearance: reduce exposure in all three.", "S12"),
    ],
    "pearls": [("Match half-life to purpose.", "S12")],
}, comparisons=[
    {"title": "Match the benzodiazepine to the job", "columns": ["Job", "Drugs", "Why"],
     "rows": [["Anxiety, panic (short term)", "Alprazolam, lorazepam, diazepam, clonazepam", "Oral, calming"], ["Procedure, premedication", "Midazolam (IV, IM)", "Rapid sedation and amnesia"], ["Sleep, selected", "Temazepam, triazolam", "Oral hypnotics"],
              ["Alcohol withdrawal", "Diazepam, chlordiazepoxide", "Long-acting, smooth"], ["Withdrawal with liver disease", "Lorazepam, oxazepam", "Rely less on oxidative metabolism"]], "src": "S9; S11; S38; S39"},
], hooks=[mnemonic("Liver in trouble? Choose the **LOT**: **l**orazepam, **o**xazepam, **t**emazepam.", "S39; p. 404"),
          why("Why does a patient chat through a colonoscopy and remember nothing? Benzodiazepines cause anterograde amnesia: new memories are not stored. It is useful then, and a hazard at home.", "S10; S11")],
high_yield=[("Dependence can develop within days to weeks, even at prescribed doses.", "S10; S15"), ("Procedure = midazolam, with airway monitoring.", "S11; S12")],
questions=[
    Q(V, "A patient needs brief sedation and amnesia for an endoscopy. Which drug fits best?", "Midazolam", "Procedural sedation and amnesia (S11).",
      [("Buspirone", "Takes weeks and barely sedates (S20)."), ("Ramelteon", "For sleep-onset insomnia (S21)."), ("Clonazepam", "Oral anxiety drug (S9)."), ("Flumazenil", "It reverses the effect (S13).")], "S11"),
    Q(V, "A 76-year-old on nightly temazepam falls on the way to the bathroom. She also takes an opioid for back pain. What is the most important change?", "Reduce the sedative load", "Falls and opioid interactions; reduce exposure in older adults (S12).",
      [("Add diphenhydramine at night", "More sedation and confusion (S30)."), ("Switch to a barbiturate", "Narrower safety margin (S26)."), ("Double the opioid dose", "More respiratory risk (S12)."), ("Add a second hypnotic", "Stacks the effects (S50).")], "S12"),
    Q(M, "Why is triazolam used for falling asleep but not for all-day anxiety?", "Its effect is short-lived", "Match half-life to purpose (S12; p. 403).",
      [("It does not enter the brain", "It is a hypnotic (S11)."), ("It blocks orexin receptors", "That is suvorexant (S23)."), ("It takes several weeks to work", "That is buspirone (S20)."), ("It is given only by injection", "It is oral (S11).")], "S12; p. 403"),
    Q(V, "After starting alprazolam three weeks ago, a woman feels shaky and anxious between doses. What does this suggest?", "Physical dependence is developing", "It can develop within days to weeks (S10; S15).",
      [("The drug never reached her brain", "It would not have helped."), ("She has a substance use disorder", "Dependence alone does not prove it (S15)."), ("The liver has stopped clearing it", "That would cause excess sedation (S12)."), ("Alprazolam is blocking serotonin", "It acts on GABA-A (S9).")], "S10; S15"),
    Q(M, "What does “positive allosteric modulator” mean for lorazepam?", "It strengthens GABA’s effect at another site", "It binds a separate site and increases opening frequency (S5; S9).",
      [("It replaces GABA in the same binding pocket", "It uses a different site (S5)."), ("It blocks GABA from reaching its receptor", "It enhances GABA (S9)."), ("It increases the amount of GABA that is made", "It acts at the receptor (S9)."), ("It opens the channel without any GABA", "High-dose barbiturates do that (S5).")], "S5; S9"),
])

# ------------------------------------------------------------------ 3. flumazenil and dependence
C[FLU] = part("drug_class", ["P3.1", *ALLG], {
    "overview": [("Two ways to cause withdrawal: stop a benzodiazepine suddenly, or give its antagonist.", "S14; S15")],
    "prototype": [("**Flumazenil** (intravenous): the Benzodiazepine-Site Antagonist.", "S13")],
    "moa": [("Competitively blocks the benzodiazepine binding site on gamma-aminobutyric acid type A receptors.", "S13")],
    "indications": [("Reversal of selected benzodiazepine effects.", "S13")],
    "adverse": [("Seizures, withdrawal, resedation, arrhythmia in mixed overdose.", "S14")],
    "contra": [("Use selectively: it can precipitate seizures in chronic benzodiazepine use, seizure disorders, or mixed proconvulsant overdose.", "S14")],
    "interactions": [("Does not reverse barbiturates, opioids, or ethanol.", "S14")],
    "monitoring": [
        ("**Benzodiazepine Physical Dependence** can occur during prescribed treatment.", "S15"),
        ("After sustained use, stopping suddenly is unsafe: plan an individualized taper.", "S15"),
        ("After abrupt discontinuation: anxiety, insomnia and tremor, then possibly perceptual disturbance, seizures or delirium.", "S15"),
    ],
    "pearls": [
        ("Four things raise the risk: higher exposure, longer use, a shorter half-life, previous withdrawal.", "S15"),
        ("A patient can have physical dependence without a substance use disorder: it does not establish one by itself.", "S15"),
    ],
}, comparisons=[
    {"title": "What flumazenil can and cannot reverse", "columns": ["Reverses", "Does not reverse"], "rows": [["Benzodiazepines", "Barbiturates"], ["Zolpidem, zaleplon, eszopiclone", "Opioids"], ["—", "Ethanol"]], "src": "S14; p. 408"},
], hooks=[why("Why is flumazenil risky in a long-term user? The brain has adapted to the benzodiazepine. Take it off the receptor in seconds and the result is instant withdrawal: a seizure.", "S14; S15")],
high_yield=[("Chronic benzodiazepine user + flumazenil = seizure risk.", "S14"), ("Taper; never stop suddenly after sustained use.", "S15")],
questions=[
    Q(V, "A man who has taken clonazepam daily for six years is found drowsy after extra tablets. His breathing is adequate. Why not give flumazenil?", "It could trigger a seizure", "Chronic use: flumazenil can precipitate seizures (S14).",
      [("It could deepen his sedation", "It reverses sedation (S13)."), ("It could block his opioids", "It acts at the benzodiazepine site (S13)."), ("It works only by mouth", "It is intravenous (S13)."), ("It damages the liver", "Not taught (S14).")], "S14"),
    Q(V, "After flumazenil, a patient wakes, then becomes drowsy again an hour later. What happened?", "The antagonist wore off first", "Resedation is expected (S14; p. 408).",
      [("He had an opioid overdose instead", "He woke with flumazenil (S14)."), ("Flumazenil turned into a sedative", "It is an antagonist (S13)."), ("He developed instant tolerance", "Not the reason (S14)."), ("His GABA stores were used up", "Not taught (S13).")], "S14; p. 408"),
    Q(V, "A woman on prescribed lorazepam for four months wants to stop today. What is the safest advice?", "Taper on an individual plan", "Stopping suddenly is unsafe after sustained use (S15).",
      [("Stop today and rest for a week", "Risk of seizures (S15)."), ("Stop today and take flumazenil", "It precipitates withdrawal (S14)."), ("Stop today and start buspirone", "It has no role in acute withdrawal (S20)."), ("Take it only on the worst days", "Not a safe taper (S15).")], "S15"),
    Q(M, "Which factor lowers the risk of severe benzodiazepine withdrawal?", "A longer half-life", "Shorter half-life raises the risk (S15).",
      [("A higher daily dose", "Raises the risk (S15)."), ("A longer time in use", "Raises the risk (S15)."), ("A previous withdrawal", "Raises the risk (S15)."), ("A sudden final dose", "Abrupt stops cause it (S15).")], "S15"),
])

# ------------------------------------------------------------------ 4. Z-drugs and barbiturates
C[ZBA] = part("drug_class", ["P3.1", *ALLG], {
    "overview": [("Both groups act on the GABA-A receptor. One is a short-term sleep aid; the other is an older, more dangerous class with few remaining jobs.", "S17; S25")],
    "prototype": [
        ("**Zolpidem**, zaleplon, eszopiclone (oral): Nonbenzodiazepine Hypnotics.", "S17"),
        ("**Phenobarbital**, pentobarbital, thiopental (oral, intravenous): Barbiturates.", "S25"),
    ],
    "moa": [
        ("Nonbenzodiazepine hypnotics: preferential positive allosteric modulation of selected gamma-aminobutyric acid type A receptors.", "S17"),
        ("Barbiturates prolong gamma-aminobutyric acid type A chloride-channel opening; high exposure can directly activate the channel.", "S25"),
    ],
    "indications": [
        ("Zolpidem group: short-term treatment of selected sleep-onset or sleep-maintenance insomnia.", "S17"),
        ("Barbiturates: selected seizure and anesthesia applications; limited routine insomnia or anxiety role.", "S25"),
    ],
    "adverse": [
        ("Zolpidem group: next-day impairment, dizziness, amnesia, **complex sleep behaviors**.", "S18"),
        ("Barbiturates: respiratory depression, hypotension, coma, tolerance, physical dependence.", "S26"),
    ],
    "contra": [("Discontinue and avoid rechallenge after complex sleep behaviors.", "S18")],
    "interactions": [
        ("Zolpidem group: ethanol and other central depressants add toxicity; metabolism inhibitors alter exposure.", "S18"),
        ("Barbiturates: potent enzyme induction. Opioids, ethanol, and other depressants add lethal toxicity.", "S26"),
    ],
    "monitoring": [("Use only when adequate sleep time remains.", "S18")],
    "pearls": [
        ("Barbiturates have a narrower safety margin than benzodiazepines. Overdose treatment is supportive; no flumazenil reversal.", "S26"),
        ("Subunit selectivity varies by medication.", "S18"),
    ],
}, comparisons=[
    {"title": "Zolpidem group vs. barbiturates", "columns": ["", "Zolpidem, zaleplon, eszopiclone", "Phenobarbital, pentobarbital, thiopental"],
     "rows": [["Use", "Short-term insomnia", "Selected seizures, anesthesia"], ["Signature problem", "Complex sleep behaviors", "Respiratory depression, coma"], ["Drug interactions", "Depressants, metabolism inhibitors", "Depressants; potent enzyme induction"], ["Overdose", "Flumazenil can block the effect", "Supportive only"]], "src": "S17; S18; S25; S26; p. 408"},
], hooks=[why("Why can a patient cook or drive with no memory of it? Part of the brain wakes while memory stays off. After one episode, stop the drug for good.", "S18")],
high_yield=[("Sleep-driving on zolpidem: stop it and never rechallenge.", "S18"), ("Barbiturate overdose: support breathing. No antidote.", "S26")],
questions=[
    Q(V, "A man on zolpidem finds he drove to a store overnight and remembers nothing. What should you do?", "Stop it and never restart it", "Discontinue and avoid rechallenge (S18).",
      [("Halve the dose and try again", "No rechallenge (S18)."), ("Take it earlier in the evening", "The behavior can recur (S18)."), ("Switch to eszopiclone tonight", "Same class risk (S17; S18)."), ("Add melatonin to the zolpidem", "Does not remove the risk (S18).")], "S18"),
    Q(V, "A patient is brought in comatose after a phenobarbital overdose. What is the main treatment?", "Airway and breathing support", "Treatment is supportive; no flumazenil reversal (S26).",
      [("Repeated flumazenil doses", "Does not reverse barbiturates (S14)."), ("A dose of naltrexone", "Blocks opioid receptors (S42)."), ("A dose of physostigmine", "Not a barbiturate antidote (S26)."), ("Oral buspirone, then rest", "No role (S20).")], "S26"),
    Q(M, "A patient starts phenobarbital and her other drugs lose effect over weeks. Why?", "It induces liver enzymes", "Potent enzyme induction (S26).",
      [("It blocks their absorption", "Not the mechanism (S26)."), ("It binds them in the blood", "Not taught (S26)."), ("It inhibits liver enzymes", "That would raise levels (S26)."), ("It speeds kidney filtration", "Not taught (S26).")], "S26"),
    Q(V, "A nurse on night shift wants to take zolpidem at 4 a.m. and start driving at 7 a.m. What is the problem?", "Not enough sleep time remains", "Use only when adequate sleep time remains (S18).",
      [("Zolpidem takes weeks to start", "That is buspirone (S20)."), ("Zolpidem works only at night", "It is about time asleep (S18)."), ("Zolpidem must be taken with food", "Not taught (S18)."), ("Zolpidem causes early waking", "It causes next-day impairment (S18).")], "S18"),
])

# ------------------------------------------------------------------ 5. buspirone, melatonin, orexin
C[OTH] = part("drug_class", ["P3.1", *ALLG], {
    "overview": [("Buspirone, melatonin receptor agonists, and orexin antagonists use different targets. None of them acts directly on the GABA-A receptor.", "S52; S19; S21; S23")],
    "prototype": [
        ("**Buspirone** (oral): Serotonin Type 1A Receptor Partial Agonist.", "S19"),
        ("**Ramelteon** and **tasimelteon** (oral): Melatonin Receptor Agonists.", "S21"),
        ("**Suvorexant**, lemborexant, daridorexant (oral): Dual Orexin Receptor Antagonists.", "S23"),
    ],
    "moa": [
        ("Buspirone: partial agonism at serotonin type 1A receptors with additional dopaminergic metabolite effects.", "S19"),
        ("Ramelteon, tasimelteon: activate melatonin type 1 and type 2 receptors in circadian-control pathways.", "S21"),
        ("Suvorexant group: block orexin-mediated wake signaling.", "S23"),
    ],
    "indications": [
        ("Buspirone: generalized anxiety treatment.", "S19"),
        ("Sleep-onset insomnia for ramelteon; non-24-hour sleep-wake disorder for tasimelteon.", "S21"),
        ("Suvorexant group: sleep-onset and sleep-maintenance insomnia.", "S23"),
    ],
    "adverse": [
        ("Buspirone: dizziness, nausea, headache, restlessness.", "S20"),
        ("Melatonin agonists: dizziness, somnolence, fatigue, abnormal dreams or endocrine effects.", "S22"),
        ("Orexin antagonists: somnolence, next-day impairment, sleep paralysis, abnormal dreams, complex sleep behaviors.", "S24"),
    ],
    "contra": [
        ("Buspirone: monoamine oxidase inhibitors contraindicated.", "S20"),
        ("Fluvoxamine contraindicated with ramelteon.", "S22"),
        ("Orexin antagonists: contraindicated in narcolepsy.", "S24"),
    ],
    "interactions": [
        ("Buspirone: strong metabolism inhibitors increase exposure; rifampin reduces exposure.", "S20"),
        ("Melatonin agonists: rifampin reduces exposure.", "S22"),
        ("Orexin antagonists: strong metabolism inhibitors or inducers, and other central depressants.", "S24"),
    ],
    "pk": [("Buspirone onset takes several weeks.", "S20")],
    "monitoring": [("Orexin antagonists: use only when adequate sleep time remains and assess next-day driving risk.", "S24")],
    "pearls": [
        ("Buspirone: minimal sedation, no anticonvulsant effect, and no role in acute benzodiazepine withdrawal.", "S20"),
        ("Melatonin agonists have little withdrawal or abuse liability, because they do not act directly on gamma-aminobutyric acid receptors.", "S22"),
    ],
}, figures=[
    {"image": "P2L03_sleep.png", "title": "Four different switches for sleep", "src": "S5; S17; S21; S23; S30",
     "caption": "Schematic (illustrative): sleep drugs either add to the brain’s calming and clock signals or remove a wake signal.",
     "viz": {"type": "pathway", "title": "sleep and wake signals", "h": 340,
             "point": "Orexin and histamine keep you awake. Melatonin and GABA help you sleep.",
             "nodes": [node("orx", "Orexin\nwake signal", 10, 20, 150, "coral", "signal"), node("his", "Histamine\nwake signal", 10, 100, 150, "coral", "signal"), node("mel", "Melatonin\nclock signal", 10, 180, 150, "blue", "signal"), node("gab", "GABA\ncalming signal", 10, 260, 150, "teal", "signal"),
                       node("wake", "Wakefulness", 420, 60, 180, "coral", "effect"), node("sleep", "Sleep", 420, 220, 180, "teal", "effect")],
             "edges": [["orx", "wake"], ["his", "wake"], ["mel", "sleep"], ["gab", "sleep"]],
             "drugs": [{"label": "Suvorexant", "at": "orx", "off": ["orx"], "less": ["wake"], "note": "Blocks orexin wake signaling: helps sleep onset and maintenance. Contraindicated in narcolepsy. (S23; S24)"},
                       {"label": "Ramelteon", "at": "mel", "more": ["mel", "sleep"], "note": "Activates melatonin receptors: sleep onset, little abuse liability. (S21; S22)"},
                       {"label": "Zolpidem", "at": "gab", "more": ["gab", "sleep"], "note": "Modulates selected GABA-A receptors: short-term use, complex sleep behaviors. (S17; S18)"},
                       {"label": "Diphenhydramine", "at": "his", "off": ["his"], "less": ["wake"], "note": "Blocks histamine, and muscarinic receptors too: confusion and falls in older adults. (S30)"}],
             "read": "Pick a drug: does it add a sleep signal or remove a wake signal?"}},
], comparisons=[
    {"title": "Three non-GABA options", "columns": ["", "Buspirone", "Ramelteon", "Suvorexant"],
     "rows": [["Target", "Serotonin 1A, partial agonist", "Melatonin receptors, agonist", "Orexin receptors, antagonist"], ["For", "Generalized anxiety", "Sleep onset", "Sleep onset and maintenance"], ["Onset", "Several weeks", "Same night", "Same night"],
              ["Never with", "MAO inhibitor", "Fluvoxamine", "Narcolepsy"]], "src": "S19; S20; S21; S22; S23; S24"},
], hooks=[mnemonic("**Bus**pirone is a slow **bus**: it arrives in weeks, and it does not stop a seizure.", "S20"),
          why("Why no suvorexant in narcolepsy? Narcolepsy already comes from too little orexin. Blocking the rest makes it worse.", "S24; p. 409")],
high_yield=[("Buspirone: anxiety, weeks to work, not for withdrawal.", "S20"), ("Ramelteon + fluvoxamine: contraindicated.", "S22"), ("Orexin antagonist: not in narcolepsy.", "S24")],
questions=[
    Q(V, "A woman with generalized anxiety and a past alcohol use disorder wants a non-sedating daily drug. Which fits best?", "Buspirone", "Generalized anxiety with minimal sedation (S19; S20).",
      [("Alprazolam", "Misuse and dependence (S10)."), ("Phenobarbital", "Limited role; dangerous (S25; S26)."), ("Zolpidem", "For insomnia (S17)."), ("Triazolam", "A hypnotic benzodiazepine (S11).")], "S19; S20"),
    Q(V, "A man is switched overnight from long-term diazepam to buspirone. Two days later he has a seizure. Why?", "Buspirone does not cover benzodiazepine withdrawal", "It has no anticonvulsant effect and no role in withdrawal (S20).",
      [("Buspirone triggers seizures in most new patients", "Not taught (S20)."), ("Buspirone blocks the benzodiazepine receptor site", "That is flumazenil (S13)."), ("Buspirone raised his diazepam level too quickly", "He stopped diazepam."), ("Buspirone was given at too low a starting dose", "No dose covers withdrawal (S20).")], "S20; S15"),
    Q(V, "A patient taking fluvoxamine for obsessive-compulsive disorder asks for help falling asleep. Which drug is contraindicated?", "Ramelteon", "Fluvoxamine is contraindicated with ramelteon (S22).",
      [("Temazepam", "Not contraindicated with fluvoxamine in the lecture (S12)."), ("Lorazepam", "Not contraindicated here (S10)."), ("Buspirone", "Not contraindicated with fluvoxamine in the lecture (S20)."), ("Oxazepam", "Not contraindicated here (S39).")], "S22"),
    Q(M, "How does suvorexant promote sleep?", "It blocks a wake signal", "It blocks orexin-mediated wake signaling (S23).",
      [("It activates GABA-A receptors", "That is a benzodiazepine (S9)."), ("It activates melatonin receptors", "That is ramelteon (S21)."), ("It blocks serotonin receptors", "Not its target (S23)."), ("It blocks opioid receptors", "That is naltrexone (S42).")], "S23"),
    Q(M, "Why does ramelteon have little abuse potential?", "It does not act on GABA receptors", "No direct GABA action; little withdrawal or abuse liability (S22).",
      [("It is cleared by the kidney", "Not the reason (S22)."), ("It must be injected daily", "It is oral (S21)."), ("It blocks dopamine release", "Not taught (S21)."), ("It takes weeks to work", "That is buspirone (S20).")], "S22"),
])

# ------------------------------------------------------------------ 6. insomnia
C[INS] = part("concept", ["P3.1", "G3", "G5", "G8"], {
    "definitions": [("**Before Prescribing a Hypnotic:** is the difficulty with sleep onset, sleep maintenance, early awakening or irregular timing? Clarify that first.", "S28")],
    "how": [
        ("**Match the Target to the Medication.** Sleep onset: a shorter-acting hypnotic, ramelteon, or a selected orexin antagonist.", "S29"),
        ("Sleep maintenance: a medication with adequate duration or a selected orexin antagonist. Avoid excessive next-day exposure.", "S29"),
        ("High-risk patient: prioritize nonpharmacologic therapy, avoid additive depressants, reduce anticholinergic and fall burden.", "S29"),
    ],
    "clinical": [
        ("**Cognitive behavioral therapy is first-line for chronic insomnia.**", "S28"),
        ("Ask about duration, daytime impairment and schedule, plus caffeine, alcohol, nicotine and nonprescription products.", "S28"),
        ("Look for a cause: obstructive sleep apnea, restless legs, depression, anxiety, pain, substance use, medication.", "S28"),
        ("A medication must earn its place: the benefit has to outweigh risks to falls, cognition, breathing (respiratory), dependence and driving.", "S28"),
    ],
    "traps": [
        ("**Sedating Antihistamine Pitfalls:** diphenhydramine and doxylamine are first-generation histamine blockers. Sedation comes with antimuscarinic effects, and tolerance to the sedative effect develops.", "S30"),
        ("Their risks: next-day impairment, dry mouth and constipation, urinary retention, confusion and falls in older adults.", "S30"),
    ],
}, comparisons=[
    {"title": "Which sleep problem, which option?", "columns": ["Problem", "Options", "Watch for"],
     "rows": [["Chronic insomnia, any type", "Cognitive behavioral therapy first", "—"], ["Cannot fall asleep", "Ramelteon, a shorter-acting hypnotic, or an orexin antagonist", "Complex sleep behaviors (zolpidem)"],
              ["Cannot stay asleep", "Orexin antagonist or a drug with adequate duration", "Next-day impairment"], ["Older adult, falls, sleep apnea", "Nonpharmacologic therapy", "Avoid diphenhydramine and stacked sedatives"]], "src": "S28; S29; S30"},
], hooks=[why("Why does the “PM” pill stop working after a few nights? Tolerance to the sedation develops, but the dry mouth, retention and confusion stay.", "S30")],
high_yield=[("Chronic insomnia: cognitive behavioral therapy first.", "S28"), ("Older adult: no diphenhydramine for sleep.", "S30")],
questions=[
    Q(V, "A 45-year-old has had trouble sleeping for a year. No drug or illness explains it. What is first-line?", "Cognitive behavioral therapy", "First-line for chronic insomnia (S28).",
      [("Nightly zolpidem for a year", "Short-term only (S17)."), ("Nightly diphenhydramine", "Tolerance and antimuscarinic effects (S30)."), ("Low-dose phenobarbital", "Limited role and dangerous (S25; S26)."), ("Two glasses of wine at night", "Alcohol is a cause to look for (S28).")], "S28"),
    Q(V, "An 80-year-old takes doxylamine nightly. He is constipated, confused and cannot empty his bladder. What is the best step?", "Stop the doxylamine", "Sedating antihistamines have antimuscarinic effects (S30).",
      [("Add oxybutynin for bladder", "Adds antimuscarinic burden (S29)."), ("Double it for better sleep", "Worse effects (S30)."), ("Switch it to triazolam", "Falls and amnesia (S12)."), ("Add ramelteon to it", "The harm continues (S30).")], "S30"),
    Q(V, "A woman falls asleep easily but wakes at 2 a.m. every night. She has no other illness. Which drug best fits, if one is needed?", "Lemborexant", "Selected orexin antagonists cover sleep maintenance (S23; S29).",
      [("Ramelteon", "For sleep onset (S21)."), ("Buspirone", "For anxiety (S19)."), ("Tasimelteon", "For non-24-hour disorder (S21)."), ("Zaleplon at bedtime", "Very short-acting: onset, not maintenance (S29; p. 404).")], "S23; S29"),
    Q(M, "Why should you screen for sleep apnea before giving a hypnotic?", "Sedatives can worsen airway obstruction", "Airway obstruction and respiratory depression are risks (S12; S28).",
      [("Sleep apnea makes hypnotics inactive", "It makes them riskier (S12)."), ("Hypnotics cure sleep apnea in a week", "They can worsen it (S12)."), ("Sleep apnea speeds up drug clearance", "Not taught (S12)."), ("Hypnotics cause permanent apnea", "Not taught (S12).")], "S12; S28"),
])

# ------------------------------------------------------------------ 7. ethanol
C[ETH] = part("concept", ["P3.2", "G2", "G6"], {
    "definitions": [
        ("**Absorption, Distribution, and Elimination:** rapid gastrointestinal absorption. Food delays gastric emptying and peak concentration.", "S33"),
        ("Distributes into total body water with rapid brain exposure. Body composition changes peak concentration.", "S33"),
        ("Elimination: more than 90% oxidized in liver, approximately zero-order at usual concentrations. Only a small fraction excreted unchanged.", "S33"),
    ],
    "how": [
        ("**Ethanol Oxidation and Metabolic Consequences.** Alcohol dehydrogenase: ethanol → acetaldehyde. It generates reduced nicotinamide adenine dinucleotide (NADH).", "S34"),
        ("That contributes to hypoglycemia and lactic acidosis.", "S34"),
        ("Aldehyde dehydrogenase: acetaldehyde → acetate. Disulfiram inhibits this step. Acetaldehyde accumulation causes aversive symptoms.", "S34"),
    ],
    "clinical": [
        ("**What Makes Severe Intoxication Fatal:** loss of airway protective reflexes and aspiration.", "S35"),
        ("Respiratory depression, especially with sedatives or opioids.", "S35"),
        ("Trauma, hypothermia, and impaired judgment.", "S35"),
        ("Hypoglycemia: suspect it particularly after fasting or with limited glycogen stores.", "S35"),
        ("**No specific reversal medication:** support airway, ventilation, circulation, glucose, and temperature.", "S35; S52"),
    ],
    "traps": [
        ("“Sleeping it off” is not safe: do not assume it when consciousness is depressed.", "S35"),
        ("Zero-order means a fixed amount per hour. Coffee, a shower or a bigger dose does not speed it up.", "S33"),
    ],
}, figures=[
    {"image": "P2L03_etoh.png", "title": "Ethanol’s two-step breakdown", "src": "S34; S46; p. 424",
     "caption": "Schematic (illustrative): two enzymes clear ethanol. Block the second and toxic acetaldehyde builds up. Fomepizole blocks the first, which matters in methanol and ethylene glycol poisoning.",
     "viz": {"type": "pathway", "title": "ethanol metabolism", "h": 320,
             "point": "Disulfiram blocks step two. Fomepizole blocks step one.",
             "nodes": [node("eth", "Ethanol", 10, 40, 110, "blue", "molecule"), node("adh", "Alcohol\ndehydrogenase", 160, 40, 140, "amber", "enzyme"), node("ald", "Acetaldehyde", 340, 40, 130, "coral", "molecule"),
                       node("aldh", "Aldehyde\ndehydrogenase", 340, 210, 140, "amber", "enzyme"), node("ace", "Acetate", 160, 210, 120, "sage", "molecule"), node("sick", "Flushing,\nnausea", 510, 40, 120, "coral", "effect")],
             "edges": [["eth", "adh"], ["adh", "ald"], ["ald", "aldh"], ["aldh", "ace"], ["ald", "sick"]],
             "drugs": [{"label": "Disulfiram", "at": "aldh", "off": ["aldh"], "more": ["ald", "sick"], "less": ["ace"], "note": "Blocks aldehyde dehydrogenase, so acetaldehyde accumulates after any alcohol. (S34; S46; S47)"},
                       {"label": "Fomepizole", "at": "adh", "off": ["adh"], "less": ["ald"], "note": "Blocks alcohol dehydrogenase. Used for methanol and ethylene glycol, not for ordinary intoxication. (p. 424)"}],
             "read": "Pick a drug and see which step stops."}},
], comparisons=[
    {"title": "Intoxication vs. withdrawal", "columns": ["", "Severe intoxication", "Withdrawal"],
     "rows": [["Brain", "Too much depression", "Too much excitation"], ["Breathing", "Slow, airway at risk", "Usually kept, unless oversedated"], ["Key danger", "Aspiration, respiratory arrest, low glucose", "Seizures, delirium"], ["Treatment", "Airway-focused supportive care", "Benzodiazepines plus supportive care"]], "src": "S32; S35; S37; S38; S52"},
], hooks=[why("Why does one more drink matter so much at the end of the night? Elimination is zero-order: the liver clears the same amount each hour no matter how much is there. Extra drinks just stack.", "S33")],
high_yield=[("Ethanol is cleared at a fixed rate (zero-order).", "S33"), ("Severe intoxication: airway, breathing, glucose, warmth. No antidote.", "S35; S52")],
questions=[
    Q(V, "Friends say a drunk 20-year-old is “just sleeping it off.” He does not wake to a loud voice. What is the main danger?", "Aspiration and respiratory arrest", "Loss of airway reflexes and respiratory depression (S35).",
      [("A seizure from withdrawal", "He is intoxicated, not withdrawing (S37)."), ("Liver failure by the morning", "Not the acute killer (S35)."), ("A flushing reaction overnight", "That needs disulfiram (S47)."), ("Rebound insomnia at dawn", "Not the danger (S35).")], "S35"),
    Q(M, "Why does the blood alcohol level fall at a steady rate no matter how high it is?", "Its elimination enzymes are saturated", "Approximately zero-order at usual concentrations (S33).",
      [("The kidneys filter a fixed volume", "Only a small fraction is excreted (S33)."), ("The brain takes up the excess dose", "Not elimination (S33)."), ("Body water keeps growing with dose", "Not taught (S33)."), ("The stomach absorbs it very slowly", "Absorption is rapid (S33).")], "S33"),
    Q(V, "A thin man who drank all night without eating is confused and sweaty. Which test must not wait?", "Blood glucose", "Hypoglycemia with fasting and limited glycogen (S35).",
      [("Serum lipid panel", "Not urgent."), ("Bone density scan", "Not urgent."), ("Thyroid hormone level", "Not the first concern (S35)."), ("Chest computed tomography", "Glucose comes first (S35).")], "S35"),
    Q(M, "Which enzyme does disulfiram inhibit?", "Aldehyde dehydrogenase", "It inhibits acetaldehyde → acetate (S34; S46).",
      [("Alcohol dehydrogenase", "That is fomepizole (p. 424)."), ("Acetylcholinesterase", "Not involved (S34)."), ("Monoamine oxidase", "Not involved (S34)."), ("Glutamate decarboxylase", "Not taught (S34).")], "S34; S46"),
    Q(V, "Two people drink the same amount. The one who ate a large meal first has a lower peak. Why?", "Food slows stomach emptying", "Food delays gastric emptying and peak concentration (S33).",
      [("Food speeds liver oxidation", "Elimination is about constant (S33)."), ("Food blocks brain receptors", "Not taught (S33)."), ("Food raises kidney excretion", "Only a small fraction (S33)."), ("Food binds all of the ethanol", "Absorption is delayed, not blocked (S33).")], "S33"),
])

# ------------------------------------------------------------------ 8. withdrawal
C[WDR] = part("drug_class", ["P3.2", *ALLG], {
    "overview": [("**Alcohol Withdrawal Spectrum:** take away a daily depressant and the brain is over-excited. It can progress to seizures and delirium, and is treated with benzodiazepines plus supportive care.", "S37; S52")],
    "prototype": [("**Diazepam**, **chlordiazepoxide**, **lorazepam**, **oxazepam**: oral, intravenous, or intramuscular depending on medication.", "S38")],
    "moa": [("Benzodiazepines restore gamma-aminobutyric acid type A receptor-mediated inhibition and prevent progression.", "S38")],
    "indications": [
        ("Alcohol withdrawal, seizure prevention, and withdrawal delirium treatment.", "S38"),
        ("Early: tremor, anxiety, sweating, nausea, insomnia, autonomic activation.", "S37"),
        ("Complicated: hallucinations, generalized seizures, electrolyte and volume problems.", "S37"),
        ("**Delirium:** disorientation, hallucinations, marked autonomic instability. Medical emergency.", "S37"),
    ],
    "adverse": [("Sedation, respiratory depression, delirium from overexposure, falls.", "S39")],
    "interactions": [("Opioids and other depressants add respiratory risk.", "S39")],
    "pk": [
        ("**Lorazepam and oxazepam** rely less on oxidative liver metabolism.", "S39"),
        ("If liver function and monitoring permit, longer-acting agents smooth the withdrawal.", "S39"),
    ],
    "monitoring": [
        ("**Withdrawal Treatment Is More Than a Sedative.** First assess the airway and circulation, then look for trauma, infection and co-ingestion.", "S40"),
        ("Then correct what is abnormal: fluid, glucose, magnesium, potassium and others.", "S40"),
        ("Deficiency risk present? Give thiamine. But do not delay urgent glucose when there is hypoglycemia.", "S40"),
        ("Structured symptom assessment (a score) works only when the patient can participate reliably.", "S40"),
        ("Seizures, delirium, severe autonomic instability or respiratory compromise: escalate the monitoring.", "S40"),
    ],
}, figures=[
    {"image": "P2L03_wd.png", "title": "Stop the climb early", "src": "S37; S38; p. 422",
     "caption": "Schematic (illustrative): withdrawal can climb from tremor to seizures to delirium. Benzodiazepines restore inhibition and prevent progression.",
     "viz": {"type": "pathway", "chart": True, "title": "alcohol withdrawal", "h": 300,
             "point": "Treat the tremor and you may prevent the seizure.",
             "nodes": [node("early", "Early: tremor, sweating,\nanxiety, nausea", 10, 20, 190, "amber"), node("comp", "Complicated:\nhallucinations, seizures", 225, 20, 190, "coral"), node("del", "Delirium: emergency,\nautonomic instability", 440, 20, 190, "coral"),
                       node("ok", "Calm, awake,\nbreathing well", 225, 200, 190, "teal")],
             "edges": [["early", "comp"], ["comp", "del"], ["early", "ok"], ["comp", "ok"], ["del", "ok"]],
             "drugs": [{"label": "Diazepam", "at": "early", "on": ["ok"], "less": ["comp", "del"], "note": "Long-acting: smooths withdrawal when liver function and monitoring permit. (S38; S39)"},
                       {"label": "Lorazepam", "at": "comp", "on": ["ok"], "less": ["del"], "note": "Relies less on oxidative liver metabolism: a choice in liver disease. (S38; S39)"}],
             "read": "Pick a benzodiazepine and see what it prevents."}},
], comparisons=[
    {"title": "Which benzodiazepine for withdrawal?", "columns": ["Patient", "Choose", "Why"],
     "rows": [["Good liver function, can be monitored", "Diazepam or chlordiazepoxide", "Long-acting, smoother course"], ["Cirrhosis or impaired clearance", "Lorazepam or oxazepam", "Less oxidative liver metabolism"], ["Cannot take tablets, seizure", "An injectable benzodiazepine such as lorazepam", "Works without swallowing"]], "src": "S38; S39"},
], hooks=[why("Why does stopping alcohol cause seizures? The brain spent months turning up its excitatory drive to balance the alcohol. The alcohol goes, the extra drive stays.", "S37; S38; S44")],
high_yield=[("Alcohol withdrawal = benzodiazepine + thiamine, fluids, electrolytes, glucose.", "S38; S40"), ("Liver disease: lorazepam or oxazepam.", "S39"), ("Disoriented + unstable vital signs = delirium, an emergency.", "S37")],
questions=[
    Q(V, "A man with cirrhosis has tremor, sweating and a pulse of 118 a day after his last drink. Which drug is the best choice?", "Lorazepam", "It relies less on oxidative liver metabolism (S39).",
      [("Diazepam", "Longer-acting; needs good liver function (S39)."), ("Chlordiazepoxide", "Longer-acting; needs good liver function (S39)."), ("Disulfiram", "Not a treatment for withdrawal (S47)."), ("Naltrexone", "For use disorder, not withdrawal (S42).")], "S39"),
    Q(V, "Three days after admission for a broken hip, a woman is disoriented, sees insects, and has a pulse of 140 and a fever. What is the likely cause?", "Alcohol withdrawal delirium", "Disorientation, hallucinations and autonomic instability (S37).",
      [("Buspirone withdrawal", "Not taught as severe (S20)."), ("Normal postoperative pain", "It does not explain the picture (S37)."), ("Ethanol intoxication", "Three days have passed (S35)."), ("Disulfiram reaction", "She has not drunk (S47).")], "S37"),
    Q(V, "A patient in withdrawal has a glucose of 38 mg/dL. The thiamine is not ready yet. What should you do?", "Give glucose now", "Do not delay urgent glucose for hypoglycemia (S40).",
      [("Wait for the thiamine first", "Glucose is urgent (S40)."), ("Give disulfiram instead", "Not a withdrawal treatment (S47)."), ("Give only a benzodiazepine", "It does not fix glucose (S40)."), ("Recheck in four hours", "Too slow (S40).")], "S40"),
    Q(M, "How do benzodiazepines treat alcohol withdrawal?", "They replace the lost GABA-A inhibition", "They restore GABA-A receptor-mediated inhibition (S38).",
      [("They speed the clearance of ethanol", "No effect on elimination (S33)."), ("They block opioid reward and craving", "That is naltrexone (S42)."), ("They inhibit aldehyde dehydrogenase", "That is disulfiram (S46)."), ("They block orexin wake signaling", "That is suvorexant (S23).")], "S38"),
    Q(V, "A confused patient in withdrawal delirium cannot answer questions. Why should a symptom questionnaire not guide dosing?", "It needs reliable participation", "Use structured assessment only if the patient can participate reliably (S40).",
      [("It is used only after a seizure", "Not the rule (S40)."), ("It measures blood alcohol only", "It scores symptoms (S40)."), ("It applies to opioid use only", "It is used in alcohol withdrawal (S40)."), ("It cannot be used in hospitals", "It can, if reliable (S40).")], "S40"),
])

# ------------------------------------------------------------------ 9. alcohol use disorder
C[AUD] = part("drug_class", ["P3.2", *ALLG], {
    "overview": [("Naltrexone, acamprosate, and disulfiram fit different alcohol use disorder goals and patient risks. Ask about opioids, liver and kidneys first.", "S52; S48")],
    "prototype": [
        ("**Naltrexone** (oral, intramuscular extended release): Opioid Receptor Antagonist.", "S42"),
        ("**Acamprosate** (oral): Glutamate and Gamma-Aminobutyric Acid System Modulator.", "S44"),
        ("**Disulfiram** (oral): Aldehyde Dehydrogenase Inhibitor.", "S46"),
    ],
    "moa": [
        ("Naltrexone blocks opioid receptors and reduces alcohol reward and craving.", "S42"),
        ("Acamprosate helps stabilize excitatory-inhibitory signaling after cessation; exact mechanism is not fully established.", "S44"),
        ("Disulfiram inhibits aldehyde dehydrogenase and causes acetaldehyde accumulation after alcohol exposure.", "S46"),
    ],
    "indications": [
        ("Naltrexone: alcohol use disorder; also opioid use disorder in an opioid-free patient.", "S42"),
        ("Acamprosate: support maintenance of abstinence in alcohol use disorder.", "S44"),
        ("Disulfiram: deterrent therapy for selected highly motivated patients.", "S46"),
        ("**Alcohol Use Disorder Medication Fit, naltrexone:** goal includes reduced heavy drinking or craving, no current opioids, liver status acceptable.", "S48"),
        ("Acamprosate fit: goal is abstinence maintenance, liver disease may favor use, kidney function must permit.", "S48"),
        ("Disulfiram fit: goal is complete avoidance, high adherence and supervision, no major liver or interaction concern.", "S48"),
    ],
    "adverse": [
        ("Naltrexone: nausea, headache, liver injury at high exposure, precipitated opioid withdrawal.", "S43"),
        ("Acamprosate: diarrhea, anxiety, weakness.", "S45"),
        ("Disulfiram: flushing, headache, nausea, hypotension after alcohol; hepatotoxicity; neuropathy.", "S47"),
    ],
    "contra": [
        ("Naltrexone: must avoid current physiologic opioid dependence. Opioid-free for at least 7–10 days after short-acting opioids.", "S43"),
        ("Acamprosate: contraindicated at creatinine clearance ≤30 milliliters/minute.", "S45"),
        ("Disulfiram: metronidazole contraindicated. **Never administer without patient knowledge.**", "S47"),
    ],
    "interactions": [
        ("Naltrexone: opioid analgesics are blocked.", "S43"),
        ("Acamprosate: few metabolism-based interactions.", "S45"),
        ("Disulfiram: alcohol-containing products; warfarin, phenytoin, isoniazid, and other interactions.", "S47"),
    ],
    "pk": [
        ("Acamprosate: reduce dose at creatinine clearance above 30–50 milliliters/minute.", "S45"),
        ("Disulfiram: alcohol reactions possible for 14 days after discontinuation.", "S47"),
    ],
    "monitoring": [
        ("Naltrexone: review liver disease and need for opioid analgesia.", "S43"),
        ("Disulfiram is not a treatment for withdrawal. It requires an informed, adherent patient and strict avoidance of alcohol, including hidden alcohol.", "S47"),
    ],
    "pearls": [("Acamprosate works best after abstinence has begun.", "S45")],
}, figures=[
    {"image": "P2L03_aud.png", "title": "Three questions pick the drug", "src": "S42; S43; S44; S45; S46; S47; S48",
     "caption": "Schematic (illustrative): the goal and one organ or exposure decide which alcohol use disorder drug fits.",
     "viz": {"type": "pathway", "chart": True, "title": "choosing an alcohol use disorder drug", "h": 330,
             "point": "Opioids rule out naltrexone. Bad kidneys rule out acamprosate. Any alcohol rules out disulfiram.",
             "nodes": [node("g1", "Cut heavy drinking\nor craving", 10, 20, 190, "teal"), node("g2", "Stay abstinent", 10, 120, 190, "blue"), node("g3", "Avoid all alcohol,\nsupervised", 10, 220, 190, "coral"),
                       node("c1", "Opioid-free?\nLiver acceptable?", 225, 20, 190, "amber"), node("c2", "Kidney function\nacceptable?", 225, 120, 190, "amber"), node("c3", "Informed? No liver or\ninteraction concern?", 225, 220, 190, "amber"),
                       node("d1", "Naltrexone", 450, 20, 180, "teal"), node("d2", "Acamprosate", 450, 120, 180, "blue"), node("d3", "Disulfiram", 450, 220, 180, "coral")],
             "edges": [["g1", "c1"], ["g2", "c2"], ["g3", "c3"], ["c1", "d1"], ["c2", "d2"], ["c3", "d3"]],
             "drugs": [{"label": "Naltrexone", "at": "d1", "on": ["g1", "c1", "d1"], "note": "Blocks opioid receptors, so opioid pain relief is blocked too. (S42; S43; S48)"},
                       {"label": "Acamprosate", "at": "d2", "on": ["g2", "c2", "d2"], "note": "Contraindicated at creatinine clearance ≤30. Liver disease may favor it. (S45; S48)"},
                       {"label": "Disulfiram", "at": "d3", "on": ["g3", "c3", "d3"], "note": "Reactions possible for 14 days after stopping. No hidden alcohol, no metronidazole. (S47; S48)"}],
             "read": "Pick a drug and check the question it depends on."}},
], comparisons=[
    {"title": "Naltrexone, acamprosate, disulfiram", "columns": ["", "Naltrexone", "Acamprosate", "Disulfiram"],
     "rows": [["Goal", "Less heavy drinking, less craving", "Maintain abstinence", "Deter any drinking"], ["Do not use with", "Opioids", "Creatinine clearance ≤30", "Alcohol, metronidazole"], ["Organ to check", "Liver", "Kidney", "Liver, nerves"], ["Signature effect", "Precipitated opioid withdrawal", "Diarrhea", "Flushing, hypotension after alcohol"]], "src": "S42; S43; S44; S45; S46; S47; S48"},
], hooks=[mnemonic("N for **n**arcotics (none allowed). A for **a**bstinence (and kidneys). D for **d**eterrent (any drink hurts).", "S43; S44; S46"),
          why("Why can mouthwash or a sauce make a patient on disulfiram ill? Any alcohol makes acetaldehyde, and the enzyme that clears it is blocked. The risk lasts 14 days after stopping.", "S46; S47")],
high_yield=[("On opioids? No naltrexone.", "S43"), ("Creatinine clearance ≤30? No acamprosate.", "S45"), ("Disulfiram: hidden alcohol, metronidazole, 14 days.", "S47")],
questions=[
    Q(V, "A man with alcohol use disorder takes oxycodone daily for back pain. Which drug would make him suddenly ill?", "Naltrexone", "It precipitates opioid withdrawal (S43).",
      [("Acamprosate", "Few interactions (S45)."), ("Thiamine", "A vitamin (S40)."), ("Buspirone", "Does not block opioids (S19)."), ("Ramelteon", "Does not block opioids (S21).")], "S43"),
    Q(V, "A woman with cirrhosis and normal kidneys has stopped drinking and wants to stay abstinent. Which drug fits best?", "Acamprosate", "Abstinence goal; liver disease may favor use (S48).",
      [("Disulfiram", "Hepatotoxicity (S47)."), ("Naltrexone", "Liver status is a concern (S43)."), ("Lorazepam", "For withdrawal (S38)."), ("Phenobarbital", "Not for use disorder (S25).")], "S48"),
    Q(V, "Before starting acamprosate, a patient’s creatinine clearance is 24 mL/min. What should you do?", "Choose a different drug", "Contraindicated at ≤30 (S45).",
      [("Give half of the usual dose", "Dose reduction is for above 30–50 (S45)."), ("Give the full dose with food", "It is contraindicated (S45)."), ("Give it every other day", "It is contraindicated (S45)."), ("Add disulfiram to protect him", "Does not help (S47).")], "S45"),
    Q(V, "Nine days after his last disulfiram tablet, a man has a beer and becomes flushed, sick and faint. What explains it?", "The drug’s effect lasts up to 14 days", "Reactions are possible for 14 days after discontinuation (S47).",
      [("He developed a new allergy to beer", "The timing fits disulfiram (S47)."), ("He is in early alcohol withdrawal", "He just drank (S37)."), ("The enzyme is now working too fast", "It is inhibited (S46)."), ("The beer contained metronidazole", "Not plausible (S47).")], "S47"),
    Q(M, "How does naltrexone reduce drinking?", "It blunts the reward from alcohol", "It blocks opioid receptors, lowering reward and craving (S42).",
      [("It makes alcohol cause vomiting", "That is disulfiram (S46)."), ("It speeds alcohol breakdown", "Not its action (S42)."), ("It replaces alcohol at GABA-A", "That is a benzodiazepine (S38)."), ("It blocks alcohol absorption", "Not its action (S42).")], "S42"),
    Q(V, "A worried spouse asks you to prescribe disulfiram to mix secretly into her husband’s food. What is the answer?", "Never: he must know and agree", "Never administer without patient knowledge (S47).",
      [("Yes, if the dose is kept low", "A reaction can be dangerous (S47)."), ("Yes, if he drinks every day", "Reactions would be severe (S47)."), ("Only if his liver tests are normal", "Consent is still required (S47)."), ("Only after withdrawal is over", "Consent is still required (S47).")], "S47"),
])

# ------------------------------------------------------------------ 10. integration
C[SAF] = part("concept", ["P3.1", "P3.2", "G6", "G7", "G8"], {
    "definitions": [("**Respiratory and Airway Risk** comes mostly from combinations, not from one drug at a normal dose.", "S50; S7")],
    "how": [
        ("Sedative + opioid: profound sedation, airway obstruction, respiratory depression, overdose death.", "S50"),
        ("Sedative + ethanol: unpredictable impairment, falls and trauma, aspiration, respiratory depression.", "S50"),
        ("Multiple sedatives: stacked half-lives, next-day impairment, delirium, driving risk.", "S50"),
    ],
    "clinical": [
        ("**Sedative-Hypnotic Medication Checklist.** Name the treatment target first: anxiety, sleep onset or maintenance, seizure, withdrawal, procedure.", "S51"),
        ("Check the patient: respiratory disease, obstructive sleep apnea, falls, cognition, pregnancy, liver and kidney function.", "S51"),
        ("Ask what else depresses the brain: alcohol, opioids, antihistamines, cannabis, others.", "S51"),
        ("Go short and low: the shortest duration and lowest exposure that are effective.", "S51"),
        ("Plan discontinuation before starting long-term therapy.", "S51"),
        ("At each visit reassess: benefit, daytime function, complex behaviors, dependence, misuse.", "S51"),
    ],
}, hooks=[why("Why write the stop date with the first prescription? Dependence can start within days to weeks. A plan made on day one is easier than a taper made in month six.", "S10; S51")],
high_yield=[("Before any sedative: ask about opioids, alcohol and sleep apnea.", "S50; S51")],
questions=[
    Q(V, "A patient on extended-release morphine asks for lorazepam for flight anxiety. What is the greatest concern?", "Fatal respiratory depression", "Sedative plus opioid: respiratory depression and overdose death (S50).",
      [("Severe high blood pressure", "Not the taught risk (S50)."), ("Loss of pain control overnight", "Lorazepam does not block opioids (S50)."), ("A serotonin reaction in flight", "Not this pair (S50)."), ("Permanent memory loss", "Not taught (S50).")], "S50"),
    Q(V, "An older man takes diazepam at noon, zolpidem at night and diphenhydramine when he wakes. He is confused each morning. What explains it?", "Stacked half-lives of several sedatives", "Multiple sedatives: next-day impairment and delirium (S50).",
      [("Withdrawal from a single short drug", "He takes them daily (S50)."), ("Failure of his melatonin receptors", "Not affected (S21)."), ("A slow onset of action of zolpidem", "It is rapid (S17)."), ("Low levels of all three sedatives", "The load is high (S50).")], "S50"),
    Q(M, "What should be planned before starting long-term sedative therapy?", "How and when it will be stopped", "Plan discontinuation before starting (S51).",
      [("Which second sedative to add", "Avoid stacking (S50)."), ("When to double the dose", "Lowest effective exposure (S51)."), ("How to give flumazenil at home", "Selective IV reversal (S13; S14)."), ("Which opioid pairs best with it", "Dangerous pair (S50).")], "S51"),
])

ORDER = [SED, BZD, FLU, ZBA, OTH, INS, ETH, WDR, AUD, SAF]
write(HERE, {"id": "L03", "title": "Sedative-Hypnotic & Alcohol Pharmacology", "date": "January 21, 2027"}, objs, about, C, ORDER, {
    "patient": "Denise, 61, has cirrhosis, sleep apnea and daily alcohol use. She takes lorazepam for anxiety, an over-the-counter sleep aid, and oxycodone after a fall. She has just been admitted and had her last drink this morning.",
    "suggested_questions": [
        "Which of Denise’s medicines is most dangerous together, and why?",
        "Which benzodiazepine should be used for Denise’s withdrawal, and what else does she need?",
        "Compare benzodiazepines and barbiturates at the GABA-A receptor.",
        "When is flumazenil helpful, and when could it cause a seizure?",
        "Match each insomnia drug to its target and its one absolute “no.”",
        "Which alcohol use disorder drug fits Denise, and which are ruled out?",
        "What makes severe alcohol intoxication fatal, and what is the treatment?"]},
    G, TBK, audit_skip=[{"ref": "S2", "starts_with": "General Instructional", "reason": "a heading above the objectives, not a fact"}])
