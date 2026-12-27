"""Authoring source for Pharmacology 2 · L07 (Period 7, Opioids and substance use). Run: python3 author_L07.py
Every figure is our own drawing (./figures/P2L07_*.png); the lecture's slide pictures stay private."""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
from authoring import *  # noqa: E402,F403
from names_L07 import *  # noqa: E402,F403
import guide_L07 as G  # noqa: E402
import textbook_L07 as TBK  # noqa: E402

objs = objectives([
    ("P7.1", "Distinguish full agonists, partial agonists, antagonists, tolerance, dependence, and withdrawal in clinical scenarios."),
    ("P7.2", "Apply overdose-response, medication-for-opioid-use-disorder, and harm-reduction principles to patient care."),
])

about = [
    ("Pharmacology II · Period 7, **Opioid and substance-use pharmacology**: opioid analgesics, overdose, medications for opioid use disorder, and other substances.", "S1"),
    ("Eight sections: **Opioid Foundations** · **Opioid Analgesics** · **Overdose and Withdrawal** · **Medications for Opioid Use Disorder** · **Substance-Use Neuropharmacology** · **Stimulants** · **Cannabinoids and Other Substances** · **Integration and Safety**.", "S1; S4; S8; S19; S24; S33; S36; S44; S54"),
    ("Assigned reading: Katzung 16e, Ch. 32 (drugs of abuse), Ch. 63 (cannabinoids), plus Ch. 31 (opioids), which the syllabus lists for Period 6.", "Syllabus"),
    ("Taught earlier: alcohol and benzodiazepines (intoxication, receptor pharmacology, dependence, withdrawal and treatment) in Period 3, and tobacco-cessation pharmacotherapy in Period 1.", "S56"),
]

C = {}

# ------------------------------------------------------------------ 1. receptors and terms
C[BAS] = part("concept", ["P7.1", "G1", "G2"], {
    "definitions": [
        ("**Opioid:** the broad term for compounds acting at opioid receptors. This is the preferred pharmacology terminology.", "S6"),
        ("**Opiate:** a naturally occurring opium alkaloid such as morphine or codeine.", "S6"),
        ("**Narcotic:** a historical sleep-inducing term, now largely a legal category. Avoid it as a pharmacologic class.", "S6"),
        ("**Intoxication:** acute substance effects. **Tolerance:** reduced response after repeated exposure.", "S3"),
        ("**Dependence:** adaptation with withdrawal if stopped. **Withdrawal:** symptoms after reduction or cessation.", "S3"),
        ("**Substance use disorder:** compulsive use despite harm.", "S3"),
    ],
    "how": [
        ("Presynaptic: reduced calcium entry, so reduced neurotransmitter release.", "S7"),
        ("Postsynaptic: increased potassium conductance, so hyperpolarization.", "S7"),
        ("Mu system effects: analgesia, sedation, respiratory depression, constipation, and reward.", "S7"),
        ("Kappa: analgesia, but also dysphoria and psychotomimetic effects. Delta: analgesia.", "S5"),
        ("**Full agonist:** rising effect with rising dose. **Partial agonist:** a ceiling-like effect. **Antagonist:** blocks, with no effect of its own.", "S5; S9; S25; S29"),
    ],
    "clinical": [
        ("**Physical dependence and tolerance can occur during appropriate treatment and do not alone establish a substance use disorder.**", "S3"),
        ("Opioid receptor activity produces analgesia but also respiratory depression, constipation, tolerance, and physical dependence.", "S57"),
        ("Tolerance, physical dependence, withdrawal, and substance use disorder are not interchangeable terms.", "S57"),
    ],
    "traps": [("Buprenorphine’s ceiling makes breathing safer, but it is not overdose-proof. Alcohol or a benzodiazepine removes the safety.", "S5; S26")],
}, figures=[
    {"image": "P2L07_mu.png", "title": "What the mu receptor does to a pain synapse", "src": "S5; S7; S9; S21",
     "caption": "Schematic (illustrative): the opioid quiets both sides of the synapse. Less calcium means less transmitter leaves the ending; more potassium leaving makes the next neuron harder to fire.",
     "viz": {"type": "pathway", "title": "mu receptor at the pain synapse", "h": 340,
             "point": "One receptor, two brakes: less signal sent, and a quieter neuron to receive it.",
             "nodes": [node("mu1", "Mu receptor,\nsending side", 10, 20, 150, "teal", "membrane"), node("ca", "Calcium\nentry", 230, 20, 130, "amber", "molecule"), node("tx", "Transmitter\nreleased", 230, 130, 140, "blue", "molecule"),
                       node("mu2", "Mu receptor,\nreceiving side", 10, 250, 150, "teal", "membrane"), node("k", "Potassium\nleaving", 230, 250, 140, "sage", "molecule"), node("pain", "Pain signal", 460, 200, 130, "coral", "effect")],
             "edges": [["mu1", "ca"], ["ca", "tx"], ["tx", "pain"], ["mu2", "k"], ["k", "pain"]],
             "drugs": [{"label": "Morphine", "at": "mu1", "act": "up", "more": ["mu1", "mu2", "k"], "less": ["ca", "tx", "pain"], "note": "Full agonist at both sites. (S7; S9)"},
                       {"label": "Naloxone after morphine", "at": "mu1", "less": ["mu1", "mu2", "k"], "more": ["ca", "tx", "pain"], "note": "Competitive blocker: the brakes come off and pain returns. (S21; S22)"}],
             "read": "Pick morphine, then naloxone. Watch the pain signal fall and come back."}},
], comparisons=[
    {"title": "Agonist, partial agonist, antagonist", "columns": ["", "Full agonist", "Partial agonist", "Antagonist"],
     "rows": [["Example", "Morphine, methadone, fentanyl", "Buprenorphine", "Naloxone, naltrexone"], ["Breathing as the dose rises", "Keeps falling", "Ceiling-like", "Not depressed"], ["Given to a dependent person", "Relieves withdrawal", "Can cause it if too early", "Causes it"], ["Relieves pain?", "Yes", "Yes, selected uses", "No, blocks relief"]], "src": "S5; S9; S21; S22; S25; S26; S29; S30"},
], hooks=[why("Why is a cancer patient on morphine not “addicted”? The patient’s body has adapted, so stopping causes withdrawal. That is dependence. Addiction means compulsive use despite harm.", "S3")],
high_yield=[("Dependence is the body adapting. Disorder is compulsive use despite harm.", "S3"), ("Mu: pain relief, slow breathing, constipation, reward.", "S7")],
questions=[
    Q(V, "A man takes oxycodone exactly as prescribed after major burns. When a dose is missed he sweats and yawns. What does this show?", "Physical dependence", "Adaptation with withdrawal if stopped; not a disorder by itself (S3).",
      [("Opioid use disorder", "That needs compulsive use despite harm (S3)."), ("Opioid intoxication", "That is an acute effect (S3)."), ("An opioid allergy", "Not the pattern (S23)."), ("Drug-seeking behavior", "He uses it as prescribed (S3).")], "S3"),
    Q(M, "How does morphine reduce transmitter release from a pain fiber?", "It reduces calcium entry", "Presynaptic effect (S7).",
      [("It raises calcium entry", "The opposite (S7)."), ("It blocks sodium channels", "Cocaine does (S37)."), ("It destroys the transmitter", "Not its action (S7)."), ("It opens chloride channels", "Not its action (S7).")], "S7"),
    Q(M, "Which statement uses the word “opiate” correctly?", "Morphine is an opiate from the poppy", "Opiates are natural opium alkaloids (S6).",
      [("Fentanyl is an opiate from the poppy", "It is synthetic (S11)."), ("Methadone is an opiate from the poppy", "Not an opium alkaloid (S6)."), ("Naloxone is an opiate for deep sleep", "It is an antagonist (S21)."), ("Cocaine is an opiate that blocks pain", "It is a stimulant (S37).")], "S6"),
    Q(M, "Which receptor’s activation is most linked to dysphoria and psychotomimetic effects?", "Kappa", "Kappa effects (S5; p. 583).",
      [("Mu", "Analgesia and reward (S7)."), ("Delta", "Analgesia (S5)."), ("GABA type A", "Not an opioid receptor (S34)."), ("NMDA", "Not an opioid receptor (S51).")], "S5; p. 583"),
    Q(V, "A woman with chronic pain needs a higher dose than last year for the same relief. She has no cravings and works full time. What is this?", "Tolerance", "Reduced response after repeated exposure (S3).",
      [("Withdrawal", "She has not reduced the drug (S3)."), ("Intoxication", "Not an acute effect (S3)."), ("Addiction", "No compulsive use or harm (S3)."), ("Overdose", "She is well (S20).")], "S3"),
])

