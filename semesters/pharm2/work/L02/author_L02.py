"""Authoring source for Pharmacology 2 · L02 (Period 2, Autonomic). Run: python3 author_L02.py
Every figure is our own drawing (./figures/P2L02_*.png); the lecture's slide pictures stay private."""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
from authoring import *  # noqa: E402,F403
from names_L02 import *  # noqa: E402,F403
import guide_L02 as G  # noqa: E402
import textbook_L02 as TBK  # noqa: E402

objs = objectives([
    ("P2.1", "Predict the effects of adrenergic and cholinergic receptor agonism or antagonism on major organ systems."),
    ("P2.2", "Distinguish appropriate autonomic therapies from high-risk combinations in anaphylaxis, cardiovascular, urinary, and other clinical contexts."),
])

about = [
    ("Pharmacology II · Period 2, **Autonomic pharmacology and clinical applications**: cholinergic and adrenergic signaling, myasthenia gravis, Alzheimer disease.", "S1"),
    ("Five sections: **Autonomic Foundations** · **Cholinergic Pharmacology** · **Clinical Cholinergic Applications** · **Adrenergic Agonists** · **Adrenergic Antagonists**.", "S3; S7; S18; S24; S33"),
    ("Assigned reading: Katzung 16e, Ch. 6 (autonomic introduction), 7 and 8 (cholinergic drugs), 9 and 10 (adrenergic drugs).", "Syllabus"),
]

C = {}

# ------------------------------------------------------------------ 1. map and receptors
C[MAP] = part("concept", ["P2.1", "G2"], {
    "definitions": [
        ("**Autonomic Nervous System Pharmacology Map:** every pathway starts with a central neuron that releases acetylcholine onto a nicotinic receptor. The last receptor decides the effect.", "S4"),
        ("**Muscarinic** receptors: G protein-coupled, five subtypes; heart, smooth muscle, glands, endothelium, brain.", "S5"),
        ("**Nicotinic** receptors: ligand-gated cation channels. Neuronal type in ganglia and brain; muscle type at the neuromuscular junction.", "S5"),
    ],
    "how": [
        ("Parasympathetic: acetylcholine at the ganglion, acetylcholine again at the organ → muscarinic receptors on heart, smooth muscle and glands.", "S4"),
        ("Sympathetic: acetylcholine at the ganglion, then norepinephrine at the organ → alpha and beta receptors.", "S4"),
        ("Two sympathetic exceptions: sweat glands use acetylcholine and muscarinic receptors; the adrenal medulla releases epinephrine and norepinephrine into the blood.", "S4"),
        ("Somatic motor: one neuron, straight to muscle, acetylcholine at muscle nicotinic receptors. It is not autonomic, but acetylcholinesterase inhibitors also affect it.", "S4"),
        ("**Adrenergic Receptors: Major Effects and Medication Logic.** Learn four receptors and you can predict every drug in this lecture.", "S6"),
    ],
    "clinical": [
        ("Be clear on the pathway, receptor, location and tissue, and autonomic pharmacology becomes predictable.", "S42"),
        ("Select adrenergic agonists and antagonists by receptor and by route: both must be specific to the job.", "S42; S6"),
        ("Botulinum toxin works before the synapse: it blocks acetylcholine release at skeletal and autonomic cholinergic nerve endings.", "S4"),
    ],
    "traps": [
        ("Receptor selectivity is dose-dependent: raise the dose and a selective drug starts to hit the other receptors.", "S6; S39"),
        ("Drugs that release stored catecholamines need full nerve stores. Reuptake inhibitors work differently and do not.", "S6"),
    ],
}, figures=[
    {"image": "P2L02_map.png", "title": "One start, four endings", "src": "S4; S5",
     "caption": "Schematic (illustrative): every autonomic pathway starts with acetylcholine at a ganglion. The second neuron and the final receptor decide the effect, and that is where most drugs act.",
     "viz": {"type": "pathway", "title": "autonomic pathways", "h": 350,
             "point": "Find the last receptor in the pathway and you can predict the drug.",
             "nodes": [node("cns", "Central\nneuron", 10, 140, 120, "deep", "signal"), node("gang", "Ganglion\n(nicotinic)", 170, 140, 130, "blue", "membrane"),
                       node("para", "Acetylcholine\nat the organ", 340, 40, 140, "teal", "molecule"), node("symp", "Norepinephrine\nat the organ", 340, 240, 140, "coral", "molecule"),
                       node("mus", "Muscarinic\nresponse", 510, 40, 120, "teal", "effect"), node("adr", "Alpha and beta\nresponse", 510, 240, 120, "coral", "effect")],
             "edges": [["cns", "gang"], ["gang", "para"], ["gang", "symp"], ["para", "mus"], ["symp", "adr"]],
             "drugs": [{"label": "Bethanechol", "at": "mus", "more": ["mus"], "note": "A muscarinic agonist acts on the organ directly and does not need the nerve. (S4; S8)"},
                       {"label": "Atropine", "at": "para>mus", "off": ["mus"], "note": "Blocks the muscarinic receptor, so acetylcholine has no effect there. (S4; S12)"},
                       {"label": "Epinephrine", "at": "adr", "more": ["adr"], "note": "Activates alpha and beta receptors directly. (S25)"},
                       {"label": "Propranolol", "at": "symp>adr", "less": ["adr"], "note": "Blocks the beta receptors; alpha receptors still respond. (S6; S40)"}],
             "read": "Pick a drug and watch which ending changes."}},
    {"image": "P2L02_receptors.png", "title": "Four adrenergic receptors, four jobs", "src": "S6",
     "caption": "Schematic (illustrative): what each adrenergic receptor does when it is activated, with a representative agonist.",
     "viz": {"type": "pathway", "chart": True, "title": "adrenergic receptor effects", "h": 330,
             "point": "An agonist does what is in the right-hand box; an antagonist does the opposite.",
             "nodes": [node("a1", "Alpha-1", 10, 10, 150, "coral"), node("a2", "Alpha-2", 10, 90, 150, "amber"), node("b1", "Beta-1", 10, 170, 150, "blue"), node("b2", "Beta-2", 10, 250, 150, "teal"),
                       node("e1", "Vessels, prostate and\nbladder neck contract", 330, 10, 290, "coral"), node("e2", "Less norepinephrine release,\nless central outflow", 330, 90, 290, "amber"),
                       node("e3", "Heart rate, contractility\nand renin go up", 330, 170, 290, "blue"), node("e4", "Airway, some vessels\nand uterus relax", 330, 250, 290, "teal")],
             "edges": [["a1", "e1"], ["a2", "e2"], ["b1", "e3"], ["b2", "e4"]],
             "drugs": [{"label": "Phenylephrine", "at": "a1", "on": ["e1"], "note": "Representative alpha-1 agonist. Prazosin is the matching antagonist. (S6)"},
                       {"label": "Clonidine", "at": "a2", "on": ["e2"], "note": "Representative alpha-2 agonist: reduces sympathetic outflow. Yohimbine blocks the receptor; it is a teaching example, not routine therapy. (S6)"},
                       {"label": "Dobutamine", "at": "b1", "on": ["e3"], "note": "Representative beta-1 agonist. Metoprolol is the matching antagonist. (S6)"},
                       {"label": "Albuterol", "at": "b2", "on": ["e4"], "note": "Representative beta-2 agonist. Propranolol blocks both beta receptors. (S6)"}],
             "read": "Pick an agonist to see its receptor and its effect."}},
], comparisons=[
    {"title": "Adrenergic receptors at a glance", "columns": ["Receptor", "Activation does", "Agonist", "Antagonist"],
     "rows": [["Alpha-1 (Gq)", "Contracts vessels, prostate, bladder neck", "Phenylephrine", "Prazosin"],
              ["Alpha-2 (Gi)", "Cuts norepinephrine release and central sympathetic outflow", "Clonidine", "Yohimbine (not routine therapy)"],
              ["Beta-1 (Gs)", "Raises heart rate, contractility, renin release", "Dobutamine", "Metoprolol"],
              ["Beta-2 (Gs)", "Relaxes airway, some vessels, uterus", "Albuterol", "Propranolol (blocks beta-1 too)"]], "src": "S6"},
    {"title": "Muscarinic vs. nicotinic", "columns": ["", "Muscarinic", "Nicotinic"],
     "rows": [["Type", "G protein-coupled, five subtypes", "Ligand-gated cation channel"],
              ["Where", "Heart, smooth muscle, glands, endothelium, brain", "Ganglia, brain, neuromuscular junction"],
              ["Too much looks like", "Secretions, bradycardia, bronchoconstriction, diarrhea", "Fasciculations, weakness, paralysis"]], "src": "S5; S16"},
], hooks=[
    mnemonic("Beta-**1**: you have **1** heart. Beta-**2**: you have **2** lungs.", "S6"),
    why("Why does a sympathetic drug not switch sweating off? Sweat glands are the odd branch: sympathetic nerve, but acetylcholine and a muscarinic receptor. Atropine dries them.", "S4"),
], high_yield=[
    ("Alpha-1 squeezes, alpha-2 turns the signal down, beta-1 drives the heart and renin, beta-2 relaxes.", "S6"),
    ("Muscarinic = organs. Nicotinic = ganglia and skeletal muscle.", "S5"),
], questions=[
    Q(V, "A new drug raises heart rate, contractility and renin release but has no effect on the airway. Which receptor does it activate?", "Beta-1", "Beta-1 raises heart rate, contractility and renin (S6).",
      [("Alpha-1", "Contracts vessels, prostate and bladder neck (S6)."), ("Alpha-2", "Reduces norepinephrine release and outflow (S6)."), ("Beta-2", "Relaxes the airway (S6)."), ("Muscarinic", "Slows the heart (S16).")], "S6"),
    Q(M, "Which pathway is sympathetic but uses acetylcholine at the target organ?", "Sweat glands",
      "Eccrine sweat glands have muscarinic receptors on a sympathetic pathway (S4).",
      [("Heart muscle", "Norepinephrine at beta receptors (S4)."), ("Blood vessels", "Norepinephrine at alpha and beta receptors (S4)."), ("Skeletal muscle", "Somatic, not autonomic (S4)."), ("Liver tissue", "Alpha and beta receptors (S4).")], "S4"),
    Q(V, "A patient receives a drug that causes fasciculations and then weakness. Which receptor is being overstimulated?", "Nicotinic, at the neuromuscular junction",
      "Muscle nicotinic receptors sit at the neuromuscular junction (S5; S16).",
      [("Muscarinic, at the neuromuscular junction", "The junction uses nicotinic receptors (S5)."), ("Muscarinic, on the heart and glands", "That gives bradycardia and secretions (S16)."), ("Alpha-1, on the blood vessel wall", "That gives vasoconstriction (S6)."), ("Beta-2, in the airway smooth muscle", "That gives bronchodilation (S6).")], "S5; S16"),
    Q(M, "How does botulinum toxin differ from atropine?", "It stops acetylcholine release instead of blocking the receptor",
      "Botulinum toxin acts presynaptically on release (S4).",
      [("It blocks the muscarinic receptor for a longer time", "That is still receptor blockade (S12)."), ("It breaks down acetylcholine inside the synaptic cleft", "That is acetylcholinesterase (S16)."), ("It activates presynaptic alpha-2 receptors on the nerve", "That is clonidine (S6)."), ("It blocks norepinephrine release in the ganglion only", "It acts at cholinergic endings (S4).")], "S4"),
])

