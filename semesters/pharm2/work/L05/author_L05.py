"""Authoring source for Pharmacology 2 · L05 (Period 5, Seizure and migraine pharmacology). Run: python3 author_L05.py
Every figure is our own drawing (./figures/P2L05_*.png); the lecture's slide pictures stay private."""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
from authoring import *  # noqa: E402,F403
from names_L05 import *  # noqa: E402,F403
import guide_L05 as G  # noqa: E402
import textbook_L05 as TBK  # noqa: E402

objs = objectives([
    ("P5.1", "Select antiseizure drug classes based on seizure type, patient context, interaction risk, and reproductive considerations."),
    ("P5.2", "Differentiate emergency seizure management from maintenance and compare acute versus preventive migraine treatments."),
])

about = [
    ("Pharmacology II · Period 5, **Seizure and migraine pharmacology**: neuronal excitability, seizure classification, antiseizure medications, status epilepticus, and migraine treatment.", "S1"),
    ("Seven sections: **Neuronal Excitability** · **Seizure Classification** · **Major Antiseizure Medication Classes** · **High-Risk Antiseizure Medications** · **Status Epilepticus** · **Migraine Pharmacology** · **Integration and Monitoring**.", "S4; S7; S11; S32; S37; S42; S62"),
    ("Assigned reading: Katzung 16e, Ch. 21 (introduction to central nervous system drugs) and Ch. 24 (antiseizure medications).", "Syllabus"),
]

C = {}

# ------------------------------------------------------------------ 1. excitation, inhibition, classification
C[EXC] = part("concept", ["P5.1", "G2", "G3"], {
    "definitions": [
        ("**Seizure:** a transient alteration caused by abnormal synchronized electrical activity in the brain. It can be provoked or unprovoked.", "S8"),
        ("**Epilepsy:** a chronic disorder with an enduring predisposition to recurrent unprovoked seizures.", "S8"),
        ("**Focal** onset begins in one hemisphere. Consciousness may be preserved or impaired, and signs may be observable or nonobservable.", "S9"),
        ("**Generalized** onset engages bilateral networks: absence, tonic-clonic, and other generalized seizures.", "S9"),
        ("**Unknown** onset was not observed or is not yet established. The classification may change with more data.", "S9"),
    ],
    "how": [
        ("Excitatory: glutamate signaling, sodium and calcium entry, membrane depolarization, then synchronized network firing.", "S5"),
        ("Inhibitory: gamma-aminobutyric acid (GABA) signaling, chloride entry or potassium exit, then reduced neuronal firing.", "S5"),
        ("Antiseizure medications reduce excitation or strengthen inhibition through several distinct targets.", "S64"),
        ("**Reduce excitation** at sodium channels, calcium channels, glutamate receptors, or synaptic release.", "S3; S6"),
        ("**Strengthen inhibition:** increase GABA receptor activity, reduce its reuptake (tiagabine), or reduce its breakdown (vigabatrin).", "S3; S6"),
    ],
    "clinical": [
        ("Broad-spectrum drugs are useful across multiple focal and generalized seizure types: **levetiracetam, lamotrigine, valproate, topiramate**.", "S10"),
        ("Narrower-spectrum drugs are useful for selected seizure types.", "S10"),
        ("Seizure type and epilepsy syndrome determine the choice. Then match the patient: age and pregnancy potential, comorbidity, interactions, adherence.", "S3; S64"),
    ],
    "traps": [("Some sodium-channel medications can worsen absence or myoclonic seizures. Name the seizure type before you pick the drug.", "S10")],
}, figures=[
    {"image": "P2L05_targets.png", "title": "Where each seizure drug works", "src": "S5; S6",
     "caption": "Schematic (illustrative): the left neuron excites with glutamate, the right one calms with GABA. Every antiseizure drug quiets the first or strengthens the second.",
     "viz": {"type": "pathway", "title": "antiseizure targets", "h": 400,
             "point": "Six targets, two ideas: less excitation, or more inhibition.",
             "nodes": [node("na", "Sodium\nchannel", 10, 10, 130, "coral", "membrane"), node("ca", "Calcium channel\n(alpha-2-delta)", 160, 10, 150, "amber", "membrane"), node("glu", "Glutamate", 90, 130, 130, "coral", "molecule"),
                       node("ampa", "AMPA\nreceptor", 90, 250, 130, "coral", "membrane"), node("sv", "SV2A on the\nvesicle", 330, 10, 130, "blue", "cell"), node("gat", "GABA reuptake\nand breakdown", 480, 10, 150, "amber", "enzyme"),
                       node("gaba", "GABA", 420, 130, 130, "teal", "molecule"), node("gabaa", "GABA-A\nreceptor", 420, 250, 130, "teal", "membrane"), node("fire", "Neuron\nfiring", 260, 340, 130, "deep", "nerve")],
             "edges": [["na", "glu"], ["ca", "glu"], ["sv", "glu"], ["glu", "ampa"], ["ampa", "fire"], ["gat", "gaba"], ["gaba", "gabaa"], ["gabaa", "fire"]],
             "drugs": [{"label": "Phenytoin", "at": "na", "less": ["na", "glu", "ampa", "fire"], "note": "Enhances fast inactivation, like carbamazepine and lamotrigine. Lacosamide enhances slow inactivation. (S6; S12; S14)"},
                       {"label": "Gabapentin", "at": "ca", "less": ["ca", "glu", "ampa", "fire"], "note": "Binds the alpha-2-delta subunit, so less excitatory transmitter is released. It is not a GABA agonist. (S6; S18; S19)"},
                       {"label": "Levetiracetam", "at": "sv", "less": ["sv", "glu", "ampa", "fire"], "note": "Binds synaptic vesicle protein 2A and modulates transmitter release. (S6; S16; p. 442)"},
                       {"label": "Perampanel", "at": "ampa", "less": ["ampa", "fire"], "note": "Noncompetitive antagonist of the AMPA glutamate receptor. (S6; S30)"},
                       {"label": "Lorazepam", "at": "gabaa", "act": "up", "more": ["gabaa"], "less": ["fire"], "note": "Enhances the GABA-A receptor: more chloride enters. Phenobarbital works here too. (S6; S22)"},
                       {"label": "Tiagabine or vigabatrin", "at": "gat", "less": ["gat", "fire"], "more": ["gaba", "gabaa"], "note": "Tiagabine inhibits reuptake; vigabatrin inhibits breakdown. (S6)"}],
             "read": "Pick a drug: does it quiet excitation or strengthen inhibition?"}},
], comparisons=[
    {"title": "Seizure type → drug that fits", "columns": ["Seizure", "Fits", "Careful"],
     "rows": [["Focal", "Carbamazepine, oxcarbazepine, lacosamide, lamotrigine, levetiracetam", "—"], ["Generalized tonic-clonic", "Valproate, lamotrigine, levetiracetam, topiramate, perampanel", "—"],
              ["Absence only", "Ethosuximide", "Carbamazepine, phenytoin, gabapentin, tiagabine can worsen it"], ["Absence plus tonic-clonic", "Valproate", "Ethosuximide alone does not cover tonic-clonic"], ["Myoclonic", "Valproate, levetiracetam", "Carbamazepine, phenytoin, gabapentin"]],
     "src": "S10; S12; S14; S16; S20; S24; S26; S28; S30; p. 432; p. 437; p. 439; p. 440; p. 446; p. 448; p. 449"},
], hooks=[why("Why does the seizure type matter more than how bad it looked? A drug that stops a focal seizure can make absence seizures worse.", "S10; p. 432")],
high_yield=[("Broad spectrum: levetiracetam, lamotrigine, valproate, topiramate.", "S10"), ("Sodium-channel drugs can worsen absence and myoclonic seizures.", "S10")],
questions=[
    Q(M, "What tips a neuron network into a seizure?", "Too much excitation or too little inhibition", "Balance of glutamate and GABA signaling (S3; S5; p. 430).",
      [("Too much chloride entering each neuron", "Chloride calms (S5)."), ("Too much GABA between the neurons", "GABA calms (S5)."), ("Too little glutamate in the vesicles", "Less glutamate calms (S5)."), ("Too much potassium leaving the neuron", "Potassium exit calms (S5).")], "S3; S5; p. 430"),
    Q(V, "A 7-year-old has brief staring spells several times a day and no other seizures. Which drug could make them worse?", "Carbamazepine", "Some sodium-channel drugs worsen absence seizures (S10; p. 432).",
      [("Ethosuximide", "The focused drug for absence (S20)."), ("Valproate", "Covers absence too (S24; p. 446)."), ("Levetiracetam", "Broad spectrum (S10)."), ("Lamotrigine", "Broad spectrum (S10).")], "S10; p. 432"),
    Q(V, "A woman had her first seizure in her sleep. Nobody saw it begin. How should the onset be recorded today?", "Unknown", "Onset not observed; it may be reclassified with more data (S9).",
      [("Focal", "No evidence it began in one hemisphere (S9)."), ("Generalized", "No evidence of bilateral onset (S9)."), ("Absence", "That is a generalized type (S9)."), ("Myoclonic", "No jerks were described (S9).")], "S9"),
    Q(M, "Which event follows most directly when GABA opens its type A receptor?", "Chloride enters the neuron", "Chloride entry reduces firing (S5; S6).",
      [("Sodium enters the neuron", "That excites it (S5)."), ("Calcium enters the neuron", "That excites it (S5)."), ("Glutamate is released", "That is the excitatory side (S5)."), ("Potassium enters the neuron", "Potassium exits in inhibition (S5).")], "S5; S6"),
    Q(M, "How does vigabatrin strengthen inhibition?", "It slows the breakdown of GABA", "It inhibits GABA transaminase (S6).",
      [("It blocks the reuptake of GABA", "That is tiagabine (S6)."), ("It opens the GABA-A receptor", "Benzodiazepines enhance it (S6)."), ("It blocks the AMPA receptor", "That is perampanel (S6)."), ("It binds to vesicle protein 2A", "That is levetiracetam (S6).")], "S6"),
    Q(V, "A 22-year-old has one unprovoked seizure after years of good health. His parents ask if he has epilepsy. What does the word mean?", "A lasting tendency to unprovoked seizures", "Epilepsy is an enduring predisposition (S8).",
      [("Any seizure caused by a high fever", "That one is provoked (S8)."), ("A seizure that lasts over five minutes", "That describes status epilepticus (p. 455)."), ("A seizure that begins on both sides", "That is generalized onset (S9)."), ("A single seizure with loss of awareness", "One seizure is not the definition (S8).")], "S8"),
])