# ------------------------------------------------------------------ 2. morphine and full agonists
C[MOR] = part("drug_class", ["P7.1", *ALLG], {
    "overview": [("The standard strong pain drugs. Tolerance forms to the pain relief, but the constipation stays, and the breathing risk multiplies with any other sedative.", "S9; S10; S18")],
    "prototype": [("**Morphine**, hydromorphone, oxycodone, hydrocodone: Full Mu Opioid Receptor Agonists (oral, intravenous, subcutaneous, intramuscular).", "S9")],
    "moa": [("Activate mu opioid receptors in brain, spinal cord, and peripheral tissues.", "S9")],
    "indications": [("Moderate to severe acute pain and selected chronic pain. Prefer nonopioid therapy when appropriate.", "S9; S10")],
    "adverse": [
        ("Sedation and respiratory depression. The depression is dose-related.", "S10; S18"),
        ("Constipation persists; nausea may improve. A bowel regimen is often needed.", "S10; S18"),
        ("Miosis, pruritus, urinary retention.", "S10"),
        ("Falls, hyperalgesia, hormonal effects, tolerance and dependence.", "S18"),
    ],
    "interactions": [("Benzodiazepines, ethanol, gabapentinoids, and other depressants increase toxicity.", "S10")],
    "pk": [
        ("**Kidney impairment:** polar metabolites of morphine and hydromorphone can accumulate. Prolonged sedation or neuroexcitation may occur.", "S17"),
        ("Fentanyl and methadone have no clinically important active kidney-cleared metabolites. They still require careful dosing and interaction review.", "S17"),
    ],
    "monitoring": [
        ("Start bowel prevention when appropriate and monitor breathing, sedation, falls, and misuse risk.", "S10"),
        ("Assess pain mechanism and function.", "S10"),
    ],
    "pearls": [
        ("Initiate immediate-release formulations, not long-acting ones.", "S10"),
        ("Sleep apnea and co-sedatives magnify the breathing risk.", "S18"),
    ],
}, hooks=[why("Why does the laxative never stop? The gut does not become tolerant to opioids. The nausea fades in days; the constipation lasts as long as the drug.", "S18; p. 591")],
high_yield=[("Opioid started: laxative started.", "S10; S18"), ("Kidney failure: avoid morphine; fentanyl or methadone have no important active metabolites.", "S17"), ("Opioid + benzodiazepine or gabapentin: breathing risk.", "S10")],
questions=[
    Q(V, "A woman with kidney failure has had morphine for three days. She is now hard to wake and her arms jerk. What is the best explanation?", "Morphine metabolites have built up", "Polar metabolites accumulate: sedation and neuroexcitation (S17).",
      [("She has become tolerant to morphine", "She has too much effect (S3)."), ("Her pain has finally been controlled", "Jerking is toxicity (S17)."), ("She is in withdrawal from morphine", "She still receives it (S23)."), ("Her morphine was cleared too quickly", "The kidney clears less (S17).")], "S17"),
    Q(V, "A man starts oxycodone after surgery. Which second prescription is most often needed too?", "A bowel regimen", "Constipation persists (S10; S18).",
      [("A sleeping pill", "It adds respiratory depression (S10)."), ("A daily steroid", "Not taught (S10)."), ("A stimulant", "Not taught (S10)."), ("A muscle relaxant", "It adds sedation (S10).")], "S10; S18"),
    Q(V, "Which patient on hydrocodone has the highest risk of slowed breathing?", "A man with sleep apnea on lorazepam", "Sleep apnea and co-sedatives magnify risk (S18).",
      [("A man with eczema on a steroid cream", "No breathing risk (S18)."), ("A woman with gout on allopurinol", "Not a sedative (S10)."), ("A man with reflux on famotidine", "Not a sedative (S10)."), ("A woman with asthma on fluticasone", "Not a sedative (S10).")], "S10; S18"),
    Q(M, "Which opioid effect does not fade with time, so it must be treated for as long as the drug is used?", "Constipation", "It persists (S18).",
      [("Nausea", "It may improve (S18)."), ("Sedation", "Tolerance forms (p. 590)."), ("Euphoria", "Tolerance forms (p. 590)."), ("Pain relief", "Tolerance forms (p. 590).")], "S18; p. 590"),
    Q(M, "Which finding shows opioid effect even in a person who is highly tolerant?", "Pinpoint pupils", "Little tolerance develops to miosis (S10; p. 591).",
      [("Vomiting", "Tolerance develops (p. 590)."), ("Deep sedation", "Tolerance develops (p. 590)."), ("Strong euphoria", "Tolerance develops (p. 590)."), ("Dilated pupils", "Seen in withdrawal (S23).")], "S10; p. 591"),
])

# ------------------------------------------------------------------ 3. fentanyl and methadone
C[FEN] = part("drug_class", ["P7.1", *ALLG], {
    "overview": [("Two full agonists with their own rules. Fentanyl is fast and potent; its patch is slow. Methadone is slow, variable, and affects the heart.", "S11; S12; S13; S14")],
    "prototype": [
        ("**Fentanyl** (intravenous, transdermal): Highly Potent Synthetic Opioid Agonist.", "S11"),
        ("**Methadone** (oral, intravenous): Long-Acting Mu Opioid Receptor Agonist.", "S13"),
    ],
    "moa": [
        ("Fentanyl: potent full mu opioid receptor agonism with rapid brain entry.", "S11"),
        ("Methadone: mu opioid receptor agonism plus N-methyl-D-aspartate (NMDA) receptor and monoamine effects.", "S13"),
    ],
    "indications": [
        ("Fentanyl: anesthesia and severe pain. Transdermal therapy only for opioid-tolerant chronic pain patients.", "S11"),
        ("Methadone: pain and opioid use disorder treatment.", "S13"),
    ],
    "adverse": [
        ("Fentanyl: profound respiratory depression, sedation, constipation. Chest-wall rigidity with rapid high exposure.", "S12"),
        ("Methadone: respiratory depression, sedation, constipation, and QT prolongation with torsades de pointes.", "S14"),
    ],
    "contra": [("Fentanyl patches are not for acute pain or opioid-naive patients.", "S12")],
    "interactions": [
        ("Fentanyl: strong metabolism inhibitors increase exposure. Other depressants add toxicity.", "S12"),
        ("Methadone: many metabolism interactions, plus other cardiac-risk and sedative medications.", "S14"),
    ],
    "pk": [
        ("Heat can increase fentanyl patch absorption: no heating pads, and watch a fever.", "S12"),
        ("Methadone’s long, variable half-life creates accumulation risk. Breathing can fail days after a dose increase.", "S14; S28"),
    ],
    "monitoring": [("Methadone requires careful titration, interaction review, and program-specific rules for opioid use disorder.", "S14")],
}, figures=[
    {"image": "P2L07_vent.png", "title": "Two ways to stop breathing, one way to stop the heart", "src": "S10; S11; S12; S14",
     "caption": "Schematic (illustrative): opioids slow the breathing drive in the brainstem. Fentanyl given fast can also stiffen the chest wall. Methadone adds a rhythm risk.",
     "viz": {"type": "pathway", "title": "breathing, chest wall, rhythm", "chart": True, "h": 298, "point": "Every opioid slows breathing. Ask what else this one does.",
             "nodes": [node("fen", "Fentanyl", 10, 46, 230, "blue"), node("met", "Methadone", 10, 190, 230, "deep"), node("ch", "Rigid chest wall", 350, 10, 270, "coral"), node("bs", "Slow breathing", 350, 82, 270, "coral"), node("gut", "Sedation, constipation", 350, 154, 270, "amber"), node("ht", "Long QT, torsades", 350, 226, 270, "coral")],
             "edges": [["fen", "ch"], ["fen", "bs"], ["fen", "gut"], ["met", "bs"], ["met", "gut"], ["met", "ht"]],
             "drugs": [{"label": "Fentanyl", "at": "fen", "on": ["bs", "ch", "gut"], "note": "Chest-wall rigidity with rapid high exposure. (S11; S12)"}, {"label": "Methadone", "at": "met", "on": ["bs", "ht", "gut"], "note": "Long, variable half-life; QT prolongation. (S13; S14)"}],
             "read": "Pick a drug and see every place it acts."}},
], hooks=[why("Why can a methadone patient die on day four of a dose that seemed fine on day one? The half-life is long and varies widely. Each dose lands on what is left of the last one.", "S14; S28; p. 597")],
high_yield=[("Fentanyl patch: opioid-tolerant patients only, no heat.", "S11; S12"), ("Methadone: long QT, builds up.", "S14"), ("Stiff chest after rapid IV fentanyl.", "S12")],
questions=[
    Q(M, "Why can methadone cause trouble days after a dose increase?", "Its half-life is long and variable", "Accumulation risk (S14; S28).",
      [("Its half-life is only a few minutes", "It is long (S14)."), ("Its metabolites collect in the kidney", "None important (S17)."), ("Its absorption rises with body heat", "That is the fentanyl patch (S12)."), ("Its receptor binding is irreversible", "Not taught (S13).")], "S14; S28"),
    Q(V, "A woman who has never taken an opioid sprains her ankle. A friend offers a fentanyl patch. Why is this dangerous?", "It is only for opioid-tolerant patients", "Not for acute pain or opioid-naive patients (S11; S12).",
      [("It works too weakly to treat a sprain", "It is highly potent (S11)."), ("It cannot pass through normal skin", "It is transdermal (S11)."), ("It causes seizures in every new user", "Not taught (S12)."), ("It must be swallowed with some food", "It is a patch (S11).")], "S11; S12"),
    Q(V, "A man with a stable fentanyl patch falls asleep on a heating pad and is found drowsy, breathing 6 times a minute. What happened?", "Heat increased the drug’s absorption", "Heat can increase patch absorption (S12).",
      [("Heat destroyed the drug in the patch", "He has too much effect (S12)."), ("Heat put him into opioid withdrawal", "Withdrawal does not slow breathing (S23)."), ("Heat turned fentanyl into morphine", "Not taught (S12)."), ("Heat blocked his opioid receptors", "He has excess effect (S12).")], "S12"),
    Q(V, "A man on methadone starts an antibiotic, then faints. His heart tracing shows a very long QT interval. What is the danger?", "Torsades de pointes", "QT prolongation; torsades (S14).",
      [("Serotonin syndrome", "Does not explain the QT (S14)."), ("Chest-wall rigidity", "That is fast fentanyl (S12)."), ("Pulmonary edema", "Rare with naloxone (S22)."), ("Hyponatremia", "That is MDMA (S42).")], "S14"),
    Q(M, "Which two extra actions does methadone have besides the mu receptor?", "NMDA receptor and monoamine effects", "Mechanism (S13).",
      [("Sodium channel and calcium effects", "Cocaine blocks sodium channels (S37)."), ("Cannabinoid and serotonin 2A effects", "Other substances (S45; S49)."), ("GABA receptor and histamine effects", "Not taught (S13)."), ("Dopamine blocker and nicotine effects", "Not taught (S13).")], "S13"),
    Q(V, "During anesthesia, fentanyl is pushed rapidly. The chest becomes stiff and the patient cannot be ventilated. What is this?", "Chest-wall rigidity from fentanyl", "Rapid high exposure (S12).",
      [("Bronchospasm from an asthma attack", "The chest wall itself is stiff (S12)."), ("Withdrawal from an earlier opioid", "Not the pattern (S23)."), ("Torsades from a prolonged QT", "That is methadone (S14)."), ("A seizure from tramadol use", "Not the drug given (S16).")], "S12"),
])

