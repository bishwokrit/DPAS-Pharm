"""Textbook additions for Pharmacology 2 · L05: Katzung 16e, Ch. 21 (pp. 385–398) and Ch. 24 (pp. 428–463).
Kept to what sharpens the slides or changes a prescribing decision."""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
from names_L05 import *  # noqa: F401,F403

ADD = {
    EXC: {
        "definitions": [("**Classification of seizures, by sight:** absence lasts under 10 seconds with no confusion after. Tonic-clonic lasts under 3 minutes, then a postictal period.", "p. 429")],
        "how": [("**Blood-brain barrier:** only small or lipid-soluble molecules, or those with a transporter, get into the brain.", "p. 386")],
        "clinical": [
            ("**Treatment of epilepsy:** one drug is preferred. The right drug controls seizures in about two-thirds of patients. Failing two good trials means pharmacoresistant.", "p. 429"),
            ("**Myoclonic seizures:** valproate is first choice. **Absence plus tonic-clonic:** valproate again.", "p. 448; p. 449"),
        ],
    },
    NAC: {
        "adverse": [("**Carbamazepine and the skin:** Stevens-Johnson risk is much higher with the HLA-B*1502 allele. Test patients of Asian ancestry before starting.", "p. 436")],
        "pk": [("**Phenytoin therapeutic level:** 10–20 mcg/mL. Near the top, raise the dose by no more than 25–30 mg a day.", "p. 438"),
               ("Phenytoin is about 90% bound to albumin. In liver disease or nephrotic syndrome, a normal total level can still be toxic.", "p. 437")],
        "pearls": [("**Eslicarbazepine** acetate becomes the same active drug as oxcarbazepine. Lower the dose in kidney disease.", "p. 436")],
    },
    SVC: {
        "indications": [("**Gabapentin and pregabalin:** may aggravate absence and myoclonic seizures. Pregabalin is also approved for fibromyalgia.", "p. 439")],
        "pearls": [("**Brivaracetam** may help a patient whose mood suffered on levetiracetam. Do not combine them: same target.", "p. 443"),
                   ("**Ethosuximide** can be used alone only when absence is the only seizure type.", "p. 448")],
    },
    BRD: {
        "adverse": [("Valproate liver toxicity: greatest risk under age 2 and with several drugs; most deaths came within 4 months. Contraindicated in urea-cycle defects.", "p. 447")],
        "pk": [("Lamotrigine starts at 25 mg a day. With valproate on board, start at 12.5–25 mg every other day.", "p. 442")],
        "pearls": [("**Zonisamide** resembles topiramate: once a day, with weight loss, kidney stones and rash.", "p. 448")],
    },
    GAB: {
        "indications": [("**Phenobarbital** remains a first-line treatment for seizures in newborns.", "p. 444"),
                        ("**Primidone** becomes phenobarbital in the body. Its main use now is essential tremor.", "p. 444")],
        "pk": [("Perampanel’s half-life is 70–110 hours: once a day, and change the dose no faster than every 2 weeks.", "p. 443")],
        "pearls": [("**Clobazam** is approved for Lennox-Gastaut syndrome. Cannabidiol raises its active metabolite: lower the dose if the patient is too sleepy.", "p. 449; p. 450")],
    },
    PRG: {
        "clinical": [
            ("**Teratogenicity:** lamotrigine and levetiracetam carry the lowest known risk. Avoid valproate, phenobarbital and topiramate if possible.", "p. 456"),
            ("**Breastfeeding** should generally not be discouraged on antiseizure drugs.", "p. 457"),
            ("**Suicidality:** people with epilepsy have a higher suicide risk than others. Ask about depression routinely.", "p. 457"),
            ("**Therapeutic drug monitoring** helps after a formulation change, a breakthrough seizure, a new interacting drug, in pregnancy, or to check adherence.", "p. 454"),
        ],
        "traps": [("**Withdrawal** is slow: 1 to 3 months or longer. Barbiturates and benzodiazepines rebound the most.", "p. 457")],
    },
    STA: {
        "indications": [("Treat a tonic-clonic seizure as status epilepticus at 5 minutes, not 30.", "p. 455"),
                        ("**Seizure clusters** at home: diazepam rectal gel, or midazolam or diazepam nasal spray.", "p. 456")],
        "pk": [("Diazepam leaves the brain quickly for body fat. Lorazepam stays effective longer.", "p. 455")],
        "pearls": [("The three step-3 drugs work equally well, stopping the seizure in about half of patients.", "p. 455; p. 456")],
    },
}

COMPARISONS = {
    GAB: [{"title": "Textbook-only seizure drugs, one line each", "columns": ["Drug", "Where it fits", "The danger"],
           "rows": [["Tiagabine", "Add-on for focal seizures (blocks GABA reuptake)", "Can cause nonconvulsive status epilepticus"], ["Vigabatrin", "Infantile spasms; refractory focal seizures", "Permanent visual field loss"], ["Felbamate", "Refractory seizures only", "Aplastic anemia, liver failure"],
                    ["Cenobamate", "Focal seizures", "DRESS rash if started fast"], ["Rufinamide", "Lennox-Gastaut (atonic seizures)", "Sleepiness, vomiting"], ["Cannabidiol", "Dravet, Lennox-Gastaut, tuberous sclerosis", "Liver tests, worse with valproate"],
                    ["Stiripentol", "Dravet, added to clobazam", "Raises other drug levels"], ["Fenfluramine", "Dravet, Lennox-Gastaut", "Withdrawn once for valvular heart disease"], ["Ganaxolone", "CDKL5 deficiency disorder", "Sedation"], ["Acetazolamide", "Seizures around menstruation", "Tolerance within weeks"]],
           "src": "p. 440; p. 441; p. 445; p. 450; p. 451; p. 452; p. 453; p. 454"}],
}

