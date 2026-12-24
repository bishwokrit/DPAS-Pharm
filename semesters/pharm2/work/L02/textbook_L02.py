"""Textbook additions for Pharmacology 2 · L02: Katzung 16e, Ch. 6 (pp. 93–110), 7 (pp. 111–128), 8 (pp. 129–141), 9 (pp. 142–160), 10 (pp. 161–176).
Kept to what sharpens the slides or changes a prescribing decision."""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
from names_L02 import *  # noqa: F401,F403

ADD = {
    MAP: {
        "how": [
            ("Clean-up differs: acetylcholinesterase breaks down acetylcholine, but norepinephrine is mostly taken back up into the nerve by its transporter (NET).", "p. 99; p. 101"),
            ("**Neurotransmitter uptake carriers** (transporters) recycle norepinephrine into the nerve. Block one and more transmitter stays in the synapse.", "p. 99; p. 101"),
            ("**Autonomic receptors** are named for what binds them: cholinoceptors (muscarinic, nicotinic) and adrenoceptors (alpha, beta), plus dopamine receptors.", "p. 102; p. 103"),
        ],
        "clinical": [
            ("Baroreflex: a rise in pressure increases vagal outflow and slows the heart. It explains many drug effects on pulse.", "p. 104"),
        ],
    },
    CHO: {
        "indications": [("**Clinical pharmacology of the cholinomimetics:** eye (glaucoma), gut and bladder tone, the neuromuscular junction, and rarely atropine overdose.", "p. 122")],
        "contra": [("Rule out mechanical obstruction first: a cholinomimetic can make it worse or cause a perforation.", "p. 123")],
        "monitoring": [("**Treatment of anticholinesterase poisoning:** atropine 1–2 mg IV every 5–15 minutes until signs reverse. Pralidoxime does not enter the brain and is not used for carbamates.", "p. 136; p. 137")],
        "pearls": [("**Indirect-acting cholinomimetics** is the textbook’s name for the acetylcholinesterase inhibitors: they raise acetylcholine rather than act on the receptor.", "p. 119"),
                   ("Mushroom poisoning of the rapid type (Inocybe) is muscarinic: treat with atropine. Atropine does not help delayed Amanita poisoning.", "p. 137")],
    },
    AMU: {
        "indications": [("**Therapeutic applications:** motion sickness, pupil dilation, COPD (ipratropium, tiotropium), bladder urgency, and cholinergic poisoning.", "p. 134; p. 135; p. 136")],
        "adverse": [("Atropine poisoning: “dry as a bone, blind as a bat, red as a beet, mad as a hatter.” Infants and children can overheat dangerously.", "p. 137")],
        "contra": [("Use with caution in prostatic hyperplasia: an antimuscarinic can tip an older man into retention.", "p. 138")],
        "pk": [("Darifenacin and solifenacin have long half-lives and are taken once daily.", "p. 136")],
        "pearls": [("Not tolerating the tablets? Botulinum toxin A injected into the bladder can reduce incontinence for several months.", "p. 136")],
    },
    MG: {
        "adverse": [("**Myasthenic or cholinergic crisis?** Severe weakness can mean too little drug or too much. Check for muscarinic signs, and support breathing.", "p. 123")],
        "contra": [("Aminoglycoside antibiotics can worsen myasthenic weakness.", "p. 123")],
        "pearls": [("Lambert-Eaton syndrome is different: too little acetylcholine is released. Amifampridine increases release.", "p. 124")],
    },
    EPI: {
        "indications": [
            ("**Shock:** give volume first. Norepinephrine is the usual first-choice vasopressor; dopamine causes more arrhythmias.", "p. 156"),
            ("Local anesthetics are often mixed with epinephrine: it constricts vessels and prolongs the block.", "p. 157"),
        ],
        "pk": [("Anaphylaxis: 0.3–0.5 mg intramuscular, repeated if needed. At-risk patients should carry an autoinjector.", "p. 157")],
        "interactions": [("An MAO inhibitor plus tyramine-rich food releases stored norepinephrine: a dangerous rise in blood pressure.", "p. 155")],
        "pearls": [
            ("Decongestants: several days of nasal spray leads to rebound congestion when stopped.", "p. 157"),
            ("**Indirect-acting sympathomimetics:** cocaine and atomoxetine work by blocking norepinephrine reuptake; amphetamines release stored catecholamines.", "p. 155; p. 156"),
        ],
    },
    A2: {
        "indications": [("**Central nervous system applications:** extended-release clonidine and guanfacine for ADHD, beside stimulants and atomoxetine.", "p. 158")],
    },
    ALB: {
        "pk": [("Prazosin has a half-life of about 3 hours, doxazosin about 22 hours, so doxazosin can be taken once daily.", "p. 164")],
        "contra": [("**Cataract surgery:** tamsulosin raises the risk of floppy iris syndrome. Ask before any eye surgery.", "p. 164")],
        "indications": [
            ("**Hypertensive emergencies:** alpha blockers have a limited role, mainly when catecholamines are the cause.", "p. 166"),
            ("**Chronic hypertension:** alpha-1 blockers are not usually first-line; other classes better prevent heart failure and stroke.", "p. 166"),
            ("**Urinary obstruction:** prazosin, doxazosin and terazosin suit a man with an enlarged prostate who also has hypertension.", "p. 166"),
        ],
    },
    BB: {
        "indications": [
            ("**Ischemic heart disease:** beta blockers reduce angina and prolong survival after a myocardial infarction.", "p. 171"),
            ("**Heart failure:** only metoprolol, bisoprolol and carvedilol reduce mortality in chronic heart failure.", "p. 172"),
            ("**Neurologic diseases** and thyroid: propranolol for migraine prevention, tremor, performance anxiety and hyperthyroidism.", "p. 173"),
        ],
        "contra": [("Beta blockers can mask the early warning signs of hypoglycemia: a fast pulse, sweating and anxiety.", "p. 174")],
        "interactions": [("Verapamil plus a beta blocker, even timolol eye drops, can cause severe bradycardia and heart block.", "p. 173; p. 174")],
        "pk": [("Esmolol has a half-life of about 10 minutes: useful when you may need to stop fast. Labetalol and carvedilol also block alpha-1.", "p. 171; p. 164")],
    },
}