# ------------------------------------------------------------------ 4. tramadol and tapentadol
C[ATY] = part("drug_class", ["P7.1", *ALLG], {
    "overview": [("Half opioid, half antidepressant. They look mild, but they add two dangers of their own: seizures and serotonin syndrome.", "S15; S16")],
    "prototype": [("**Tramadol**, tapentadol (oral): Atypical Opioid Analgesics.", "S15")],
    "moa": [("Mu opioid receptor agonism plus monoamine reuptake effects. Tramadol depends partly on active metabolism.", "S15")],
    "indications": [("Selected moderate pain.", "S15")],
    "adverse": [
        ("Sedation, respiratory depression, nausea.", "S16"),
        ("Seizure and serotonin syndrome.", "S16"),
    ],
    "contra": [
        ("Monoamine oxidase inhibitors are contraindicated (14-day washout).", "S16"),
        ("Tramadol is contraindicated in children under 12.", "S16"),
        ("Tramadol is contraindicated under 18 following tonsillectomy or adenoidectomy.", "S16"),
    ],
    "interactions": [("Serotonergic medications and other depressants.", "S16")],
    "pearls": [("Not safer substitutes for opioids. Tramadol response varies with metabolism; both require kidney/liver and interaction review.", "S16")],
}, figures=[
    {"image": "P2L07_tram.png", "title": "One drug, two targets, two kinds of trouble", "src": "S15; S16",
     "caption": "Schematic (illustrative): tramadol eases pain through the mu receptor and by keeping monoamines in the synapse. The same two actions explain its adverse effects.",
     "viz": {"type": "pathway", "title": "atypical opioids", "h": 340,
             "point": "Pain relief from both sides. Slow breathing from one, serotonin trouble from the other.",
             "nodes": [node("re", "Monoamine\nreuptake", 10, 20, 150, "amber", "membrane"), node("mo", "Monoamines\nin the synapse", 230, 20, 150, "blue", "molecule"), node("mu", "Mu receptor", 10, 220, 150, "teal", "membrane"), node("pr", "Pain relief", 230, 220, 130, "sage", "shield"),
                       node("ss", "Serotonin\nsyndrome", 460, 20, 140, "coral", "effect"), node("rd", "Slow\nbreathing", 460, 220, 140, "coral", "lungs")],
             "edges": [["re", "mo"], ["mo", "pr"], ["mo", "ss"], ["mu", "pr"], ["mu", "rd"]],
             "drugs": [{"label": "Tramadol", "at": "re", "less": ["re"], "more": ["mo", "mu", "pr", "rd"], "note": "Also lowers the seizure threshold. (S15; S16)"},
                       {"label": "Tramadol + a serotonergic drug", "at": "re", "less": ["re"], "more": ["mo", "mu", "pr", "ss", "rd"], "note": "The serotonin adds up. With an MAO inhibitor it is contraindicated. (S16)"}],
             "read": "Compare tramadol alone with tramadol plus a serotonergic drug."}},
], hooks=[why("Why did tramadol do nothing for one patient and too much for another? The body must convert it, and people convert at different speeds. Some barely do; some do it fast.", "S15; S16; p. 600")],
high_yield=[("Tramadol + SSRI: serotonin syndrome and seizures.", "S16"), ("Never in children under 12.", "S16"), ("MAO inhibitor: 14 days apart.", "S16")],
questions=[
    Q(V, "A woman on sertraline starts tramadol. Two days later she is sweating, shaking and has overactive reflexes. What is happening?", "Serotonin syndrome", "Serotonergic medications plus tramadol (S16).",
      [("Opioid withdrawal", "She just started the drug (S23)."), ("Opioid overdose", "Overdose is quiet and slow (S20)."), ("Kidney failure", "Not the pattern (S17)."), ("Torsades de pointes", "That is methadone (S14).")], "S16"),
    Q(V, "A 10-year-old needs pain relief after breaking an arm. Which drug is contraindicated at this age?", "Tramadol", "Contraindicated under 12 (S16).",
      [("Acetaminophen", "A nonopioid (S10)."), ("Ibuprofen", "A nonopioid (S10)."), ("Ice and a splint", "Not a drug problem."), ("Naproxen", "A nonopioid (S10).")], "S16"),
    Q(V, "A man with epilepsy asks for tramadol because it is “not a real opioid.” Which reply is best?", "It is an opioid, and it can cause seizures", "Mu agonist; seizure risk (S15; S16).",
      [("It is not an opioid, so it is safe for you", "It is a mu agonist (S15)."), ("It is an opioid, but it prevents seizures", "It can cause them (S16)."), ("It is not an opioid, but it slows the heart", "It is an opioid (S15)."), ("It is safe if you skip your seizure drug", "Dangerous advice (S16).")], "S15; S16"),
    Q(M, "What do tramadol and tapentadol do that morphine does not?", "They slow monoamine reuptake", "Added monoamine reuptake effects (S15).",
      [("They block the mu receptor", "They activate it (S15)."), ("They empty dopamine vesicles", "Amphetamine disrupts storage (S39)."), ("They open potassium channels", "Mu agonists all do (S7)."), ("They block NMDA channels", "Ketamine does (S51).")], "S9; S15"),
    Q(M, "Two patients take the same tramadol dose. One gets no relief. What best explains this?", "Its effect depends partly on metabolism", "Response varies with metabolism (S15; S16).",
      [("Its effect depends on the patient’s height", "Not taught."), ("It works only if injected into muscle", "It is oral (S15)."), ("It blocks the pain relief of others", "Not its action (S15)."), ("It needs a month to begin working", "Not taught (S15).")], "S15; S16"),
])

# ------------------------------------------------------------------ 5. overdose and naloxone
C[OVD] = part("drug_class", ["P7.2", *ALLG], {
    "overview": [("Air first, naloxone next, then stay. Naloxone is short, and many opioids outlast it.", "S20; S22; S57")],
    "prototype": [("**Naloxone** (intranasal, intramuscular, intravenous, subcutaneous): Opioid Receptor Antagonist for Emergency Reversal.", "S21")],
    "moa": [("Competitively blocks opioid receptors, so it pushes the opioid off.", "S21")],
    "indications": [("Emergency reversal of opioid-induced respiratory depression.", "S21")],
    "adverse": [
        ("Precipitated withdrawal, agitation, vomiting, pain recurrence.", "S22"),
        ("Rare pulmonary edema.", "S22"),
    ],
    "interactions": [("Opioids are antagonized; no reversal of nonopioid sedatives.", "S22")],
    "monitoring": [
        ("Support ventilation before and after naloxone. Repeat treatment and monitoring may be needed because naloxone can wear off first.", "S22"),
        ("Repeat intranasal naloxone every 2–3 minutes as needed.", "S22"),
    ],
    "pearls": [
        ("**Recognize:** unresponsive, slow or absent breathing, pinpoint pupils, blue lips. Do not wait for every sign.", "S20"),
        ("**Respond:** call 911, support the airway and breathing, give naloxone, repeat, stay. Recovery position only once breathing is normal.", "S20"),
        ("**Higher risk:** fentanyl or unknown supply, benzodiazepines or alcohol, reduced tolerance, kidney or liver impairment, sleep apnea.", "S20"),
        ("Naloxone reverses opioid effects temporarily; breathing support and continued monitoring remain essential.", "S57"),
    ],
}, figures=[
    {"image": "P2L07_overdose.png", "title": "Opioid overdose, step by step", "src": "S20; S21; S22",
     "caption": "Schematic (illustrative): the order matters. Breathing support comes before the drug and continues after it.",
     "viz": {"type": "pathway", "title": "overdose response", "chart": True, "h": 360,
             "point": "Do not wait for every sign. The patient dies from lack of air, not lack of naloxone.",
             "nodes": [node("call", "Call 911", 10, 10, 140, "blue", "clock"), node("air", "Support\nbreathing", 130, 80, 140, "blue", "lungs"), node("nal", "Give\nnaloxone", 260, 150, 140, "sage", "pill"), node("rep", "Repeat every\n2–3 minutes", 390, 220, 140, "amber", "clock"), node("stay", "Stay and\nmonitor", 500, 290, 140, "deep", "shield")],
             "edges": [["call", "air"], ["air", "nal"], ["nal", "rep"], ["rep", "stay"]],
             "drugs": [{"label": "Intranasal naloxone", "at": "nal", "act": "up", "on": ["call", "air", "nal", "rep", "stay"], "note": "Competitively blocks opioid receptors. It can wear off first. (S21; S22)"},
                       {"label": "A benzodiazepine is also present", "at": "air", "act": "up", "on": ["call", "air", "nal", "rep", "stay"], "note": "Naloxone does not reverse it, so breathing support matters even more. (S20; S22)"}],
             "read": "Walk the steps, then add a benzodiazepine."}},
], hooks=[why("Why stay after the patient wakes up? Naloxone lasts about an hour or two. The opioid may last longer, so the patient can stop breathing again once it wears off.", "S22; p. 601; p. 602")],
high_yield=[("Pinpoint pupils + slow breathing: support air, give naloxone.", "S20"), ("Awake now does not mean safe: watch for re-sedation.", "S22"), ("No response to naloxone: think of another sedative.", "S22")],
questions=[
    Q(V, "A man is found blue and unresponsive, breathing three times a minute, with tiny pupils. You have called 911. What comes next?", "Support his breathing, then give naloxone", "Support ventilation before and after naloxone (S20; S22).",
      [("Place him on his side and wait for help", "Recovery position only once breathing is normal (S20)."), ("Give naloxone and leave to find his friends", "Stay with him (S20)."), ("Wait to see whether a second sign appears", "Do not wait for every sign (S20)."), ("Give him flumazenil and then black coffee", "Not an opioid reversal (S22).")], "S20; S22"),
    Q(V, "A woman wakes after one naloxone dose and wants to leave. She had swallowed long-acting oxycodone. What is the risk?", "The naloxone may wear off first", "Monitoring must continue (S22).",
      [("The naloxone may last for days", "It is short (S22)."), ("The oxycodone has left her body", "It is long acting."), ("The naloxone may cause addiction", "Not taught (S22)."), ("The oxycodone has turned to morphine", "Not taught (S22).")], "S22"),
    Q(V, "After three doses of naloxone a man’s pupils are larger, but he still barely breathes. An empty alprazolam bottle is nearby. What explains this?", "Naloxone does not reverse alprazolam", "No reversal of nonopioid sedatives (S22).",
      [("Naloxone needs a full day to work", "It works in minutes (p. 601)."), ("Naloxone makes alprazolam stronger", "Not taught (S22)."), ("Naloxone was given by a wrong route", "His pupils responded (S21)."), ("Naloxone works only for fentanyl", "It blocks opioids generally (S21).")], "S22"),
    Q(V, "Seconds after a large naloxone dose, a man who uses heroin daily vomits, shouts and sweats. What is this?", "Precipitated withdrawal", "Adverse effects of naloxone (S22).",
      [("A naloxone allergy", "The pattern is withdrawal (S22)."), ("A second overdose", "He is alert and agitated (S20)."), ("Serotonin syndrome", "Naloxone is not serotonergic (S21)."), ("Cocaine toxicity", "The timing fits naloxone (S22).")], "S22"),
    Q(M, "How does naloxone reverse an overdose?", "It competes for the opioid receptor", "Competitive blocker (S21).",
      [("It speeds clearance of the opioid", "It blocks receptors (S21)."), ("It stimulates the breathing center", "Not directly (S21)."), ("It binds the opioid in the blood", "Not its action (S21)."), ("It partly activates the receptor", "That is buprenorphine (S25).")], "S21"),
    Q(M, "Which patient has the highest overdose risk from their usual old dose?", "One released from prison yesterday", "Reduced tolerance sharply raises risk (S20; S32).",
      [("One who has used it daily for a year", "Tolerance is present (S3)."), ("One who carries naloxone at home", "That lowers the risk (S32)."), ("One who has never used it alone", "That lowers the risk (S32)."), ("One who started methadone last year", "Treatment lowers mortality (S57).")], "S20; S32"),
])