DISCREPANCIES = [
    ("**Lacosamide’s mechanism:** the slides say slow inactivation. The textbook says newer studies point to slow binding of the fast-inactivated state. Answer with the slides.", "S14; p. 436"),
    ("**Gabapentin’s mechanism:** the slides link alpha-2-delta binding to less transmitter release. The textbook adds that calcium current itself changes little. Both agree it is not a GABA drug.", "S18; p. 439"),
    ("**Valproate level:** the text says 50–100 mcg/mL and its own table says 40–100. The slides give no number.", "p. 446; p. 455"),
]

CRAM = [
    ("Phenytoin level", "10–20 mcg/mL", "p. 438"),
    ("Carbamazepine gene test", "HLA-B*1502, Asian ancestry", "p. 436"),
    ("Status epilepticus starts at", "5 minutes", "p. 455"),
    ("Safest in pregnancy", "Lamotrigine, levetiracetam", "p. 456"),
    ("Vigabatrin", "Permanent visual field loss", "p. 452"),
    ("Felbamate", "Aplastic anemia, liver failure", "p. 445"),
]

V, M = "vignette", "mechanism"
QUESTIONS = [
    dict(topic=NAC, kind=V, stem="A 30-year-old of Thai ancestry is about to start carbamazepine. What should be done first?", correct="Test for the HLA-B*1502 allele",
         why_correct="The allele greatly raises Stevens-Johnson risk (p. 436).",
         distractors=[("Test for the CYP2D6 genotype", "Not the skin risk (p. 436)."), ("Order an electroencephalogram", "Does not predict the rash."), ("Measure serum bicarbonate", "That is topiramate (S29)."), ("Start prednisone for prevention", "Not taught (p. 436).")], src="S13; S34; p. 436"),
    dict(topic=NAC, kind=M, stem="A man with nephrotic syndrome is ataxic on phenytoin, but his total level is normal. Why?", correct="Low albumin leaves more drug free",
         why_correct="About 90% is albumin-bound; only free drug acts (S33; p. 437).",
         distractors=[("Low albumin blocks its absorption", "Not the mechanism (p. 437)."), ("His kidneys activate the drug", "It is inactivated in the liver (p. 437)."), ("The lab measured the wrong drug", "No reason to think so."), ("Protein loss speeds its breakdown", "It would not cause toxicity (p. 437).")], src="S33; p. 437"),
    dict(topic=PRG, kind=V, stem="A woman planning pregnancy asks which seizure drugs carry the lowest known fetal risk. Which pair is best?", correct="Lamotrigine and levetiracetam",
         why_correct="Lowest risk of major malformations and safer for cognition (p. 456).",
         distractors=[("Valproate and topiramate", "Both are avoided if possible (p. 456)."), ("Phenobarbital and valproate", "Both are avoided if possible (p. 456)."), ("Topiramate and phenobarbital", "Both are avoided if possible (p. 456)."), ("Valproate and levetiracetam", "Valproate has the highest risk (S35).")], src="S35; p. 456"),
    dict(topic=STA, kind=M, stem="Diazepam and lorazepam reach the brain about equally fast. Why does lorazepam’s effect last longer?", correct="It moves into body fat more slowly",
         why_correct="Diazepam redistributes quickly out of the brain (p. 455).",
         distractors=[("It blocks a different receptor", "Same receptor (S39)."), ("It turns into phenobarbital", "That is primidone (p. 444)."), ("It is cleared by the kidneys", "Not the reason (p. 455)."), ("It is given in a larger volume", "Not the reason (p. 455).")], src="S39; p. 455"),
    dict(topic=GAB, kind=V, stem="An adult on vigabatrin bumps into door frames but sees clearly straight ahead. What has likely happened?", correct="Permanent loss of side vision",
         why_correct="Vigabatrin can cause irreversible visual field constriction (p. 452).",
         distractors=[("Temporary double vision", "Typical of sodium-channel drugs (S13)."), ("Acute glaucoma with eye pain", "That is topiramate (S29)."), ("Sleepiness that will soon pass", "Does not explain it (p. 452)."), ("Nystagmus from a high level", "That is phenytoin (S33).")], src="p. 452"),
]

DEEPER = {
    EXC: (24, 429, 432, "Seizure types and where each drug acts"),
    NAC: (24, 433, 438, "Carbamazepine and phenytoin, level by level"),
    BRD: (24, 441, 448, "Lamotrigine, valproate and topiramate in detail"),
    PRG: (24, 456, 457, "Pregnancy, breastfeeding, suicidality and stopping treatment"),
    STA: (24, 455, 456, "Status epilepticus and seizure clusters"),
}

_B = "Beyond PA scope: "
READING_SKIP = [
    {"heading": "CELLULAR ORGANIZATION OF THE BRAIN", "reason": _B + "brain wiring with no prescribing decision attached; the excitatory and inhibitory balance is taught from slide 5"},
    {"heading": "MEPHENYTOIN, ETHOTOIN, & PHENACEMIDE", "reason": _B + "older phenytoin relatives that are rarely or no longer used"},
    {"heading": "TRIMETHADIONE", "reason": _B + "an outdated absence drug replaced by ethosuximide"},
    {"heading": "GENERIC NAME AVAILABLE AS", "reason": "a table of brand names read as a heading, not a section"},
]
