"""Study-guide extras for Pharmacology 2 · L03 (teaser, summary, flows, cram sheet)."""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
from names_L03 import *  # noqa: F401,F403
sys.path.insert(0, str(Path(__file__).parent.parent))
from authoring import node  # noqa: E402

TEASER = "Today: what calms, what stops breathing, and why combinations kill. Benzodiazepines vs. barbiturates, picking a sleep drug by its target, treating alcohol withdrawal safely, and matching three alcohol use disorder drugs to the right patient."

SUMMARY = [
    ("**Benzodiazepines** open the GABA-A channel more often; **barbiturates** hold it open longer and have a narrower safety margin. Neither treats pain.", "S5; S7; S52"),
    ("The danger is the **combination**: sedative plus opioid, alcohol or another sedative means airway obstruction and respiratory depression.", "S6; S50"),
    ("**Flumazenil** reverses only benzodiazepine-site drugs and can cause a seizure in a chronic user. **Taper** benzodiazepines; never stop suddenly after sustained use.", "S14; S15"),
    ("Chronic insomnia: **cognitive behavioral therapy first**. Then match the drug: ramelteon for onset, orexin antagonists for onset and maintenance, zolpidem short-term only. No diphenhydramine in older adults.", "S21; S23; S28; S29; S30"),
    ("**Severe intoxication** needs airway, breathing, glucose and warmth: there is no reversal drug. **Withdrawal** needs benzodiazepines plus thiamine, fluids and electrolytes; lorazepam or oxazepam in liver disease.", "S35; S38; S39; S40"),
    ("Alcohol use disorder: **naltrexone** (no opioids), **acamprosate** (check the kidneys), **disulfiram** (no alcohol at all, no metronidazole, informed patient).", "S43; S45; S47; S48"),
]

FLOWS = {
    SED: [("GABA-A inhibition", ["GABA binds the receptor", "Drug raises frequency or duration of opening", "Chloride enters", "Neuron quiets: anxiolysis → sedation → hypnosis"], "S3; S5")],
    BZD: [("Choosing a benzodiazepine", ["Name the job", "Match the half-life to it", "Check opioids, alcohol, sleep apnea, liver, age", "Lowest effective exposure, with a stop plan"], "S10; S12; S51")],
    FLU: [("Drowsy after a benzodiazepine", ["Support airway and breathing", "Chronic user, seizure disorder or mixed overdose? Avoid flumazenil", "Selected case: give it intravenously", "Watch for resedation"], "S13; S14")],
    ZBA: [("Zolpidem visit", ["Enough sleep time tonight?", "No alcohol or other depressants", "Ask about sleep-driving or sleep-eating", "Any episode: stop for good"], "S18")],
    OTH: [("Pick by target", ["Daily anxiety → buspirone, wait weeks", "Cannot fall asleep → ramelteon", "Cannot stay asleep → orexin antagonist", "Check the one “never”: MAO inhibitor, fluvoxamine, narcolepsy"], "S20; S21; S22; S23; S24")],
    INS: [("Insomnia visit", ["Which problem: onset, maintenance, early waking, timing?", "Look for causes", "Cognitive behavioral therapy", "Drug only if benefit outweighs risk"], "S28; S29")],
    ETH: [("Severe intoxication", ["Airway and ventilation", "Circulation", "Glucose", "Temperature, trauma check, and keep watching"], "S35")],
    WDR: [("Alcohol withdrawal", ["Assess airway, injuries, infection, other drugs", "Benzodiazepine: long-acting, or lorazepam/oxazepam in liver disease", "Thiamine, glucose, magnesium, potassium, fluids", "Seizure or delirium: escalate monitoring"], "S38; S39; S40")],
    AUD: [("Which drug?", ["On opioids? Not naltrexone", "Creatinine clearance ≤30? Not acamprosate", "Cannot avoid all alcohol, or takes metronidazole? Not disulfiram", "Match what is left to the goal"], "S43; S45; S47; S48")],
    SAF: [("Before you sign", ["Target", "Airway, falls, liver, kidney, pregnancy", "Other depressants", "Shortest time, lowest dose, stop date"], "S51")],
}