# ------------------------------------------------------------------ 6. withdrawal and MOUD
C[OUD] = part("drug_class", ["P7.1", "P7.2", *ALLG], {
    "overview": [("Three drugs with distinct roles: buprenorphine partly fills the receptor, methadone fully fills it, naltrexone blocks it. Medication treatment is first-line care, not a reward for abstinence.", "S31; S32; S57")],
    "prototype": [
        ("**Buprenorphine**, buprenorphine/naloxone (sublingual/buccal, long-acting injection): Partial Mu Opioid Receptor Agonist.", "S25"),
        ("**Methadone** (oral): Full Mu Opioid Receptor Agonist for Opioid Use Disorder.", "S27"),
        ("**Naltrexone** (intramuscular extended release preferred; oral): Long-Acting Opioid Receptor Antagonist.", "S29"),
    ],
    "moa": [
        ("Buprenorphine: high-affinity partial mu agonism and kappa antagonism.", "S25"),
        ("Methadone: long-acting full mu opioid receptor agonism suppresses withdrawal and craving.", "S27"),
        ("Naltrexone: blocks opioid receptors and prevents opioid effects.", "S29"),
    ],
    "indications": [
        ("Buprenorphine: opioid use disorder and selected pain applications. Flexible office-based treatment.", "S25; S31"),
        ("Methadone: opioid use disorder through an authorized program. Useful with high tolerance or prior treatment response.", "S27; S31"),
        ("Naltrexone: relapse prevention after complete opioid withdrawal; also alcohol use disorder.", "S29"),
    ],
    "adverse": [
        ("Buprenorphine: sedation, constipation, precipitated withdrawal, respiratory depression with co-sedatives.", "S26"),
        ("Methadone: respiratory depression, sedation, constipation, QT prolongation with torsades de pointes.", "S28"),
        ("Naltrexone: nausea, headache, liver effects, precipitated withdrawal.", "S30"),
    ],
    "interactions": [
        ("Buprenorphine: benzodiazepines, alcohol, and other depressants. Full agonists may be displaced.", "S26"),
        ("Methadone: many metabolism and cardiac interactions; other depressants.", "S28"),
        ("Naltrexone: blocks opioid analgesia; other hepatotoxic medications.", "S30"),
    ],
    "monitoring": [
        ("Buprenorphine: begin when appropriate withdrawal or a validated alternative induction strategy is present.", "S26"),
        ("Methadone: early treatment and dose changes carry accumulation risk. Monitor sedation, breathing, interactions, and cardiac risk.", "S28"),
        ("Naltrexone: requires opioid abstinence, typically 7–14 days. Plan pain management before initiation.", "S30"),
        ("Naltrexone is an antagonist with no opioid agonist effect. It requires complete withdrawal before initiation.", "S31"),
    ],
    "pearls": [
        ("**Withdrawal:** anxiety and craving, yawning, lacrimation, rhinorrhea, piloerection, sweating, mydriasis, pain, vomiting, diarrhea.", "S23"),
        ("Withdrawal is usually not fatal by itself. Dehydration and pregnancy require attention.", "S23"),
        ("Relapse after lost tolerance creates overdose risk. So does stopping naltrexone.", "S23; S30"),
        ("Do not withhold buprenorphine solely because benzodiazepines are used; manage risk.", "S26"),
    ],
}, figures=[
    {"image": "P2L07_moud.png", "title": "Fill it, half-fill it, or block it", "src": "S25; S26; S27; S29; S30; S31",
     "caption": "Schematic (illustrative): the three drugs meet the same receptor in different ways. That decides who can start, and when.",
     "viz": {"type": "pathway", "title": "opioid use disorder drugs", "h": 340,
             "point": "Methadone fills the receptor, buprenorphine partly fills it, naltrexone blocks it.",
             "nodes": [node("her", "Heroin or\nfentanyl", 10, 110, 140, "coral", "molecule"), node("mu", "Mu receptor", 230, 110, 140, "teal", "membrane"), node("wd", "Withdrawal\nand craving", 460, 20, 150, "amber", "effect"), node("rd", "Slow\nbreathing", 460, 220, 150, "coral", "lungs")],
             "edges": [["her", "mu"], ["mu", "wd"], ["mu", "rd"]],
             "drugs": [{"label": "Methadone", "at": "mu", "act": "up", "more": ["mu", "rd"], "less": ["wd"], "note": "Full agonist, in an authorized program. Long QT; builds up. (S27; S28)"},
                       {"label": "Buprenorphine, already in withdrawal", "at": "mu", "act": "up", "more": ["mu"], "less": ["wd"], "note": "Partial agonist with high affinity. Office-based. (S25; S26; S31)"},
                       {"label": "Buprenorphine, too early", "at": "mu", "less": ["mu"], "more": ["wd"], "note": "It displaces the full agonist but activates less: precipitated withdrawal. (S26)"},
                       {"label": "Naltrexone, too early", "at": "mu", "less": ["mu", "rd"], "more": ["wd"], "note": "Needs 7–14 days without opioids. (S29; S30)"}],
             "read": "Compare buprenorphine at the right time with buprenorphine too early."}},
], comparisons=[
    {"title": "Which drug fits which patient?", "columns": ["", "Buprenorphine", "Methadone", "Naltrexone"],
     "rows": [["Receptor action", "Partial agonist", "Full agonist", "Antagonist"], ["Where", "Office", "Authorized program", "Office; monthly injection preferred"], ["Before starting", "Already in withdrawal, or a validated alternative", "No withdrawal needed", "7–14 days without opioids"], ["Main danger", "Precipitated withdrawal; co-sedatives", "Accumulation; long QT", "Overdose after stopping; no opioid pain relief"], ["Good fit", "Wants flexible care", "High tolerance, prior response", "Fully withdrawn; also alcohol use disorder"]], "src": "S25; S26; S27; S28; S29; S30; S31"},
], hooks=[why("Why wait for withdrawal before buprenorphine? It holds the receptor tighter than heroin but turns it on less. Give it too early and it swaps a full signal for half a signal.", "S26")],
high_yield=[("Buprenorphine too early: precipitated withdrawal.", "S26"), ("Naltrexone: 7–14 days opioid-free first.", "S30"), ("Withdrawal: big pupils, runny nose, gooseflesh, diarrhea.", "S23")],
questions=[
    Q(V, "A man used heroin two hours ago and has no withdrawal signs. He asks for buprenorphine now. What is the concern?", "It could cause sudden withdrawal", "It displaces the full agonist (S26).",
      [("It could cause fatal liver failure", "Not the taught concern (S26)."), ("It could prolong his QT interval", "That is methadone (S28)."), ("It could raise his blood sugar", "Not taught (S26)."), ("It could block it for two weeks", "Not taught (S26).")], "S26"),
    Q(V, "A woman stopped heroin yesterday. She wants the monthly naltrexone injection today. What should you do?", "Wait until she is opioid-free 7–14 days", "Requires opioid abstinence (S30).",
      [("Give it today to stop her cravings faster", "Precipitated withdrawal (S30)."), ("Give half the injection today and half later", "Still precipitates withdrawal (S30)."), ("Give it today together with methadone", "It blocks methadone (S29)."), ("Refuse, since it treats only alcohol use", "It treats both (S29).")], "S29; S30"),
    Q(V, "A yawning, sweating patient has a runny nose, gooseflesh, wide pupils and diarrhea. Which state is this?", "Opioid withdrawal", "Features (S23).",
      [("Opioid overdose", "Pinpoint pupils, slow breathing (S20)."), ("Cocaine toxicity", "No runny nose or gooseflesh pattern (S38)."), ("Cannabis intoxication", "Not the pattern (S46)."), ("Naloxone allergy", "Not the pattern (S22).")], "S23"),
    Q(V, "A man on daily high-dose fentanyl has failed buprenorphine twice. He is willing to visit a clinic every day. Which drug fits best?", "Methadone", "High tolerance; structured program (S31).",
      [("Naltrexone", "Needs complete withdrawal (S31)."), ("Naloxone", "Emergency reversal only (S21)."), ("Tramadol", "Not an opioid use disorder drug (S15)."), ("Clonidine alone", "Eases withdrawal only (p. 620).")], "S27; S31"),
    Q(V, "A patient with opioid use disorder also takes a prescribed benzodiazepine. Should buprenorphine be refused?", "No, start it and manage the added risk", "Do not withhold solely for this (S26).",
      [("Yes, until the benzodiazepine is stopped", "Do not withhold (S26)."), ("Yes, because the pair is always fatal", "Manage the risk (S26)."), ("No, because the pair has no added risk", "Co-sedatives add risk (S26)."), ("No, because buprenorphine is a stimulant", "It is an opioid (S25).")], "S26"),
    Q(M, "Which description fits buprenorphine?", "High affinity, partial effect at mu", "Partial mu agonist, kappa antagonist (S25).",
      [("Low affinity, full effect at mu", "It has high affinity (S25)."), ("High affinity, no effect at mu", "That is an antagonist (S29)."), ("High affinity, full effect at kappa", "It blocks kappa (S25)."), ("Low affinity, no effect at mu", "Not buprenorphine (S25).")], "S25"),
    Q(M, "A woman on monthly naltrexone needs surgery. Why must the team plan ahead?", "Opioid pain drugs will not work", "Naltrexone blocks opioid analgesia (S30).",
      [("Anesthesia gases will not work", "Not taught (S30)."), ("Local numbing will not work", "Not an opioid (S30)."), ("Antibiotics will not work", "Not affected (S30)."), ("Acetaminophen will not work", "Not an opioid (S30).")], "S30"),
])