# ------------------------------------------------------------------ 2. direct muscarinic agonists
direct = part("drug_class", ["P2.1", "P2.2", *ALLG], {
    "overview": [("Direct Muscarinic Receptor Agonists act on the organ itself: more secretion, more smooth-muscle tone, a slower heart.", "S8; S9")],
    "prototype": [
        ("**Bethanechol** (oral): nonobstructive urinary retention.", "S8"),
        ("**Pilocarpine** (oral, ophthalmic) for xerostomia and glaucoma; **cevimeline** (oral) for xerostomia.", "S8"),
        ("**Methacholine** (inhalation): bronchial challenge testing.", "S8"),
    ],
    "moa": [("Directly activate muscarinic receptors.", "S8")],
    "indications": [("Clinical use: nonobstructive urinary retention, xerostomia, glaucoma, bronchial challenge.", "S8")],
    "adverse": [
        ("Sweating, salivation, diarrhea, bronchoconstriction, and bradycardia.", "S9"),
        ("Methacholine: severe bronchoconstriction.", "S9"),
    ],
    "contra": [("Avoid when bronchoconstriction, bradycardia, obstruction, or ulcer disease creates risk.", "S9")],
    "interactions": [("Antimuscarinic medications oppose effects.", "S9")],
    "pearls": [("“Nonobstructive” is the key word: never push against a blocked bladder or bowel.", "S8; S9")],
}, comparisons=[
    {"title": "Which direct agonist for what?", "columns": ["Drug", "Route", "Use"],
     "rows": [["Bethanechol", "Oral", "Nonobstructive urinary retention"], ["Pilocarpine", "Oral, ophthalmic", "Dry mouth, glaucoma"], ["Cevimeline", "Oral", "Dry mouth"], ["Methacholine", "Inhalation", "Bronchial challenge test"]], "src": "S8"},
], hooks=[mnemonic("**Beth**anechol for the **b**ladder and **b**owel; **pilo**carpine makes you **spit** and shrinks the pupil.", "S8; p. 123; p. 109")],
high_yield=[("Bethanechol only when there is no obstruction.", "S8; S9"), ("Asthma, slow pulse, blockage or ulcer: avoid muscarinic agonists.", "S9")],
questions=[
    Q(V, "Two days after surgery, a woman cannot void. Ultrasound shows a full bladder and no blockage. Which drug directly stimulates the bladder?", "Bethanechol", "It treats nonobstructive urinary retention (S8).",
      [("Oxybutynin", "It relaxes the bladder and worsens retention (S15)."), ("Midodrine", "Alpha agonists can cause retention (S28)."), ("Scopolamine", "Antimuscarinics cause retention (S13)."), ("Methacholine", "It is an inhaled test agent (S8).")], "S8"),
    Q(V, "A man with a large prostate and a blocked urinary outlet is given bethanechol. Why is this unsafe?", "It contracts the bladder against an obstruction",
      "Obstruction is a reason to avoid muscarinic agonists (S9).",
      [("It relaxes the bladder and hides the obstruction", "It stimulates the bladder (S8)."), ("It blocks alpha-1 receptors and lowers pressure", "That is an alpha-1 antagonist (S34)."), ("It tightens the prostate through its alpha effect", "That is an alpha-1 agonist effect (S6)."), ("It dries secretions and causes acute confusion", "That is antimuscarinic (S13).")], "S9"),
    Q(M, "Why can pilocarpine relieve a dry mouth?", "It activates muscarinic receptors on salivary glands", "Direct muscarinic agonists increase secretions (S4; S8; S9).",
      [("It blocks the breakdown of acetylcholine in saliva", "That is an enzyme inhibitor (S10)."), ("It blocks alpha-1 receptors in the gland vessels", "That is prazosin (S34)."), ("It releases norepinephrine from the gland nerves", "Not its action (S8)."), ("It activates nicotinic receptors on the tongue", "It acts on muscarinic receptors (S8).")], "S4; S8; S9"),
    Q(V, "During a bronchial challenge test, a patient begins to wheeze severely. Which drug was inhaled?", "Methacholine", "Methacholine can cause severe bronchoconstriction (S9).",
      [("Pilocarpine", "Oral or ophthalmic (S8)."), ("Epinephrine", "It relaxes the airway (S25)."), ("Ipratropium", "It blocks muscarinic receptors in the airway (p. 135)."), ("Albuterol", "It relaxes the airway (S6).")], "S8; S9"),
    Q(M, "Which set of effects fits a direct muscarinic agonist?", "Sweating, salivation, diarrhea, bradycardia", "These are signs of muscarinic activation (S9).",
      [("Dry mouth, confusion, urinary retention", "Antimuscarinic effects (S13)."), ("Tremor, tachycardia, high blood pressure", "Epinephrine effects (S26)."), ("Sedation, dry mouth, rebound hypertension", "Clonidine effects (S32)."), ("Orthostasis, dizziness, first-dose syncope", "Alpha-1 antagonist effects (S35).")], "S9"),
])

