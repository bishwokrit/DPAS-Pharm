"""Study-guide extras for Pharmacology 2 · L03 (teaser, summary, flows, cram sheet)."""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
from names_L03 import *  # noqa: F401,F403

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