DISCREPANCIES = [
    ("**Yohimbine:** the slides show yohimbine only to teach the alpha-2 receptor. The textbook agrees it has little clinical use. Do not offer it as therapy.", "S6; p. 166"),
    ("**Beta blockers and asthma:** the slides call nonselective agents contraindicated. The textbook adds that even beta-1-selective agents need great caution.", "S41; p. 170"),
    ("**Pheochromocytoma:** both sources say alpha before beta. The textbook phrase “unopposed beta blockade” means unopposed alpha squeeze.", "S37; p. 165"),
]

CRAM = [
    ("Shock: first vasopressor", "Volume first, then norepinephrine", "p. 156"),
    ("Tamsulosin and cataract surgery", "Floppy iris syndrome", "p. 164"),
    ("Beta blocker and diabetes", "Masks early signs of hypoglycemia", "p. 174"),
    ("Beta blocker + verapamil", "Bradycardia, heart block", "p. 173; p. 174"),
    ("Heart failure beta blockers", "Metoprolol, bisoprolol, carvedilol", "p. 172"),
    ("Atropine poisoning", "Dry, blind, red, mad", "p. 137"),
]

COMPARISONS = {
    BB: [{"title": "Which beta blocker for which patient?", "columns": ["Patient", "Choose", "Why"],
          "rows": [["Chronic heart failure", "Metoprolol, bisoprolol or carvedilol", "Shown to reduce mortality"], ["Critically ill, may need to stop fast", "Esmolol, IV", "Half-life about 10 minutes"],
                   ["Migraine, tremor, performance anxiety", "Propranolol", "Neurologic uses"], ["Esophageal varices, portal hypertension", "Propranolol or nadolol", "Lowers the risk of bleeding"],
                   ["Open-angle glaucoma", "Timolol eye drops", "Reduces aqueous humor; still absorbed"]], "src": "p. 170; p. 171; p. 172; p. 173"}],
}

