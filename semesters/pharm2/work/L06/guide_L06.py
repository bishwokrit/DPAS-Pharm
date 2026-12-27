"""Study-guide extras for Pharmacology 2 · L06 (teaser, summary, flows, cram sheet)."""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
from names_L06 import *  # noqa: F401,F403
sys.path.insert(0, str(Path(__file__).parent.parent))
from authoring import node  # noqa: E402

TEASER = "Today: decide whether a patient needs more dopamine or less, and what each choice costs. Fix wearing off without causing dyskinesia, treat four drug-induced syndromes four different ways, and tell a drug that slows a disease from one that only eases it."

SUMMARY = [
    ("**Parkinson disease** is too little dopamine. **Chorea and tardive dyskinesia** are treated by lowering dopamine. Check for a **dopamine-blocking drug** before treating new parkinsonism.", "S6; S7; S24; S27"),
    ("**Levodopa** works best for motor symptoms. **Carbidopa** gets it to the brain and cuts nausea, but does not prevent dyskinesia or hallucinations.", "S10; S11"),
    ("**Dopamine agonists:** sleep attacks, hallucinations, gambling. Do not start one over age 70 or with cognitive impairment. **Apomorphine** never with ondansetron.", "S13; S23"),
    ("**MAO-B inhibitors:** no meperidine, tramadol or dextromethorphan. **COMT inhibitors** only with levodopa; orange-brown urine; **tolcapone** needs liver tests.", "S15; S17"),
    ("**Wearing off:** too little, before the dose. **Dyskinesia:** too much, at the peak. **Amantadine** calms dyskinesia; adjust for the kidney.", "S18; S19; S22"),
    ("**VMAT2 inhibitors** empty dopamine vesicles. Ask about suicide first; contraindicated with suicidality in Huntington disease.", "S27; S28"),
    ("**Drug-induced:** dystonia → benztropine or diphenhydramine. Akathisia → propranolol. Tardive dyskinesia → valbenazine; antimuscarinics may worsen it.", "S39; S40"),
    ("**Multiple sclerosis:** steroid for the relapse, disease-modifying drug for the future, symptom drugs for today. **ALS:** riluzole, edaravone, tofersen slow, not cure.", "S44; S50; S52; S54; S59"),
]

FLOWS = {
    BAS: [("New slowness and stiffness", ["Read the medication list", "Dopamine blocker? Address it first", "Name the symptom that limits life", "Choose: more dopamine, or less acetylcholine"], "S6; S7; S24; S58")],
    LEV: [("Starting levodopa safely", ["No nonselective MAO inhibitor for 14 days", "Always with carbidopa", "Lowest dose that restores function", "Keep protein timing steady", "Never stop suddenly"], "S11")],
    DAG: [("Before a dopamine agonist", ["Over 70, confused or hallucinating? Choose levodopa", "Warn about sudden sleep", "Ask about gambling and spending", "Tell the family what to watch for"], "S13; S23")],
    EXT: [("Levodopa wears off early", ["Check timing and formulation", "Add a COMT or MAO-B inhibitor", "Expect more dyskinesia", "Lower levodopa if it appears"], "S15; S17; S22; p. 526")],
    AMA: [("Tremor will not settle", ["Young and clear-headed? Try an antimuscarinic", "Older or forgetful? Avoid it", "Dyskinesia instead? Amantadine"], "S18; S20; S21")],
    FLU: [("“It stops working”", ["Ask when: before the pill or after?", "Before → wearing off, stretch the dose", "At the peak → dyskinesia, smooth the dose", "Any time → plan a rescue"], "S22")],
    HUN: [("Before a VMAT2 inhibitor", ["Ask about suicide and depression", "Check the QT and MAO inhibitors", "Raise slowly, aim for function", "New slowness or low mood → too much"], "S28")],
    TIC: [("A child with tics", ["Is there impairment, pain or injury?", "Behavioral therapy first", "ADHD or hyperarousal → alpha-2 agonist", "Severe → antipsychotic, lowest dose"], "S31; S32; S34; S35")],
    TDY: [("Name the drug-induced syndrome", ["Sudden spasm → dystonia", "Cannot sit still → akathisia", "Slow and stiff → parkinsonism", "Late lip and tongue movements → tardive"], "S39")],
    MSD: [("Three questions at each MS visit", ["New deficit now? Steroid course", "Disease quiet? Keep the modifying drug", "Which symptom limits life? Treat it", "Right monitoring for this drug?"], "S44; S48")],
    ALS: [("Choosing an ALS drug", ["Riluzole: check liver tests", "Edaravone: ask about sulfites", "SOD1 variant? Consider tofersen", "Plan breathing and feeding support"], "S51; S53; S55; S56")],
}