# ------------------------------------------------------------------ 7. reward
C[REW] = part("concept", ["P7.1", "G2"], {
    "how": [
        ("Acute effect: substances increase dopamine signaling through different targets.", "S35"),
        ("Reward and reinforcement strengthen learned associations.", "S35"),
        ("Repeated exposure: neural adaptation, then tolerance and withdrawal.", "S35"),
        ("Cue-driven craving and compulsive use can persist after withdrawal ends.", "S35"),
    ],
    "examples": [
        ("**Opioids** quiet the GABA neurons that hold dopamine cells back, so dopamine is released.", "S34"),
        ("**Nicotine** opens alpha-4 beta-2 nicotinic receptors. **Cocaine** blocks monoamine transporters. **Amphetamine** reverses them.", "S34"),
        ("**THC** acts at cannabinoid type 1 receptors. **Benzodiazepines** act at GABA type A receptors.", "S34"),
        ("**Psilocybin** partly activates serotonin 2A receptors. **Ketamine and phencyclidine** block NMDA channels.", "S34"),
    ],
    "clinical": [("Physical withdrawal ends in days. Craving can return months later, set off by a place, a person, or stress.", "S35; p. 610")],
    "traps": [("Finishing withdrawal is not a cure. It removes tolerance and leaves the craving, which is the most dangerous mix.", "S23; S32; S35")],
}, figures=[
    {"image": "P2L07_reward.png", "title": "Different targets, one reward pathway", "src": "S34; S35; S37; S39",
     "caption": "Schematic (illustrative): dopamine cells in the midbrain send their signal to the nucleus accumbens. Each drug raises that signal at a different point.",
     "viz": {"type": "pathway", "title": "mesolimbic reward circuit", "h": 340,
             "point": "Opioids release the brake. Cocaine blocks the exit. Amphetamine reverses it.",
             "nodes": [node("gaba", "GABA neuron:\nthe brake", 10, 200, 150, "amber", "nerve"), node("vta", "Dopamine\nneuron", 230, 200, 150, "blue", "nerve"), node("dat", "Dopamine\ntransporter", 430, 230, 140, "amber", "membrane"), node("da", "Dopamine in\nthe accumbens", 330, 60, 150, "teal", "molecule"), node("rw", "Reward and\nlearning", 500, 20, 130, "coral", "brain")],
             "edges": [["gaba", "vta"], ["vta", "da"], ["dat", "da"], ["da", "rw"]],
             "drugs": [{"label": "Heroin", "at": "gaba", "less": ["gaba"], "more": ["vta", "da", "rw"], "note": "Opioids inhibit the GABA neurons, so dopamine cells are set free. (S34; S35)"},
                       {"label": "Nicotine", "at": "vta", "act": "up", "more": ["vta", "da", "rw"], "note": "Opens alpha-4 beta-2 nicotinic receptors. (S34)"},
                       {"label": "Cocaine", "at": "dat", "off": ["dat"], "more": ["da", "rw"], "note": "Blocks the transporter: dopamine cannot leave. (S34; S37)"},
                       {"label": "Amphetamine", "at": "dat", "act": "up", "more": ["da", "rw"], "note": "Reverses the transporter and empties the vesicles. (S34; S39)"}],
             "read": "Try all four. Every path ends at the same place."}},
], hooks=[why("Why does a clean needle or an old street corner trigger craving years later? Dopamine teaches the brain which cues predict the drug. That learning outlasts the withdrawal.", "S35")],
high_yield=[("Cocaine blocks the transporter. Amphetamine reverses it.", "S34; S57"), ("Opioids: less GABA brake, more dopamine.", "S34"), ("Craving outlasts withdrawal.", "S35")],
questions=[
    Q(V, "Two years after his last heroin use, a man passes his old apartment and has intense craving. What explains it?", "A learned cue in the reward circuit", "Cue-driven craving can persist after withdrawal ends (S35).",
      [("A late phase of physical withdrawal", "Withdrawal ended long ago (S35)."), ("A small amount of heroin still in fat", "Not taught."), ("A slow liver breakdown of heroin", "Not taught."), ("A new allergy to his surroundings", "Not the pattern.")], "S35"),
    Q(M, "How do opioids raise dopamine in the reward circuit?", "They quiet the GABA neurons that hold it back", "Disinhibition (S34).",
      [("They block the transporter that takes it up", "That is cocaine (S37)."), ("They reverse the transporter that clears it", "That is amphetamine (S39)."), ("They stimulate the receptors that respond to it", "That is a dopamine agonist (P2 L06 S12)."), ("They destroy the enzyme that breaks it down", "Not taught (S34).")], "S34"),
    Q(M, "Which target does nicotine act on in the reward circuit?", "Alpha-4 beta-2 nicotinic receptors", "Nicotine (S34).",
      [("Cannabinoid type 1 receptors", "That is THC (S34)."), ("Serotonin type 2A receptors", "That is psilocybin (S34)."), ("NMDA receptor channels", "That is ketamine (S34)."), ("GABA type A receptors", "That is a benzodiazepine (S34).")], "S34"),
    Q(M, "What do all addictive drugs share, although their targets differ?", "They raise dopamine signaling", "Different targets, same circuit (S35).",
      [("They block opioid receptors", "Only antagonists do (S29)."), ("They cause pinpoint pupils", "Only opioids do (S10)."), ("They all slow the breathing", "Stimulants do not (S43)."), ("They all raise body heat", "Opioids do not (S20).")], "S35"),
])

# ------------------------------------------------------------------ 8. cocaine
C[COC] = part("drug_class", ["P7.1", *ALLG], {
    "overview": [("Two drugs in one: a stimulant that squeezes arteries, and a local anesthetic that slows the heart’s wiring.", "S37; S38")],
    "prototype": [("**Cocaine** (intranasal, smoked, intravenous, oral/mucosal exposure): Monoamine Transporter Inhibitor.", "S37")],
    "moa": [("Blocks dopamine, norepinephrine, and serotonin transporters; also blocks sodium channels.", "S37")],
    "indications": [("No routine therapeutic systemic use; local anesthetic use is specialized.", "S37")],
    "adverse": [
        ("Hypertension, tachycardia, arrhythmia, ischemia.", "S38"),
        ("Seizure, hyperthermia, psychosis.", "S38"),
    ],
    "interactions": [("Other sympathomimetics; cardiac-risk and serotonergic medications.", "S38")],
    "monitoring": [
        ("Acute toxicity: supportive care, and benzodiazepines for agitation or seizure. Coronary vasoconstriction and sodium-channel effects matter.", "S38"),
        ("Sodium bicarbonate for sodium-channel blockade cardiotoxicity.", "S38"),
    ],
    "pearls": [("Cocaine blocks monoamine transporters, whereas amphetamine reverses transport and disrupts vesicular storage.", "S57")],
}, figures=[
    {"image": "P2L07_cocaine.png", "title": "What cocaine does to the heart and brain", "src": "S37; S38",
     "caption": "Schematic (illustrative): the transporter block drives pressure, pulse and spasm; the sodium-channel block slows conduction. Each has its own antidote.",
     "viz": {"type": "pathway", "title": "cocaine toxicity", "chart": True, "h": 298, "point": "Agitated and hot: benzodiazepine. Slowed conduction: sodium bicarbonate.",
             "nodes": [node("mt", "Monoamine transporters\nblocked", 10, 46, 230, "blue"), node("na", "Sodium channels\nblocked", 10, 190, 230, "deep"), node("br", "Seizure, psychosis", 350, 10, 270, "coral"), node("tp", "Overheating", 350, 82, 270, "coral"), node("ar", "High pressure, artery spasm", 350, 154, 270, "amber"), node("ht", "Arrhythmia", 350, 226, 270, "coral")],
             "edges": [["mt", "br"], ["mt", "tp"], ["mt", "ar"], ["na", "ht"]],
             "drugs": [{"label": "Cocaine", "on": ["mt", "na", "br", "ht", "ar", "tp"], "note": "Blocks monoamine transporters and sodium channels. (S37; S38)"}, {"label": "Benzodiazepine", "at": "br", "on": ["br"], "note": "For agitation or seizure. (S38)"}, {"label": "Sodium bicarbonate", "at": "na", "on": ["ht"], "note": "For sodium-channel blockade. (S38)"}],
             "read": "Pick cocaine, then each treatment."}},
], hooks=[why("Why can a healthy 28-year-old have a heart attack? Cocaine raises the heart’s demand and squeezes the coronary arteries at the same time.", "S38")],
high_yield=[("Young + chest pain + big pupils: ask about cocaine.", "S38; S43"), ("Cocaine agitation or seizure: benzodiazepine.", "S38"), ("Cocaine cardiotoxicity from sodium-channel block: sodium bicarbonate.", "S38")],
questions=[
    Q(M, "Which ion channel does cocaine block, besides the monoamine transporters?", "Sodium", "It also blocks sodium channels (S37).",
      [("Potassium", "Opioids open it (S7)."), ("Calcium", "Opioids reduce its entry (S7)."), ("Chloride", "Not taught (S37)."), ("Magnesium", "Not taught (S37).")], "S37"),
    Q(V, "A 27-year-old has crushing chest pain an hour after using cocaine. His pupils are wide and his pressure is 200/115. What caused the pain?", "Coronary artery spasm", "Coronary vasoconstriction (S38).",
      [("Chest-wall rigidity", "That is fast fentanyl (S12)."), ("Pulmonary edema", "Rare with naloxone (S22)."), ("Opioid withdrawal", "Not with this picture (S23)."), ("Low blood pressure", "It is very high (S38).")], "S38"),
    Q(V, "A man who used cocaine is agitated, sweating and has a seizure. Which drug is given first?", "Lorazepam", "Benzodiazepines for agitation or seizure (S38).",
      [("Naloxone", "Reverses opioids (S21)."), ("Haloperidol", "Not the taught first choice (S38)."), ("Naltrexone", "Prevents opioid relapse (S29)."), ("Flumazenil", "Reverses benzodiazepines.")], "S38"),
    Q(V, "Heart tracing in a cocaine overdose shows slowed conduction from sodium-channel block. What is the specific treatment?", "Sodium bicarbonate", "For sodium-channel blockade cardiotoxicity (S38).",
      [("Calcium gluconate", "Not the taught treatment (S38)."), ("Potassium chloride", "Not the taught treatment (S38)."), ("Magnesium oxide", "Not the taught treatment (S38)."), ("Oral naltrexone", "Blocks opioids (S29).")], "S38"),
    Q(M, "Which two actions explain cocaine’s effects?", "Transporter block and sodium-channel block", "Mechanism (S37).",
      [("Transporter reversal and vesicle emptying", "That is amphetamine (S39)."), ("Mu activation and slower gut movement", "That is an opioid (S7)."), ("NMDA block and serotonin 2A activation", "Other substances (S49; S51)."), ("GABA activation and calcium-channel block", "Not cocaine (S37).")], "S37"),
])