CRAM = [
    ("Benzodiazepines at GABA-A", "More frequent opening", "S5; S52"),
    ("Barbiturates at GABA-A", "Longer opening; high dose opens without GABA", "S5; S25"),
    ("Sedation and pain", "Sedatives are not analgesics", "S7"),
    ("Midazolam", "Procedures: sedation and amnesia", "S11"),
    ("Benzodiazepine dependence", "Within days to weeks; taper", "S10; S15"),
    ("Flumazenil reverses", "Benzodiazepine-site drugs only", "S14"),
    ("Flumazenil danger", "Seizure in chronic use or mixed overdose", "S14"),
    ("Zolpidem", "Complex sleep behaviors: stop, never rechallenge", "S18"),
    ("Barbiturate overdose", "Supportive; no antidote", "S26"),
    ("Barbiturates and other drugs", "Potent enzyme induction", "S26"),
    ("Buspirone", "5-HT1A partial agonist; weeks; no MAO inhibitor", "S19; S20"),
    ("Buspirone cannot", "Treat benzodiazepine withdrawal or seizures", "S20"),
    ("Ramelteon", "Sleep onset; no fluvoxamine", "S21; S22"),
    ("Tasimelteon", "Non-24-hour sleep-wake disorder", "S21"),
    ("Suvorexant group", "Orexin block; not in narcolepsy", "S23; S24"),
    ("Chronic insomnia first-line", "Cognitive behavioral therapy", "S28"),
    ("Diphenhydramine, doxylamine", "Tolerance, dry, retention, confusion", "S30"),
    ("Ethanol elimination", "About zero-order, >90% liver", "S33"),
    ("Ethanol → acetaldehyde", "Alcohol dehydrogenase", "S34"),
    ("Acetaldehyde → acetate", "Aldehyde dehydrogenase; disulfiram blocks", "S34"),
    ("Severe intoxication", "Airway, breathing, glucose, warmth; no antidote", "S35"),
    ("Withdrawal, early", "Tremor, sweating, anxiety, nausea", "S37"),
    ("Withdrawal delirium", "Disoriented, unstable: emergency", "S37"),
    ("Withdrawal treatment", "Benzodiazepine + supportive care", "S38; S40"),
    ("Withdrawal with liver disease", "Lorazepam or oxazepam", "S39"),
    ("Thiamine and glucose", "Give thiamine; never delay urgent glucose", "S40"),
    ("Naltrexone", "Opioid-free 7–10 days; liver", "S43"),
    ("Acamprosate", "Kidneys: not at CrCl ≤30", "S45"),
    ("Disulfiram", "No alcohol for 14 days after; no metronidazole", "S47"),
    ("Sedative + opioid", "Respiratory depression, death", "S50"),
]