# ------------------------------------------------------------------ 3. AChE inhibitors and toxicity
indirect = part("drug_class", ["P2.1", "P2.2", *ALLG], {
    "overview": [
        ("**Acetylcholinesterase Inhibition: Benefit and Toxicology.** Block the enzyme and acetylcholine builds up at every cholinergic synapse. A little is treatment; a lot is poisoning.", "S16"),
        ("Acetylcholinesterase inhibitors amplify muscarinic and nicotinic signaling.", "S42"),
    ],
    "prototype": [
        ("**Pyridostigmine** (oral): long-term symptomatic therapy for myasthenia gravis.", "S10; S11"),
        ("**Neostigmine** (intravenous): reverses nondepolarizing neuromuscular blockade, given with an antimuscarinic.", "S10; S16"),
        ("**Physostigmine** (intravenous, intramuscular): enters the brain, so it is used for selected antimuscarinic toxicity.", "S10; S11"),
    ],
    "moa": [("Reversible Acetylcholinesterase Inhibitors reduce acetylcholine breakdown at muscarinic and nicotinic synapses.", "S10")],
    "indications": [("Myasthenia gravis, nondepolarizing neuromuscular-blockade reversal, selected antimuscarinic toxicity.", "S10")],
    "adverse": [
        ("Muscarinic excess, fasciculations, weakness, bradycardia.", "S11"),
        ("**Muscarinic toxicity:** salivation, lacrimation, bronchoconstriction, bradycardia, diarrhea, urination, miosis.", "S16"),
        ("**Nicotinic toxicity:** fasciculations, weakness, paralysis. **Central:** agitation, confusion, seizures, coma, if the drug enters the brain.", "S16"),
    ],
    "interactions": [("Other cholinergic therapies add toxicity.", "S11")],
    "monitoring": [
        ("**Atropine** blocks the muscarinic effects of cholinergic poisoning. It does not reverse skeletal muscle paralysis.", "S16"),
        ("**Pralidoxime** can reactivate acetylcholinesterase after organophosphate exposure, if given before the enzyme ages.", "S16"),
        ("Supportive care: airway and ventilation, safe decontamination, and protection for the people helping.", "S16"),
    ],
    "pearls": [("Too much inhibitor causes weakness, the same symptom it treats.", "S11; S16")],
}, figures=[
    {"image": "P2L02_ache.png", "title": "Block the enzyme: benefit, then toxicity", "src": "S10; S16",
     "caption": "Schematic (illustrative): acetylcholinesterase clears acetylcholine. Inhibit it and both muscarinic and nicotinic signals grow. Atropine blocks only the muscarinic side.",
     "viz": {"type": "pathway", "title": "acetylcholinesterase inhibition", "h": 340,
             "point": "Atropine treats the secretions and slow heart. It cannot treat the paralysis.",
             "nodes": [node("ach", "Acetylcholine\nin the synapse", 10, 140, 150, "blue", "molecule"), node("enz", "Acetyl-\ncholinesterase", 190, 250, 150, "amber", "enzyme"),
                       node("mus", "Muscarinic\nreceptors", 260, 30, 140, "teal", "membrane"), node("nic", "Nicotinic\nreceptors", 260, 140, 140, "coral", "membrane"),
                       node("sec", "Secretions,\nslow heart", 480, 30, 140, "teal", "effect"), node("mus2", "Muscle\nactivation", 480, 140, 140, "coral", "effect")],
             "edges": [["ach", "enz"], ["ach", "mus"], ["ach", "nic"], ["mus", "sec"], ["nic", "mus2"]],
             "drugs": [{"label": "Pyridostigmine", "at": "enz", "off": ["enz"], "more": ["ach", "nic", "mus2", "sec"], "note": "Less breakdown, more acetylcholine at the neuromuscular junction: stronger muscle, with some muscarinic effects. (S10; S16)"},
                       {"label": "Atropine", "at": "mus", "off": ["mus", "sec"], "note": "Blocks muscarinic effects; does not reverse skeletal muscle paralysis. (S16)"},
                       {"label": "Pralidoxime", "at": "enz", "on": ["enz"], "less": ["ach"], "note": "After an organophosphate, it can reactivate the enzyme if given before aging. (S16)"}],
             "read": "Pick a drug to see which side of the synapse it reaches."}},
], comparisons=[
    {"title": "Three inhibitors, three jobs", "columns": ["Drug", "Where it works", "Use", "Remember"],
     "rows": [["Pyridostigmine", "Neuromuscular junction", "Myasthenia gravis, long term", "Oral"],
              ["Neostigmine", "Neuromuscular junction", "Reverse nondepolarizing blockade", "Give with an antimuscarinic"],
              ["Physostigmine", "Body and brain", "Selected antimuscarinic toxicity", "Enters the brain"],
              ["Donepezil, rivastigmine, galantamine", "Brain", "Alzheimer disease symptoms", "Watch weight and pulse"]], "src": "S10; S11; S16; S20; S21"},
    {"title": "Antidotes in cholinergic poisoning", "columns": ["Treatment", "Fixes", "Does not fix"],
     "rows": [["Atropine", "Muscarinic effects: secretions, bronchoconstriction, bradycardia", "Skeletal muscle paralysis"],
              ["Pralidoxime", "The blocked enzyme, before aging", "Enzyme that has already aged"],
              ["Ventilation", "Breathing while the muscles recover", "The poison itself"]], "src": "S16"},
], hooks=[
    why("Why can too much pyridostigmine look like worse myasthenia? Constant nicotinic stimulation ends in weakness. Diarrhea, drooling and small pupils point to the drug.", "S11; S16"),
    mnemonic("**Pyrido**stigmine for the **perido**d of years; **neo**stigmine in the operating room; **physo**stigmine crosses into the **psyche**.", "S10; S11; S16"),
], high_yield=[
    ("Atropine for the muscarinic half, pralidoxime (early) for the enzyme, a ventilator for the paralysis.", "S16"),
    ("Physostigmine enters the brain; pyridostigmine and neostigmine work at the muscle.", "S11; S16"),
], questions=[
    Q(V, "A farmworker is found drooling with small pupils, wheezing, a pulse of 42 and muscle twitching after spraying a field. Which drug treats the secretions and slow pulse?", "Atropine", "Atropine blocks muscarinic effects (S16).",
      [("Neostigmine", "It would add acetylcholine (S10)."), ("Bethanechol", "It is a muscarinic agonist (S8)."), ("Pralidoxime", "It reactivates the enzyme; it does not block receptors (S16)."), ("Physostigmine", "It would add acetylcholine (S10).")], "S16"),
    Q(V, "The same patient’s secretions clear after atropine, but he is still weak and breathing poorly. Why?", "Atropine does not reverse nicotinic paralysis", "Paralysis is nicotinic at skeletal muscle (S16).",
      [("The dose of atropine has blocked his ganglia", "Atropine is antimuscarinic (S12)."), ("Atropine has crossed into the skeletal muscle", "It has no action at the junction (S16)."), ("Pralidoxime was given before the enzyme aged", "That timing helps (S16)."), ("His muscarinic receptors have become resistant", "His secretions cleared (S16).")], "S16"),
    Q(M, "Why must pralidoxime be given early after organophosphate exposure?", "It works only before the enzyme ages", "It can reactivate acetylcholinesterase before aging (S16).",
      [("It blocks absorption through the skin", "Decontamination does that (S16)."), ("It needs muscarinic receptors to be empty", "It acts on the enzyme (S16)."), ("It is destroyed quickly by atropine", "They are used together (S16)."), ("It works only while the pupils are small", "Pupil size is a sign, not a rule (S16).")], "S16"),
    Q(V, "After surgery, an anesthetist reverses a nondepolarizing muscle relaxant with neostigmine. What should be given with it, and why?", "An antimuscarinic, to prevent bradycardia and secretions", "Neostigmine is given with an antimuscarinic (S16).",
      [("A second inhibitor, to make the reversal last longer", "Other cholinergic therapies add toxicity (S11)."), ("A beta blocker, to protect the heart from tachycardia", "The risk is bradycardia (S11)."), ("Pralidoxime, to reactivate the muscle’s enzyme", "That is for organophosphates (S16)."), ("Physostigmine, to wake the patient up faster", "That adds cholinergic toxicity (S11).")], "S16; S11"),
    Q(M, "Which feature lets physostigmine, unlike pyridostigmine, treat antimuscarinic delirium?", "It enters the brain", "Physostigmine enters the brain (S11).",
      [("It is given by mouth", "It is IV or IM (S10)."), ("It blocks nicotinic receptors", "It raises acetylcholine (S10)."), ("It binds to atropine", "It inhibits the enzyme (S10)."), ("It activates receptors itself", "That is a direct agonist (S8).")], "S11"),
])

# ------------------------------------------------------------------ 4. antimuscarinics
general = part("drug_class", ["P2.1", "P2.2", *ALLG], {
    "overview": [("Nonselective Antimuscarinic Medications switch off “rest and digest”: dry, fast, dilated, slow gut, full bladder.", "S12; S13")],
    "prototype": [
        ("**Atropine** (intravenous, intramuscular, ophthalmic): bradycardia and cholinergic toxicity.", "S12"),
        ("**Scopolamine** (transdermal): motion sickness.", "S12"),
    ],
    "moa": [("Competitively block muscarinic receptors.", "S12")],
    "indications": [("Bradycardia, cholinergic toxicity, motion sickness, secretion reduction.", "S12")],
    "adverse": [("Dry mouth, blurred vision, tachycardia, urinary retention, confusion.", "S13")],
    "contra": [
        ("Scopolamine contraindicated in angle-closure glaucoma.", "S13"),
        ("Caution with retention, obstruction, and cognitive impairment.", "S13"),
    ],
    "interactions": [("Other antimuscarinic medications add toxicity.", "S13")],
    "monitoring": [
        ("**Cumulative Anticholinergic Burden:** effects add across prescriptions and nonprescription products.", "S17"),
        ("Go through the whole list together: antihistamines, bladder medications, antidepressants, antipsychotics, muscle-spasm therapies.", "S17"),
    ],
    "pearls": [
        ("Watch for a gradual slide: cognitive impairment, delirium, falls, constipation, urinary retention and blurred vision may emerge.", "S17"),
        ("Most vulnerable: older adults and patients with dementia.", "S17"),
        ("Antimuscarinic effects accumulate across medication classes.", "S42"),
    ],
}, figures=[
    {"image": "P2L02_burden.png", "title": "Small doses, one big burden", "src": "S13; S17",
     "caption": "Schematic (illustrative): each medicine blocks some muscarinic signaling. Together they add up to confusion, retention and constipation, which can appear gradually.",
     "viz": {"type": "pathway", "title": "cumulative anticholinergic burden", "h": 330,
             "point": "No single drug looks guilty. Add them up at every visit.",
             "nodes": [node("ach", "Acetylcholine", 10, 130, 140, "blue", "molecule"), node("mus", "Muscarinic\nreceptors", 200, 130, 140, "teal", "membrane"),
                       node("brain", "Clear thinking", 420, 20, 180, "deep", "effect"), node("blad", "Bladder\nemptying", 420, 130, 180, "amber", "effect"), node("gut", "Bowel\nmovement", 420, 240, 180, "sage", "effect")],
             "edges": [["ach", "mus"], ["mus", "brain"], ["mus", "blad"], ["mus", "gut"]],
             "drugs": [{"label": "Scopolamine patch", "at": "mus", "less": ["mus", "brain", "blad", "gut"], "note": "One antimuscarinic: dry mouth, blurred vision, some retention or confusion. (S13)"},
                       {"label": "Oxybutynin", "at": "mus", "less": ["mus", "brain", "blad", "gut"], "note": "A bladder medicine counts toward the same total: retention, constipation, cognitive effects. (S15; S17)"},
                       {"label": "Several together", "at": "ach>mus", "off": ["mus", "brain", "blad", "gut"], "note": "Antihistamine + bladder drug + antidepressant: delirium, falls, constipation and retention may emerge gradually. (S17)"}],
             "read": "Pick one drug, then pick several together."}},
], comparisons=[
    {"title": "Too much vs. too little muscarinic signal", "columns": ["Sign", "Cholinergic excess", "Antimuscarinic excess"],
     "rows": [["Mouth and skin", "Salivation, sweating", "Dry mouth"], ["Heart", "Bradycardia", "Tachycardia"], ["Pupils and vision", "Miosis", "Blurred vision"],
              ["Bladder", "Urination", "Retention"], ["Treatment idea", "Atropine", "Stop the drugs; physostigmine only in selected cases"]], "src": "S9; S10; S12; S13; S16"},
], hooks=[why("Why does an older patient become confused after months on the same pills? A new antihistamine or bladder drug pushed the total over the line. The burden is the sum.", "S17")],
high_yield=[("New confusion, falls or retention in an older adult: add up the anticholinergic drugs, including over-the-counter ones.", "S17"), ("Angle-closure glaucoma: no scopolamine.", "S13")],
questions=[
    Q(V, "An 81-year-old on oxybutynin and an antidepressant starts an over-the-counter antihistamine for sleep. Within a week she is confused and constipated. What is the best first step?", "Review and reduce the anticholinergic drugs", "Effects add across prescription and nonprescription products (S17).",
      [("Add a laxative and a second drug for sleep", "This treats the effects and adds more drugs (S17)."), ("Start donepezil for new Alzheimer disease", "Antimuscarinics oppose its benefit (S21)."), ("Give atropine to restore acetylcholine action", "Atropine adds to the block (S12)."), ("Raise the oxybutynin to improve her sleep", "More of a cause (S15).")], "S17"),
    Q(V, "A traveler with a history of angle-closure glaucoma asks for a patch for seasickness. What should you say?", "Scopolamine is contraindicated for you", "Scopolamine is contraindicated in angle-closure glaucoma (S13).",
      [("Scopolamine is safe if used under 3 days", "The contraindication is not about time (S13)."), ("Scopolamine lowers the pressure in the eye", "It can precipitate angle closure (S13)."), ("Scopolamine is fine if the mouth stays wet", "Dry mouth is not the concern (S13)."), ("Scopolamine works only if you are already ill", "It is used for motion sickness (S12).")], "S13"),
    Q(M, "How does atropine raise a slow heart rate?", "It blocks vagal acetylcholine at muscarinic receptors", "It competitively blocks muscarinic receptors (S12; S4).",
      [("It activates beta-1 receptors on the sinus node directly", "That is dobutamine or epinephrine (S6)."), ("It blocks alpha-2 receptors and frees norepinephrine", "That is yohimbine (S6)."), ("It inhibits acetylcholinesterase in the heart muscle", "That would slow the heart (S11)."), ("It releases epinephrine from the adrenal medulla", "That needs ganglion signaling (S4).")], "S4; S12"),
    Q(M, "Why does an antimuscarinic drug cause urinary retention?", "The bladder muscle cannot respond to acetylcholine", "Detrusor contraction depends on muscarinic receptors (S13; S14).",
      [("The bladder neck is squeezed by alpha-1 receptors", "That is an alpha agonist (S28)."), ("The kidneys stop filtering urine for some hours", "The urine is made but held (S13)."), ("The bladder contracts too often to fill properly", "That is overactivity (S14)."), ("The sphincter nicotinic receptors are destroyed", "Not its target (S12).")], "S13; S14"),
    Q(V, "Which patient is at highest risk of delirium from a new antimuscarinic drug?", "An 84-year-old man with dementia", "Older adults and patients with dementia are especially vulnerable (S17).",
      [("A 24-year-old man with sore throat", "Low vulnerability (S17)."), ("A 40-year-old woman with migraine", "Low vulnerability (S17)."), ("A 35-year-old man with tremor", "Low vulnerability (S17)."), ("A 52-year-old woman with asthma", "Not a taught risk for delirium (S17).")], "S17"),
])