# ------------------------------------------------------------------ 2. sodium-channel drugs
C[NAC] = part("drug_class", ["P5.1", *ALLG], {
    "overview": [("Sodium-channel drugs stop a neuron from firing over and over. They suit focal seizures. Their trouble is interactions, skin, sodium, and (with phenytoin) kinetics.", "S12; S13; S33; S34")],
    "prototype": [
        ("**Phenytoin**, fosphenytoin, carbamazepine, oxcarbazepine: Voltage-Gated Sodium-Channel Inactivators. Oral; intravenous for selected medications.", "S12"),
        ("**Lacosamide** (oral, intravenous): Slow Sodium-Channel Inactivation Enhancer.", "S14"),
    ],
    "moa": [
        ("Phenytoin group: enhance fast sodium-channel inactivation and reduce sustained high-frequency firing.", "S12"),
        ("Lacosamide: enhances slow inactivation of voltage-gated sodium channels.", "S14"),
    ],
    "indications": [
        ("Phenytoin group: focal-onset and selected generalized tonic-clonic seizures.", "S12"),
        ("Lacosamide: focal seizures; adjunctive therapy for primary generalized tonic-clonic seizures.", "S14"),
    ],
    "adverse": [
        ("The class triad: dizziness, diplopia, ataxia.", "S13; S15"),
        ("Phenytoin group: skin reactions, and cardiac effects with rapid intravenous phenytoin.", "S13"),
        ("Phenytoin toxicity: nystagmus, ataxia, confusion. Long term: gingival overgrowth, bone and skin effects.", "S33"),
        ("Carbamazepine: blood, liver, sodium, skin, and genetic risks. Agranulocytosis and aplastic anemia are rare.", "S13; S34"),
        ("Oxcarbazepine: hyponatremia can be prominent.", "S13; S34"),
        ("Lacosamide: cardiac conduction slowing.", "S15"),
    ],
    "contra": [("After a carbamazepine rash, be careful with oxcarbazepine: cross-reactive skin risk may occur.", "S34")],
    "interactions": [
        ("Enzyme induction and inhibition vary across the group. Hormonal contraceptives can fail.", "S13; S35"),
        ("Phenytoin: many protein-binding interactions.", "S13; S33"),
        ("Carbamazepine: autoinduction (it speeds its own breakdown) and many interactions. Oxcarbazepine has fewer enzyme interactions.", "S34"),
        ("Lacosamide: other conduction-slowing medications. Low interaction burden compared with older sodium-channel medications.", "S15"),
    ],
    "pk": [("Phenytoin has nonlinear elimination: small dose changes can produce large concentration changes. Protein binding matters.", "S13; S33")],
    "monitoring": [
        ("Intravenous phenytoin or fosphenytoin: monitor blood pressure and cardiac rhythm. Fosphenytoin improves local tolerability.", "S33"),
        ("Carbamazepine: review blood counts, liver, sodium, skin, and genetic risk.", "S13"),
        ("Lacosamide: review cardiac conduction risk and kidney/liver function.", "S15"),
    ],
    "pearls": [("Same target, different safety: medication-specific safety differs. Never assume one drug’s labs cover another.", "S13")],
}, figures=[
    {"image": "P2L05_sodium.png", "title": "A sodium channel that cannot reset", "src": "S12; S14; p. 433",
     "caption": "Schematic (illustrative): the channel rests, opens, then inactivates. Holding it inactivated stops rapid repeated firing but leaves ordinary signals mostly alone.",
     "viz": {"type": "pathway", "title": "sodium-channel cycle", "h": 340,
             "point": "The faster a neuron fires, the more channels sit inactivated, and the better the drug works.",
             "nodes": [node("rest", "Resting\nchannel", 10, 60, 130, "teal", "membrane"), node("open", "Open:\nsodium enters", 200, 60, 140, "coral", "membrane"), node("inact", "Inactivated\nchannel", 400, 60, 140, "blue", "membrane"),
                       node("fire", "High-frequency\nfiring", 200, 240, 150, "coral", "nerve"), node("sz", "Seizure\nspread", 420, 240, 130, "coral", "brain")],
             "edges": [["rest", "open"], ["open", "inact"], ["inact", "fire"], ["fire", "sz"]],
             "drugs": [{"label": "Phenytoin or carbamazepine", "at": "inact", "act": "up", "more": ["inact"], "less": ["fire", "sz"], "note": "Enhances fast inactivation, so sustained high-frequency firing falls. (S12)"},
                       {"label": "Lacosamide", "at": "inact", "act": "up", "more": ["inact"], "less": ["fire", "sz"], "note": "Enhances slow inactivation. Watch cardiac conduction. (S14; S15)"}],
             "read": "Follow the channel around, then add a drug."}},
], comparisons=[
    {"title": "Five sodium-channel drugs, told apart", "columns": ["Drug", "Stands out for", "Check"],
     "rows": [["Phenytoin", "Nonlinear kinetics, gum overgrowth", "Level, protein binding, albumin"], ["Fosphenytoin", "Gentler on the vein", "Blood pressure, cardiac rhythm"], ["Carbamazepine", "Speeds its own breakdown; genetic skin risk", "Blood counts, liver, sodium, gene test"],
              ["Oxcarbazepine", "Low sodium; fewer enzyme interactions", "Sodium"], ["Lacosamide", "Few interactions", "Cardiac conduction, kidney, liver"]], "src": "S13; S15; S33; S34; p. 436; p. 437"},
], hooks=[why("Why does a small phenytoin increase make a patient stagger? The liver enzymes are already full. The extra dose has nowhere to go, so the level jumps.", "S33; p. 437"),
          mnemonic("Phenytoin toxicity, eyes to brain: **N**ystagmus, **A**taxia, **C**onfusion.", "S33")],
high_yield=[("Phenytoin: small dose change, big level change.", "S33"), ("Oxcarbazepine: hyponatremia.", "S34"), ("Lacosamide: ask about heart block before you start.", "S15")],
questions=[
    Q(M, "What does lacosamide do to the sodium channel?", "It enhances slow inactivation", "Phenytoin and carbamazepine enhance fast inactivation (S12; S14).",
      [("It enhances fast inactivation", "That is phenytoin (S12)."), ("It holds the channel wide open", "That would excite (S5)."), ("It removes it from the membrane", "Not taught (S14)."), ("It blocks the calcium channel", "Think gabapentin or ethosuximide (S18; S20).")], "S12; S14"),
    Q(V, "A man’s phenytoin is raised from 300 to 400 mg a day. Ten days later he has nystagmus and a staggering gait. Why?", "His enzymes were already saturated", "Nonlinear elimination: small change, large level change (S33; p. 438).",
      [("The drug began to induce itself", "That is carbamazepine (S34)."), ("His kidneys stopped clearing it", "It is cleared by the liver (p. 437)."), ("The tablets contained lacosamide", "No evidence of that (S14)."), ("His sodium has dropped too low", "Typical of oxcarbazepine (S34).")], "S33; p. 437; p. 438"),
    Q(V, "A 58-year-old on oxcarbazepine is tired, nauseated and confused. Which test is most likely to explain it?", "Serum sodium", "Hyponatremia can be prominent (S13; S34).",
      [("Serum lithium", "She does not take it (S34)."), ("Serum bicarbonate", "That is topiramate (S29)."), ("Serum ammonia", "That is valproate (S25)."), ("Serum creatinine", "Not the classic problem (S34).")], "S13; S34"),
    Q(V, "Carbamazepine controlled a woman’s seizures for three weeks, then they returned. She has missed no doses. What happened?", "The drug sped up its own metabolism", "Autoinduction lowers the level after a few weeks (S34; p. 435).",
      [("Her stomach stopped absorbing it", "Not the mechanism (p. 435)."), ("The drug saturated her enzymes", "That is phenytoin (S33)."), ("Her sodium channels changed type", "Not taught (S12)."), ("Her kidneys now excrete it faster", "It is cleared by the liver (p. 435).")], "S34; p. 435"),
    Q(V, "A 71-year-old with second-degree heart block needs a drug for focal seizures. Which option carries the most direct cardiac concern?", "Lacosamide", "It slows cardiac conduction (S15).",
      [("Levetiracetam", "Mood and kidney issues (S17)."), ("Gabapentin", "Sedation and edema (S19)."), ("Oxcarbazepine", "Low sodium (S34)."), ("Brivaracetam", "Behavioral effects (S17).")], "S15"),
    Q(M, "Why do sodium-channel drugs calm a seizing neuron more than a normal one?", "They favor channels that are inactivated", "Rapid firing leaves more channels inactivated, so block builds up (S12; p. 433).",
      [("They enter only neurons that are seizing", "They reach all neurons (p. 433)."), ("They are activated by loose glutamate", "Not the mechanism (S12)."), ("They open more potassium channels", "That is ezogabine (p. 440)."), ("They block chloride from leaving", "Not the mechanism (S12).")], "S12; p. 433"),
    Q(V, "A patient needs an intravenous sodium-channel drug through a small hand vein. Why choose fosphenytoin over phenytoin?", "It is kinder to the tissue at the site", "It improves local tolerability (S33).",
      [("It needs no cardiac monitoring", "Rhythm and pressure still need watching (S33)."), ("It has no drug interactions at all", "It becomes phenytoin (S41; p. 437)."), ("It works on a different ion channel", "Same channel (S12)."), ("It is safe in severe heart block", "Not taught; monitor rhythm (S33).")], "S33; S41"),
])