# Diagrams for the parts whose slides have no picture (drawn on their anatomy in work/scenes_p2.py).
FIGURES = {
    BZD: [
        {"image": "P2L03_bzd.png", "title": "Which benzodiazepine will build up?", "src": "S12; S39; p. 402; p. 403",
         "caption": "Schematic (illustrative): most benzodiazepines are first oxidized by the liver, and some of the products are still active and long lasting. Lorazepam and oxazepam skip that step and go straight to an inactive form that leaves in the urine.",
         "viz": {"type": "pathway", "title": "two routes out of the body", "h": 270, "point": "Skipping the oxidation step is why lorazepam and oxazepam are the choice when the liver is weak.",
                 "nodes": [node("in", "Drug\nin blood", 10, 30, 120, "blue", "molecule"), node("ox", "Liver\noxidation", 170, 30, 130, "amber", "enzyme"), node("act", "Active\nmetabolites", 340, 30, 140, "coral", "molecule"),
                           node("conj", "Inactive\nglucuronide", 340, 180, 140, "teal", "molecule"), node("out", "Leaves\nin urine", 510, 180, 120, "sage", "effect")],
                 "edges": [["in", "ox"], ["ox", "act"], ["act", "conj"], ["in", "conj"], ["conj", "out"]],
                 "drugs": [{"label": "Diazepam, chlordiazepoxide", "at": "ox", "on": ["act", "conj", "out"], "note": "Oxidized to active metabolites that last longer than the drug, so repeated doses accumulate. Useful when a smooth, long effect is the goal. (S39; p. 402; p. 403)"},
                           {"label": "Lorazepam, oxazepam", "at": "conj", "on": ["conj", "out"], "note": "Converted directly to an inactive glucuronide: less reliance on oxidative liver metabolism. (S39; p. 403)"}],
                 "read": "Pick a drug and follow its route."}},
    ],
    FLU: [
        {"image": "P2L03_dep.png", "title": "Two ways to set off withdrawal", "src": "S14; S15",
         "caption": "Schematic (illustrative): sustained use can lead to physical dependence, even at prescribed doses. Take the drug away suddenly, or block its site with flumazenil, and withdrawal can follow.",
         "viz": {"type": "pathway", "title": "dependence and withdrawal", "h": 270, "point": "Dependence is not addiction. It only means the drug must be lowered step by step.",
                 "nodes": [node("use", "Sustained\nuse", 10, 30, 130, "blue", "pill"), node("dep", "Physical\ndependence", 180, 30, 140, "amber", "brain"), node("early", "Anxiety, insomnia,\ntremor", 370, 30, 180, "coral", "effect"),
                           node("sev", "Seizures,\ndelirium", 370, 180, 180, "coral", "effect")],
                 "edges": [["use", "dep"], ["dep", "early"], ["early", "sev"]],
                 "drugs": [{"label": "Benzodiazepine stopped suddenly", "at": "dep", "on": ["early", "sev"], "note": "Anxiety, insomnia and tremor, then possibly perceptual disturbance, seizures or delirium. Shorter half-life and higher exposure raise the risk. (S15)"},
                           {"label": "Flumazenil in a chronic user", "at": "dep", "on": ["early", "sev"], "note": "Blocks the site at once: withdrawal and seizures can follow. Also avoid it with a seizure disorder or a mixed proconvulsant overdose. (S14)"},
                           {"label": "Individualized benzodiazepine taper", "at": "dep>early", "less": ["early", "sev"], "note": "The safe way out after sustained use. (S15)"}],
                 "read": "Choose how the drug is taken away."}},
    ],
    ZBA: [
        {"image": "P2L03_hypbarb.png", "title": "Sleep aid or barbiturate: what else is at risk?", "src": "S17; S18; S25; S26",
         "caption": "Schematic (illustrative): both groups act at the GABA-A receptor. Zolpidem mostly affects sleep and memory. Phenobarbital can also stop breathing, drop the pressure and speed up liver enzymes.",
         "viz": {"type": "pathway", "title": "zolpidem and phenobarbital", "h": 330, "point": "Both work at the GABA-A receptor. Compare how much of the body each one puts at risk.",
                 "nodes": [node("rec", "GABA-A\nreceptor", 10, 120, 130, "teal", "receptor"), node("sl", "Sleep", 220, 20, 160, "blue", "brain"), node("cx", "Amnesia, complex\nsleep behaviors", 440, 20, 180, "amber", "effect"),
                           node("br", "Breathing,\nblood pressure", 220, 135, 160, "deep", "lungs"), node("enz", "Liver enzyme\ninduction", 220, 250, 160, "amber", "enzyme"), node("oth", "Other drug\nexposure", 440, 250, 180, "sage", "molecule")],
                 "edges": [["rec", "sl"], ["sl", "cx"], ["rec", "br"], ["enz", "oth"]],
                 "drugs": [{"label": "Zolpidem", "at": "rec", "act": "up", "on": ["sl", "cx"], "note": "Short-term insomnia treatment. Stop for good after any complex sleep behavior. (S17; S18)"},
                           {"label": "Phenobarbital", "at": "rec", "act": "up", "on": ["sl", "enz"], "less": ["br"], "note": "Respiratory depression, hypotension and coma. Flumazenil does not reverse it. (S25; S26)"}],
                 "read": "Pick a drug and see what it reaches."}},
    ],
    INS: [
        {"image": "P2L03_insomnia.png", "title": "Match the sleep problem to the drug", "src": "S28; S29; S30",
         "caption": "Schematic (illustrative): cognitive behavioral therapy comes first for chronic insomnia. If a drug is still needed, the kind of sleep problem picks it.",
         "viz": {"type": "pathway", "title": "insomnia plan", "chart": True, "h": 320, "point": "Trouble falling asleep and trouble staying asleep are two different prescriptions.",
                 "nodes": [node("on", "Cannot fall\nasleep", 10, 20, 190, "teal"), node("on2", "Shorter-acting\nhypnotic, ramelteon", 330, 20, 220, "teal"), node("mt", "Wakes during\nthe night", 10, 125, 190, "blue"),
                           node("mt2", "Longer duration\nor orexin blocker", 330, 125, 220, "blue"), node("hr", "Older, falls,\nsleep apnea", 10, 230, 190, "coral"), node("hr2", "Therapy without\na drug first", 330, 230, 220, "coral")],
                 "edges": [["on", "on2"], ["mt", "mt2"], ["hr", "hr2"]],
                 "drugs": [{"label": "Ramelteon", "at": "on2", "on": ["on", "on2"], "note": "Sleep onset, with little abuse liability. (S22; S29)"},
                           {"label": "Suvorexant", "at": "mt2", "on": ["mt", "mt2"], "note": "A selected orexin antagonist can help with sleep onset or maintenance. (S23; S29)"},
                           {"label": "Cognitive behavioral therapy", "at": "hr2", "on": ["hr", "hr2"], "note": "First-line for chronic insomnia in everyone, and the priority when falls, breathing or cognition are a concern. (S28; S29)"},
                           {"label": "Diphenhydramine", "at": "hr", "on": ["hr"], "note": "The one to avoid here: confusion, falls, retention and next-day impairment in older adults. (S30)"}],
                 "read": "Pick a treatment and see which problem it fits."}},
    ],
    SAF: [
        {"image": "P2L03_combo.png", "title": "One is sedation. Two can stop breathing.", "src": "S6; S50; S51",
         "caption": "Schematic (illustrative): sedatives, opioids and alcohol all depress the brain. Together they obstruct the airway and slow breathing far more than any one alone.",
         "viz": {"type": "pathway", "title": "stacking depressants", "h": 270, "point": "Ask what else depresses the brain before you sign: alcohol, opioids, antihistamines, cannabis.",
                 "nodes": [node("sed", "Sedative", 10, 100, 120, "blue", "pill"), node("br", "Alertness", 190, 100, 130, "deep", "brain"), node("aw", "Open\nairway", 380, 20, 130, "teal", "lungs"), node("lu", "Breathing", 380, 180, 130, "teal", "lungs")],
                 "edges": [["sed", "br"], ["br", "aw"], ["br", "lu"]],
                 "drugs": [{"label": "Benzodiazepine alone", "at": "br", "less": ["br"], "note": "Sedation, falls, next-day impairment. Severe respiratory depression is still possible. (S6; S10; S12)"},
                           {"label": "Benzodiazepine + opioid", "at": "br", "off": ["br"], "less": ["aw", "lu"], "note": "Profound sedation, airway obstruction, respiratory depression, overdose death. (S50)"},
                           {"label": "Benzodiazepine + ethanol", "at": "br", "off": ["br"], "less": ["lu"], "note": "Unpredictable impairment, falls and trauma, aspiration, respiratory depression. (S50)"}],
                 "read": "Stack the depressants and watch the airway."}},
    ],
}