# ------------------------------------------------------------------ 9. amphetamines, MDMA
C[AMP] = part("drug_class", ["P7.1", *ALLG], {
    "overview": [("They do not block the exit; they push monoamines out. Heat is the killer. MDMA adds serotonin and low sodium.", "S39; S40; S41; S42")],
    "prototype": [
        ("**Amphetamine**, methamphetamine (oral, smoked, intranasal, intravenous): Monoamine Releasing Stimulants.", "S39"),
        ("**MDMA**, methylenedioxymethamphetamine (oral): Substituted Amphetamine.", "S41"),
    ],
    "moa": [
        ("Amphetamines reverse monoamine transporters and disrupt vesicular monoamine storage.", "S39"),
        ("MDMA reverses monoamine transporters, prominently increasing serotonin release.", "S41"),
    ],
    "indications": [
        ("Selected agents treat attention deficit hyperactivity disorder or narcolepsy; high misuse risk.", "S39"),
        ("MDMA: no routine approved therapeutic use.", "S41"),
    ],
    "adverse": [
        ("Amphetamines: hypertension, tachycardia, hyperthermia, agitation, psychosis, seizure.", "S40"),
        ("MDMA: hyperthermia, hyponatremia, serotonin syndrome, cardiovascular toxicity, mood decline after use.", "S42"),
    ],
    "contra": [("Amphetamines: monoamine oxidase inhibitors are contraindicated (14-day washout).", "S40")],
    "interactions": [
        ("Amphetamines: other sympathomimetics and serotonergic medications.", "S40"),
        ("MDMA: other serotonergic medications and stimulants.", "S42"),
    ],
    "monitoring": [
        ("Treat severe agitation and hyperthermia promptly. Benzodiazepines are first-line for severe agitation.", "S40"),
    ],
    "pearls": [
        ("**Stimulant intoxication:** tachycardia, hypertension, diaphoresis, mydriasis, hyperthermia, agitation, paranoia, psychosis, seizure.", "S43"),
        ("Its complications: arrhythmia, myocardial and cerebral ischemia, rhabdomyolysis, acidosis.", "S43"),
        ("Withdrawal commonly includes fatigue, sleep change, depressed mood, and craving.", "S40"),
        ("MDMA: high ambient temperature, exertion, and excessive water intake can worsen toxicity.", "S42"),
    ],
}, figures=[
    {"image": "P2L07_release.png", "title": "Block the exit, or push out the door", "src": "S37; S39; S41; S42",
     "caption": "Schematic (illustrative): normally the transporter takes monoamines back. Cocaine blocks it. Amphetamines run it backwards and empty the vesicles.",
     "viz": {"type": "pathway", "title": "monoamine transporter", "h": 340,
             "point": "Both raise monoamines. Amphetamine does not need the nerve to fire.",
             "nodes": [node("ves", "Monoamine\nvesicle", 60, 20, 140, "blue", "cell"), node("cyt", "Monoamines\nin the ending", 270, 20, 150, "blue", "molecule"), node("tr", "Transporter", 460, 60, 140, "amber", "membrane"), node("syn", "Monoamines in\nthe synapse", 270, 170, 160, "teal", "molecule"), node("sym", "Pressure,\npulse, heat", 160, 270, 140, "coral", "heart"), node("ser", "Serotonin\nsyndrome", 420, 270, 140, "coral", "effect")],
             "edges": [["ves", "cyt"], ["cyt", "tr"], ["tr", "syn"], ["syn", "sym"], ["syn", "ser"]],
             "drugs": [{"label": "Cocaine", "at": "tr", "off": ["tr"], "more": ["syn", "sym"], "note": "Blocks reuptake. (S37)"},
                       {"label": "Methamphetamine", "at": "tr", "act": "up", "less": ["ves"], "more": ["cyt", "syn", "sym"], "note": "Reverses the transporter and disrupts storage. (S39; S40)"},
                       {"label": "MDMA", "at": "tr", "act": "up", "less": ["ves"], "more": ["cyt", "syn", "sym", "ser"], "note": "Mostly serotonin. Heat, water and exertion make it worse. (S41; S42)"}],
             "read": "Compare cocaine with methamphetamine at the transporter."}},
], comparisons=[
    {"title": "Three stimulants", "columns": ["", "Cocaine", "Amphetamine", "MDMA"],
     "rows": [["At the transporter", "Blocks it", "Reverses it", "Reverses it, mostly serotonin"], ["Medical use", "Specialized local anesthetic", "ADHD, narcolepsy (selected)", "None approved"], ["Signature danger", "Coronary spasm, sodium-channel block", "Heat, psychosis", "Low sodium, serotonin syndrome"], ["First treatment for agitation", "Benzodiazepine", "Benzodiazepine", "Benzodiazepine; cool the patient"]], "src": "S37; S38; S39; S40; S41; S42"},
], hooks=[why("Why is drinking lots of water at a rave dangerous? MDMA can already lower sodium. Water dilutes it further, and the brain swells and seizes.", "S42")],
high_yield=[("Rave, hot, confused, low sodium: MDMA.", "S42"), ("Stimulant crash: sleep, hunger, low mood, craving.", "S40"), ("Severe stimulant agitation: benzodiazepine first.", "S40")],
questions=[
    Q(V, "At an all-night dance event, a woman drinks many bottles of water and then has a seizure. Her sodium is 116. Which drug fits?", "MDMA", "Hyponatremia (S42).",
      [("Heroin", "Slow breathing, tiny pupils (S20)."), ("Cannabis", "Not taught to lower sodium (S46)."), ("Ketamine", "Dissociation, nystagmus (S52)."), ("Psilocybin", "Perceptual change (S50).")], "S42"),
    Q(V, "A man who used methamphetamine is violent, with a temperature of 41 °C. What is the best first plan?", "Give a benzodiazepine and cool him", "Treat agitation and hyperthermia promptly (S40).",
      [("Give naloxone and let him sleep", "Not an opioid (S21)."), ("Give an SSRI and dim the lights", "Adds serotonin (S40)."), ("Give phenelzine and extra fluids", "MAO inhibitors are contraindicated (S40)."), ("Give nothing until he calms down", "Treat promptly (S40).")], "S40"),
    Q(V, "Two days after a week of methamphetamine use, a woman sleeps 16 hours, feels hopeless and craves the drug. What is this?", "Stimulant withdrawal", "Fatigue, sleep change, depressed mood, craving (S40).",
      [("Stimulant intoxication", "That is fast and hot (S43)."), ("Opioid withdrawal", "Would have diarrhea and gooseflesh (S23)."), ("Serotonin syndrome", "Not the pattern (S42)."), ("Opioid overdose", "Not the pattern (S20).")], "S40"),
    Q(M, "How does amphetamine differ from cocaine at the nerve ending?", "It reverses the transporter instead of blocking it", "Reverse transport, disrupt storage (S39; S57).",
      [("It blocks the transporter instead of reversing it", "That is cocaine (S37)."), ("It activates the mu receptor instead of blocking it", "That is an opioid (S9)."), ("It fills the vesicles instead of emptying them", "It disrupts storage (S39)."), ("It lowers dopamine instead of raising its level", "It raises it (S39).")], "S37; S39; S57"),
    Q(V, "A man took phenelzine until five days ago. He now wants to restart amphetamine for narcolepsy. What do you advise?", "Wait until 14 days have passed", "Contraindicated; 14-day washout (S40).",
      [("Restart at half of the old dose", "Still inside the washout (S40)."), ("Restart now and check a pressure", "Contraindicated (S40)."), ("Restart now with an SSRI added", "Adds serotonin (S40)."), ("Wait until one day has passed", "Too short (S40).")], "S40"),
])