# ------------------------------------------------------------------ 3. SV2A, alpha-2-delta, T-type
C[SVC] = part("drug_class", ["P5.1", *ALLG], {
    "overview": [("Three simple mechanisms, few interactions. Levetiracetam is the broad everyday choice, gabapentinoids are add-ons, and ethosuximide does one job: absence seizures.", "S16; S17; S18; S20; S21")],
    "prototype": [
        ("**Levetiracetam**, brivaracetam (oral, intravenous): Synaptic Vesicle Protein 2A Ligands.", "S16"),
        ("**Gabapentin**, pregabalin (oral): Alpha-2-Delta Calcium-Channel Ligands.", "S18"),
        ("**Ethosuximide** (oral): T-Type Calcium-Current Inhibitor.", "S20"),
    ],
    "moa": [
        ("Levetiracetam and brivaracetam bind synaptic vesicle protein 2A and modulate neurotransmitter release.", "S16"),
        ("Gabapentinoids bind alpha-2-delta subunits of voltage-gated calcium channels and reduce excitatory transmitter release.", "S18"),
        ("Ethosuximide reduces thalamic T-type calcium currents.", "S20"),
    ],
    "indications": [
        ("Levetiracetam: focal and selected generalized seizures; status epilepticus (off-label).", "S16"),
        ("Brivaracetam: focal seizures.", "S16"),
        ("Gabapentinoids: adjunctive focal-seizure treatment; neuropathic pain and selected other uses.", "S18"),
        ("Ethosuximide: absence seizures.", "S20"),
    ],
    "adverse": [
        ("Levetiracetam and brivaracetam: somnolence, dizziness, irritability, aggression or mood change.", "S17"),
        ("Gabapentinoids: dizziness, somnolence, edema, weight gain, and misuse potential.", "S19"),
        ("Ethosuximide: gastrointestinal effects, fatigue, headache. Skin or blood reactions are uncommon but serious.", "S21"),
    ],
    "contra": [("Ethosuximide is a focused option for absence seizures, not broad-spectrum treatment. Do not use it alone when other seizure types are present.", "S21; p. 448")],
    "interactions": [
        ("Levetiracetam and brivaracetam: few major pharmacokinetic interactions. Ethosuximide: few major interactions.", "S17; S21"),
        ("Gabapentinoids: opioids and other depressants increase respiratory and sedation risk.", "S19"),
    ],
    "pk": [("Levetiracetam requires kidney-function adjustment. Adjust gabapentinoids for kidney function too.", "S17; S19")],
    "monitoring": [("Levetiracetam and brivaracetam: monitor behavioral and psychiatric effects. Ask the family, not only the patient.", "S17")],
    "pearls": [("The name misleads: gabapentin is not a GABA drug. Do not describe these medications as gamma-aminobutyric acid receptor agonists.", "S19")],
}, comparisons=[
    {"title": "Three mechanisms side by side", "columns": ["Drug", "Binds", "Best for", "Watch"],
     "rows": [["Levetiracetam", "Vesicle protein 2A", "Focal and generalized seizures", "Mood, kidney dose"], ["Gabapentin, pregabalin", "Alpha-2-delta on calcium channels", "Add-on focal seizures, nerve pain", "Sedation, edema, misuse, kidney dose"], ["Ethosuximide", "Thalamic T-type calcium current", "Absence seizures", "Stomach upset, rare rash or blood reactions"]], "src": "S16; S17; S18; S19; S20; S21"},
], hooks=[why("Why does ethosuximide work only for absence seizures? Absence seizures run on a rhythm made in the thalamus by T-type calcium current. It turns off that one current.", "S20; p. 449")],
high_yield=[("Levetiracetam: few interactions, but watch the mood.", "S17"), ("Gabapentin plus an opioid: breathing risk.", "S19"), ("Ethosuximide: absence only.", "S20; S21")],
questions=[
    Q(M, "Where does levetiracetam act?", "On a protein in the synaptic vesicle", "Synaptic vesicle protein 2A (S16).",
      [("On the sodium channel in the axon", "That is phenytoin (S12)."), ("On the enzyme that destroys GABA", "That is vigabatrin (S6)."), ("On the AMPA receptor for glutamate", "That is perampanel (S30)."), ("On the T-type current in the thalamus", "That is ethosuximide (S20).")], "S16"),
    Q(V, "Two weeks after starting levetiracetam, a previously calm man is snapping at his family and punched a wall. What is the best explanation?", "A known effect of the drug", "Irritability, aggression and mood change (S17).",
      [("A drop in his serum sodium", "That is oxcarbazepine (S34)."), ("A sign the dose is too low", "It is an adverse effect (S17)."), ("A rise in his ammonia level", "That is valproate (S25)."), ("A normal response to epilepsy", "Do not dismiss it (S17).")], "S17"),
    Q(V, "A 66-year-old takes oxycodone for back pain. Gabapentin is added for nerve pain. What is the main danger?", "Slowed breathing and heavy sedation", "Opioids and other depressants raise that risk (S19).",
      [("Severe rash and mouth sores", "Think lamotrigine (S27)."), ("Loss of the opioid’s effect", "The effects add (S19)."), ("A sudden rise in blood sugar", "Not taught (S19)."), ("A dangerous drop in sodium", "That is oxcarbazepine (S34).")], "S19"),
    Q(V, "A 6-year-old has absence seizures and no other type. Which drug targets the rhythm behind them?", "Ethosuximide", "It reduces thalamic T-type calcium current (S20).",
      [("Phenytoin", "Can worsen absence (p. 437)."), ("Gabapentin", "Can worsen absence (p. 439)."), ("Carbamazepine", "Can worsen absence (p. 432)."), ("Lacosamide", "For focal seizures (S14).")], "S20"),
    Q(M, "What does gabapentin actually bind?", "The alpha-2-delta calcium-channel subunit", "Not a GABA receptor agonist (S18; S19).",
      [("The GABA type A chloride channel", "The common mistake (S19)."), ("The GABA reuptake transporter", "That is tiagabine (S6)."), ("The synaptic vesicle protein 2A", "That is levetiracetam (S16)."), ("The fast sodium-channel gate", "That is phenytoin (S12).")], "S18; S19"),
    Q(V, "A man with a creatinine clearance of 25 mL/min needs a broad-spectrum drug with few interactions. If you choose levetiracetam, what must you do?", "Lower the dose for his kidneys", "It requires kidney-function adjustment (S17).",
      [("Check a gene test before starting", "That is carbamazepine (S13)."), ("Titrate over six weeks for rash", "That is lamotrigine (S27)."), ("Follow his ammonia every week", "That is valproate (S25)."), ("Add a drug for absence seizures", "Not indicated (S16).")], "S17"),
])