# ------------------------------------------------------------------ 5. bladder antimuscarinics
bladder = part("drug_class", ["P2.2", *ALLG], {
    "overview": [("Bladder Antimuscarinic Medications calm an overactive detrusor. The price is the same dry mouth, constipation and confusion as any antimuscarinic.", "S14; S15")],
    "prototype": [("**Oxybutynin** (oral, transdermal), **tolterodine**, **solifenacin**, and **trospium** (oral).", "S14")],
    "moa": [("Reduce detrusor muscarinic receptor activation, so the bladder contracts less.", "S14")],
    "indications": [("Overactive bladder and urge urinary incontinence.", "S14")],
    "adverse": [("Dry mouth, constipation, urinary retention, cognitive effects.", "S15")],
    "contra": [("Contraindicated in urinary retention, gastric retention, and uncontrolled narrow-angle glaucoma.", "S15")],
    "interactions": [("Other antimuscarinic medications add to the burden.", "S15")],
    "monitoring": [("Balance bladder benefit against cumulative anticholinergic burden.", "S15")],
    "pearls": [("Trospium has limited brain penetration.", "S15")],
}, figures=[
    {"image": "P2L02_bladder.png", "title": "Squeeze the bladder or open the outlet?", "src": "S6; S8; S14; S34",
     "caption": "Schematic (illustrative): acetylcholine squeezes the detrusor; norepinephrine closes the outlet through alpha-1 receptors. Urge problems and flow problems need opposite drugs.",
     "viz": {"type": "pathway", "title": "bladder control", "h": 330,
             "point": "Too much squeeze: block muscarinic receptors. Tight outlet: block alpha-1 receptors.",
             "nodes": [node("ach", "Acetylcholine", 10, 40, 140, "teal", "molecule"), node("det", "Detrusor\nsqueeze", 210, 40, 150, "teal", "effect"), node("urge", "Urge to\nvoid", 430, 40, 180, "amber", "effect"),
                       node("ne", "Norepinephrine", 10, 220, 140, "coral", "molecule"), node("neck", "Prostate and\nbladder neck tone", 210, 220, 150, "coral", "effect"), node("block", "Outlet\nresistance", 430, 220, 180, "deep", "effect")],
             "edges": [["ach", "det"], ["det", "urge"], ["ne", "neck"], ["neck", "block"]],
             "drugs": [{"label": "Oxybutynin", "at": "ach>det", "less": ["det", "urge"], "note": "Overactive bladder and urge incontinence. Contraindicated in urinary retention. (S14; S15)"},
                       {"label": "Bethanechol", "at": "det", "more": ["det"], "note": "Nonobstructive retention only: never against a blocked outlet. (S8; S9)"},
                       {"label": "Tamsulosin", "at": "ne>neck", "less": ["neck", "block"], "note": "More prostate-selective alpha-1 antagonist for benign prostatic hyperplasia. (S34; S35)"}],
             "read": "Pick a drug: does it change the squeeze or the outlet?"}},
], comparisons=[
    {"title": "Which bladder problem, which drug?", "columns": ["Problem", "Drug", "Avoid if"],
     "rows": [["Urgency, urge incontinence", "Oxybutynin, tolterodine, solifenacin, trospium", "Urinary or gastric retention, uncontrolled narrow-angle glaucoma"],
              ["Retention without obstruction", "Bethanechol", "Obstruction, asthma, bradycardia, ulcer"],
              ["Weak flow from an enlarged prostate", "Tamsulosin, doxazosin, prazosin", "Marked orthostasis"]], "src": "S8; S9; S14; S15; S34; S35"},
], hooks=[mnemonic("**Tro**spium has **tro**uble getting into the brain.", "S15")],
high_yield=[("Urge = antimuscarinic. Retention = never an antimuscarinic.", "S14; S15"), ("Trospium has limited brain penetration.", "S15")],
questions=[
    Q(V, "A 79-year-old woman with mild memory loss needs treatment for urge incontinence. Which antimuscarinic enters the brain least?", "Trospium", "Trospium has limited brain penetration (S15).",
      [("Oxybutynin", "Cognitive effects are a class risk (S15)."), ("Tolterodine", "Cognitive effects are a class risk (S15)."), ("Solifenacin", "Cognitive effects are a class risk (S15)."), ("Scopolamine", "Not a bladder drug; confusion (S13).")], "S15"),
    Q(V, "A man taking solifenacin comes in with lower abdominal pain and has not voided for 14 hours. What should happen to the drug?", "Stop it: retention is a contraindication", "Contraindicated in urinary retention (S15).",
      [("Continue it: retention means it is working", "Retention is harm, not benefit (S15)."), ("Double it: the bladder is still overactive", "The bladder is not emptying (S15)."), ("Switch to oxybutynin, which works faster", "Same class, same risk (S15)."), ("Add scopolamine to relax the bladder neck", "Adds antimuscarinic toxicity (S13).")], "S15"),
    Q(M, "How does tolterodine reduce urgency?", "It reduces muscarinic activation of the detrusor", "Bladder antimuscarinics act on detrusor muscarinic receptors (S14).",
      [("It blocks alpha-1 receptors in the bladder neck", "That is tamsulosin (S34)."), ("It stimulates muscarinic receptors in the bladder", "That is bethanechol (S8)."), ("It inhibits acetylcholinesterase in the bladder", "That raises acetylcholine (S10)."), ("It blocks nicotinic receptors on the sphincter", "Not its target (S14).")], "S14"),
])