V, M = "vignette", "mechanism"
QUESTIONS = [
    dict(topic=EPI, kind=V, stem="A patient in septic shock stays at 74/38 after adequate fluids. Which vasopressor is usually chosen first?", correct="Norepinephrine",
         why_correct="Norepinephrine is the usual first-choice vasopressor (p. 156).",
         distractors=[("Dopamine infusion", "More arrhythmias (p. 156)."), ("Clonidine", "Lowers sympathetic outflow (S31)."), ("Midodrine", "Oral, for orthostatic hypotension (S27)."), ("Dobutamine", "Mainly contractility (S29).")], src="p. 156"),
    dict(topic=EPI, kind=M, stem="Why does tyramine-rich food endanger a patient on an MAO inhibitor?", correct="It releases a flood of stored norepinephrine",
         why_correct="Tyramine releases stored norepinephrine; without MAO its effect is much greater (p. 155).",
         distractors=[("It blocks alpha-1 receptors on the vessels", "Blocking them lowers pressure (S34)."), ("It inhibits the breakdown of acetylcholine", "That is an acetylcholinesterase inhibitor (S10)."), ("It activates central alpha-2 receptors", "That lowers pressure (S31)."), ("It blocks beta-1 receptors on the heart", "That is metoprolol (S38).")], src="p. 155"),
    dict(topic=MAP, kind=M, stem="How is most released norepinephrine cleared from the synapse?", correct="Reuptake into the nerve", why_correct="Its transporter takes it back up (p. 101).",
         distractors=[("Breakdown by acetylcholinesterase", "That clears acetylcholine (p. 99)."), ("Filtration by the kidney", "Not the main route (p. 101)."), ("Binding to nicotinic receptors", "It binds adrenergic receptors (S6)."), ("Destruction by pralidoxime", "That is an antidote (S16).")], src="p. 99; p. 101"),
    dict(topic=ALB, kind=V, stem="A 70-year-old man on tamsulosin is booked for cataract surgery. Why must the surgeon know?", correct="Risk of floppy iris syndrome",
         why_correct="Tamsulosin raises the risk of intraoperative floppy iris syndrome (p. 164).",
         distractors=[("Risk of heavy eye bleeding", "Not the taught risk (p. 164)."), ("Risk of anesthetic failure", "Not taught (p. 164)."), ("Risk of a severe bronchospasm", "Beta-blocker effect (S41)."), ("Risk of angle-closure attack", "Antimuscarinic risk (S13).")], src="p. 164"),
    dict(topic=BB, kind=V, stem="A patient with type 1 diabetes starts a beta blocker. Which counseling point matters most?", correct="A racing heart may no longer warn of low glucose",
         why_correct="Beta blockers mask early adrenergic signs of hypoglycemia (p. 174).",
         distractors=[("Insulin will stop working within several weeks", "Not taught (p. 174)."), ("Low glucose can no longer occur on this drug", "It is masked, not prevented (p. 174)."), ("Glucose tablets will no longer raise the sugar", "Not taught (p. 174)."), ("Tremor and sweating will become much stronger", "Warning signs are masked (p. 174).")], src="p. 174"),
    dict(topic=MG, kind=V, stem="A patient with myasthenia gravis develops severe weakness, drooling and diarrhea after doubling the pyridostigmine. What is the likely problem?", correct="Cholinergic crisis from too much drug",
         why_correct="Excess drug causes weakness with muscarinic signs (p. 123; S16).",
         distractors=[("Myasthenic crisis from too little drug", "Muscarinic signs point to excess (p. 123)."), ("Antimuscarinic toxicity from the drug", "That is dry, not wet (S13)."), ("Withdrawal of immunotherapy too early", "The dose was doubled (S19)."), ("Rebound of sympathetic outflow", "That is clonidine (S32).")], src="p. 123"),
]

DEEPER = {
    MAP: (6, 93, 109, "Autonomic anatomy, transmitters, receptors and reflexes"),
    CHO: (7, 111, 125, "Cholinomimetics organ by organ, toxicity and uses"),
    AMU: (8, 129, 138, "Antimuscarinic drugs, uses and poisoning"),
    EPI: (9, 142, 158, "Every sympathomimetic and its clinical use"),
    ALB: (10, 161, 166, "Alpha antagonists and pheochromocytoma"),
    BB: (10, 166, 174, "Beta blockers: kinetics, uses, choice and toxicity"),
}

_B = "Beyond PA scope: "
READING_SKIP = [
    {"heading": "Substance Functions", "reason": _B + "a table of cotransmitters with no prescribing decision attached"},
    {"heading": "Sympathetic Sacral Outflow", "reason": _B + "an anatomy debate about sacral nerve roots"},
    {"heading": "NONADRENERGIC, NONCHOLINERGIC (NANC) NEURONS", "reason": _B + "gut neuron physiology with no drug decision"},
    {"heading": "Adrenoceptor Polymorphisms", "reason": _B + "receptor genetics not used to choose treatment"},
    {"heading": "MEDICINAL CHEMISTRY OF SYMPATHOMIMETIC DRUGS", "reason": _B + "structure–activity chemistry"},
    {"heading": "Type Tissue Actions", "reason": "a table label, not a section; its content is the adrenergic receptor table in Part 1"},
    {"heading": "Platelets Aggregation", "reason": "a row of a table, not a section"},
    {"heading": "Chemistry & Pharmacokinetics", "reason": _B + "chemistry of the ganglion blockers, which are no longer in general use"},
    {"heading": "FUNCTIONAL ORGANIZATION OF AUTONOMIC ACTIVITY", "reason": "an umbrella heading; its clinical point, the baroreflex, is taught in Part 1 and Part 7"},
    {"heading": "VASOMOTOR CENTER", "reason": "a label inside a figure of the baroreflex, which is taught in Part 1"},
    {"heading": "BASIC & CLINICAL PHARMACOLOGY OF THE GANGLION-BLOCKING DRUGS", "reason": _B + "ganglion blockers are no longer in general clinical use"},
]