# ------------------------------------------------------------------ 4. valproate, lamotrigine, topiramate
C[BRD] = part("drug_class", ["P5.1", *ALLG], {
    "overview": [("Three broad-spectrum drugs that also treat something else: valproate (mood, migraine), lamotrigine (mood), topiramate (migraine). Each has one danger you must know cold.", "S24; S25; S26; S27; S28; S29")],
    "prototype": [
        ("**Valproate**, divalproex sodium (oral, intravenous): Multiple-Mechanism Broad-Spectrum Medication.", "S24"),
        ("**Lamotrigine** (oral): Broad-Spectrum Antiseizure Medication.", "S26"),
        ("**Topiramate** (oral): Broad-Spectrum Antiseizure Medication.", "S28"),
    ],
    "moa": [
        ("Valproate: multiple actions, including sodium-channel effects and increased gamma-aminobutyric acid availability.", "S24"),
        ("Lamotrigine: inhibits voltage-gated sodium channels and reduces glutamate release.", "S26"),
        ("Topiramate has multiple actions: sodium-channel inhibition, gamma-aminobutyric acid enhancement, glutamate antagonism, and carbonic anhydrase inhibition.", "S28"),
    ],
    "indications": [
        ("Valproate: multiple generalized and focal seizure types; bipolar disorder; migraine prevention.", "S24"),
        ("Lamotrigine: focal and generalized seizures; bipolar maintenance.", "S26"),
        ("Topiramate: focal and generalized seizures; migraine prevention.", "S28"),
    ],
    "adverse": [
        ("Valproate, common: weight gain and tremor.", "S25"),
        ("Valproate, serious: liver injury, pancreatitis, thrombocytopenia, hyperammonemia, major fetal risk.", "S25"),
        ("Lamotrigine: dizziness, diplopia, ataxia, and serious rash.", "S27"),
        ("Topiramate, common: cognitive slowing, paresthesias, weight loss.", "S29"),
        ("Topiramate, serious: kidney stones, metabolic acidosis, and an eye emergency (acute myopia with angle-closure glaucoma).", "S29; p. 447"),
    ],
    "contra": [
        ("Valproate for migraine prevention is contraindicated during pregnancy, or without effective contraception in patients with pregnancy potential.", "S25; S43"),
        ("Avoid valproate when suitable alternatives exist in patients with pregnancy potential.", "S25"),
    ],
    "interactions": [
        ("Valproate: enzyme inhibition and protein-binding interactions. Lamotrigine exposure increases markedly.", "S25; S27"),
        ("Lamotrigine: enzyme inducers lower exposure, and estrogen-containing contraceptives decrease exposure.", "S27"),
        ("Topiramate: other carbonic anhydrase inhibitors add up. Hormonal contraception concerns at higher exposure.", "S29"),
    ],
    "pk": [("Lamotrigine: slow titration reduces rash risk. Restarting after an interruption may require retitration.", "S27")],
    "monitoring": [
        ("Valproate: monitor liver, platelets, and reproductive counseling.", "S25"),
        ("Topiramate: monitor bicarbonate, kidney-stone risk, cognition, weight, vision symptoms, and reproductive safety.", "S29"),
    ],
    "pearls": [("Weight can decide it: valproate adds weight, topiramate takes it off.", "S25; S29")],
}, figures=[
    {"image": "P2L05_lamo.png", "title": "What moves the lamotrigine level", "src": "S25; S27; p. 442",
     "caption": "Schematic (illustrative): the liver clears lamotrigine. Valproate slows that clearance, so the level climbs and so does the rash risk. Inducers and estrogen speed it up.",
     "viz": {"type": "pathway", "title": "lamotrigine interactions", "h": 330,
             "point": "Same tablet, very different level. Always ask what else changed.",
             "nodes": [node("dose", "Lamotrigine\ndose", 10, 120, 130, "teal", "molecule"), node("liv", "Clearance in\nthe liver", 200, 120, 140, "amber", "liver"), node("lev", "Drug\nlevel", 400, 120, 120, "blue", "drop"),
                       node("rash", "Serious rash\nrisk", 480, 10, 140, "coral", "effect"), node("sz", "Breakthrough\nseizure", 480, 240, 140, "coral", "brain")],
             "edges": [["dose", "liv"], ["liv", "lev"], ["lev", "rash"], ["lev", "sz"]],
             "drugs": [{"label": "Add valproate", "at": "liv", "less": ["liv"], "more": ["lev"], "on": ["rash"], "note": "Valproate markedly increases exposure. Use a much lower starting dose. (S25; S27; p. 442)"},
                       {"label": "Add an enzyme inducer", "at": "liv", "act": "up", "more": ["liv"], "less": ["lev"], "on": ["sz"], "note": "Enzyme inducers such as carbamazepine or phenytoin lower exposure. (S27; p. 442)"},
                       {"label": "Add an estrogen pill", "at": "liv", "act": "up", "more": ["liv"], "less": ["lev"], "on": ["sz"], "note": "Estrogen-containing contraceptives decrease exposure. (S27)"},
                       {"label": "Titrate slowly", "at": "dose", "less": ["dose", "lev", "rash"], "note": "Slow titration reduces the rash risk. After an interruption, start the titration again. (S27)"}],
             "read": "Add one change at a time and watch the level."}},
], comparisons=[
    {"title": "Valproate, lamotrigine or topiramate?", "columns": ["", "Valproate", "Lamotrigine", "Topiramate"],
     "rows": [["Also treats", "Bipolar disorder, migraine", "Bipolar maintenance", "Migraine"], ["Weight", "Gain", "—", "Loss"], ["The danger", "Liver, pancreas, platelets, fetus", "Serious rash", "Stones, acidosis, eye emergency"], ["Thinking", "Tremor, ammonia confusion", "Fewer cognitive effects", "Slowed, word-finding trouble"], ["Pregnancy possible", "Avoid", "Preferred of the three", "Avoid if possible: oral clefts"]],
     "src": "S24; S25; S26; S27; S28; S29; p. 441; p. 447; p. 456"},
], hooks=[why("Why retitrate lamotrigine after a missed week? The rash risk belongs to a fast start. Going straight back to full dose is a fast start.", "S27; p. 442"),
          mnemonic("Topiramate takes away: **w**eight, **w**ords, **b**icarbonate. It leaves behind: **s**tones.", "S29; p. 447")],
high_yield=[("Valproate + pregnancy potential: avoid.", "S25"), ("Valproate + lamotrigine: lamotrigine level climbs, rash risk climbs.", "S25; S27"), ("Topiramate: bicarbonate, stones, eye pain.", "S29")],
questions=[
    Q(M, "Why does lamotrigine work against more seizure types than its sodium-channel block alone suggests?", "It also reduces glutamate release", "Two actions are taught (S26).",
      [("It also blocks carbonic anhydrase", "That is topiramate (S28)."), ("It also raises GABA availability", "That is valproate (S24)."), ("It also blocks AMPA receptors", "That is perampanel (S30)."), ("It also binds vesicle protein 2A", "That is levetiracetam (S16).")], "S26"),
    Q(V, "A 24-year-old with migraine wants a preventive drug. She uses no contraception. Which choice is contraindicated?", "Valproate", "Contraindicated for migraine prevention without effective contraception (S25; S43).",
      [("Propranolol", "An option if airway and pulse allow (S59)."), ("Amitriptyline", "An option (S59)."), ("Venlafaxine", "An option (S59)."), ("Atogepant", "An option; not this contraindication (S57).")], "S25; S43"),
    Q(V, "A woman is stable on lamotrigine. Valproate is added at full dose. Two weeks later she has a spreading rash with mouth sores. Why?", "Valproate raised her lamotrigine level", "It markedly increases exposure, and rash risk follows (S25; S27).",
      [("Lamotrigine raised her valproate level", "The effect runs the other way (S25)."), ("Valproate induced her liver enzymes", "It inhibits them (S25)."), ("Her lamotrigine was absorbed too slowly", "Not the mechanism (S27)."), ("The two drugs formed kidney stones", "That is topiramate (S29).")], "S25; S27"),
    Q(V, "A man on topiramate has sudden eye pain, blurred vision and a headache. What should he do?", "Get emergency care for his eyes now", "Topiramate can cause an eye emergency (S29).",
      [("Wait until the next visit to report it", "Vision is at risk (S29)."), ("Take his next topiramate dose early", "The drug may be the cause (S29)."), ("Treat it at home as a usual migraine", "Sudden eye pain is a warning (S29)."), ("Drink more water to pass the stone", "Stones do not cause eye pain (S29).")], "S29"),
    Q(V, "A patient on valproate is confused and sleepy. Liver enzymes are normal. Which test should come next?", "Serum ammonia", "Valproate can cause hyperammonemia (S25; S36).",
      [("Serum bicarbonate", "That is topiramate (S29)."), ("Serum sodium", "That is oxcarbazepine (S34)."), ("Serum uric acid", "Not taught (S25)."), ("Serum lithium", "Not taking it (S25).")], "S25; S36"),
    Q(V, "A woman whose seizures were controlled on lamotrigine starts an estrogen-containing pill. A month later she has a seizure. What is the reason?", "The pill lowered her lamotrigine level", "Estrogen-containing contraceptives decrease exposure (S27).",
      [("The pill raised her lamotrigine level", "It lowers it (S27)."), ("Lamotrigine made the pill stop working", "That would not cause a seizure (S27)."), ("The pill blocked her sodium channels", "Not the mechanism (S26)."), ("Estrogen displaced it from protein", "Not the mechanism (S27).")], "S27"),
    Q(M, "Which action of topiramate explains metabolic acidosis and kidney stones?", "Carbonic anhydrase inhibition", "It lowers bicarbonate (S28; S29).",
      [("Sodium-channel inhibition", "Quiets firing (S28)."), ("Glutamate antagonism", "Quiets excitation (S28)."), ("GABA enhancement", "Strengthens inhibition (S28)."), ("Vesicle protein binding", "That is levetiracetam (S16).")], "S28; S29"),
])

# ------------------------------------------------------------------ 5. GABA enhancers and perampanel
C[GAB] = part("drug_class", ["P5.1", *ALLG], {
    "overview": [("Benzodiazepines are for rescue. Phenobarbital is effective but narrow. Perampanel blocks glutamate directly, and its price is mood and falls.", "S22; S23; S30; S31")],
    "prototype": [
        ("**Phenobarbital** and the benzodiazepines: Gamma-Aminobutyric Acid Type A Receptor Enhancers.", "S22"),
        ("Routes: oral, intravenous, intramuscular, intranasal, or rectal, depending on medication.", "S22"),
        ("**Perampanel** (oral): Glutamate Receptor Antagonist.", "S30"),
    ],
    "moa": [
        ("Benzodiazepines and phenobarbital enhance gamma-aminobutyric acid type A receptor-mediated inhibition.", "S22"),
        ("Perampanel: noncompetitive antagonism of the AMPA receptor (alpha-amino-3-hydroxy-5-methyl-4-isoxazolepropionic acid), a glutamate receptor.", "S30"),
    ],
    "indications": [
        ("GABA enhancers: acute seizure termination, seizure clusters, status epilepticus, and selected chronic syndromes.", "S22"),
        ("Perampanel: focal and generalized tonic-clonic seizures.", "S30"),
    ],
    "adverse": [
        ("GABA enhancers: sedation, respiratory depression, cognitive impairment, tolerance and dependence.", "S23"),
        ("Perampanel: dizziness, gait impairment, falls, aggression and serious behavioral effects.", "S31"),
    ],
    "interactions": [
        ("GABA enhancers: opioids, ethanol, and other central depressants.", "S23"),
        ("Perampanel: enzyme inducers reduce exposure; central depressants add sedation.", "S31"),
    ],
    "pk": [("Perampanel has a long half-life, which prolongs adverse effects.", "S31")],
    "monitoring": [("Perampanel: monitor mood, aggression, falls, and driving safety.", "S31")],
    "pearls": [("Benzodiazepines are rapid rescue therapy. Phenobarbital has a narrower safety margin and causes enzyme induction.", "S23")],
}, comparisons=[
    {"title": "Rescue or daily drug?", "columns": ["Drug", "Role", "The price"],
     "rows": [["Benzodiazepine", "Rescue: acute seizure, cluster, status epilepticus", "Sedation, breathing, tolerance"], ["Phenobarbital", "Selected chronic use", "Narrow margin, enzyme induction, dependence"], ["Perampanel", "Daily, once a day", "Aggression, falls, slow to clear"]], "src": "S22; S23; S30; S31; p. 443; p. 454"},
], hooks=[why("Why not just give a daily benzodiazepine for epilepsy? The brain adapts. The seizures return within months, and now stopping the drug can cause one.", "S23; p. 454")],
high_yield=[("Benzodiazepine = rescue, not maintenance.", "S23; p. 454"), ("Perampanel: aggression and falls.", "S31")],
questions=[
    Q(M, "Why do perampanel’s side effects linger after the last dose?", "It has a long half-life", "The long half-life prolongs adverse effects (S31).",
      [("It is stored inside bone", "Not taught (S31)."), ("It binds its receptor for life", "It is a noncompetitive antagonist, not permanent (S30)."), ("It blocks its own enzymes", "Not taught (S31)."), ("It becomes phenobarbital", "That is primidone (p. 444).")], "S31; p. 443"),
    Q(V, "Three weeks after starting a seizure drug, a man threatens a coworker and has fallen twice. Which drug fits both problems?", "Perampanel", "Aggression, gait impairment and falls (S31).",
      [("Ethosuximide", "Stomach upset (S21)."), ("Lamotrigine", "Rash (S27)."), ("Valproate", "Weight, liver, platelets (S25)."), ("Oxcarbazepine", "Low sodium (S34).")], "S31"),
    Q(M, "Which receptor does perampanel block?", "The AMPA glutamate receptor", "Noncompetitive antagonist (S30).",
      [("The NMDA glutamate receptor", "That is felbamate (S6)."), ("The GABA type A receptor", "Benzodiazepines enhance it (S22)."), ("The serotonin 1F receptor", "Lasmiditan activates it (S47)."), ("The CGRP receptor", "That is erenumab or a gepant (S49; S55).")], "S30"),
    Q(V, "A patient who has taken phenobarbital for years runs out and stops for four days. What is the greatest danger?", "Rebound seizures", "Dependence: abrupt withdrawal can cause severe seizures (S23; S35; p. 444).",
      [("Kidney stones", "That is topiramate (S29)."), ("Low sodium", "That is oxcarbazepine (S34)."), ("Gum overgrowth", "That is phenytoin (S33)."), ("Heart block", "That is lacosamide (S15).")], "S23; S35; p. 444"),
    Q(V, "Carbamazepine is added to a patient’s perampanel. Seizures return. What is the most likely reason?", "Carbamazepine lowered the perampanel level", "Enzyme inducers reduce exposure (S31; p. 443).",
      [("Perampanel lowered the carbamazepine level", "Not the taught interaction (S31)."), ("Both drugs block the same receptor", "Different targets (S12; S30)."), ("Perampanel left the body within hours", "It has a long half-life (S31)."), ("Carbamazepine raised brain glutamate", "Not the mechanism (S12).")], "S31; p. 443"),
])

