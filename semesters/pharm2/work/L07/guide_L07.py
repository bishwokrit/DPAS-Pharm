"""Study-guide extras for Pharmacology 2 · L07 (teaser, summary, flows, cram sheet)."""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
from names_L07 import *  # noqa: F401,F403
sys.path.insert(0, str(Path(__file__).parent.parent))
from authoring import node  # noqa: E402

TEASER = "Today: run an opioid overdose in the right order and know why the patient can stop breathing again an hour later. Choose between buprenorphine, methadone and naltrexone, and tell an opioid, a stimulant, MDMA and PCP apart from across the room."

SUMMARY = [
    ("**Mu receptor:** pain relief, slow breathing, constipation, reward. **Dependence** is the body adapting; a **substance use disorder** is compulsive use despite harm.", "S3; S7; S57"),
    ("**Full agonists:** start immediate-release, prevent constipation, avoid other sedatives. In kidney failure avoid **morphine**.", "S10; S17"),
    ("**Fentanyl patch:** opioid-tolerant patients only, no heat. **Methadone:** builds up slowly and prolongs QT.", "S11; S12; S14"),
    ("**Tramadol:** seizures, serotonin syndrome. Never under age 12, or within 14 days of an MAO inhibitor.", "S16"),
    ("**Overdose:** 911, breathing, naloxone, repeat every 2–3 minutes, stay. Naloxone wears off first and does not reverse other sedatives.", "S20; S22"),
    ("**Opioid use disorder:** buprenorphine once in withdrawal; methadone in a program; naltrexone after 7–14 opioid-free days.", "S26; S27; S30; S31"),
    ("**Cocaine** blocks transporters and sodium channels: benzodiazepine, bicarbonate. **Amphetamine** reverses transporters. **MDMA:** heat, low sodium, serotonin.", "S37; S38; S39; S42"),
    ("**THC** activates the cannabinoid receptor; **cannabidiol** does not and needs liver tests. **PCP:** nystagmus and violence. **Inhalants:** arrhythmia, hypoxia.", "S45; S47; S48; S52; S53"),
]

FLOWS = {
    BAS: [("Is it dependence or a disorder?", ["Withdrawal if stopped? Dependence", "Needs more for the same effect? Tolerance", "Compulsive use despite harm? Disorder"], "S3")],
    MOR: [("Starting an opioid", ["Can a nonopioid do it?", "Check kidneys, sleep apnea, sedatives", "Immediate-release first", "Add a bowel regimen", "Recheck breathing and function"], "S10; S17; S18")],
    FEN: [("Before a fentanyl patch", ["Chronic pain, not acute?", "Already opioid-tolerant?", "No strong metabolism inhibitor?", "Teach: no heat on the patch"], "S11; S12")],
    ATY: [("Before tramadol", ["12 or older?", "No recent tonsil surgery under 18?", "No seizures, no MAO inhibitor?", "Any serotonergic drug? Choose another"], "S16")],
    OVD: [("Unresponsive with tiny pupils", ["Call 911", "Support breathing", "Give naloxone", "Repeat every 2–3 minutes", "Stay: it wears off"], "S20; S22")],
    OUD: [("Choosing a drug for opioid use disorder", ["Wants office care → buprenorphine", "High tolerance or prior response → methadone", "Fully withdrawn 7–14 days → naltrexone", "Everyone → naloxone at home"], "S30; S31; S32")],
    REW: [("From first use to craving", ["Drug raises dopamine", "Brain links cue and reward", "Tolerance and withdrawal", "Cue brings craving back, even years later"], "S35")],
    COC: [("Cocaine toxicity", ["Agitated or seizing → benzodiazepine", "Chest pain → think coronary spasm", "Slowed conduction → sodium bicarbonate", "Hot → cool"], "S38")],
    AMP: [("Hot, agitated, wide pupils", ["Benzodiazepine first", "Cool quickly", "Check sodium if MDMA", "Watch for muscle breakdown"], "S40; S42; S43")],
    THC: [("Which cannabinoid?", ["Chemotherapy nausea → dronabinol or nabilone", "AIDS-related anorexia → dronabinol", "Lennox-Gastaut or Dravet → cannabidiol", "Cannabidiol → liver tests"], "S45; S47; S48")],
    PSY: [("Which one is it?", ["Seeing colors, panicking → psychedelic", "Nystagmus, violent, detached → PCP", "Young, chemical smell, collapse → inhalant"], "S50; S52; S53")],
    HRM: [("Unknown substance", ["Airway, breathing, circulation", "Temperature, glucose, seizures", "Match the toxidrome, expect a mixture", "Then withdrawal risk, screening, treatment"], "S55")],
}