# ------------------------------------------------------------------ 10. cannabinoids
C[THC] = part("drug_class", ["P7.1", *ALLG], {
    "overview": [("Two cannabinoids, two different drugs. THC activates the receptor and impairs. Cannabidiol does not, and treats rare epilepsies.", "S45; S47")],
    "prototype": [
        ("**Tetrahydrocannabinol (THC)**, dronabinol, nabilone (inhalation, oral): Cannabinoid Receptor Agonists.", "S45"),
        ("**Cannabidiol** (oral): Purified Cannabidiol.", "S47"),
    ],
    "moa": [
        ("THC: activate cannabinoid type 1 and type 2 receptors; central effects are mainly type 1.", "S45"),
        ("Cannabidiol: a complex mechanism that does not depend on direct cannabinoid type 1 or type 2 receptor agonism.", "S47"),
    ],
    "indications": [
        ("Dronabinol: refractory chemotherapy-induced nausea; AIDS-related anorexia.", "S45"),
        ("Nabilone: refractory chemotherapy-induced nausea.", "S45"),
        ("Cannabidiol: Lennox-Gastaut syndrome, Dravet syndrome, tuberous sclerosis complex.", "S47"),
    ],
    "adverse": [
        ("THC: dizziness, drowsiness, tachycardia, orthostasis, impaired memory and coordination. Psychosis at high exposure.", "S46"),
        ("Cannabidiol: somnolence, diarrhea, reduced appetite, liver injury.", "S48"),
    ],
    "interactions": [
        ("THC: alcohol and other depressants add impairment; metabolism interactions.", "S46"),
        ("Cannabidiol: clobazam and valproate interactions; many metabolism interactions.", "S48"),
    ],
    "monitoring": [("Cannabidiol: monitor liver tests and drug interactions.", "S48")],
    "pearls": [
        ("Cannabis products vary in composition and exposure. Driving and cognitive impairment are clinically important.", "S46"),
        ("Do not equate purified cannabidiol with nonstandard retail products.", "S48"),
    ],
}, figures=[
    {"image": "P2L07_cb1.png", "title": "THC turns down the sending neuron", "src": "S34; S45; S46; S47",
     "caption": "Schematic (illustrative): THC activates the cannabinoid type 1 receptor, and less transmitter is released. Cannabidiol does not work by activating that receptor.",
     "viz": {"type": "pathway", "title": "cannabinoid type 1 receptor", "h": 340,
             "point": "THC needs the receptor. Cannabidiol does not, so it does not cause the same high.",
             "nodes": [node("cb", "Cannabinoid 1\nreceptor", 60, 30, 150, "teal", "membrane"), node("tx", "Transmitter\nreleased", 270, 120, 150, "blue", "molecule"), node("mem", "Memory and\ncoordination", 460, 230, 150, "sage", "brain")],
             "edges": [["cb", "tx"], ["tx", "mem"]],
             "drugs": [{"label": "THC", "at": "cb", "act": "up", "more": ["cb"], "less": ["tx", "mem"], "note": "Impaired memory and coordination; tachycardia. (S34; S45; S46)"}, {"label": "Dronabinol", "at": "cb", "act": "up", "more": ["cb"], "less": ["tx", "mem"], "note": "Oral, for refractory chemotherapy nausea and AIDS-related anorexia. (S45)"}],
             "read": "Pick THC and follow the signal down."}},
], comparisons=[
    {"title": "THC drugs or cannabidiol?", "columns": ["", "THC, dronabinol, nabilone", "Cannabidiol"],
     "rows": [["Cannabinoid 1 receptor", "Activates", "No direct activation"], ["Use", "Refractory chemotherapy nausea; AIDS-related anorexia (dronabinol)", "Lennox-Gastaut, Dravet, tuberous sclerosis"], ["Appetite", "Raises it", "Lowers it"], ["Watch", "Driving, psychosis, falls", "Liver tests; clobazam, valproate"]], "src": "S45; S46; S47; S48"},
], hooks=[why("Why does one cannabinoid raise appetite and the other lower it? They work in different ways. Dronabinol activates the receptor; cannabidiol does not.", "S45; S47; S48")],
high_yield=[("Dronabinol: chemotherapy nausea, AIDS-related anorexia.", "S45"), ("Cannabidiol + valproate: liver.", "S48"), ("Cannabidiol: not a cannabinoid receptor agonist.", "S47")],
questions=[
    Q(M, "Which receptor causes most of the central effects of THC?", "Cannabinoid type 1", "Central effects are mainly type 1 (S45).",
      [("Cannabinoid type 2", "Activated, but not the main central one (S45)."), ("Serotonin type 2A", "That is psilocybin (S49)."), ("Mu opioid receptor", "That is morphine (S9)."), ("Nicotinic receptor", "That is nicotine (S34).")], "S45"),
    Q(V, "A man with AIDS has lost weight and has no appetite. Which cannabinoid is indicated?", "Dronabinol", "AIDS-related anorexia (S45).",
      [("Cannabidiol", "It reduces appetite (S48)."), ("Naltrexone", "Not a cannabinoid (S29)."), ("Psilocybin", "No approved use (S49)."), ("Ketamine", "Not a cannabinoid (S51).")], "S45"),
    Q(V, "A child with Dravet syndrome takes valproate and starts purified cannabidiol. Which test matters most?", "Liver tests", "Liver injury; valproate interaction (S48).",
      [("Kidney stones", "Not taught (S48)."), ("Eye pressure", "Not taught (S48)."), ("Heart tracing", "Not taught (S48)."), ("Bone density", "Not taught (S48).")], "S47; S48"),
    Q(V, "A mother wants to swap her son’s prescribed cannabidiol for a cheaper oil from a gas station. What do you say?", "Retail products are not equivalent", "Do not equate them (S48).",
      [("Retail products are always stronger", "They are nonstandard (S48)."), ("Retail products are the same drug", "They are not equivalent (S48)."), ("Retail products have no side effects", "Not known (S48)."), ("Retail products need no liver tests", "Not taught (S48).")], "S48"),
    Q(M, "How does cannabidiol differ from THC in how it works?", "It does not directly activate CB1 or CB2", "Complex mechanism (S47).",
      [("It activates CB1 much more strongly", "It does not (S47)."), ("It is turned into THC in the liver", "Not taught (S47)."), ("It activates the mu opioid receptor", "Not taught (S47)."), ("It reverses the dopamine transporter", "That is amphetamine (S39).")], "S45; S47"),
    Q(V, "A 19-year-old who ate a strong cannabis edible is paranoid, with a pulse of 128 and unsteady walking. Which explanation fits?", "High THC exposure", "Tachycardia, impaired coordination, psychosis at high exposure (S46).",
      [("Pure cannabidiol", "Causes sleepiness and diarrhea (S48)."), ("Opioid overdose", "Slow breathing (S20)."), ("Opioid withdrawal", "Gooseflesh, diarrhea (S23)."), ("Fast fentanyl", "Chest-wall rigidity (S12).")], "S46"),
])