# ------------------------------------------------------------------ 6. pregnancy and the dashboard
C[PRG] = part("concept", ["P5.1", "G5", "G7", "G8"], {
    "definitions": [
        ("**Pregnancy Categories Are Not Used.** Use medication-specific human evidence rather than historical letter categories.", "S35"),
        ("**Antiseizure Medication Safety Dashboard:** five boxes, filled differently for each drug.", "S36"),
    ],
    "how": [
        ("Clinical: seizures, adherence, mood, cognition, balance, driving.", "S36"),
        ("Laboratory: blood counts, liver, sodium, bicarbonate, and ammonia when indicated.", "S36"),
        ("Exposure: drug concentration when useful, kidney/liver adjustment, protein binding.", "S36"),
        ("Interactions: enzyme induction/inhibition, contraception, central depressants.", "S36"),
        ("Reproductive: pregnancy plans, fetal risk, registry, breastfeeding.", "S36"),
    ],
    "clinical": [
        ("Balance seizure control against fetal and maternal risk.", "S35"),
        ("Review pregnancy potential, contraception interactions, folate planning, and pregnancy registries.", "S35"),
        ("Before choosing, confirm the seizure-onset classification and epilepsy syndrome.", "S63"),
        ("Review the person: age, pregnancy potential, cognition, mood, weight, sleep, pain, and comorbidities.", "S63"),
        ("Review the labs: liver and kidney function, blood counts, sodium, bicarbonate, and genetic risk when relevant.", "S63"),
        ("Review the drugs: enzyme induction, inhibition, protein binding, contraception, and central depressants.", "S63"),
        ("Choose a formulation the patient can take consistently.", "S63"),
        ("Then monitor seizure control, adverse effects, adherence, and quality of life.", "S63"),
        ("Medication-specific safety, interactions, organ function, mood, cognition, and reproductive risk matter as much as mechanism.", "S64"),
    ],
    "traps": [
        ("Avoid abrupt medication discontinuation, even after a positive pregnancy test. A seizure harms both patients.", "S35"),
        ("Valproate has especially high fetal and neurodevelopmental risk.", "S35"),
        ("Enzyme-inducing medications can reduce hormonal contraceptive effectiveness: a failed pill plus a teratogen is the worst combination.", "S35"),
    ],
}, comparisons=[
    {"title": "One drug, the check you cannot forget", "columns": ["Drug", "Check"],
     "rows": [["Phenytoin", "Level and albumin"], ["Carbamazepine", "Blood counts, liver, sodium, gene test"], ["Oxcarbazepine", "Sodium"], ["Lacosamide", "Cardiac conduction"], ["Levetiracetam", "Mood, kidney dose"], ["Valproate", "Liver, platelets, ammonia, pregnancy"], ["Lamotrigine", "Skin; estrogen and valproate"], ["Topiramate", "Bicarbonate, stones, eyes, thinking"], ["Perampanel", "Mood, falls"]], "src": "S13; S15; S17; S25; S27; S29; S31; S33; S34; S36; p. 437"},
], hooks=[why("Why not stop the drug the day the pregnancy test turns positive? The first weeks have already passed, and a sudden stop can bring on status epilepticus. Call, plan, then change.", "S35; p. 457")],
high_yield=[("Never stop a seizure drug abruptly.", "S35"), ("Inducers can defeat the pill: phenytoin, carbamazepine, phenobarbital.", "S35; p. 430; p. 432")],
questions=[
    Q(V, "A woman on carbamazepine calls: her pregnancy test is positive and she plans to stop all pills tonight. What do you tell her?", "Keep taking it; we will plan today", "Avoid abrupt discontinuation; balance seizure control with fetal risk (S35).",
      [("Stop it tonight and call next month", "Abrupt stopping risks seizures (S35)."), ("Switch tonight to valproate instead", "Valproate has the highest fetal risk (S35)."), ("Take half of the tablets from now on", "Do not change it without a plan (S35)."), ("Look up its letter category at home", "Letter categories are not used (S35).")], "S35"),
    Q(V, "A 27-year-old takes phenytoin and a combined oral contraceptive. She became pregnant without missing a pill. Why?", "Phenytoin sped up hormone metabolism", "Enzyme inducers reduce contraceptive effectiveness (S35).",
      [("Phenytoin blocked hormone absorption", "Not the mechanism (S35)."), ("The pill sped up phenytoin metabolism", "Would not cause pregnancy (S35)."), ("Phenytoin directly caused ovulation", "Not the mechanism (S35)."), ("The pill was bound to serum albumin", "Not the mechanism (S35).")], "S35; p. 430"),
    Q(V, "A woman with epilepsy plans a pregnancy next year. She is well controlled on valproate. What is the best step now?", "Plan a move to a safer drug before conceiving", "Avoid valproate when suitable alternatives exist (S25; S35).",
      [("Continue it and add folate after conception", "Folate planning comes before, and the risk stays (S35)."), ("Stop it as soon as she misses a period", "Abrupt stopping, and too late (S35)."), ("Add topiramate to protect the fetus", "It adds its own risk (S29; p. 456)."), ("Continue it because she is seizure free", "Fetal risk is especially high (S35).")], "S25; S35"),
    Q(M, "When is a drug level most useful in a patient taking phenytoin?", "When toxicity or poor adherence is suspected", "Concentration when useful; it answers both questions (S36; p. 454).",
      [("When the patient has no complaints at all", "Treat the patient, not a routine number (S36)."), ("When the patient needs a sodium check", "A different test (S36)."), ("When the patient has a normal gene test", "Not related (S13)."), ("When the patient wants to drive a car", "Seizure control decides that (S36).")], "S36; p. 454"),
])