# ------------------------------------------------------------------ 6. MG and Alzheimer
C[MG] = part("drug_class", ["P2.1", "P2.2", *ALLG], {
    "overview": [("Two diseases, one idea: raise acetylcholine to ease symptoms. In myasthenia gravis the target is the muscle; in Alzheimer disease it is the brain. Neither drug treats the cause.", "S19; S20; S42")],
    "prototype": [
        ("**Pyridostigmine** for myasthenia gravis: it treats the symptoms, not the autoimmune disease.", "S42"),
        ("Central Acetylcholinesterase Inhibitors: **donepezil**, **galantamine** (oral), **rivastigmine** (oral, transdermal).", "S20"),
        ("**Memantine** (oral): N-Methyl-D-Aspartate (NMDA) Receptor Antagonist.", "S22"),
    ],
    "moa": [
        ("Myasthenia gravis, cholinergic therapy: raises acetylcholine at the neuromuscular junction, improves fatigable weakness, does not correct autoimmunity.", "S19"),
        ("Myasthenia gravis, immunotherapy: targets the autoimmune disease; separate from cholinergic symptom relief.", "S19"),
        ("Donepezil, rivastigmine, galantamine: increase central acetylcholine.", "S20"),
        ("Memantine produces low-affinity, use-dependent blockade of excessive glutamate signaling.", "S22"),
    ],
    "indications": [
        ("**Myasthenia Gravis Treatment Strategies:** a symptom drug for the weakness, immunotherapy for the disease. Rapid therapies are used in crisis.", "S19"),
        ("Central inhibitors: symptomatic treatment of Alzheimer disease.", "S20"),
        ("Memantine: moderate to severe Alzheimer disease.", "S22"),
    ],
    "adverse": [
        ("Central inhibitors: gastrointestinal effects, weight loss, bradycardia, syncope, sleep disturbance.", "S21"),
        ("Memantine: dizziness, confusion, headache, constipation.", "S23"),
    ],
    "interactions": [
        ("Central inhibitors: heart-rate-lowering medications add bradycardia; antimuscarinic medications oppose benefit.", "S21"),
        ("Memantine: urine alkalinization can reduce elimination.", "S23"),
    ],
    "pk": [("Memantine: adjust in severe kidney impairment.", "S23")],
    "monitoring": [("Central inhibitors: monitor weight, pulse, syncope, function, gastrointestinal tolerance, and adherence.", "S21")],
    "pearls": [
        ("In Alzheimer disease, memantine and the central acetylcholinesterase inhibitors have different roles.", "S42"),
        ("Memantine may be combined with an acetylcholinesterase inhibitor.", "S23"),
    ],
}, figures=[
    {"image": "P2L02_mg.png", "title": "Myasthenia: relieve the weakness, treat the cause", "src": "S10; S19",
     "caption": "Schematic (illustrative): antibodies reduce working receptors at the neuromuscular junction. Pyridostigmine adds signal; immunotherapy targets the autoimmune process.",
     "viz": {"type": "pathway", "title": "myasthenia gravis treatment", "h": 320,
             "point": "Pyridostigmine is a louder signal, not a repaired receptor.",
             "nodes": [node("ach", "Acetylcholine\nreleased", 10, 30, 150, "blue", "molecule"), node("rec", "Muscle nicotinic\nreceptors", 230, 30, 160, "teal", "membrane"), node("str", "Muscle\nstrength", 470, 30, 150, "sage", "effect"),
                       node("imm", "Autoimmune\nattack", 230, 210, 160, "coral", "cell")],
             "edges": [["ach", "rec"], ["rec", "str"], ["imm", "rec"]],
             "drugs": [{"label": "Pyridostigmine", "at": "ach", "more": ["ach", "str"], "note": "Slows acetylcholine breakdown: improves fatigable weakness, does not correct autoimmunity. (S10; S19)"},
                       {"label": "Immunotherapy", "at": "imm", "less": ["imm"], "note": "Targets the autoimmune disease. Rapid therapies are used in crisis. (S19)"}],
             "read": "Pick a treatment: symptom or cause?"}},
    {"image": "P2L02_alz.png", "title": "Two different targets in Alzheimer disease", "src": "S20; S22",
     "caption": "Schematic (illustrative): one class raises acetylcholine; memantine quiets excessive glutamate. They can be combined because the targets differ.",
     "viz": {"type": "pathway", "title": "Alzheimer drug targets", "h": 320,
             "point": "Different targets, so they can be used together. An antimuscarinic drug works against the first one.",
             "nodes": [node("ach", "Brain\nacetylcholine", 10, 30, 160, "blue", "molecule"), node("mem", "Cholinergic\nsignaling", 250, 30, 160, "teal", "membrane"), node("sym", "Symptom\nrelief", 470, 120, 150, "sage", "effect"),
                       node("glu", "Excess\nglutamate", 10, 210, 160, "coral", "molecule"), node("nmda", "NMDA receptor\noveractivity", 250, 210, 160, "coral", "membrane")],
             "edges": [["ach", "mem"], ["mem", "sym"], ["glu", "nmda"], ["nmda", "sym"]],
             "drugs": [{"label": "Donepezil", "at": "ach", "more": ["ach", "mem", "sym"], "note": "Increases central acetylcholine. Watch weight, pulse and syncope. (S20; S21)"},
                       {"label": "Memantine", "at": "glu>nmda", "less": ["nmda"], "note": "Use-dependent block of excessive glutamate signaling: moderate to severe disease. Adjust in severe kidney impairment. (S22; S23)"},
                       {"label": "Oxybutynin", "at": "ach>mem", "less": ["mem", "sym"], "note": "Antimuscarinic medications oppose the benefit of an acetylcholinesterase inhibitor. (S21)"}],
             "read": "Pick a drug to see its target."}},
], comparisons=[
    {"title": "Donepezil group vs. memantine", "columns": ["", "Donepezil, rivastigmine, galantamine", "Memantine"],
     "rows": [["Target", "Acetylcholinesterase in the brain", "NMDA (glutamate) receptor"], ["Stage", "Symptomatic treatment", "Moderate to severe"],
              ["Main effects to watch", "GI, weight loss, bradycardia, syncope, sleep", "Dizziness, confusion, headache, constipation"],
              ["Interaction", "Rate-slowing drugs; antimuscarinics oppose", "Alkaline urine reduces elimination"], ["Kidney", "—", "Adjust in severe impairment"]], "src": "S20; S21; S22; S23"},
], hooks=[why("Why is donepezil plus oxybutynin a losing pair? One raises acetylcholine; the other blocks its receptor. The patient gets both sets of side effects and little benefit.", "S15; S21")],
high_yield=[
    ("Pyridostigmine relieves symptoms; immunotherapy treats the disease.", "S19; S42"),
    ("Donepezil + weight loss, slow pulse or fainting: suspect the drug.", "S21"),
    ("Never pair a central acetylcholinesterase inhibitor with an antimuscarinic.", "S21"),
], questions=[
    Q(V, "A 34-year-old with myasthenia gravis feels stronger on pyridostigmine and asks if she is cured. What is the best answer?", "It eases weakness but not the autoimmune disease", "It improves fatigable weakness and does not correct autoimmunity (S19).",
      [("It removes the antibodies if taken for a year", "It has no immune action (S19)."), ("It replaces the receptors that she has lost", "It raises acetylcholine (S19)."), ("It cures the disease in most young patients", "It is symptomatic therapy (S11)."), ("It works only while she is in a crisis", "Rapid therapies are for crisis (S19).")], "S19; S42"),
    Q(V, "An 80-year-old on donepezil and metoprolol faints twice. His pulse is 44. Which explanation is best?", "Two drugs that slow the heart are adding up", "Heart-rate-lowering drugs interact with central inhibitors (S21; S39).",
      [("Donepezil has blocked his beta-1 receptors", "Metoprolol does that (S38)."), ("Metoprolol raised his donepezil level", "The taught problem is additive slowing (S21)."), ("Donepezil withdrawal has slowed his heart", "He is still taking it (S21)."), ("Memantine toxicity from alkaline urine", "He does not take memantine (S23).")], "S21; S39"),
    Q(V, "A patient with moderate Alzheimer disease on donepezil is declining. Which addition acts on a different target?", "Memantine", "It blocks glutamate signaling and may be combined (S22; S23).",
      [("Galantamine", "Same class as donepezil (S20)."), ("Rivastigmine", "Same class as donepezil (S20)."), ("Oxybutynin", "It opposes donepezil (S21)."), ("Pyridostigmine", "It is used for myasthenia (S11).")], "S22; S23"),
    Q(M, "How does memantine work?", "Use-dependent block of excess glutamate signaling", "Low-affinity use-dependent NMDA blockade (S22).",
      [("Reversible block of brain acetylcholinesterase", "That is donepezil (S20)."), ("Direct activation of brain muscarinic receptors", "That is a direct agonist (S8)."), ("Block of dopamine reuptake in the frontal lobe", "Not taught for memantine (S22)."), ("Stimulation of central alpha-2 receptors", "That is clonidine (S31).")], "S22"),
    Q(M, "Why does oxybutynin cancel out donepezil?", "It blocks the receptors donepezil needs", "Antimuscarinic medications oppose benefit (S21).",
      [("It speeds the clearance of donepezil", "Not the taught mechanism (S21)."), ("It blocks brain glutamate receptors", "That is memantine (S22)."), ("It destroys brain acetylcholinesterase", "Donepezil inhibits it (S20)."), ("It keeps donepezil out of the brain", "Not taught (S21).")], "S13; S21"),
    Q(V, "A patient on memantine starts large daily doses of an antacid that makes the urine alkaline. What could happen?", "Memantine could build up", "Urine alkalinization can reduce elimination (S23).",
      [("Memantine could clear faster", "Elimination falls (S23)."), ("Memantine could turn inactive", "Not taught (S23)."), ("Donepezil could become toxic", "The interaction is with memantine (S23)."), ("Nothing: it is cleared in bile", "Kidney clearance matters (S23).")], "S23"),
])