CRAM = [
    ("Parkinson chemistry", "Dopamine down, acetylcholine relatively up", "S7"),
    ("Best motor drug", "Levodopa with carbidopa", "S10"),
    ("Carbidopa does not prevent", "Dyskinesia, hallucinations", "S11"),
    ("Levodopa + nonselective MAO inhibitor", "Never; 14-day washout", "S11"),
    ("Dopamine agonist talk", "Gambling and sleep attacks", "S13; S23"),
    ("Do not start an agonist", "Over 70, cognitive impairment, hallucinations", "S13"),
    ("Apomorphine contraindication", "Ondansetron and other 5-HT₃ antagonists", "S13"),
    ("MAO-B inhibitor: avoid", "Meperidine, tramadol, dextromethorphan", "S15"),
    ("COMT inhibitor", "Only with levodopa", "S17"),
    ("Orange-brown urine", "Entacapone: harmless", "S17"),
    ("Tolcapone", "Severe liver injury", "S17"),
    ("Livedo reticularis", "Amantadine", "S19"),
    ("Amantadine dose", "Adjust for the kidney; taper", "S19"),
    ("Antimuscarinic helps", "Tremor, not bradykinesia", "S21"),
    ("Wearing off", "Before the next dose: stretch it", "S22"),
    ("Dyskinesia", "At the peak: smooth it, or amantadine", "S22"),
    ("VMAT2 inhibitor", "Less dopamine stored and released", "S27"),
    ("Tetrabenazine contraindication", "Suicidality in Huntington disease", "S28"),
    ("Tics, first step", "Behavioral therapy (CBIT)", "S31"),
    ("Tics + ADHD", "Guanfacine or clonidine; taper", "S32; S33"),
    ("Acute dystonia", "Benztropine or diphenhydramine", "S39"),
    ("Akathisia", "Propranolol", "S39"),
    ("Tardive dyskinesia", "Valbenazine; not an antimuscarinic", "S39; S40"),
    ("MS relapse", "Short, high-dose glucocorticoid", "S44"),
    ("Interferon beta", "Flu-like, liver, blood counts, mood", "S46"),
    ("Glatiramer", "Post-injection reaction, anaphylaxis", "S46"),
    ("Primary progressive MS", "Ocrelizumab", "S47"),
    ("Riluzole", "Liver tests; slows, does not restore", "S51"),
    ("Edaravone", "Sulfite allergy", "S53"),
    ("Tofersen", "SOD1 variant, intrathecal", "S54; S55"),
]