# ------------------------------------------------------------------ 7. status epilepticus
C[STA] = part("drug_class", ["P5.2", *ALLG], {
    "overview": [("Status epilepticus requires immediate stabilization, rapid benzodiazepine therapy, and longer-acting seizure control. Do not delay treatment for testing.", "S38; S64")],
    "prototype": [
        ("**Lorazepam**, midazolam, diazepam: Rapid Seizure-Termination Medication.", "S39"),
        ("Routes: intravenous, intramuscular, intranasal, buccal, or rectal, depending on medication.", "S39"),
        ("**Levetiracetam**, **fosphenytoin**, **valproate**: Longer-Acting Intravenous Options.", "S38; S41"),
    ],
    "moa": [("Benzodiazepines enhance gamma-aminobutyric acid type A receptor-mediated inhibition.", "S39")],
    "indications": [
        ("Benzodiazepines: status epilepticus and out-of-hospital seizure rescue.", "S39"),
        ("Step 1, stabilize and assess: airway, breathing, circulation, glucose, reversible causes.", "S38"),
        ("Step 2, rapid termination: give a benzodiazepine. Do not wait for additional testing.", "S38"),
        ("Step 3, longer-acting control: one intravenous antiseizure medication, to keep control and help prevent recurrence.", "S38"),
        ("Step 4, refractory status: anesthetic therapy with critical care and airway support, plus continuous electroencephalographic monitoring.", "S38"),
        ("Stabilization, cause evaluation, and treatment proceed in parallel, not one after another.", "S38"),
    ],
    "adverse": [
        ("Benzodiazepines: respiratory depression, hypotension, sedation.", "S40"),
        ("Fosphenytoin: tissue toxicity considerations. Valproate: platelet and metabolic risks. Levetiracetam: behavioral effects.", "S41"),
    ],
    "contra": [("Avoid valproate in major liver disease and selected reproductive contexts.", "S41")],
    "interactions": [
        ("Benzodiazepines: opioids, ethanol, and other depressants.", "S40"),
        ("Levetiracetam has few interactions; fosphenytoin has many.", "S41"),
    ],
    "pk": [("Levetiracetam needs a kidney adjustment.", "S41")],
    "monitoring": [
        ("Throughout: respiratory depression, blood pressure, cardiac rhythm when relevant, and medication-specific contraindications.", "S38"),
        ("Fosphenytoin: cardiac and blood-pressure monitoring.", "S41"),
    ],
    "pearls": [
        ("Give the benzodiazepine promptly while supporting airway and ventilation.", "S40"),
        ("Route depends on access and setting: no intravenous line means intramuscular or intranasal, not waiting.", "S40"),
        ("Repeat dosing increases respiratory risk.", "S40"),
    ],
}, figures=[
    {"image": "P2L05_status.png", "title": "Status epilepticus, step by step", "src": "S38; S39; S41",
     "caption": "Schematic (illustrative): stabilize, stop the seizure with a benzodiazepine, load a longer-acting drug, then anesthetize if it continues. Support and testing run alongside, never first.",
     "viz": {"type": "pathway", "chart": True, "title": "status epilepticus sequence", "h": 340,
             "point": "The benzodiazepine never waits for a test result.",
             "nodes": [node("s1", "Airway, breathing,\nglucose, cause", 10, 240, 150, "teal"), node("s2", "Benzodiazepine\nnow", 175, 170, 140, "coral"), node("s3", "Longer-acting\nintravenous drug", 330, 100, 150, "blue"), node("s4", "Anesthesia, airway,\ncontinuous EEG", 480, 20, 150, "deep")],
             "edges": [["s1", "s2"], ["s2", "s3"], ["s3", "s4"]],
             "drugs": [{"label": "Lorazepam (intravenous)", "at": "s2", "act": "up", "on": ["s2"], "note": "Step 2 when there is a line. Watch breathing and blood pressure. (S38; S39; S40)"},
                       {"label": "Midazolam (intramuscular)", "at": "s2", "act": "up", "on": ["s2"], "note": "Step 2 when there is no line: the route depends on access and setting. (S39; S40; p. 454)"},
                       {"label": "Levetiracetam", "at": "s3", "act": "up", "on": ["s3"], "note": "Step 3. Few interactions; adjust for the kidney. (S38; S41)"},
                       {"label": "Fosphenytoin", "at": "s3", "act": "up", "on": ["s3"], "note": "Step 3. Monitor the heart and blood pressure. (S38; S41)"},
                       {"label": "Valproate", "at": "s3", "act": "up", "on": ["s3"], "note": "Step 3. Avoid in major liver disease and selected reproductive contexts. (S38; S41)"}],
             "read": "Pick a drug and see which step it belongs to."}},
], comparisons=[
    {"title": "Step 3: which intravenous drug?", "columns": ["Drug", "Choose when", "Avoid or adjust when"],
     "rows": [["Levetiracetam", "Many other drugs on board", "Kidney disease (adjust); severe behavioral problems"], ["Fosphenytoin", "Rhythm and pressure can be monitored", "Pressure or rhythm is unstable: monitor closely"], ["Valproate", "Liver healthy, not pregnant", "Major liver disease, pregnancy potential, low platelets"]], "src": "S33; S41"},
], hooks=[why("Why give a second drug when the seizure already stopped? The benzodiazepine wears off in the brain. The longer-acting drug is there when it does.", "S38; p. 455"),
          mnemonic("Status epilepticus: **S**tabilize, **B**enzodiazepine, **L**oad, **A**nesthesia.", "S38")],
high_yield=[("First drug, always: a benzodiazepine.", "S38"), ("No line? Intramuscular midazolam.", "S39; p. 454"), ("Then load levetiracetam, fosphenytoin or valproate.", "S38; S41")],
questions=[
    Q(M, "Why does each repeat dose of a benzodiazepine need more attention to the airway?", "Respiratory depression adds up", "Repeat dosing increases respiratory risk (S40).",
      [("The seizure becomes contagious", "Not a real effect."), ("The drug begins to excite the brain", "It enhances inhibition (S39)."), ("The heart rhythm always lengthens", "Not the taught risk (S40)."), ("The liver stops making glucose", "Not taught (S38).")], "S40"),
    Q(V, "A man has been convulsing for six minutes in the emergency department. Airway is supported and glucose is normal. What comes next?", "Intravenous lorazepam", "Rapid benzodiazepine therapy, no delay for testing (S38).",
      [("Computed tomography", "Do not delay treatment for testing (S38)."), ("Oral lamotrigine", "Slow titration; not an emergency drug (S27)."), ("Intravenous propofol", "For refractory status (S38; p. 456)."), ("Oral ethosuximide", "For absence seizures (S20).")], "S38"),
    Q(V, "Paramedics find a woman still seizing and cannot place an intravenous line. What is the best drug and route?", "Intramuscular midazolam", "Route depends on access (S39; S40; p. 454).",
      [("Intramuscular phenytoin", "Absorption is unpredictable (p. 437)."), ("Oral lorazepam tablets", "Not safe while seizing (S40)."), ("Intramuscular valproate", "It is given orally or intravenously (S24)."), ("Oral levetiracetam", "Not rapid rescue (S41).")], "S39; S40; p. 454"),
    Q(V, "Lorazepam stopped a prolonged seizure. The patient has cirrhosis and a platelet count of 60,000. Which second drug should be avoided?", "Valproate", "Avoid in major liver disease; platelet risk (S41).",
      [("Levetiracetam", "Not metabolized by the liver (S41; p. 442)."), ("Fosphenytoin", "Needs cardiac monitoring (S41)."), ("Lacosamide", "Needs rhythm monitoring (p. 456)."), ("Midazolam", "A first-step drug (S39).")], "S41"),
    Q(M, "Why is a longer-acting drug given after the benzodiazepine works?", "The benzodiazepine effect does not last", "It keeps control and helps prevent recurrence (S38; p. 455).",
      [("The benzodiazepine must be neutralized", "It is not reversed (S38)."), ("The benzodiazepine worsens later seizures", "It ends them (S39)."), ("The second drug protects the airway", "It does not (S38)."), ("The second drug treats low glucose", "Glucose is checked in step one (S38).")], "S38; p. 455"),
    Q(V, "Status epilepticus continues after lorazepam and a full load of levetiracetam. Where does care go next?", "Anesthetic therapy with airway support", "Refractory status: anesthesia, critical care, continuous EEG (S38).",
      [("Discharge with a rectal rescue drug", "The seizure has not stopped (S38)."), ("Oral carbamazepine on the ward", "Too slow (S38)."), ("Observation without further drugs", "Ongoing seizure injures the brain (p. 455)."), ("A repeat of the glucose test only", "Already done; treatment must move on (S38).")], "S38"),
])