# ------------------------------------------------------------------ 7. epinephrine, pressors, dobutamine
C[EPI] = part("drug_class", ["P2.1", "P2.2", *ALLG], {
    "overview": [("Pick by receptor: epinephrine hits all four, norepinephrine and phenylephrine mainly squeeze vessels, dobutamine mainly pushes the heart.", "S25; S27; S29")],
    "prototype": [
        ("**Epinephrine** (intramuscular, intravenous, local): Nonselective Adrenergic Agonist.", "S25"),
        ("Predominantly Alpha Adrenergic Agonists: **norepinephrine** (intravenous), **phenylephrine** (intravenous, topical), **midodrine** (oral).", "S27"),
        ("**Dobutamine** (intravenous): Beta-1 Adrenergic Receptor Agonist.", "S29"),
    ],
    "moa": [
        ("Epinephrine activates alpha-1, alpha-2, beta-1, and beta-2 receptors.", "S25"),
        ("Alpha agonists increase vascular tone through alpha receptor activation.", "S27"),
        ("Dobutamine increases contractility through beta-1 receptor activation.", "S29"),
    ],
    "indications": [
        ("Epinephrine: anaphylaxis, cardiac arrest, severe bronchospasm.", "S25"),
        ("Alpha agonists: shock, hypotension, orthostatic hypotension, or decongestion.", "S27"),
        ("Dobutamine: short-term support in selected low-output states.", "S29"),
    ],
    "adverse": [
        ("Epinephrine: tachycardia, arrhythmia, hypertension, tremor.", "S26"),
        ("Alpha agonists: hypertension, reflex bradycardia, ischemia, urinary retention.", "S28"),
        ("Midodrine: severe supine hypertension.", "S28"),
        ("Dobutamine: tachycardia, arrhythmia, angina.", "S30"),
    ],
    "contra": [("Intravenous extravasation can injure tissue.", "S28")],
    "interactions": [
        ("Beta receptor antagonists alter the response to epinephrine and reduce the effect of dobutamine.", "S26; S30"),
        ("Alpha agonists: other sympathomimetics add to them; alpha antagonists oppose them.", "S28"),
    ],
    "monitoring": [
        ("Match receptor profile to hemodynamic goal.", "S28"),
        ("Dobutamine: titrate to hemodynamic response with continuous monitoring.", "S30"),
        ("Avoid midodrine within four hours of bedtime.", "S28"),
    ],
    "pearls": [
        ("**Intramuscular use is preferred for anaphylaxis.**", "S26"),
        ("Route and concentration of epinephrine must match the indication.", "S26"),
    ],
}, figures=[
    {"image": "P2L02_ana.png", "title": "One drug, three fixes in anaphylaxis", "src": "S6; S25; S26; p. 157",
     "caption": "Schematic (illustrative): anaphylaxis drops blood pressure, swells tissue and closes the airway. Epinephrine answers with alpha-1, beta-1 and beta-2 at once.",
     "viz": {"type": "pathway", "title": "epinephrine in anaphylaxis", "h": 340,
             "point": "Albuterol opens only the airway. Epinephrine treats the whole reaction.",
             "nodes": [node("trig", "Allergic\nreaction", 10, 135, 130, "coral", "cell"), node("ves", "Vessels leak\nand dilate", 190, 20, 160, "amber", "effect"), node("air", "Bronchospasm", 190, 235, 160, "blue", "effect"),
                       node("bp", "Shock and\nswelling", 440, 20, 180, "coral", "effect"), node("br", "Trouble\nbreathing", 440, 235, 180, "coral", "effect")],
             "edges": [["trig", "ves"], ["trig", "air"], ["ves", "bp"], ["air", "br"]],
             "drugs": [{"label": "Epinephrine (intramuscular)", "at": "trig", "less": ["ves", "air", "bp", "br"], "note": "Alpha-1 tightens vessels, beta-1 supports the heart, beta-2 opens the airway. (S6; S25; S26)"},
                       {"label": "Albuterol", "at": "air", "less": ["air", "br"], "note": "Beta-2 only: relaxes the airway and leaves the vessels untreated. (S6)"},
                       {"label": "Phenylephrine", "at": "ves", "less": ["ves"], "note": "Alpha only: raises vascular tone and leaves the airway untreated. (S6; S27)"}],
             "read": "Pick a drug: how many problems does it answer?"}},
    {"image": "P2L02_reflex.png", "title": "Why a pressor slows the pulse", "src": "S27; S28; p. 104; p. 149",
     "caption": "Schematic (illustrative): when vessels tighten and pressure climbs, the baroreflex answers with more vagal tone, and the heart slows.",
     "viz": {"type": "pathway", "title": "baroreflex", "h": 320,
             "point": "The slow pulse is the body’s reply to the pressure, not a direct effect of the drug.",
             "nodes": [node("a1", "Alpha-1\nreceptors", 10, 30, 130, "coral", "membrane"), node("tone", "Vascular\ntone", 180, 30, 130, "coral", "effect"), node("bp", "Blood\npressure", 350, 30, 130, "amber", "effect"),
                       node("vag", "Vagal\ntone", 350, 210, 130, "teal", "signal"), node("hr", "Heart\nrate", 140, 210, 130, "blue", "effect")],
             "edges": [["a1", "tone"], ["tone", "bp"], ["bp", "vag"], ["vag", "hr"]],
             "drugs": [{"label": "Phenylephrine", "at": "a1", "more": ["a1", "tone", "bp", "vag"], "less": ["hr"], "note": "Alpha activation raises pressure; the reflex slows the heart. (S27; S28)"},
                       {"label": "Atropine", "at": "vag>hr", "more": ["hr"], "note": "Blocks the vagal signal to the heart, so the pulse climbs. (S12; S13)"}],
             "read": "Pick phenylephrine and follow the loop to the heart rate."}},
], comparisons=[
    {"title": "Match the receptor to the goal", "columns": ["Goal", "Drug", "Receptors", "Watch for"],
     "rows": [["Reverse anaphylaxis", "Epinephrine, intramuscular", "Alpha and beta", "Tachycardia, arrhythmia, hypertension, tremor"],
              ["Raise vascular tone in shock", "Norepinephrine, IV", "Mainly alpha", "Ischemia, extravasation injury"],
              ["Short-term pressure or decongestion", "Phenylephrine", "Alpha", "Reflex bradycardia"],
              ["Prevent fainting on standing", "Midodrine, oral", "Alpha", "Severe supine hypertension"],
              ["Push a weak heart", "Dobutamine, IV", "Beta-1", "Tachycardia, arrhythmia, angina"]], "src": "S25; S26; S27; S28; S29; S30"},
], hooks=[
    why("Why no midodrine near bedtime? It raises pressure while the patient is flat. Keep the last dose more than four hours before lying down.", "S28"),
    mnemonic("**Dob**utamine **do**es the **b**eat (beta-1).", "S29"),
], high_yield=[
    ("Anaphylaxis = intramuscular epinephrine, first.", "S25; S26"),
    ("Midodrine: last dose at least four hours before bed.", "S28"),
    ("Dobutamine = contractility; norepinephrine = vascular tone.", "S27; S29"),
], questions=[
    Q(V, "Minutes after a bee sting, a 28-year-old has hives, wheezing and a blood pressure of 78/40. What is the first drug and route?", "Epinephrine, intramuscular", "Intramuscular use is preferred for anaphylaxis (S26).",
      [("Albuterol, by inhalation", "It opens only the airway (S6)."), ("Phenylephrine, intravenous", "It does not open the airway (S27)."), ("Dobutamine, intravenous", "It supports contractility only (S29)."), ("Midodrine, by mouth", "Too slow; for orthostatic hypotension (S27).")], "S25; S26"),
    Q(V, "A 72-year-old takes midodrine for fainting when he stands. His wife finds his nighttime blood pressure is 210/110 in bed. What should change?", "Take the last dose over four hours before bed", "Avoid midodrine within four hours of bedtime (S28).",
      [("Take the whole daily dose just before sleep", "This raises supine pressure (S28)."), ("Lie flat after each dose until it wears off", "Supine position is the danger (S28)."), ("Add phenylephrine to steady the pressure", "Adds another alpha agonist (S28)."), ("Double the dose so that it wears off sooner", "More dose, more pressure (S28).")], "S28"),
    Q(V, "A patient in shock gets norepinephrine through a hand vein. The skin around the site turns cold, pale and painful. What happened?", "Extravasation is injuring the tissue", "Intravenous extravasation can injure tissue (S28).",
      [("An allergy to norepinephrine began", "Not the taught problem (S28)."), ("Reflex bradycardia slowed the flow", "That affects the pulse (S28)."), ("The vein dilated through beta-2", "Alpha effects dominate (S27)."), ("The drug was cleared too quickly", "This is local ischemia (S28).")], "S28"),
    Q(M, "A pure alpha agonist raises blood pressure and the pulse falls. Why?", "A reflex slows the heart when pressure rises", "Reflex bradycardia is expected (S28).",
      [("The drug blocks beta-1 receptors on the heart", "It activates alpha receptors (S27)."), ("The drug activates muscarinic receptors itself", "It is adrenergic (S27)."), ("The drug opens airways and lowers heart demand", "No beta-2 action (S6)."), ("The drug uses up the heart’s norepinephrine", "Not taught (S27).")], "S28"),
    Q(M, "Which receptor actions make epinephrine right for anaphylaxis?", "Alpha-1, beta-1 and beta-2", "It activates alpha and beta receptors (S25; S6).",
      [("Alpha-1 receptors only", "The airway would stay closed (S6)."), ("Beta-1 receptors only", "Vessels and airway untreated (S6)."), ("Muscarinic and nicotinic", "It is adrenergic (S25)."), ("Alpha-2 receptors only", "That lowers outflow (S6).")], "S6; S25"),
    Q(V, "A patient with severe low-output heart failure is cool and weak but not in need of vasoconstriction. Which drug gives short-term support by raising contractility?", "Dobutamine", "It raises contractility through beta-1 receptors (S29).",
      [("Phenylephrine", "It raises vascular tone (S27)."), ("Midodrine", "Oral alpha agonist (S27)."), ("Clonidine", "It lowers sympathetic outflow (S31)."), ("Esmolol", "It lowers contractility (S38).")], "S29"),
])