# ------------------------------------------------------------------ 11. psychedelics, dissociatives, inhalants
C[PSY] = part("drug_class", ["P7.1", *ALLG], {
    "overview": [("Three groups that are often lumped together and should not be: serotonin 2A drugs, NMDA blockers, and solvents.", "S49; S51; S52; S53; S57")],
    "prototype": [
        ("**Psilocybin**, lysergic acid diethylamide (LSD), mescaline (oral): Serotonergic Psychedelics.", "S49"),
        ("**Ketamine** (intravenous/intramuscular for medical ketamine; nonmedical routes vary), **phencyclidine** (PCP): Dissociative N-Methyl-D-Aspartate (NMDA) Receptor Antagonists.", "S51"),
        ("Volatile solvents and gases: inhaled.", "S53"),
    ],
    "moa": [
        ("Psychedelics: partial agonism at serotonin type 2A receptors.", "S49"),
        ("Dissociatives: block N-methyl-D-aspartate receptor channels.", "S51"),
    ],
    "indications": [
        ("Psychedelics: no FDA-approved therapeutic indications; investigational use.", "S49"),
        ("Ketamine: anesthesia; off-label depression or pain treatment. Phencyclidine: no therapeutic use.", "S51"),
    ],
    "adverse": [
        ("Psychedelics: perceptual alteration, anxiety or panic, hypertension. Psychosis risk in susceptible patients.", "S50"),
        ("Dissociatives: dissociation, hypertension, agitation, psychosis, nystagmus, injury risk.", "S52"),
        ("Inhalants, acute: rapid intoxication, dizziness, ataxia, disinhibition.", "S53"),
        ("Inhalants, life-threatening: hypoxia, arrhythmia, aspiration, asphyxia, trauma, burn or frost injury.", "S53"),
        ("Inhalants, chronic: neurologic, liver or kidney injury. Bone-marrow and organ toxicity varies by substance.", "S53"),
    ],
    "interactions": [
        ("Psychedelics: serotonergic and psychiatric medications may alter effects.", "S50"),
        ("Dissociatives: other central depressants and sympathomimetics.", "S52"),
    ],
    "monitoring": [
        ("Psychedelics: supportive care in a low-stimulation environment; persistent symptoms require evaluation.", "S50"),
        ("Dissociatives: severe agitation may require sedation and medical monitoring.", "S52"),
    ],
    "pearls": [
        ("Do not group dissociatives with serotonergic psychedelics.", "S52"),
        ("Cannabinoids, psychedelics, dissociatives, and inhalants require mechanism-specific teaching and safety assessment.", "S57"),
    ],
}, comparisons=[
    {"title": "Tell the three groups apart", "columns": ["", "Psychedelics", "Dissociatives", "Inhalants"],
     "rows": [["Example", "Psilocybin, LSD, mescaline", "Ketamine, PCP", "Solvents, gases"], ["Target", "Serotonin 2A partial agonist", "NMDA channel block", "Varies"], ["Clue", "Altered perception, panic", "Nystagmus, detached, violent, injured", "Ataxia, sudden collapse"], ["Danger", "Psychosis if susceptible", "Injury, high pressure", "Hypoxia, arrhythmia, asphyxia"], ["Care", "Quiet room, reassurance", "Sedate and monitor", "Oxygen and support"]], "src": "S49; S50; S51; S52; S53; p. 619"},
], hooks=[mnemonic("**N**ystagmus means **N**MDA: PCP or ketamine. **P**anic in a colorful world means **P**silocybin.", "S50; S51; S52")],
high_yield=[("Violent with nystagmus: PCP.", "S52"), ("Bad psychedelic trip: quiet room.", "S50"), ("Inhalant: sudden death from arrhythmia or lack of oxygen.", "S53")],
questions=[
    Q(V, "A man is violent, feels no pain from a broken hand, and his eyes flicker back and forth. Which drug fits best?", "Phencyclidine", "Dissociation, agitation, nystagmus, injury (S52).",
      [("Psilocybin", "Perceptual change, no nystagmus taught (S50)."), ("Heroin", "Quiet, slow breathing (S20)."), ("Cannabidiol", "Sleepiness, diarrhea (S48)."), ("Nicotine", "Not the pattern (S34).")], "S52"),
    Q(V, "After eating mushrooms, a student is panicking because the walls are breathing. Her pressure is mildly high. What is the best care?", "A quiet, low-stimulation room and support", "Supportive management (S50).",
      [("Naloxone every two minutes until she calms", "Not an opioid (S21)."), ("A bright, busy hallway with many visitors", "Low stimulation is needed (S50)."), ("Sodium bicarbonate by rapid infusion", "That is cocaine cardiotoxicity (S38)."), ("An SSRI at a high dose tonight", "Serotonergic drugs may alter effects (S50).")], "S50"),
    Q(V, "A 14-year-old collapses while sniffing aerosol from a bag. What are the most likely causes of sudden death?", "Arrhythmia and lack of oxygen", "Life-threatening effects (S53).",
      [("Low sodium and brain swelling", "That is MDMA (S42)."), ("Liver failure and bleeding", "Chronic injury (S53)."), ("Torsades from slow buildup", "That is methadone (S14)."), ("Withdrawal and dehydration", "That is opioid withdrawal (S23).")], "S53"),
    Q(M, "What is the receptor action of psilocybin?", "Partial agonist at serotonin 2A", "Mechanism (S49).",
      [("Full agonist at the mu receptor", "That is morphine (S9)."), ("Blocker of the NMDA channel", "That is ketamine (S51)."), ("Agonist at cannabinoid type 1", "That is THC (S45)."), ("Blocker of dopamine uptake", "That is cocaine (S37).")], "S49"),
    Q(M, "Why should ketamine not be grouped with LSD?", "Ketamine blocks NMDA channels", "Different mechanism (S49; S51; S52).",
      [("Ketamine activates serotonin 2A", "That is LSD (S49)."), ("Ketamine has no medical use", "It is an anesthetic (S51)."), ("Ketamine causes no dissociation", "It does (S52)."), ("Ketamine is taken only by mouth", "It is injected medically (S51).")], "S49; S51; S52"),
])

# ------------------------------------------------------------------ 12. assessment and harm reduction
C[HRM] = part("concept", ["P7.2", "G3", "G7", "G8"], {
    "clinical": [
        ("**Identify** the substance, route, amount, timing, co-exposures, and prescribed medications.", "S55"),
        ("**Stabilize** airway, breathing, circulation, temperature, glucose, and seizures.", "S55"),
        ("**Assess** withdrawal risk separately from intoxication.", "S55"),
        ("**Screen** for substance use disorder, suicidal ideation, infection, trauma, pregnancy, housing and treatment access.", "S55"),
        ("**Offer** evidence-based medications and harm-reduction resources when available.", "S55"),
    ],
    "examples": [
        ("Provide naloxone and teach household members to use it.", "S32"),
        ("Avoid using alone; recognize that an unknown supply may contain fentanyl.", "S32"),
        ("Use sterile equipment and wound care resources.", "S32"),
        ("Test and treat human immunodeficiency virus and viral hepatitis as clinically indicated.", "S32"),
        ("Medication treatment is first-line care, not a reward for abstinence.", "S32"),
        ("Harm reduction and evidence-based treatment reduce mortality while recovery goals are addressed.", "S57"),
    ],
    "traps": [
        ("Use toxidromes while recognizing that unknown products may contain multiple substances.", "S55"),
        ("Reduced tolerance after incarceration, hospitalization, detoxification, or abstinence sharply increases overdose risk.", "S32"),
    ],
}, figures=[
    {"image": "P2L07_toxid.png", "title": "Read the pupils, the breathing and the heat", "src": "S20; S23; S43; S55",
     "caption": "Schematic (illustrative): three common pictures. A mixed supply can blur them, so treat what you see.",
     "viz": {"type": "pathway", "title": "toxidromes", "chart": True, "h": 370, "point": "Small pupils and slow breathing: opioid. Big pupils and hot: stimulant.",
             "nodes": [node("op", "Opioid overdose", 10, 34, 230, "blue"), node("st", "Stimulant intoxication", 10, 154, 230, "coral"), node("wd", "Opioid withdrawal", 10, 274, 230, "amber"), node("un", "Unresponsive, slow breathing", 350, 10, 270, "coral"), node("pin", "Pinpoint pupils", 350, 82, 270, "amber"), node("fast", "Agitated, hot, fast pulse", 350, 154, 270, "coral"), node("wide", "Wide pupils", 350, 226, 270, "amber"), node("gi", "Vomiting, diarrhea", 350, 298, 270, "amber")],
             "edges": [["op", "un"], ["op", "pin"], ["st", "fast"], ["st", "wide"], ["wd", "wide"], ["wd", "gi"]],
             "drugs": [{"label": "Opioid overdose", "at": "op", "on": ["un", "pin"], "note": "Air, then naloxone. (S20)"}, {"label": "Stimulant", "at": "st", "on": ["fast", "wide"], "note": "Benzodiazepine, cooling. (S40; S43)"}, {"label": "Opioid withdrawal", "at": "wd", "on": ["wide", "gi"], "note": "Usually not fatal by itself. (S23)"}],
             "read": "Pick a picture and compare."}},
], hooks=[why("Why hand out naloxone to someone who is still using? A person who dies today cannot recover tomorrow. Harm reduction keeps the patient alive long enough to choose treatment.", "S32; S57")],
high_yield=[("Naloxone in the home, and teach the family.", "S32"), ("Just out of jail, hospital or detox: highest overdose risk.", "S32"), ("Treat airway, temperature and glucose before naming the drug.", "S55")],
questions=[
    Q(V, "A man leaves a 30-day detox program with no medication. He plans to “never use again.” What is the most important warning?", "His old dose could now kill him", "Lost tolerance sharply raises overdose risk (S32).",
      [("His old dose will no longer work", "It will be too strong (S32)."), ("His withdrawal will begin next week", "It has passed (S23)."), ("His tolerance will now be higher", "It is lower (S32)."), ("His craving cannot ever return", "It can persist (S35).")], "S32"),
    Q(V, "A woman who injects drugs is not ready to stop. What should you offer today?", "Naloxone, sterile supplies and testing", "Harm reduction (S32).",
      [("Nothing until she agrees to stop", "Care is not a reward (S32)."), ("Only a warning about legal risks", "Not harm reduction (S32)."), ("Naltrexone by injection this visit", "She must be opioid-free (S30)."), ("A fentanyl patch to use at home", "Not for this use (S12).")], "S30; S32"),
    Q(V, "An unresponsive patient arrives with an unknown pill. What comes first?", "Airway, breathing and glucose", "Stabilize first (S55).",
      [("A full social history", "After stabilizing (S55)."), ("A search for the pill maker", "After stabilizing (S55)."), ("A referral for counseling", "After stabilizing (S55)."), ("A hepatitis blood test", "After stabilizing (S55).")], "S55"),
    Q(V, "A man bought “cocaine” and is now blue, with tiny pupils and four breaths a minute. How do you explain it?", "The supply probably contained fentanyl", "Unknown supply may contain fentanyl (S32; S55).",
      [("The cocaine dose was simply too small", "Not this picture (S43)."), ("The cocaine has started a withdrawal", "Not this picture (S40)."), ("The supply probably contained caffeine", "Would not slow breathing (S20)."), ("The cocaine blocked his opioid receptors", "Not its action (S37).")], "S20; S32; S55"),
    Q(M, "Why is a clinic wrong to require months of abstinence before offering buprenorphine?", "Medication is first-line care", "Not a reward for abstinence (S32).",
      [("Medication works only for alcohol", "It treats opioid use disorder (S25)."), ("Medication needs no monitoring", "It does (S26)."), ("Medication has no risks at all", "It has risks (S26)."), ("Medication is given only once", "It is ongoing (S31).")], "S32"),
])

ORDER = [BAS, MOR, FEN, ATY, OVD, OUD, REW, COC, AMP, THC, PSY, HRM]
write(HERE, {"id": "L07", "title": "Opioid and Substance-Use Pharmacology", "date": "February 18, 2027"}, objs, about, C, ORDER, {
    "patient": "Jordan, 31, was released from jail three days ago and is found blue on a bathroom floor, breathing four times a minute, with tiny pupils and a bottle of alprazolam nearby.",
    "suggested_questions": [
        "Walk through Jordan’s overdose from the first minute to discharge.",
        "Why is dependence not the same as a substance use disorder?",
        "Compare buprenorphine, methadone and naltrexone: how each acts, who fits, and when to start.",
        "Why does buprenorphine given too early cause withdrawal?",
        "Compare cocaine and amphetamine at the nerve ending.",
        "Which opioid would you avoid in kidney failure, and why?",
        "Tell opioid, stimulant, MDMA and PCP intoxication apart at the bedside."]},
    G, TBK, audit_skip=[{"ref": "S2", "starts_with": "General Instructional", "reason": "a heading above the objectives, not a fact"}])