# ------------------------------------------------------------------ 8. migraine overview
C[MIG] = part("concept", ["P5.2", "G1", "G3", "G8"], {
    "definitions": [
        ("Migraine acute treatment and prevention are different goals: one stops an attack, the other makes attacks fewer.", "S43; S64"),
        ("**Trigeminal system:** sensory activation and neuropeptide release, pain transmission and associated symptoms. It carries the serotonin receptor targets.", "S44"),
        ("**Calcitonin gene-related peptide (CGRP):** released during attacks. A powerful vasodilator and signaling peptide with two drug targets, the ligand and the receptor.", "S44"),
        ("**Medication-Overuse Headache:** frequent acute-medication use can increase headache frequency and perpetuate chronic symptoms.", "S60"),
    ],
    "how": [
        ("Acute options: nonsteroidal anti-inflammatory drugs or acetaminophen (selected attacks), triptans, lasmiditan, CGRP receptor antagonists, ergots.", "S43"),
        ("Preventive options: beta blockers, topiramate or valproate, amitriptyline or venlafaxine, CGRP-targeted drugs, onabotulinumtoxinA.", "S43"),
        ("Overuse thresholds: ≥10 days/month for triptans, ergots, opioids, combination analgesics; ≥15 days/month for simple analgesics.", "S60"),
    ],
    "clinical": [
        ("Beta blockade: propranolol and selected alternatives. Consider airway, pulse, and blood pressure.", "S59"),
        ("Topiramate or valproate: reproductive and cognitive risk differ.", "S59"),
        ("Amitriptyline or venlafaxine: match sleep, pain, blood pressure, and toxicity.", "S59"),
        ("OnabotulinumtoxinA: for selected chronic migraine; patient-specific use.", "S59"),
        ("Triptans, lasmiditan, and CGRP (calcitonin gene-related peptide) antagonists provide different acute-treatment trade-offs.", "S64"),
        ("Fit the acute drug. Triptan: good prior response, no major vascular contraindication, route matched to attack.", "S61"),
        ("Lasmiditan: avoids vasoconstriction, but the patient must accept central sedation and driving restrictions.", "S61"),
        ("CGRP antagonist: avoids vasoconstriction; review interactions and organ function.", "S61"),
        ("Before choosing: cardiovascular disease, pregnancy potential, attack frequency, aura, medication-overuse risk, kidney and liver function, patient preference.", "S43"),
    ],
    "traps": [
        ("In frequent headache, assess all prescription and nonprescription acute treatments. The over-the-counter pills count.", "S60"),
        ("A prevention strategy may reduce reliance on acute medication. Withdrawal and bridge plans must be individualized.", "S60"),
    ],
}, figures=[
    {"image": "P2L05_migraine.png", "title": "One attack, five places to act", "src": "S43; S44; S45; S47; S49; S53; S55",
     "caption": "Schematic (illustrative): the trigeminal nerve releases CGRP, which widens meningeal vessels and carries pain. Acute drugs act on the nerve or the receptor; preventive antibodies catch CGRP or cover its receptor.",
     "viz": {"type": "pathway", "title": "migraine targets", "h": 390,
             "point": "Triptans tighten vessels. Lasmiditan and the CGRP drugs do not.",
             "nodes": [node("tri", "Trigeminal\nnerve", 10, 130, 130, "teal", "nerve"), node("cgrp", "CGRP\nreleased", 190, 130, 120, "blue", "molecule"), node("rec", "CGRP\nreceptor", 350, 130, 120, "amber", "membrane"),
                       node("ves", "Vessels\nwiden", 510, 40, 120, "coral", "vessel"), node("pain", "Pain, nausea,\nlight sensitivity", 510, 230, 140, "coral", "brain")],
             "edges": [["tri", "cgrp"], ["cgrp", "rec"], ["rec", "ves"], ["rec", "pain"]],
             "drugs": [{"label": "Sumatriptan", "at": "tri", "less": ["cgrp", "rec", "ves", "pain"], "note": "Activates serotonin 1B and 1D receptors: less neuropeptide signaling. Rare vasospasm, so never in coronary artery disease. (S45; S46)"},
                       {"label": "Lasmiditan", "at": "tri", "less": ["cgrp", "rec", "pain"], "note": "Activates serotonin 1F receptors without direct vasoconstriction. No driving for at least 8 hours. (S47; S48)"},
                       {"label": "Ubrogepant", "at": "rec", "less": ["rec", "ves", "pain"], "note": "Blocks the CGRP receptor for an acute attack. No vasoconstriction. (S49; S50)"},
                       {"label": "Fremanezumab", "at": "cgrp", "less": ["cgrp", "rec", "ves", "pain"], "note": "An antibody that binds the CGRP ligand. Prevention only. (S53)"},
                       {"label": "Erenumab", "at": "rec", "less": ["rec", "ves", "pain"], "note": "An antibody that binds the CGRP receptor. Prevention only; constipation and hypertension. (S55; S56)"}],
             "read": "Pick a drug: is it for the attack or for prevention?"}},
], comparisons=[
    {"title": "Which preventive drug fits the patient?", "columns": ["Patient also has", "Think of", "Avoid"],
     "rows": [["High blood pressure", "Propranolol", "Venlafaxine, erenumab (watch pressure)"], ["Asthma", "Topiramate or a CGRP drug", "Propranolol"], ["Poor sleep, chronic pain", "Amitriptyline", "—"], ["Overweight", "Topiramate", "Valproate, amitriptyline"], ["Pregnancy possible", "Discuss each drug’s evidence", "Valproate; topiramate if possible"], ["Kidney stones", "Another option", "Topiramate"], ["Chronic migraine, tablets failed", "OnabotulinumtoxinA or a CGRP antibody", "—"]],
     "src": "S25; S29; S53; S56; S59; P2 L02 S41; P2 L04 S10; P2 L04 S12; p. 456"},
], hooks=[why("Why can a headache pill cause headaches? Used too often, acute medicine keeps the pain system switched on. The count is days per month, not tablets.", "S60")],
high_yield=[("Triptan 10 days a month = overuse. Ibuprofen 15 days a month = overuse.", "S60"), ("Acute stops an attack. Prevention makes fewer.", "S64")],
questions=[
    Q(M, "Which two places on the CGRP pathway can a drug target?", "The peptide itself and its receptor", "Ligand and receptor drug targets (S44).",
      [("The peptide itself and its enzyme", "Not taught (S44)."), ("The receptor and the sodium channel", "Only the receptor belongs here (S44)."), ("The vessel wall and the thalamus", "Not the drug targets (S44)."), ("The nerve sheath and the synapse", "Not the drug targets (S44).")], "S44"),
    Q(V, "A woman takes sumatriptan about 12 days every month, and her headaches are becoming more frequent. What is the most likely cause?", "Medication-overuse headache", "Triptans at 10 or more days a month (S60).",
      [("Serotonin syndrome", "No clonus, fever or agitation."), ("Triptan-induced vasospasm", "That gives chest or limb ischemia (S46)."), ("A drop in triptan absorption", "Not the pattern (S60)."), ("Normal course of migraine", "The overuse threshold is met (S60).")], "S60"),
    Q(V, "A man takes plain ibuprofen for headache on 11 days a month. By the usual threshold, is this overuse?", "No; simple analgesics count at 15 days", "≥15 days/month for simple analgesics (S60).",
      [("Yes; any drug counts at 10 days", "That is for triptans, ergots, opioids, combinations (S60)."), ("Yes; any drug counts at 5 days", "No such threshold (S60)."), ("No; ibuprofen can never cause it", "It can at 15 days (S60)."), ("No; only opioids can cause it", "Many acute drugs can (S60).")], "S60"),
    Q(V, "A 35-year-old with migraine, asthma and frequent attacks wants prevention. Which drug is the poorest choice?", "Propranolol", "Consider the airway: it can trigger bronchospasm (S59).",
      [("Topiramate", "No airway problem (S28; S59)."), ("Venlafaxine", "Watch blood pressure (S59)."), ("Fremanezumab", "An option (S53)."), ("Amitriptyline", "An option (S59).")], "S59"),
    Q(M, "What does CGRP do during a migraine attack?", "It widens vessels and carries the pain signal", "A powerful vasodilator and signaling peptide (S44).",
      [("It narrows vessels and stops the pain signal", "The opposite (S44)."), ("It blocks the serotonin 1B receptor", "Not its action (S44)."), ("It slows the firing of the thalamus", "Not its action (S44)."), ("It raises GABA in the trigeminal nerve", "Not its action (S44).")], "S44"),
])

# ------------------------------------------------------------------ 9. triptans, lasmiditan, ergots
C[TRP] = part("drug_class", ["P5.2", *ALLG], {
    "overview": [("All three act on serotonin receptors during an attack. What separates them is the blood vessel: triptans squeeze a little, ergots squeeze a lot, lasmiditan does not.", "S45; S46; S47; S51")],
    "prototype": [
        ("**Sumatriptan**, rizatriptan, zolmitriptan, naratriptan: Serotonin Type 1B and Type 1D Receptor Agonists. Oral, intranasal, or subcutaneous, depending on medication.", "S45"),
        ("**Lasmiditan** (oral): Serotonin Type 1F Receptor Agonist.", "S47"),
        ("**Dihydroergotamine**, ergotamine: Ergot Alkaloids. Intranasal, intravenous, intramuscular; oral/rectal depending on product.", "S51"),
    ],
    "moa": [
        ("Triptans activate serotonin receptors in trigeminovascular pathways and reduce neuropeptide signaling.", "S45"),
        ("Lasmiditan activates serotonin type 1F receptors without direct vasoconstriction.", "S47"),
        ("Ergots activate multiple serotonin and adrenergic receptors and produce prolonged vasoconstriction.", "S51"),
    ],
    "indications": [
        ("Triptans and lasmiditan: acute migraine treatment.", "S45; S47"),
        ("Ergots: selected acute migraine treatment, with lower teaching emphasis.", "S51"),
    ],
    "adverse": [
        ("Triptans: tingling or warmth, dizziness, neck or chest pressure, rare vasospasm.", "S46"),
        ("Lasmiditan: dizziness, sedation, paresthesias, driving impairment.", "S48"),
        ("Ergots: nausea, vasospasm, ischemia; fibrotic complications with sustained exposure.", "S52"),
    ],
    "contra": [
        ("Triptans: avoid in coronary artery disease, uncontrolled hypertension, and significant vascular disease.", "S46"),
        ("Ergots: avoid in pregnancy and vascular disease.", "S52"),
        ("Lasmiditan: no driving for at least 8 hours after dosing.", "S48"),
    ],
    "interactions": [
        ("Triptans: other triptans or ergots are contraindicated within 24 hours. Other serotonergic medications need caution.", "S46"),
        ("Lasmiditan: other central depressants and serotonergic medications.", "S48"),
        ("Ergots: triptans, strong metabolism inhibitors, and other vasoconstrictors. Interaction-related ischemia can be severe.", "S52"),
    ],
    "pearls": [
        ("Match the triptan route to nausea and needed onset: a vomiting patient cannot use a tablet.", "S46"),
        ("Lasmiditan is the serotonin option for a patient with heart disease: no vasoconstriction.", "S47; S48"),
    ],
}, comparisons=[
    {"title": "Triptan, lasmiditan or ergot", "columns": ["", "Triptan", "Lasmiditan", "Ergot"],
     "rows": [["Receptor", "Serotonin 1B, 1D", "Serotonin 1F", "Many serotonin and adrenergic"], ["Vasoconstriction", "Yes (rare vasospasm)", "No", "Yes, prolonged"], ["Heart disease", "Avoid", "Possible", "Avoid"], ["Key rule", "No second triptan or ergot within 24 hours", "No driving for 8 hours", "No strong metabolism inhibitors; not in pregnancy"]], "src": "S45; S46; S47; S48; S51; S52"},
], hooks=[why("Why can a triptan be dangerous in coronary disease? It can cause vasospasm, though rarely. An artery that is already narrowed cannot afford to get tighter.", "S46"),
          mnemonic("Serotonin **1F**: **F**ree of vasoconstriction, but **F**orget about driving.", "S47; S48")],
high_yield=[("Triptan: never with coronary artery disease.", "S46"), ("Triptan and ergot: 24 hours apart.", "S46"), ("Lasmiditan: 8 hours without driving.", "S48")],
questions=[
    Q(M, "Why are ergots riskier for blood vessels than triptans?", "They act on more receptors, for longer", "Multiple serotonin and adrenergic receptors; prolonged vasoconstriction (S51).",
      [("They act on fewer receptors, for longer", "They act on more (S51)."), ("They block all of the adrenergic receptors", "They activate them (S51)."), ("They release CGRP from the nerve ending", "Not taught (S51)."), ("They raise the level of the triptans", "Not the mechanism (S52).")], "S51; S52"),
    Q(V, "A 61-year-old with angina needs something for acute migraine. Which drug is contraindicated by his heart?", "Rizatriptan", "Triptans: avoid in coronary artery disease (S46).",
      [("Ubrogepant", "No vasoconstriction (S50)."), ("Lasmiditan", "No vasoconstriction (S48)."), ("Acetaminophen", "No vasoconstriction."), ("Zavegepant", "No vasoconstriction (S50).")], "S46"),
    Q(V, "A truck driver takes lasmiditan at 6 a.m. and feels fine by 9 a.m. When may he drive?", "After 2 p.m., if alert", "At least 8 hours after dosing (S48).",
      [("Right away, as he feels fine", "Patients may misjudge it (S48)."), ("After noon, if he has eaten", "Too early (S48)."), ("After 10 a.m., with coffee", "Too early (S48)."), ("Never again on this drug", "The rule is 8 hours (S48).")], "S48"),
    Q(V, "A woman used dihydroergotamine nasal spray at noon. At 8 p.m. the headache is back, and she reaches for sumatriptan. What do you advise?", "Do not take it today", "Triptans and ergots are contraindicated within 24 hours (S46; S52).",
      [("Take it at half the dose", "Still within 24 hours (S46)."), ("Take it as an injection", "Same drug, faster (S46)."), ("Take it with some food", "Does not change the risk (S46)."), ("Take it in two hours", "Still within 24 hours (S46).")], "S46; S52"),
    Q(V, "A man vomits early in every migraine and needs relief fast. Which option fits best?", "Injected sumatriptan", "Match route to nausea and onset (S45; S46).",
      [("Naratriptan tablets", "He would vomit it (S46)."), ("Topiramate capsules", "Prevention (S28)."), ("Atogepant tablets", "Prevention (S57)."), ("Propranolol tablets", "Prevention (S59).")], "S45; S46"),
    Q(M, "Why can lasmiditan be used where a triptan cannot?", "It does not constrict blood vessels", "Serotonin 1F agonist without direct vasoconstriction (S47).",
      [("It does not enter the brain", "It sedates (S48)."), ("It blocks the CGRP receptor", "That is ubrogepant (S49)."), ("It lowers the blood pressure", "Not taught (S47)."), ("It opens coronary arteries", "Not taught (S47).")], "S47; S48"),
])