# ------------------------------------------------------------------ 8. central alpha-2 agonists
C[A2] = part("drug_class", ["P2.1", "P2.2", *ALLG], {
    "overview": [("Central Alpha-2 Adrenergic Receptor Agonists turn the sympathetic system down at its source, the brain.", "S31")],
    "prototype": [("**Clonidine** (oral, transdermal), **guanfacine** and **methyldopa** (oral).", "S31")],
    "moa": [("Reduce central sympathetic outflow.", "S31")],
    "indications": [("Hypertension, attention-deficit/hyperactivity disorder, withdrawal symptoms.", "S31")],
    "adverse": [("Sedation, dry mouth, bradycardia, rebound hypertension.", "S32")],
    "interactions": [("Central depressants add sedation; rate-slowing medications add bradycardia.", "S32")],
    "monitoring": [("**Taper rather than stop abruptly.**", "S32")],
}, figures=[
    {"image": "P2L02_central.png", "title": "Turning the signal down at the source", "src": "S6; S31; S32",
     "caption": "Schematic (illustrative): clonidine activates brain alpha-2 receptors, so less sympathetic signal reaches the heart and vessels. Stop it suddenly and the signal surges back.",
     "viz": {"type": "pathway", "title": "central sympathetic outflow", "h": 320,
             "point": "An alpha-2 agonist lowers blood pressure because it works in the brain.",
             "nodes": [node("a2", "Brain alpha-2\nreceptors", 10, 30, 150, "teal", "membrane"), node("out", "Sympathetic\noutflow", 230, 30, 150, "coral", "signal"),
                       node("hr", "Heart\nrate", 460, 30, 150, "blue", "effect"), node("bp", "Blood\npressure", 460, 210, 150, "amber", "effect")],
             "edges": [["a2", "out"], ["out", "hr"], ["out", "bp"]],
             "drugs": [{"label": "Clonidine", "at": "a2", "on": ["a2"], "less": ["out", "hr", "bp"], "note": "Less central sympathetic outflow: lower pressure, slower pulse, sedation. (S31; S32)"},
                       {"label": "Clonidine stopped suddenly", "at": "a2>out", "more": ["out", "bp"], "note": "Rebound hypertension. Taper rather than stop abruptly. (S32)"}],
             "read": "Pick clonidine, then see what a sudden stop does."}},
], hooks=[why("Why does stopping clonidine send blood pressure up? The brake comes off all at once and sympathetic outflow surges. A taper lets it settle.", "S31; S32")],
high_yield=[("Clonidine: never stop abruptly; rebound hypertension.", "S32"), ("Sedation, dry mouth, slow pulse = central alpha-2 agonist.", "S32")],
questions=[
    Q(V, "A man ran out of clonidine three days ago. He has a headache, a pounding heart and a blood pressure of 214/118. What is happening?", "Rebound hypertension after a sudden stop", "Abrupt withdrawal causes rebound hypertension (S32).",
      [("Clonidine toxicity from drug build-up", "Toxicity slows and sedates (S32)."), ("Reflex bradycardia from high pressure", "His heart is pounding (S32)."), ("First-dose syncope from an old tablet", "That is an alpha-1 antagonist (S35)."), ("Supine hypertension from an alpha drug", "That is midodrine (S28).")], "S32"),
    Q(V, "Which patient could benefit most from guanfacine?", "A child with ADHD and mild hypertension", "Uses include ADHD and hypertension (S31).",
      [("An adult with depression and fatigue", "Sedation would not help (S32)."), ("A man with bradycardia and syncope", "It slows the heart (S32)."), ("A woman with shock from an infection", "She needs vascular tone (S27)."), ("An elder who is sedated and falling", "It adds sedation (S32).")], "S31"),
    Q(M, "How can activating an alpha receptor lower blood pressure?", "Brain alpha-2 activation reduces sympathetic outflow", "Central alpha-2 agonists reduce outflow (S31).",
      [("Vessel alpha-1 activation relaxes smooth muscle", "Alpha-1 contracts vessels (S6)."), ("Alpha-2 activation blocks beta-1 receptors directly", "It lowers release (S6)."), ("Alpha-2 activation increases release of acetylcholine", "Not taught (S6)."), ("Alpha-1 activation in the brain drives the vagus", "Not the taught mechanism (S31).")], "S6; S31"),
    Q(M, "Why does blood pressure overshoot when clonidine is stopped suddenly?", "Sympathetic outflow surges once the brake is gone", "Clonidine reduces outflow; abrupt withdrawal causes rebound hypertension (S31; S32).",
      [("The drug keeps activating alpha-1 receptors in vessels", "Its effect is central alpha-2 (S31)."), ("The kidney stops excreting renin for several days", "Not taught (S32)."), ("Acetylcholine builds up at the neuromuscular junction", "That is an acetylcholinesterase inhibitor (S10)."), ("Beta receptors on the heart are blocked for good", "Clonidine does not block them (S31).")], "S31; S32"),
    Q(V, "A patient on clonidine and a sleep medicine is hard to wake and has a pulse of 46. Which effects explain this?", "Added sedation and added slowing", "Central depressants and rate-slowing drugs interact (S32).",
      [("Added tremor and fast heart rate", "Epinephrine effects (S26)."), ("Added dryness and high pressure", "Pressure falls on clonidine (S31)."), ("Added bronchospasm and wheezing", "Nonselective beta blockers (S41)."), ("Added diarrhea and salivation", "Cholinergic effects (S9).")], "S32"),
])

# ------------------------------------------------------------------ 9. alpha antagonists
C[ALB] = part("drug_class", ["P2.1", "P2.2", *ALLG], {
    "overview": [("Block alpha-1 and smooth muscle relaxes: in vessels (lower pressure) and in the prostate (better flow).", "S6; S34")],
    "prototype": [
        ("**Prazosin**, **doxazosin**, **tamsulosin** (oral): Alpha-1 Adrenergic Receptor Antagonists.", "S34"),
        ("Nonselective Alpha Adrenergic Receptor Antagonists: **phenoxybenzamine** (oral) and **phentolamine** (intravenous).", "S36"),
    ],
    "moa": [
        ("Alpha-1 antagonists reduce vascular or genitourinary smooth-muscle contraction.", "S34"),
        ("Nonselective antagonists block alpha-1 and alpha-2 receptors; phenoxybenzamine is irreversible.", "S36"),
    ],
    "indications": [
        ("Alpha-1 antagonists: hypertension, benign prostatic hyperplasia, selected trauma-related nightmares.", "S34"),
        ("Phenoxybenzamine, phentolamine: pheochromocytoma and catecholamine excess.", "S36"),
    ],
    "adverse": [
        ("Alpha-1 antagonists: first-dose syncope, orthostasis, dizziness.", "S35"),
        ("Nonselective: orthostasis, reflex tachycardia, nasal congestion.", "S37"),
    ],
    "interactions": [
        ("Alpha-1 antagonists: other blood-pressure-lowering medications and phosphodiesterase type 5 inhibitors.", "S35"),
        ("Nonselective: other vasodilators.", "S37"),
    ],
    "monitoring": [("Start cautiously to reduce orthostasis.", "S35")],
    "pearls": [
        ("Tamsulosin is more prostate-selective.", "S35"),
        ("**Establish alpha blockade before beta blockade in pheochromocytoma.**", "S37"),
    ],
}, figures=[
    {"image": "P2L02_pheo.png", "title": "Pheochromocytoma: alpha first, then beta", "src": "S6; S36; S37; p. 165",
     "caption": "Schematic (illustrative): the tumor floods both receptor families. Block beta first and the vessels are left with unopposed alpha squeeze.",
     "viz": {"type": "pathway", "title": "pheochromocytoma", "h": 330,
             "point": "Alpha blockade opens the vessels. Only then is it safe to slow the heart.",
             "nodes": [node("tum", "Tumor releases\ncatecholamines", 10, 120, 160, "coral", "cell"), node("a", "Alpha-1:\nvessels squeeze", 230, 30, 160, "amber", "membrane"), node("b", "Beta: heart races,\nsome vessels relax", 230, 210, 170, "blue", "membrane"),
                       node("bp", "Blood\npressure", 470, 30, 150, "coral", "effect"), node("hr", "Heart\nrate", 470, 210, 150, "blue", "effect")],
             "edges": [["tum", "a"], ["tum", "b"], ["a", "bp"], ["b", "hr"]],
             "drugs": [{"label": "Phenoxybenzamine first", "at": "tum>a", "less": ["a", "bp"], "note": "Irreversible alpha blockade controls the pressure. Reflex tachycardia can follow. (S36; S37)"},
                       {"label": "Propranolol first (wrong)", "at": "tum>b", "less": ["b", "hr"], "more": ["bp"], "note": "Beta-2 relaxation is lost, alpha squeeze is unopposed and pressure can climb. (S37; p. 165)"}],
             "read": "Try each order and watch the blood pressure."}},
], comparisons=[
    {"title": "Alpha blockers side by side", "columns": ["Drug", "Blocks", "Use", "Watch for"],
     "rows": [["Prazosin", "Alpha-1", "Hypertension, prostate, trauma-related nightmares", "First-dose syncope"], ["Doxazosin", "Alpha-1", "Hypertension, prostate", "First-dose syncope, orthostasis"],
              ["Tamsulosin", "Alpha-1, more prostate-selective", "Benign prostatic hyperplasia", "Dizziness; PDE-5 inhibitors"],
              ["Phenoxybenzamine", "Alpha-1 and alpha-2, irreversible", "Pheochromocytoma", "Orthostasis, reflex tachycardia, nasal congestion"], ["Phentolamine", "Alpha-1 and alpha-2", "Catecholamine excess (IV)", "Reflex tachycardia"]], "src": "S34; S35; S36; S37"},
], hooks=[
    mnemonic("Pheo: **A** before **B**. Alpha blockade, then beta blockade.", "S37"),
    why("Why take the first dose of prazosin at bedtime? The first dose can drop standing pressure sharply. In bed, there is nowhere to fall.", "S35"),
], high_yield=[("Pheochromocytoma: alpha blocker first, beta blocker second.", "S37"), ("First-dose syncope = alpha-1 antagonist.", "S35"), ("Tamsulosin: prostate more than pressure.", "S35")],
questions=[
    Q(V, "A patient with a pheochromocytoma has a pulse of 130 and pressure of 200/120. A colleague orders propranolol alone. What is the risk?", "Unopposed alpha squeeze and a higher pressure", "Establish alpha blockade before beta blockade (S37).",
      [("Severe low pressure from too much relaxation", "Beta blockade alone can raise it (S37)."), ("Rebound pressure from a sudden clonidine stop", "He is not on clonidine (S32)."), ("Loss of alpha blockade by phenoxybenzamine", "It was not given (S36)."), ("Tissue injury from an extravasated infusion", "Propranolol is not a pressor (S40).")], "S37"),
    Q(V, "A 66-year-old man with an enlarged prostate and low-normal blood pressure wants better urine flow. Which drug fits best?", "Tamsulosin", "It is more prostate-selective (S35).",
      [("Prazosin", "More vascular effect (S34)."), ("Phenoxybenzamine", "For pheochromocytoma (S36)."), ("Oxybutynin", "It can cause retention (S15)."), ("Midodrine", "It can cause retention (S28).")], "S34; S35"),
    Q(V, "An hour after his first doxazosin tablet, a man stands up quickly and faints. What is the most likely cause?", "First-dose orthostatic hypotension", "First-dose syncope is a known effect (S35).",
      [("Reflex bradycardia from high pressure", "That is an alpha agonist (S28)."), ("Bronchospasm from beta-2 blockade", "Doxazosin blocks alpha-1 (S34)."), ("Heart block from calcium blockade", "Not its action (S34)."), ("Rebound pressure from withdrawal", "He just started it (S35).")], "S35"),
    Q(M, "How does tamsulosin improve urine flow?", "It relaxes smooth muscle in the prostate", "Alpha-1 blockade reduces genitourinary smooth-muscle contraction (S34; S35).",
      [("It strengthens the squeeze of the bladder", "That is bethanechol (S8)."), ("It calms an overactive detrusor muscle", "That is oxybutynin (S14)."), ("It shrinks the prostate through hormones", "Not its action (S34)."), ("It increases the volume of urine made", "Not its action (S34).")], "S34; S35"),
    Q(V, "A man on doxazosin asks for sildenafil. What should you warn him about?", "A large drop in blood pressure", "PDE-5 inhibitors interact with alpha-1 antagonists (S35).",
      [("A sharp rise in blood pressure", "Both lower it (S35)."), ("Severe wheezing with exercise", "Beta-blocker issue (S41)."), ("Loss of the effect of sildenafil", "Not taught (S35)."), ("Urinary retention within a day", "Doxazosin improves flow (S34).")], "S35"),
    Q(M, "What makes phenoxybenzamine different from phentolamine?", "Its alpha blockade is irreversible", "Phenoxybenzamine is irreversible (S36).",
      [("It blocks only alpha-2 receptors", "It blocks alpha-1 and alpha-2 (S36)."), ("It blocks beta receptors as well", "It is an alpha antagonist (S36)."), ("It is used only for the prostate", "It is for pheochromocytoma (S36)."), ("It raises vascular tone directly", "It lowers it (S36).")], "S36"),
])