FIGURES = {
    DAG: [
        {"image": "P2L06_agonist.png", "title": "One receptor, wanted and unwanted effects", "src": "S12; S13; S23",
         "caption": "Schematic (illustrative): dopamine agonists act on dopamine receptors throughout the brain and body, so better movement comes with effects on behavior, sleep and blood pressure.",
         "viz": {"type": "pathway", "title": "dopamine agonist effects", "chart": True, "h": 442, "point": "The same drug that frees the hands can change behavior. Ask about it at every visit.",
                 "nodes": [node("d2", "Dopamine receptors\nswitched on", 10, 190, 230, "blue"), node("mov", "Better movement", 350, 10, 270, "sage"), node("beh", "Gambling, hallucinations", 350, 82, 270, "coral"), node("slp", "Sudden sleep attacks", 350, 154, 270, "coral"), node("bp", "Pressure drop on standing", 350, 226, 270, "amber"), node("ede", "Leg swelling", 350, 298, 270, "amber"), node("nau", "Nausea", 350, 370, 270, "amber")],
                 "edges": [["d2", "mov"], ["d2", "beh"], ["d2", "slp"], ["d2", "bp"], ["d2", "ede"], ["d2", "nau"]],
                 "drugs": [{"label": "Pramipexole", "on": ["mov", "beh", "slp", "bp", "ede", "nau"], "note": "Early or adjunct treatment. (S12; S13)"}, {"label": "Apomorphine", "on": ["mov", "beh", "slp", "bp", "nau"], "note": "Subcutaneous rescue for off episodes. Never with ondansetron. (S12; S13)"}],
                 "read": "Pick a drug and see every place it acts."}},
    ],
    AMA: [
        {"image": "P2L06_ach.png", "title": "What an antimuscarinic blocks on the way to the tremor", "src": "S18; S19; S20; S21",
         "caption": "Schematic (illustrative): the drug is meant for the striatum, but acetylcholine also runs memory, vision, saliva, bowel and bladder.",
         "viz": {"type": "pathway", "title": "antimuscarinic and amantadine effects", "chart": True, "h": 442, "point": "Less tremor, but at a price an older patient may not be able to pay.",
                 "nodes": [node("m", "Muscarinic receptors\nblocked", 10, 82, 230, "blue"), node("n", "Less NMDA signal,\nmore dopamine", 10, 298, 230, "blue"), node("tre", "Less tremor", 350, 10, 270, "sage"), node("gut", "Dry mouth, constipation", 350, 82, 270, "amber"), node("eye", "Blurred vision, urinary retention", 350, 154, 270, "amber"), node("mem", "Confusion", 350, 226, 270, "coral"), node("dys", "Less dyskinesia", 350, 298, 270, "sage"), node("sk", "Livedo reticularis, edema", 350, 370, 270, "amber")],
                 "edges": [["m", "tre"], ["m", "gut"], ["m", "eye"], ["m", "mem"], ["n", "mem"], ["n", "dys"], ["n", "sk"]],
                 "drugs": [{"label": "Trihexyphenidyl", "at": "m", "on": ["tre", "gut", "eye", "mem"], "note": "Avoid in older adults or cognitive impairment. (S20; S21)"}, {"label": "Amantadine", "at": "n", "on": ["mem", "dys", "sk"], "note": "Adjust for the kidney; taper. (S18; S19)"}],
                 "read": "Pick a drug and see every place it acts."}},
    ],
    FLU: [
        {"image": "P2L06_offon.png", "title": "The levodopa day, hour by hour", "src": "S12; S16; S18; S22",
         "caption": "Schematic (illustrative): the level climbs, peaks and falls after each pill. Too low is off; too high is dyskinesia. Treatment widens the middle.",
         "viz": {"type": "pathway", "title": "off, on, dyskinesia", "chart": True, "h": 340, "point": "Ask when it happens. The clock tells you which drug to add.",
                 "nodes": [node("off", "Off: stiff\nbefore the pill", 10, 220, 160, "coral"), node("on", "On: moving\nwell", 240, 120, 160, "sage"), node("dys", "Dyskinesia\nat the peak", 470, 20, 160, "amber")],
                 "edges": [["off", "on"], ["on", "dys"]],
                 "drugs": [{"label": "Entacapone", "at": "on", "act": "up", "less": ["off"], "more": ["on"], "note": "For wearing off: each dose lasts longer. (S16; S22)"}, {"label": "Apomorphine", "at": "off", "less": ["off"], "more": ["on"], "note": "Rescue for selected off episodes. (S12; S22)"},
                           {"label": "Amantadine", "at": "dys", "less": ["dys"], "note": "For levodopa-induced dyskinesia. (S18; S22)"}],
                 "read": "Pick a drug: which part of the day does it fix?"}},
    ],
    TIC: [
        {"image": "P2L06_tics.png", "title": "Three drug choices for tics", "src": "S32; S33; S34; S35; S36; S37",
         "caption": "Schematic (illustrative): alpha-2 agonists calm the sympathetic drive; the other two lower dopamine signaling. The stronger the drug, the heavier the price.",
         "viz": {"type": "pathway", "title": "tic drugs", "h": 340, "point": "Start with the gentlest drug that fits the patient’s other problems.",
                 "nodes": [node("sym", "Sympathetic\noutflow", 10, 20, 150, "amber", "nerve"), node("ves", "Dopamine\nin vesicles", 230, 20, 150, "blue", "cell"), node("rec", "Dopamine\nreceptor", 440, 20, 150, "teal", "membrane"), node("tic", "Tics", 230, 220, 150, "coral", "effect")],
                 "edges": [["sym", "tic"], ["ves", "rec"], ["rec", "tic"]],
                 "drugs": [{"label": "Guanfacine", "at": "sym", "less": ["sym", "tic"], "note": "Best with ADHD or hyperarousal. Sedation, low pressure, slow pulse; taper. (S32; S33)"}, {"label": "Aripiprazole", "at": "rec", "less": ["rec", "tic"], "note": "Moderate to severe tics. Watch weight, movement and mood. (S34; S35)"},
                           {"label": "Tetrabenazine", "at": "ves", "less": ["ves", "rec", "tic"], "note": "Specialist, off-label, severe tics. Depression. (S36; S37)"}],
                 "read": "Pick a drug: where does it quiet the tic?"}},
    ],
    ALS: [
        {"image": "P2L06_als.png", "title": "Three ways to slow motor neuron loss", "src": "S50; S52; S54",
         "caption": "Schematic (illustrative): riluzole reduces glutamate signaling, edaravone scavenges free radicals, and tofersen lowers production of the SOD1 protein in patients with that gene variant.",
         "viz": {"type": "pathway", "title": "motor neuron", "h": 360, "point": "Each drug eases one stress on the motor neuron. None restores lost strength.",
                 "nodes": [node("glu", "Glutamate\nsignaling", 10, 40, 150, "coral", "molecule"), node("rad", "Free\nradicals", 10, 200, 150, "amber", "molecule"), node("rna", "SOD1\nmessenger RNA", 230, 40, 150, "blue", "molecule"), node("pro", "SOD1\nprotein", 230, 200, 150, "blue", "molecule"), node("mn", "Motor neuron\ndamage", 460, 120, 150, "deep", "nerve")],
                 "edges": [["glu", "mn"], ["rad", "mn"], ["rna", "pro"], ["pro", "mn"]],
                 "drugs": [{"label": "Riluzole", "at": "glu", "less": ["glu", "mn"], "note": "Oral. Monitor liver tests. (S50; S51)"}, {"label": "Edaravone", "at": "rad", "less": ["rad", "mn"], "note": "Intravenous or oral suspension. Sulfite allergy. Exact mechanism unknown. (S52; S53)"},
                           {"label": "Tofersen", "at": "rna", "less": ["rna", "pro"], "note": "Intrathecal, only with a pathogenic SOD1 variant. Clinical benefit still needs confirmation. (S54; S55)"}],
                 "read": "Pick a drug: which stress does it ease?"}},
    ],
}