CRAM = [
    ("Mu receptor", "Pain relief, slow breathing, constipation, reward", "S7"),
    ("Kappa receptor", "Dysphoria, strange perceptions", "S5"),
    ("Dependence", "Withdrawal if stopped; not a disorder by itself", "S3"),
    ("Opioid + kidney failure", "Avoid morphine and hydromorphone buildup", "S17"),
    ("Always with an opioid", "Bowel regimen", "S10; S18"),
    ("Fentanyl patch", "Opioid-tolerant only; no heat", "S11; S12"),
    ("Rapid IV fentanyl", "Stiff chest wall", "S12"),
    ("Methadone", "Long QT, accumulation", "S14"),
    ("Tramadol", "Seizure, serotonin syndrome", "S16"),
    ("Tramadol age limit", "Not under 12; not under 18 after tonsillectomy", "S16"),
    ("Overdose signs", "Unresponsive, slow breathing, pinpoint pupils", "S20"),
    ("Naloxone repeat", "Every 2–3 minutes", "S22"),
    ("Naloxone does not reverse", "Benzodiazepines, alcohol", "S22"),
    ("Opioid withdrawal", "Wide pupils, runny nose, gooseflesh, diarrhea", "S23"),
    ("Buprenorphine", "Partial agonist; start in withdrawal", "S25; S26"),
    ("Methadone for opioid use disorder", "Full agonist; authorized program", "S27"),
    ("Naltrexone", "7–14 days opioid-free first", "S30"),
    ("Highest overdose risk", "Just out of jail, hospital or detox", "S32"),
    ("Cocaine", "Blocks monoamine transporters and sodium channels", "S37"),
    ("Cocaine heart toxicity", "Sodium bicarbonate", "S38"),
    ("Stimulant agitation", "Benzodiazepine first", "S38; S40"),
    ("Amphetamine", "Reverses transporters, empties vesicles", "S39"),
    ("MDMA", "Heat, low sodium, serotonin syndrome", "S42"),
    ("Dronabinol", "Chemotherapy nausea, AIDS-related anorexia", "S45"),
    ("Cannabidiol", "Lennox-Gastaut, Dravet; liver tests", "S47; S48"),
    ("Psilocybin, LSD", "Serotonin 2A partial agonist; quiet room", "S49; S50"),
    ("PCP, ketamine", "NMDA block; nystagmus", "S51; S52"),
    ("Inhalants", "Arrhythmia, hypoxia", "S53"),
]

FIGURES = {
    MOR: [
        {"image": "P2L07_organs.png", "title": "One receptor, head to toe", "src": "S7; S9; S10; S18",
         "caption": "Schematic (illustrative): mu receptors sit in the brain, the spinal cord and peripheral tissues such as the gut. Pain relief and harm come from the same action.",
         "viz": {"type": "pathway", "title": "full opioid agonist effects", "chart": True, "h": 442, "point": "Constipation persists. Nausea may improve.",
                 "nodes": [node("mu", "Mu receptors\nswitched on", 10, 190, 230, "blue"), node("br", "Pain relief, sedation", 350, 10, 270, "sage"), node("lu", "Slow breathing", 350, 82, 270, "coral"), node("ey", "Pinpoint pupils", 350, 154, 270, "amber"), node("gut", "Constipation, nausea", 350, 226, 270, "amber"), node("bl", "Urinary retention", 350, 298, 270, "amber"), node("sk", "Itching", 350, 370, 270, "amber")],
                 "edges": [["mu", "br"], ["mu", "lu"], ["mu", "ey"], ["mu", "gut"], ["mu", "bl"], ["mu", "sk"]],
                 "drugs": [{"label": "Morphine", "at": "mu", "on": ["br", "lu", "ey", "gut", "bl", "sk"], "note": "Avoid in kidney impairment: metabolites accumulate. (S9; S10; S17)"}, {"label": "Morphine + a benzodiazepine", "at": "lu", "on": ["br", "lu"], "note": "The two depress breathing together. (S10; S18)"}],
                 "read": "Pick a drug and see every place it acts."}},
    ],
    PSY: [
        {"image": "P2L07_nmda.png", "title": "Two receptors, two very different trips", "src": "S34; S49; S50; S51; S52",
         "caption": "Schematic (illustrative): psychedelics partly activate the serotonin 2A receptor. Dissociatives block the NMDA channel, so glutamate cannot get its message through.",
         "viz": {"type": "pathway", "title": "serotonin 2A and NMDA", "h": 340, "point": "One switches a receptor on. The other plugs a channel.",
                 "nodes": [node("ser", "Serotonin", 60, 10, 130, "blue", "molecule"), node("glu", "Glutamate", 400, 10, 130, "blue", "molecule"), node("s2a", "Serotonin 2A\nreceptor", 60, 30, 150, "teal", "membrane"), node("nmda", "NMDA\nchannel", 400, 30, 150, "amber", "membrane"), node("per", "Altered\nperception", 60, 230, 150, "coral", "brain"), node("dis", "Dissociation,\nnystagmus", 400, 230, 150, "coral", "effect")],
                 "edges": [["ser", "s2a"], ["glu", "nmda"], ["s2a", "per"], ["nmda", "dis"]],
                 "drugs": [{"label": "Psilocybin or LSD", "at": "s2a", "act": "up", "more": ["s2a", "per"], "note": "Quiet room and support. (S49; S50)"}, {"label": "Ketamine or PCP", "at": "nmda", "off": ["nmda"], "more": ["dis"], "note": "Agitation may need sedation and monitoring. (S51; S52)"}],
                 "read": "Compare the two: which receptor, which patient?"}},
    ],
}