# ------------------------------------------------------------------ 10. beta antagonists
C[BB] = part("drug_class", ["P2.1", "P2.2", *ALLG], {
    "overview": [("Beta blockers slow and protect the heart. The question is what else they block: beta-2 in the airway.", "S38; S40")],
    "prototype": [
        ("Beta-1-Selective Adrenergic Receptor Antagonists: **metoprolol**, **atenolol**, **bisoprolol** (oral), **esmolol** (intravenous).", "S38"),
        ("Nonselective Beta Adrenergic Receptor Antagonists: **propranolol** and **nadolol** (oral), **timolol** (ophthalmic). Propranolol also comes intravenous.", "S40"),
    ],
    "moa": [
        ("Selective: preferentially block cardiac beta-1 receptors.", "S38"),
        ("Nonselective: block beta-1 and beta-2 receptors.", "S40"),
    ],
    "indications": [
        ("Beta-1-selective: hypertension, ischemic heart disease, arrhythmia, and heart failure depending on agent.", "S38"),
        ("Nonselective: hypertension, tremor, migraine prevention, portal hypertension, glaucoma.", "S40"),
    ],
    "adverse": [
        ("Beta-1-selective: bradycardia, hypotension, fatigue, conduction block.", "S39"),
        ("Nonselective: bradycardia, hypotension, bronchospasm, fatigue.", "S41"),
        ("**Atenolol, metoprolol, nadolol:** myocardial ischemia with abrupt withdrawal.", "S39; S41"),
    ],
    "contra": [("Nonselective beta blockers are contraindicated in asthma.", "S41")],
    "interactions": [
        ("Other rate-slowing medications add bradycardia.", "S39; S41"),
        ("Nonselective: beta-2 agonists are opposed.", "S41"),
    ],
    "monitoring": [("Taper chronic systemic therapy.", "S41")],
    "pearls": [("Selectivity is dose-dependent: high-dose metoprolol starts to block beta-2.", "S39")],
}, figures=[
    {"image": "P2L02_beta.png", "title": "Selective or not: what happens to the airway", "src": "S6; S38; S40; S41",
     "caption": "Schematic (illustrative): beta-1 drives the heart and renin; beta-2 keeps the airway open. A nonselective blocker affects both.",
     "viz": {"type": "pathway", "title": "beta blockade", "h": 340,
             "point": "Both slow the heart. Only one is dangerous in asthma.",
             "nodes": [node("ne", "Norepinephrine,\nepinephrine", 10, 130, 150, "coral", "molecule"), node("b1", "Beta-1", 220, 40, 130, "blue", "membrane"), node("b2", "Beta-2", 220, 230, 130, "teal", "membrane"),
                       node("hr", "Heart rate,\nforce, renin", 440, 40, 180, "blue", "effect"), node("air", "Airway\nopening", 440, 230, 180, "teal", "effect")],
             "edges": [["ne", "b1"], ["ne", "b2"], ["b1", "hr"], ["b2", "air"]],
             "drugs": [{"label": "Metoprolol", "at": "ne>b1", "off": ["b1"], "less": ["hr"], "note": "Preferentially beta-1. Selectivity fades as the dose rises. (S38; S39)"},
                       {"label": "Propranolol", "at": "ne", "off": ["b1", "b2"], "less": ["hr", "air"], "note": "Blocks both: bronchospasm risk, contraindicated in asthma. (S40; S41)"},
                       {"label": "Albuterol", "at": "b2", "more": ["b2", "air"], "note": "Opens the airway through beta-2; propranolol opposes it. (S6; S41)"}],
             "read": "Pick a blocker and watch the airway."}},
], comparisons=[
    {"title": "Beta-1-selective vs. nonselective", "columns": ["", "Beta-1-selective", "Nonselective"],
     "rows": [["Drugs", "Metoprolol, atenolol, bisoprolol, esmolol", "Propranolol, nadolol, timolol"], ["Extra uses", "Ischemia, arrhythmia, heart failure (by agent)", "Tremor, migraine, portal hypertension, glaucoma"],
              ["Asthma", "Caution: selectivity fades with dose", "Contraindicated"], ["Stopping", "Taper: ischemia (atenolol, metoprolol)", "Taper: ischemia (nadolol)"]], "src": "S38; S39; S40; S41"},
], hooks=[
    mnemonic("Beta-1-selective: **A** to **M** (atenolol, bisoprolol, esmolol, metoprolol). **N** onward is **n**onselective (nadolol, propranolol, timolol).", "S38; S40"),
    why("Why can stopping a beta blocker cause a heart attack? The heart has adapted to the block. Take it away at once and the full sympathetic drive hits. Taper.", "S39; S41"),
], high_yield=[("Asthma: no propranolol, nadolol or timolol.", "S41"), ("Never stop a beta blocker abruptly.", "S39; S41"), ("Selective does not mean specific: high doses reach beta-2.", "S39")],
questions=[
    Q(V, "A 45-year-old with asthma and essential tremor is offered propranolol. Why is this a problem?", "It blocks beta-2 and can cause bronchospasm", "Nonselective beta blockers are contraindicated in asthma (S41).",
      [("It activates beta-2 and speeds the heart", "It is an antagonist (S40)."), ("It worsens tremor by a direct muscle effect", "It treats tremor (S40)."), ("It blocks muscarinic receptors in the lung", "It blocks beta receptors (S40)."), ("It causes severe pressure when lying flat", "That is midodrine (S28).")], "S41"),
    Q(V, "A man with angina runs out of metoprolol and stops suddenly. Two days later he has chest pain at rest. What best explains it?", "Ischemia from abrupt withdrawal", "Metoprolol: myocardial ischemia with abrupt withdrawal (S39).",
      [("Bronchospasm from beta-2 block", "The drug has stopped (S39)."), ("Conduction block from overdose", "He has no drug (S39)."), ("First-dose drop in pressure", "Alpha-1 antagonist effect (S35)."), ("Reflex slowing of the heart", "Alpha agonist effect (S28).")], "S39"),
    Q(V, "A patient with glaucoma and asthma starts timolol eye drops and begins to wheeze. What is the lesson?", "Eye drops can reach the lungs", "Timolol is nonselective; bronchospasm and asthma warnings apply (S40; S41).",
      [("Timolol is selective for beta-1", "It is nonselective (S40)."), ("Wheeze shows an eye infection", "The drug explains it (S41)."), ("Drops cannot cause systemic harm", "They can (p. 173)."), ("Timolol acts on muscarinic sites", "It blocks beta receptors (S40).")], "S40; S41; p. 173"),
    Q(M, "Why can high-dose metoprolol cause wheezing?", "Selectivity is dose-dependent", "At higher doses it also blocks beta-2 (S39).",
      [("It turns into propranolol", "Not taught (S39)."), ("It activates muscarinic sites", "It blocks beta receptors (S38)."), ("It blocks alpha-1 receptors", "It is a beta-1 blocker (S38)."), ("It releases histamine", "Not taught (S39).")], "S39"),
    Q(M, "Which effect of propranolol comes from blocking beta-2 rather than beta-1?", "Bronchospasm", "Beta-2 receptors keep the airway relaxed (S6; S41).",
      [("Bradycardia", "Beta-1 on the heart (S6)."), ("Lower renin", "Beta-1 (S6)."), ("Conduction block", "Cardiac beta-1 (S39)."), ("Weaker contraction", "Beta-1 (S6).")], "S6; S41"),
    Q(V, "Which patient is the best candidate for a nonselective beta blocker?", "One with cirrhosis and portal hypertension", "Portal hypertension is a use of nonselective agents (S40).",
      [("One with asthma and frequent wheezing", "Contraindicated (S41)."), ("One with a pulse of 45 and dizziness", "It slows the heart (S41)."), ("One with an untreated pheochromocytoma", "Alpha blockade first (S37)."), ("One in shock who needs an IV infusion", "It lowers pressure (S41).")], "S40"),
])

C[CHO], C[AMU] = join(direct, indirect), join(general, bladder)
ORDER = [MAP, CHO, AMU, MG, EPI, A2, ALB, BB]
write(HERE, {"id": "L02", "title": "Autonomic Pharmacology", "date": "January 14, 2027"}, objs, about, C, ORDER, {
    "patient": "Walter, 74, takes oxybutynin, donepezil, tamsulosin and metoprolol, carries an epinephrine autoinjector for bee stings, and has started an over-the-counter sleep aid. He is confused and nearly fainted this morning.",
    "suggested_questions": [
        "Which of Walter’s drugs work against each other, and why?",
        "Walk me through the four adrenergic receptors with one agonist and one antagonist each.",
        "In organophosphate poisoning, what does atropine fix and what does it not fix?",
        "Why is alpha blockade started before beta blockade in pheochromocytoma?",
        "Compare donepezil and memantine by target, side effects and monitoring.",
        "Which vasopressor matches which hemodynamic goal?",
        "What happens if clonidine or metoprolol is stopped suddenly?"]},
    G, TBK, audit_skip=[{"ref": "S2", "starts_with": "General Instructional", "reason": "a heading above the objectives, not a fact"}])
