"""Study-guide extras for Pharmacology 2 · L02 (teaser, summary, flows, cram sheet)."""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
from names_L02 import *  # noqa: F401,F403

TEASER = "Today: four adrenergic receptors and two cholinergic ones, and how every drug follows from them. Cholinergic poisoning, anticholinergic burden, myasthenia, Alzheimer drugs, pressors, alpha blockers and beta blockers."

SUMMARY = [
    ("Find the **last receptor** and you can predict the drug. Muscarinic: organs. Nicotinic: ganglia and muscle. Alpha-1 squeezes, alpha-2 turns the signal down, beta-1 drives the heart, beta-2 relaxes.", "S4; S5; S6"),
    ("**Cholinergic excess** is wet, slow and tight. **Atropine** fixes the muscarinic part, **pralidoxime** (early) frees the enzyme, and nothing but breathing support covers the paralysis until it recovers.", "S16"),
    ("**Anticholinergic burden adds up** across prescription and over-the-counter drugs. New confusion, falls, constipation or retention in an older adult is a medication review first.", "S17"),
    ("**Pyridostigmine** eases myasthenia weakness but does not treat the immune disease. **Donepezil** raises brain acetylcholine; **memantine** quiets glutamate; they can be combined.", "S19; S20; S22; S23"),
    ("**Epinephrine, intramuscular,** for anaphylaxis. Norepinephrine for vascular tone, **dobutamine** for contractility, **midodrine** never within four hours of bedtime.", "S26; S27; S28; S29"),
    ("**Taper, never stop:** clonidine (rebound hypertension) and beta blockers (ischemia). Pheochromocytoma: **alpha before beta**. Asthma: no nonselective beta blocker.", "S32; S37; S39; S41"),
]

FLOWS = {
    MAP: [("Predict any autonomic drug", ["Which pathway?", "Which receptor is last?", "Where is it: heart, vessel, airway, gland, bladder?", "Agonist: do its job. Antagonist: do the opposite"], "S6; S42")],
    CHO: [("Muscarinic agonist", ["Muscarinic receptor activated", "Glands secrete, bladder and bowel squeeze", "Heart slows, airway narrows"], "S8; S9"),
          ("Suspected organophosphate poisoning", ["Protect yourself and decontaminate", "Airway and ventilation", "Atropine for the muscarinic signs", "Pralidoxime before the enzyme ages"], "S16")],
    AMU: [("Older adult with new confusion", ["List every drug, including over-the-counter", "Mark each antimuscarinic", "Stop or swap the least needed", "Reassess thinking, bladder and bowel"], "S17"),
          ("Overactive bladder", ["Confirm no retention and no uncontrolled narrow-angle glaucoma", "Add up the current anticholinergic burden", "Choose the drug", "Recheck dry mouth, constipation, retention and thinking"], "S14; S15")],
    MG: [("Alzheimer treatment", ["Central acetylcholinesterase inhibitor for symptoms", "Moderate to severe: memantine, alone or added", "Monitor weight, pulse, syncope and function", "Remove antimuscarinics that oppose the benefit"], "S20; S21; S22; S23")],
    EPI: [("Choosing a catecholamine", ["Anaphylaxis → epinephrine, intramuscular", "Low vascular tone → norepinephrine", "Weak heart, low output → dobutamine", "Fainting on standing → midodrine, daytime only"], "S26; S27; S28; S29")],
    A2: [("Clonidine", ["Central alpha-2 receptors activated", "Sympathetic outflow falls", "Pressure and heart rate fall", "Sudden stop → rebound hypertension"], "S31; S32")],
    ALB: [("Pheochromocytoma", ["Block alpha first (phenoxybenzamine)", "Pressure controlled", "Then add a beta blocker for the heart rate"], "S36; S37")],
    BB: [("Choosing a beta blocker", ["Asthma? Avoid nonselective agents", "Slow pulse or other rate-slowing drugs? Recheck", "Match the agent to the indication", "Stopping? Taper"], "S38; S39; S40; S41")],
}

CRAM = [
    ("Alpha-1", "Contracts vessels, prostate, bladder neck", "S6"),
    ("Alpha-2", "Less norepinephrine release, less central outflow", "S6"),
    ("Beta-1", "Heart rate, contractility, renin", "S6"),
    ("Beta-2", "Relaxes airway, some vessels, uterus", "S6"),
    ("Sweat glands", "Sympathetic, but muscarinic", "S4"),
    ("Botulinum toxin", "Blocks acetylcholine release", "S4"),
    ("Bethanechol", "Nonobstructive urinary retention", "S8"),
    ("Pilocarpine, cevimeline", "Dry mouth; pilocarpine also glaucoma", "S8"),
    ("Methacholine", "Bronchial challenge; severe bronchoconstriction", "S8; S9"),
    ("Pyridostigmine", "Myasthenia symptoms, not autoimmunity", "S11; S19"),
    ("Neostigmine", "Reverses nondepolarizing block; add an antimuscarinic", "S16"),
    ("Physostigmine", "Enters the brain; antimuscarinic toxicity", "S10; S11"),
    ("Muscarinic toxicity", "Salivation, tears, wheeze, slow pulse, diarrhea, miosis", "S16"),
    ("Nicotinic toxicity", "Fasciculations, weakness, paralysis", "S16"),
    ("Atropine in poisoning", "Muscarinic only, not paralysis", "S16"),
    ("Pralidoxime", "Reactivates the enzyme before aging", "S16"),
    ("Scopolamine", "Motion sickness; not in angle-closure glaucoma", "S12; S13"),
    ("Anticholinergic burden", "Adds up across all products", "S17"),
    ("Oxybutynin", "Urge incontinence; not in retention", "S14; S15"),
    ("Trospium", "Limited brain penetration", "S15"),
    ("Donepezil", "Weight, pulse, syncope; antimuscarinics oppose it", "S21"),
    ("Rivastigmine", "Comes as a patch", "S20"),
    ("Memantine", "NMDA; moderate to severe; kidney; alkaline urine", "S22; S23"),
    ("Anaphylaxis", "Epinephrine, intramuscular", "S26"),
    ("Norepinephrine, phenylephrine", "Vascular tone; reflex bradycardia, extravasation", "S27; S28"),
    ("Midodrine", "Supine hypertension; not within 4 h of bed", "S28"),
    ("Dobutamine", "Beta-1; short-term low output", "S29"),
    ("Clonidine", "Sedation, dry mouth; taper or rebound", "S32"),
    ("Prazosin, doxazosin", "First-dose syncope", "S35"),
    ("Tamsulosin", "More prostate-selective; PDE-5 caution", "S35"),
    ("Phenoxybenzamine", "Irreversible; alpha before beta", "S36; S37"),
    ("Beta-1-selective", "Metoprolol, atenolol, bisoprolol, esmolol", "S38"),
    ("Nonselective beta blocker", "Propranolol, nadolol, timolol; not in asthma", "S40; S41"),
    ("Stopping a beta blocker", "Taper: ischemia", "S39; S41"),
]