# ------------------------------------------------------------------ 10. CGRP drugs
C[CGR] = part("drug_class", ["P5.2", *ALLG], {
    "overview": [("Two kinds of CGRP drug: small “gepants” by mouth or nose that block the receptor, and antibodies by injection that prevent. None of them constricts vessels.", "S49; S50; S53; S55; S57; S58")],
    "prototype": [
        ("**Ubrogepant**, rimegepant, zavegepant: Calcitonin Gene-Related Peptide Receptor Antagonists. Oral; intranasal for zavegepant.", "S49"),
        ("**Atogepant**, rimegepant (oral): Calcitonin Gene-Related Peptide Receptor Antagonists for Prevention.", "S57"),
        ("**Eptinezumab** (intravenous), fremanezumab, galcanezumab (subcutaneous): Calcitonin Gene-Related Peptide Ligand-Targeted Antibodies.", "S53"),
        ("**Erenumab** (subcutaneous): Calcitonin Gene-Related Peptide Receptor-Targeted Antibody.", "S55"),
    ],
    "moa": [
        ("Gepants block calcitonin gene-related peptide receptors.", "S49; S57"),
        ("Ligand antibodies bind the calcitonin gene-related peptide ligand and reduce receptor activation.", "S53"),
        ("Erenumab binds the calcitonin gene-related peptide receptor itself.", "S55"),
    ],
    "indications": [
        ("Acute migraine treatment: ubrogepant, rimegepant, zavegepant. Rimegepant also prevents migraine.", "S49"),
        ("Migraine prevention: atogepant, rimegepant, and all four antibodies.", "S53; S55; S57"),
    ],
    "adverse": [
        ("Acute gepants: nausea, somnolence or dry mouth depending on medication, hypersensitivity.", "S50"),
        ("Preventive gepants: nausea, constipation, fatigue.", "S58"),
        ("Ligand antibodies: injection or infusion reactions, hypersensitivity; constipation varies.", "S54"),
        ("Erenumab: constipation, injection reaction, hypertension warning.", "S56"),
        ("All of them: hypertension and Raynaud phenomenon.", "S50; S54; S56; S58"),
    ],
    "interactions": [
        ("Oral gepants: strong metabolism inhibitors or inducers.", "S50; S58"),
        ("Antibodies: few pharmacokinetic interactions.", "S54; S56"),
    ],
    "pk": [("Antibodies last a long time. That simplifies adherence but prolongs adverse effects.", "S54")],
    "monitoring": [
        ("Gepants: review liver/kidney function and medication-specific interactions.", "S50; S58"),
        ("Atogepant and rimegepant: review medication-specific frequency and interactions.", "S58"),
        ("Erenumab: monitor bowel function and blood pressure.", "S56"),
    ],
    "pearls": [
        ("Gepants do not cause vasoconstriction, so heart disease does not rule them out the way it does a triptan.", "S46; S50; S58"),
        ("Differentiate receptor targeting (erenumab) from ligand-targeting antibodies.", "S56"),
        ("Pregnancy experience with the antibodies is limited.", "S54"),
        ("CGRP-targeted therapies expand prevention without replacing patient-specific selection.", "S64"),
    ],
}, comparisons=[
    {"title": "Sort the CGRP drugs", "columns": ["Drug", "Target", "Route", "Acute", "Prevention"],
     "rows": [["Ubrogepant", "Receptor", "Oral", "Yes", "No"], ["Zavegepant", "Receptor", "Intranasal", "Yes", "No"], ["Rimegepant", "Receptor", "Oral", "Yes", "Yes"], ["Atogepant", "Receptor", "Oral", "No", "Yes"], ["Erenumab", "Receptor", "Subcutaneous", "No", "Yes"], ["Fremanezumab, galcanezumab", "Ligand", "Subcutaneous", "No", "Yes"], ["Eptinezumab", "Ligand", "Intravenous", "No", "Yes"]], "src": "S49; S53; S55; S57"},
], hooks=[mnemonic("**R**imegepant does both: **R**escue and **R**eduction. **E**renumab sits on the r**E**ceptor.", "S49; S55; S57"),
          why("Why no antibody for tonight’s migraine? It is given to prevent attacks and lasts a long time. For tonight, choose an acute drug.", "S53; S54")],
high_yield=[("Rimegepant: acute and prevention.", "S49; S57"), ("Erenumab: the receptor antibody. Constipation and hypertension.", "S55; S56"), ("-gepant = receptor blocker. -mab = antibody, prevention only.", "S49; S53; S55")],
questions=[
    Q(M, "Why can a gepant be considered in a patient with angina?", "It does not constrict vessels", "CGRP receptor antagonists do not cause vasoconstriction (S50; S58).",
      [("It opens the coronary arteries", "Not taught (S50)."), ("It slows the heart like a beta blocker", "Not taught (S50)."), ("It never reaches the bloodstream", "It is taken orally or by nose (S49)."), ("It activates the 1B receptor weakly", "That is a triptan (S45).")], "S50; S58"),
    Q(V, "A patient wants one oral drug that can treat an attack and, taken regularly, prevent the next. Which fits?", "Rimegepant", "Acute treatment and prevention (S49; S57).",
      [("Ubrogepant", "Acute only (S49)."), ("Atogepant", "Prevention only (S57)."), ("Zavegepant", "Intranasal, acute (S49)."), ("Lasmiditan", "Acute only (S47).")], "S49; S57"),
    Q(V, "Six weeks after her first monthly migraine injection, a woman has hard, infrequent stools and a pressure of 152/94. Which drug fits?", "Erenumab", "Constipation and a hypertension warning (S56).",
      [("Sumatriptan", "An acute drug (S45)."), ("Ubrogepant", "Oral, acute (S49)."), ("Topiramate", "Oral; stones and thinking (S29)."), ("Lasmiditan", "Oral, acute (S47).")], "S56"),
    Q(M, "How does galcanezumab differ from erenumab?", "It binds the peptide, not the receptor", "Ligand-targeted versus receptor-targeted (S53; S55).",
      [("It binds the receptor, not the peptide", "That is erenumab (S55)."), ("It is taken by mouth, not by injection", "It is subcutaneous (S53)."), ("It treats attacks rather than prevents", "Prevention (S53)."), ("It constricts vessels, erenumab does not", "Neither does (S53; S55).")], "S53; S55"),
    Q(V, "A man with a prior heart attack takes clarithromycin, a strong metabolism inhibitor. He asks for an oral gepant. What must you review?", "The interaction, which can raise its level", "Strong inhibitors affect oral gepants (S50).",
      [("The heart attack, as gepants constrict", "They do not (S50)."), ("The driving ban of at least eight hours", "That is lasmiditan (S48)."), ("The 24-hour gap needed after an ergot", "That is a triptan (S46)."), ("The need for a genetic skin test", "That is carbamazepine (S13).")], "S50"),
])

ORDER = [EXC, NAC, SVC, BRD, GAB, PRG, STA, MIG, TRP, CGR]
write(HERE, {"id": "L05", "title": "Seizure and Migraine Pharmacology", "date": "February 4, 2027"}, objs, about, C, ORDER, {
    "patient": "Dana, 26, has focal seizures controlled on carbamazepine and migraine twice a week. She takes a combined birth control pill, uses sumatriptan about 12 days a month, and is thinking about pregnancy next year.",
    "suggested_questions": [
        "What are the three separate medication problems in Dana’s case?",
        "Sort every antiseizure drug into “less excitation” or “more inhibition.”",
        "Which seizure drugs can make absence seizures worse, and what would you use instead?",
        "Why does a small phenytoin increase cause toxicity?",
        "Walk through status epilepticus from minute zero to anesthesia.",
        "Which acute migraine drug fits a patient with coronary artery disease, and why?",
        "Tell the CGRP drugs apart by target, route and use."]},
    G, TBK, audit_skip=[{"ref": "S2", "starts_with": "General Instructional", "reason": "a heading above the objectives, not a fact"}])
