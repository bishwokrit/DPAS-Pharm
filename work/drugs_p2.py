"""Drug cards added by Pharmacology 2. drugs.py loads this only when the Pharmacology 2 site is being built, so last
semester's archive keeps exactly the cards it had. Same fields and rules as drugs.py; lecture sources read "P2 L01 S12".

card(...)  a new drug, or more facts for a card that already exists (matched by name or alias). `period` files it under that
           Pharmacology 2 period; facts already on the card stay."""
import re

CARDS = []


def card(period, name, cls, cls_src, tags, secs, aliases=()):
    CARDS.append(dict(period=period, name=name, cls=cls, cls_src=cls_src, tags=list(tags), secs=secs, aliases=list(aliases)))


def S(*n):
    """S(8, 9) -> 'P2 L01 S8; S9' for the lecture being written (LEC)."""
    return f"P2 {LEC} " + "; ".join(f"S{x}" for x in n)


def merge(drugs, sections):
    """Add every card to the library (drugs = the DRUGS list, changed in place)."""
    by = {}
    for d in drugs:
        for n in [d["name"], *d["aliases"]]:
            by.setdefault(n.lower(), d)
    for c in CARDS:
        facts = [{"text": t, "src": s, "tb": not re.search(r"\bL\d\d|\bSG\b", s), "sec": k} for k, _ in sections for t, s in c["secs"].get(k, [])]
        d = by.get(c["name"].lower())
        if d:
            d["facts"] = facts + d["facts"]
            d["cls"], d["cls_src"] = c["cls"], c["cls_src"]
            d["tags"] = list(dict.fromkeys(c["tags"] + d["tags"]))
            d["aliases"] = list(dict.fromkeys(d["aliases"] + c["aliases"]))
            d.setdefault("period", c["period"])
        else:
            d = {"name": c["name"], "cls": c["cls"], "tags": c["tags"], "aliases": c["aliases"], "unit": 0, "period": c["period"],
                 "facts": facts, "cls_src": c["cls_src"]}
            drugs.append(d)
        for n in [d["name"], *d["aliases"]]:
            by.setdefault(n.lower(), d)
    for names, texts, src in reversed(BOXED):  # reversed: each goes to the front, so the table below reads in order
        for n in names:
            d = by[n.lower()]  # a name without a card is a mistake: stop the build
            tb = "P2 L" not in src and all(f["tb"] for f in d["facts"])  # a textbook-only drug stays behind the textbook switch
            d["facts"][:0] = [{"text": ("Boxed warning " if t[0] == "(" else "Boxed warning: ") + t, "src": src, "tb": tb, "sec": "ae"} for t in texts]
            d["tags"] = list(dict.fromkeys([*d["tags"], "Boxed warning"]))
    for d in drugs:  # last semester's cards name their boxed warnings in the text: give them the tag, so the filter finds them all
        if d["name"] != "Methimazole" and any(re.search(r"\bBoxed\b|boxed warning|\(boxed\)", f["text"]) for f in d["facts"]):
            d["tags"] = list(dict.fromkeys([*d["tags"], "Boxed warning"]))


BOXED = []


def boxed(names, *texts, lec="", label=False):
    """Boxed warnings for cards that already exist, from the course's student drug study guide (each one checked against
    the FDA label: see the review notes in the private repo). `lec`: the lectures that teach the drug. `label`: some or all of
    the wording comes from the FDA label itself (owner's decision); with no `lec`, the guide does not mark the drug at all."""
    BOXED.append((names, texts, "; ".join([f"P2 {x} drug guide" for x in lec.split()] + ["FDA label"] * label)))


# ================================================================ Period 1 · L01: Pulmonary
LEC = "L01"

# ---- inhaled bronchodilators
_B2_IX = [("Nonselective beta receptor antagonists oppose the effect; other sympathomimetics add toxicity.", S(9, 11))]
_SABA = {"moa": [("Activates beta-2 receptors → ↑ cAMP → airway smooth muscle relaxes.", S(8))],
         "ind": [("Rapid relief of acute bronchoconstriction.", S(8))],
         "ae": [("Tremor, tachycardia, palpitations, and hypokalemia at high exposure.", S(9))],
         "ix": _B2_IX}
card(1, "Albuterol", "Short-acting beta-2 agonist (SABA)", S(8), ["Asthma", "COPD", "Rescue", "Inhaled"], {**_SABA,
     "pt": [("Frequent need signals poor control.", S(9)),
            ("Peaks within 15 minutes, lasts 3–4 hours. A nebulizer works no better than a metered-dose inhaler.", "p. 368")],
     "extra": [("Home action plan for a severe attack: up to four puffs every 20 minutes over 1 hour.", "p. 376")]})
card(1, "Levalbuterol", "Short-acting beta-2 agonist (SABA)", S(8), ["Asthma", "COPD", "Rescue", "Inhaled"], {**_SABA,
     "pt": [("Not generally superior to racemic albuterol.", S(9)), ("Frequent need signals poor control.", S(9))]})
_LABA_CONTRA = [("Asthma without an inhaled corticosteroid: LABA monotherapy increases asthma-related death risk.", S(11, 7))]


def _laba(pt, use="Maintenance bronchodilation in asthma (with an ICS) or COPD."):
    return {"moa": [("Prolonged beta-2 receptor-mediated bronchodilation.", S(10))],
            "ind": [(use, S(10, 11))],
            "contra": _LABA_CONTRA, "ae": [("Tremor, tachycardia, palpitations, hypokalemia.", S(11))], "ix": _B2_IX, "pt": pt}


_LABA = "Long-acting beta-2 agonist (LABA)"
card(1, "Salmeterol", _LABA, S(10), ["Asthma", "COPD", "Maintenance", "Inhaled"], {
     **_laba([("Lasts 12 hours or more.", "p. 368")]),
     "ix": [*_B2_IX, ("Nirmatrelvir/ritonavir may raise salmeterol levels: do not use together.", "p. 368")]})
card(1, "Formoterol", _LABA, S(10), ["Asthma", "COPD", "Maintenance", "Inhaled"], _laba([
     ("Rapid onset, so ICS-formoterol can be used for maintenance and/or relief (MART/SMART).", S(11, 29))]))
card(1, "Arformoterol", _LABA, S(10), ["COPD", "Maintenance", "Inhaled"], _laba([("Used in COPD, by nebulizer.", "p. 380")], "Maintenance bronchodilation in COPD."))
card(1, "Olodaterol", _LABA, S(10), ["COPD", "Maintenance", "Inhaled"], _laba([("Once daily; approved only for COPD.", "p. 368")], "Maintenance bronchodilation in COPD."))
card(1, "Vilanterol", _LABA, S(10), ["Asthma", "COPD", "Maintenance", "Inhaled"], _laba([("Once daily; available only in combination inhalers.", "p. 368")]))
card(1, "Ipratropium", "Short-acting muscarinic antagonist (SAMA)", S(16), ["COPD", "Asthma", "Anticholinergic", "Inhaled"], {
     "moa": [("Blocks airway muscarinic receptors and reduces vagal bronchoconstriction.", S(16))],
     "ind": [("COPD symptom relief; add-on in acute severe asthma.", S(16))],
     "ae": [("Dry mouth, urinary retention, blurred vision if sprayed into the eyes.", S(17))],
     "ix": [("Other antimuscarinic medications add effects.", S(17)), ("Do not combine with a long-acting inhaled antimuscarinic: side effects add up.", "p. 372")],
     "pt": [("Not a substitute for inhaled corticosteroid treatment in asthma.", S(17))]})
_LAMA_C = "Long-acting muscarinic antagonist (LAMA)"


def _lama(pt, ind=None):
    return {"moa": [("Prolonged blockade of airway muscarinic receptors.", S(18))],
            "ind": ind or [("Maintenance bronchodilation in COPD.", S(18))],
            "ae": [("Dry mouth, constipation, urinary retention, and glaucoma symptoms if it reaches the eyes.", S(19))],
            "ix": [("Other antimuscarinic medications add effects.", S(19))],
            "pt": [("Maintenance therapy can reduce future exacerbations; it is not treatment of an active one.", S(19)), *pt]}


card(1, "Tiotropium", _LAMA_C, S(18), ["COPD", "Asthma", "Anticholinergic", "Maintenance", "Inhaled"], _lama(
     [("Lasts 24 hours: once daily.", "p. 371")], [("Maintenance bronchodilation in COPD; add-on in selected asthma.", S(18))]))
card(1, "Umeclidinium", _LAMA_C, S(18), ["COPD", "Anticholinergic", "Maintenance", "Inhaled"], _lama([("Lasts 24 hours: once daily.", "p. 371")]))
card(1, "Aclidinium", _LAMA_C, S(18), ["COPD", "Anticholinergic", "Maintenance", "Inhaled"], _lama([("Lasts 12 hours: twice daily.", "p. 371")]))
card(1, "Glycopyrrolate", _LAMA_C, S(18), ["COPD", "Anticholinergic", "Maintenance", "Inhaled"], _lama([]))

# ---- corticosteroids


def _ics(pt=()):
    return {"moa": [("Alters inflammatory gene transcription; reduces airway inflammation and hyperresponsiveness.", S(12))],
            "ind": [("Maintenance anti-inflammatory treatment in asthma, and selected COPD patients.", S(12))],
            "ae": [("Oropharyngeal candidiasis, dysphonia; systemic effects with dose; pneumonia risk in COPD.", S(13))],
            "ix": [("Strong metabolism inhibitors may increase systemic exposure.", S(13))],
            "pt": [("Rinse, gargle, and spit after each dose; use a spacer when appropriate.", S(13)),
                   ("Does not directly relax airway smooth muscle: a controller, not a rescue drug.", S(13)), *pt]}


_ICS = "Inhaled corticosteroid (ICS)"
_ICS_T = ["Asthma", "COPD", "Steroid", "Inhaled", "Maintenance"]
card(1, "Budesonide", "Corticosteroid (inhaled for asthma/COPD; oral for IBD)", "P2 L01 S12; L06 S18", _ICS_T,
     _ics([("Combined with formoterol it can be used for maintenance and/or relief.", S(29))]))
for _n in ("Fluticasone", "Beclomethasone", "Mometasone"):
    card(1, _n, _ICS, S(12), _ICS_T, _ics())
card(1, "Prednisone", "Corticosteroid (systemic glucocorticoid)", "P2 L01 S14; L04 S19", ["Asthma", "COPD", "Steroid"], {
     "moa": [("Broadly suppresses inflammatory and immune gene expression.", S(14))],
     "ind": [("Moderate or severe asthma or COPD exacerbations; selected severe disease.", S(14)),
             ("Severe exacerbation: 30–60 mg a day by mouth; most patients can stop in 5–10 days.", "p. 372")],
     "ae": [("Hyperglycemia, mood and sleep effects, infection, hypertension, bone loss with repeated exposure.", S(15))],
     "ix": [("Caution with other immunosuppressants, NSAIDs, and live vaccines.", S(15))],
     "pt": [("Use the shortest effective exposure for exacerbations; repeated courses signal the need to reassess maintenance therapy.", S(15)),
            ("Moving from chronic oral to inhaled steroid: taper slowly to avoid adrenal insufficiency.", "p. 372")]},
     aliases=["Prednisolone"])

# ---- oral airway drugs


def _ltra(pt, ix, ae):
    return {"moa": [("Blocks cysteinyl leukotriene receptors; reduces bronchoconstriction, edema, and mucus signaling.", S(20))],
            "ind": [("Alternative or add-on asthma maintenance; exercise- and aspirin-related applications.", S(20))], "ae": ae, "ix": ix,
            "pt": [("Less effective than inhaled corticosteroids for most persistent asthma.", S(21)), *pt]}


card(1, "Montelukast", "Leukotriene receptor antagonist", S(20), ["Asthma", "Leukotriene", "Oral"], _ltra(
     [("Discontinue for new neuropsychiatric symptoms.", S(21)), ("Once daily; approved from 12 months of age; no liver monitoring.", "p. 373; p. 374")],
     [], [("Serious neuropsychiatric effects; headache.", S(21))]))
card(1, "Zafirlukast", "Leukotriene receptor antagonist", S(20), ["Asthma", "Leukotriene", "Oral"], _ltra(
     [], [("Metabolism interactions; do a warfarin interaction review.", S(21))], [("Headache; liver effects vary.", S(21))]))
card(1, "Zileuton", "5-lipoxygenase inhibitor", S(22), ["Asthma", "Leukotriene", "Hepatotoxic", "Oral"], {
     "moa": [("Inhibits 5-lipoxygenase and reduces leukotriene synthesis.", S(22))],
     "ind": [("Alternative maintenance therapy in asthma.", S(22))],
     "contra": [("Active liver disease or persistent ALT ≥3× normal.", S(23))],
     "ae": [("Liver injury, dyspepsia, headache.", S(23))],
     "ix": [("Raises theophylline or warfarin exposure through metabolism interactions.", S(23))],
     "pt": [("Monitor liver enzymes.", S(23))]})
card(1, "Roflumilast", "Phosphodiesterase-4 (PDE-4) inhibitor", S(24), ["COPD", "Oral", "Mood"], {
     "moa": [("Raises cAMP in inflammatory cells and reduces inflammation.", S(24))],
     "ind": [("Reduce exacerbations in selected severe COPD with chronic bronchitis.", S(24))],
     "contra": [("Moderate or severe hepatic impairment.", S(25))],
     "ae": [("Diarrhea, weight loss, insomnia, mood or suicidal symptoms.", S(25))],
     "ix": [("Strong enzyme inducers reduce exposure; inhibitors increase exposure.", S(25))],
     "pt": [("Monitor weight and neuropsychiatric symptoms; it is not a direct bronchodilator.", S(25))]})
card(1, "Theophylline", "Methylxanthine bronchodilator", S(26), ["Asthma", "Narrow TI", "Oral"], {
     "moa": [("Inhibits phosphodiesterases and antagonizes adenosine receptors.", S(26))],
     "ind": [("Limited adjunctive bronchodilation.", S(26))],
     "ae": [("Nausea, tremor, insomnia, arrhythmia, seizure.", S(27))],
     "ix": [("Many enzyme inhibitors or inducers change its level; tobacco smoke increases clearance.", S(27)), ("Zileuton raises its exposure.", S(23))],
     "pt": [("Narrow therapeutic range: concentration monitoring and interaction review are essential.", S(27)),
            ("If a smoker quits, clearance falls and the level can rise.", S(27))],
     "extra": [("Oral, or intravenous as aminophylline.", S(26))]}, aliases=["Aminophylline"])

# ---- severe-asthma biologics
_FEW = [("Few major pharmacokinetic interactions.", S(34, 36, 38, 40))]
card(1, "Omalizumab", "Biologic · IgE-targeted monoclonal antibody", S(33), ["Asthma", "Biologic", "Anaphylaxis"], {
     "moa": [("Binds free IgE and reduces high-affinity receptor signaling.", S(33))], "ind": [("Selected allergic asthma.", S(33))],
     "ae": [("Anaphylaxis, injection reactions, headache.", S(34))], "ix": _FEW,
     "pt": [("Confirm eligibility; initiate in a healthcare setting.", S(34)), ("Every 2–4 weeks, dosed by IgE level and body weight.", "p. 374")]})


def _il5(target, ae, extra=()):
    return {"moa": [(target, S(35, 36))], "ind": [("Selected eosinophilic asthma.", S(35))], "ae": ae, "ix": _FEW, "pt": list(extra)}


_IL5AE = [("Injection reactions, hypersensitivity, headache.", S(36))]
card(1, "Mepolizumab", "Biologic · interleukin-5 antibody (ligand)", S(35, 36), ["Asthma", "Biologic", "Eosinophilic"], _il5(
     "Binds the IL-5 ligand and reduces eosinophilic inflammation.", _IL5AE,
     [("Linked to herpes zoster: consider the varicella-zoster vaccine 4 weeks before starting at age 50 or older.", "p. 378")]))
card(1, "Reslizumab", "Biologic · interleukin-5 antibody (ligand)", S(35, 36), ["Asthma", "Biologic", "Eosinophilic", "Anaphylaxis"], _il5(
     "Binds the IL-5 ligand and reduces eosinophilic inflammation.", [("Anaphylaxis; infusion reactions, hypersensitivity, headache.", S(36))],
     [("The intravenous one; the other IL-5 drugs are subcutaneous.", S(35))]))
card(1, "Benralizumab", "Biologic · interleukin-5 receptor antibody", S(35, 36), ["Asthma", "Biologic", "Eosinophilic"], _il5(
     "Targets the IL-5 receptor and reduces eosinophilic inflammation.", _IL5AE,
     [("Targets the receptor; mepolizumab and reslizumab target the ligand.", S(36))]))
card(1, "Dupilumab", "Biologic · IL-4 receptor alpha antibody", S(37), ["Asthma", "Biologic", "Type 2"], {
     "moa": [("Blocks shared receptor signaling for interleukin-4 and interleukin-13.", S(37))],
     "ind": [("Selected type 2 inflammatory asthma.", S(37))],
     "ae": [("Injection reactions, conjunctivitis, transient eosinophilia.", S(38))], "ix": _FEW,
     "pt": [("Do not stop systemic glucocorticoids abruptly; monitor phenotype and response.", S(38)), ("Every other week.", "p. 375")]})
card(1, "Tezepelumab", "Biologic · TSLP-targeted antibody", S(39), ["Asthma", "Biologic"], {
     "moa": [("Blocks thymic stromal lymphopoietin, an upstream epithelial inflammatory signal.", S(39))],
     "ind": [("Selected severe asthma across a broader phenotype range.", S(39))],
     "ae": [("Injection reactions, pharyngitis, hypersensitivity.", S(40))], "ix": _FEW,
     "pt": [("Assess response and continue foundational asthma management.", S(40)), ("Every 4 weeks.", "p. 375")]})

# ---- tuberculosis
card(1, "Isoniazid", "Antituberculosis · mycolic acid synthesis inhibitor", S(44), ["Tuberculosis", "Hepatotoxic", "CYP inhibitor"], {
     "moa": [("Inhibits synthesis of mycolic acids required for the mycobacterial cell wall.", S(44))],
     "ind": [("Active tuberculosis combination therapy; selected latent tuberculosis regimens.", S(44))],
     "ae": [("Potentially fatal hepatitis, peripheral neuropathy, central nervous system toxicity.", S(45)),
            ("Hepatitis risk rises with age (2.3% at 50 and above) and alcohol use.", "p. 889")],
     "ix": [("Inhibits metabolism of selected antiseizure medications; alcohol adds liver risk.", S(45))],
     "pt": [("Give pyridoxine when neuropathy risk is increased; monitor liver symptoms and adherence.", S(45)),
            ("Slow acetylators have higher levels and more neuropathy.", "p. 887; p. 889")],
     "extra": [("Oral or intramuscular.", S(44))]}, aliases=["INH"])


def _rif(pt, extra=()):
    return {"moa": [("Inhibits DNA-dependent RNA polymerase.", S(46))],
            "ind": [("Active tuberculosis combination therapy; selected latent infection regimens.", S(46))],
            "ae": [("Hepatotoxicity, orange body fluids, flu-like syndrome, cytopenias.", S(47))],
            "ix": [("Strong enzyme induction lowers exposure to many medications, including hormonal contraceptives.", S(47))],
            "pt": [("Do a complete interaction review; counsel about harmless body-fluid discoloration and contraception.", S(47)), *pt], "extra": list(extra)}


card(1, "Rifampin", "Rifamycin antimycobacterial · strong enzyme inducer", S(46, 47), ["Tuberculosis", "CYP inducer", "Hepatotoxic"], _rif(
     [("Stains soft contact lenses.", "p. 889")], [("Oral or intravenous.", S(46))]))
card(1, "Rifapentine", "Rifamycin antimycobacterial · strong enzyme inducer", S(46, 47), ["Tuberculosis", "CYP inducer"], _rif(
     [("Used in the four-month rifapentine–moxifloxacin option for eligible patients.", S(52)), ("Latent TB: once weekly with isoniazid for 3 months.", "p. 890")]))
card(1, "Rifabutin", "Rifamycin antimycobacterial · weaker inducer", "P2 L01 S46; p. 892", ["Tuberculosis", "CYP inducer", "HIV"], _rif(
     [("A less potent inducer: often replaces rifampin with HIV protease inhibitors or integrase inhibitors.", "p. 892")]))
card(1, "Pyrazinamide", "Antituberculosis · active in acidic environments", S(42, 48), ["Tuberculosis", "Hepatotoxic", "Uric acid"], {
     "moa": [("Converted to an active metabolite; active in acidic intracellular environments.", S(48))],
     "ind": [("Intensive phase of active tuberculosis treatment.", S(48))],
     "ae": [("Hepatotoxicity, hyperuricemia, arthralgia, gastrointestinal effects.", S(49))],
     "ix": [("Other hepatotoxic medications and alcohol.", S(49))],
     "pt": [("Shortens treatment in the intensive phase; monitor liver risk and gout symptoms.", S(49)),
            ("Symptom-free hyperuricemia is not a reason to stop. Creatinine clearance below 30 mL/min: three times a week.", "p. 891")]}, aliases=["PZA"])
card(1, "Ethambutol", "Antituberculosis · arabinogalactan synthesis inhibitor", S(50), ["Tuberculosis", "Eyes", "Renal dosing"], {
     "moa": [("Inhibits arabinosyl transferase and impairs cell-wall synthesis.", S(50))],
     "ind": [("Initial active tuberculosis therapy until susceptibility permits narrowing.", S(50))],
     "ae": [("Optic neuritis with reduced visual acuity and red-green color discrimination change.", S(51))],
     "ix": [("Aluminum-containing antacids reduce absorption.", S(51))],
     "pt": [("Baseline and follow-up visual acuity and color vision; adjust for kidney function.", S(51)),
            ("Creatinine clearance below 30 mL/min: three times a week.", "p. 890")]}, aliases=["EMB"])
card(1, "Moxifloxacin", "Fluoroquinolone antibiotic", "P2 L01 S52; p. 892", ["Tuberculosis"], {
     "ind": [("With rifapentine: a four-month active TB regimen for eligible patients.", S(52))]})
card(1, "Pyridoxine", "Vitamin B6", "p. 889", ["Tuberculosis", "Vitamin"], {
     "ind": [("Given with isoniazid when neuropathy risk is increased.", S(45, 54))]}, aliases=["Vitamin B6"])

# ---- tobacco cessation
card(1, "Nicotine replacement", "Nicotine replacement therapy (NRT)", S(57), ["Tobacco cessation"], {
     "moa": [("Replaces nicotine with controlled exposure and reduces withdrawal.", S(57))],
     "ind": [("Tobacco cessation.", S(57))],
     "ae": [("Nausea, hiccups, local irritation, palpitations, sleep disturbance with the patch.", S(58))],
     "ix": [("Continued nicotine or tobacco exposure adds toxicity.", S(58))],
     "pt": [("Combine a long-acting patch with a short-acting form; continue the patch after a smoking lapse.", S(58))],
     "extra": [("Patch (transdermal), gum and lozenge (buccal), oral inhaler, nasal spray.", S(57))]},
     aliases=["Nicotine patch", "Nicotine gum", "Nicotine lozenge", "NRT"])
# the two nicotine forms the study guide lists by name; the shared facts stay on "Nicotine replacement"
for _n, _rt, _al in (("Nicotine oral inhaler", "Inhaled through a mouthpiece", "Nicotine inhaler"), ("Nicotine nasal spray", "Sprayed into the nose", "Nicotine spray")):
    card(1, _n, "Nicotine replacement therapy (NRT), short-acting", S(57, 58), ["Tobacco cessation"], {
         "moa": [("Replaces nicotine with controlled exposure and reduces withdrawal.", S(57))],
         "ind": [("Tobacco cessation.", S(57))],
         "ae": [("Nausea, hiccups, local irritation, palpitations.", S(58))],
         "ix": [("Continued nicotine or tobacco exposure adds toxicity.", S(58))],
         "pt": [("Short-acting: pair with a long-acting patch to cover breakthrough cravings.", S(58)), ("Continue the patch after a smoking lapse.", S(58))],
         "extra": [(_rt + ".", S(57))]}, aliases=[_al])
card(1, "Varenicline", "Partial nicotinic receptor agonist", S(59), ["Tobacco cessation", "Renal dosing"], {
     "moa": [("Partially activates alpha-4 beta-2 nicotinic acetylcholine receptors and reduces nicotine reinforcement.", S(59))],
     "ind": [("Tobacco cessation.", S(59))],
     "ae": [("Nausea, insomnia, abnormal dreams, rare hypersensitivity.", S(60))],
     "ix": [("Alcohol effects may change; adjust the dose for kidney function.", S(60))],
     "pt": [("Start before the planned quit date or use a flexible quit approach; monitor tolerability and behavioral symptoms.", S(60))]})
card(1, "Bupropion", "Norepinephrine and dopamine reuptake inhibitor", S(61), ["Tobacco cessation", "Seizure risk"], {
     "moa": [("Inhibits norepinephrine and dopamine reuptake; reduces nicotine withdrawal.", S(61))],
     "ind": [("Tobacco cessation (sustained release).", S(61))],
     "contra": [("Seizures, anorexia/bulimia, abrupt alcohol or sedative withdrawal.", S(62))],
     "ae": [("Insomnia, dry mouth, anxiety, seizure risk, suicidality in younger patients.", S(62))],
     "ix": [("Monoamine oxidase inhibitors, other bupropion products, medications that lower seizure threshold.", S(62))],
     "pt": [("Dose earlier in the day.", S(62))]})

# ---- cough, cystic fibrosis, specialized
card(1, "Dextromethorphan", "Nonopioid antitussive (central)", S(65), ["Cough", "Serotonergic", "Misuse"], {
     "moa": [("Acts centrally to suppress cough.", S(65))], "ind": [("Selected bothersome nonproductive cough.", S(65))],
     "contra": [("Monoamine oxidase inhibitor within 14 days.", S(66))],
     "ae": [("Drowsiness, dizziness; misuse and serotonin toxicity.", S(66))],
     "ix": [("Caution with serotonergic medications and central depressants.", S(66))],
     "pt": [("Evaluate persistent or red-flag cough.", S(66))]})
card(1, "Benzonatate", "Nonopioid antitussive (peripheral)", S(65), ["Cough", "Overdose"], {
     "moa": [("Anesthetizes respiratory stretch receptors.", S(65))], "ind": [("Selected bothersome nonproductive cough.", S(65))],
     "ae": [("Drowsiness, dizziness; overdose can be fatal.", S(66))],
     "pt": [("Swallow capsules whole; store securely away from children.", S(66))]})
card(1, "Hypertonic saline", "Airway hydration and mucus therapy", S(67), ["Cystic fibrosis", "Inhaled"], {
     "ind": [("Cystic fibrosis: airway hydration and mucus, with airway clearance.", S(67))]})
card(1, "Dornase alfa", "Mucus therapy for cystic fibrosis", S(67), ["Cystic fibrosis", "Inhaled"], {
     "ind": [("Cystic fibrosis: airway hydration and mucus, with airway clearance.", S(67))]})
card(1, "Tobramycin", "Antibiotic (inhaled in cystic fibrosis)", S(67), ["Cystic fibrosis", "Inhaled"], {
     "ind": [("Inhaled for chronic airway infection in cystic fibrosis.", S(67))], "pt": [("Culture and resistance guide therapy.", S(67))]})
card(1, "Aztreonam", "Antibiotic (inhaled in cystic fibrosis)", S(67), ["Cystic fibrosis", "Inhaled"], {
     "ind": [("Inhaled for chronic airway infection in cystic fibrosis.", S(67))], "pt": [("Culture and resistance guide therapy.", S(67))]})
for _n in ("Beractant", "Calfactant", "Poractant alfa"):
    card(1, _n, "Pulmonary surfactant", S(68), ["Neonatal", "Surfactant"], {
         "moa": [("Replaces surfactant.", S(68))], "ind": [("Neonatal respiratory distress syndrome.", S(68))], "extra": [("Intratracheal route.", S(68))]})
card(1, "Talc", "Chemical pleurodesis agent", S(68), ["Pleural"], {
     "moa": [("Creates pleural inflammation and adhesion.", S(68))], "ind": [("Prevent recurrent pneumothorax or pleural effusion.", S(68))]})


# ================================================================ Period 2 · L02: Autonomic
LEC = "L02"

# ---- cholinergic
_MUSC_AE = [("Sweating, salivation, diarrhea, bronchoconstriction, bradycardia.", S(9))]
_MUSC_CONTRA = [("Avoid when bronchoconstriction, bradycardia, obstruction, or ulcer disease creates risk.", S(9)), ("Rule out mechanical obstruction first.", "p. 123")]
_MUSC_IX = [("Antimuscarinic medications oppose the effect.", S(9))]
_DMA = "Direct muscarinic receptor agonist"
_musc = {"moa": [("Directly activates muscarinic receptors.", S(8))], "contra": _MUSC_CONTRA, "ae": _MUSC_AE, "ix": _MUSC_IX}
card(2, "Bethanechol", _DMA, S(8), ["Autonomic", "Urinary retention"], {**_musc, "ind": [("Nonobstructive urinary retention.", S(8))]})
card(2, "Pilocarpine", _DMA, S(8), ["Autonomic", "Glaucoma", "Dry mouth"], {**_musc, "ind": [("Xerostomia and glaucoma (oral, ophthalmic).", S(8))]})
card(2, "Cevimeline", _DMA, S(8), ["Autonomic", "Dry mouth"], {**_musc, "ind": [("Xerostomia.", S(8))]})
card(2, "Methacholine", _DMA, S(8), ["Autonomic", "Diagnostic"], {**_musc,
     "ind": [("Bronchial challenge testing, by inhalation.", S(8))], "ae": [("Severe bronchoconstriction.", S(9)), *_MUSC_AE]})

_ACHE = "Reversible acetylcholinesterase inhibitor"
_ache = {"moa": [("Reduces acetylcholine breakdown at muscarinic and nicotinic synapses.", S(10))],
         "ae": [("Muscarinic excess, fasciculations, weakness, bradycardia.", S(11))], "ix": [("Other cholinergic therapies add toxicity.", S(11))]}
card(2, "Pyridostigmine", _ACHE, S(10), ["Autonomic", "Myasthenia gravis"], {**_ache,
     "ind": [("Long-term symptomatic therapy for myasthenia gravis.", S(11))],
     "pt": [("Eases weakness; does not treat the autoimmune disease.", S(19, 42)), ("Worsening weakness can mean too much drug.", "p. 123")]})
card(2, "Neostigmine", _ACHE, S(10), ["Autonomic", "Reversal agent"], {**_ache,
     "ind": [("Reversal of nondepolarizing neuromuscular blockade.", S(10, 16))], "pt": [("Give with an antimuscarinic.", S(16))]})
card(2, "Physostigmine", _ACHE, S(10), ["Autonomic", "Antidote"], {**_ache,
     "ind": [("Selected antimuscarinic toxicity.", S(10))], "pt": [("Enters the brain.", S(11))]})
card(2, "Pralidoxime", "Acetylcholinesterase reactivator", S(16), ["Autonomic", "Antidote"], {
     "moa": [("Reactivates acetylcholinesterase after organophosphate exposure, before the enzyme ages.", S(16))],
     "ind": [("Organophosphate poisoning, with atropine and supportive care.", S(16))],
     "pt": [("Does not enter the brain; not used for carbamates.", "p. 137")]})
card(2, "Botulinum toxin", "Acetylcholine release blocker", S(4), ["Autonomic", "Bladder"], {
     "moa": [("Blocks acetylcholine release at skeletal and autonomic cholinergic nerve endings.", S(4))],
     "ind": [("Injected into the bladder for incontinence when antimuscarinics are not tolerated.", "p. 136")]}, aliases=["Botulinum toxin A"])

_AM_AE = [("Dry mouth, blurred vision, tachycardia, urinary retention, confusion.", S(13))]
_AM_IX = [("Other antimuscarinic medications add toxicity.", S(13))]
card(2, "Atropine", "Nonselective antimuscarinic", S(12), ["Autonomic", "Antidote", "Bradycardia"], {
     "moa": [("Competitively blocks muscarinic receptors.", S(12))], "ind": [("Bradycardia, cholinergic toxicity, secretion reduction.", S(12))],
     "contra": [("Caution with retention, obstruction, and cognitive impairment.", S(13))], "ae": _AM_AE, "ix": _AM_IX,
     "pt": [("In cholinergic poisoning it treats muscarinic effects, not paralysis.", S(16)), ("Children can overheat dangerously.", "p. 137")]})
card(2, "Scopolamine", "Nonselective antimuscarinic", S(12), ["Autonomic", "Motion sickness"], {
     "moa": [("Competitively blocks muscarinic receptors.", S(12))], "ind": [("Motion sickness (transdermal).", S(12))],
     "contra": [("Contraindicated in angle-closure glaucoma.", S(13))], "ae": _AM_AE, "ix": _AM_IX})
_BLAD = "Bladder antimuscarinic"


def _bladder(pt=()):
    return {"moa": [("Reduces detrusor muscarinic receptor activation.", S(14))], "ind": [("Overactive bladder and urge urinary incontinence.", S(14))],
            "contra": [("Urinary retention, gastric retention, uncontrolled narrow-angle glaucoma.", S(15))],
            "ae": [("Dry mouth, constipation, urinary retention, cognitive effects.", S(15))],
            "ix": [("Other antimuscarinic medications add to the anticholinergic burden.", S(15, 17))], "pt": list(pt)}


card(2, "Oxybutynin", _BLAD, S(14), ["Autonomic", "Bladder"], _bladder([("Also comes as a transdermal form.", S(14))]))
card(2, "Tolterodine", _BLAD, S(14), ["Autonomic", "Bladder"], _bladder())
card(2, "Solifenacin", _BLAD, S(14), ["Autonomic", "Bladder"], _bladder([("Long half-life: once daily.", "p. 136")]))
card(2, "Trospium", _BLAD, S(14), ["Autonomic", "Bladder"], _bladder([("Limited brain penetration.", S(15))]))

# ---- Alzheimer disease
for _n, _pt in (("Donepezil", [("Oral.", S(20))]), ("Rivastigmine", [("Oral or transdermal.", S(20))]), ("Galantamine", [("Oral.", S(20))])):
    card(2, _n, "Central acetylcholinesterase inhibitor", S(20), ["Autonomic", "Alzheimer disease"], {
         "moa": [("Increases central acetylcholine.", S(20))], "ind": [("Symptomatic treatment of Alzheimer disease.", S(20))],
         "ae": [("Gastrointestinal effects, weight loss, bradycardia, syncope, sleep disturbance.", S(21))],
         "ix": [("Heart-rate-lowering medications add bradycardia; antimuscarinic medications oppose benefit.", S(21))],
         "pt": [*_pt, ("Monitor weight, pulse, syncope, function, gastrointestinal tolerance, and adherence.", S(21))]})
card(2, "Memantine", "NMDA receptor antagonist", S(22), ["Alzheimer disease"], {
     "moa": [("Low-affinity, use-dependent blockade of excessive glutamate signaling.", S(22))], "ind": [("Moderate to severe Alzheimer disease.", S(22))],
     "ae": [("Dizziness, confusion, headache, constipation.", S(23))], "ix": [("Urine alkalinization can reduce elimination.", S(23))],
     "pt": [("Adjust in severe kidney impairment.", S(23)), ("May be combined with an acetylcholinesterase inhibitor.", S(23))]})

# ---- adrenergic agonists
card(2, "Epinephrine", "Nonselective adrenergic agonist", S(25), ["Autonomic", "Anaphylaxis", "Emergency"], {
     "moa": [("Activates alpha-1, alpha-2, beta-1, and beta-2 receptors.", S(25))], "ind": [("Anaphylaxis, cardiac arrest, severe bronchospasm.", S(25))],
     "ae": [("Tachycardia, arrhythmia, hypertension, tremor.", S(26))], "ix": [("Beta receptor antagonists alter the response.", S(26))],
     "pt": [("Intramuscular use is preferred for anaphylaxis; route and concentration must match the indication.", S(26)), ("At-risk patients should carry an autoinjector.", "p. 157")]})
_ALPHA = "Predominantly alpha adrenergic agonist"
_alpha = {"moa": [("Increases vascular tone through alpha receptor activation.", S(27))],
          "ix": [("Other sympathomimetics add to it; alpha antagonists oppose it.", S(28))]}
_ALPHA_AE = ("Hypertension, reflex bradycardia, ischemia, urinary retention.", S(28))
_EXTRAV = ("Intravenous extravasation can injure tissue.", S(28))
card(2, "Norepinephrine", _ALPHA, S(27), ["Autonomic", "Shock"], {**_alpha, "ind": [("Shock and hypotension (intravenous).", S(27))], "ae": [_ALPHA_AE, _EXTRAV],
     "pt": [("Usual first-choice vasopressor in shock, after volume.", "p. 156")]})
card(2, "Phenylephrine", _ALPHA, S(27), ["Autonomic", "Hypotension", "Decongestant"], {**_alpha, "ind": [("Hypotension (intravenous); decongestion (topical).", S(27))], "ae": [_ALPHA_AE, _EXTRAV],
     "pt": [("Several days of nasal use can lead to rebound congestion.", "p. 157")]})
card(2, "Midodrine", _ALPHA, S(27), ["Autonomic", "Orthostatic hypotension"], {**_alpha, "ind": [("Orthostatic hypotension (oral).", S(27))],
     "ae": [("Severe supine hypertension.", S(28)), _ALPHA_AE], "pt": [("Avoid within four hours of bedtime.", S(28))]})
card(2, "Dobutamine", "Beta-1 adrenergic receptor agonist", S(29), ["Autonomic", "Low output"], {
     "moa": [("Increases contractility through beta-1 receptor activation.", S(29))], "ind": [("Short-term support in selected low-output states.", S(29))],
     "ae": [("Tachycardia, arrhythmia, angina.", S(30))], "ix": [("Beta receptor antagonists reduce the effect.", S(30))],
     "pt": [("Titrate to hemodynamic response with continuous monitoring.", S(30))]})
_CA2 = "Central alpha-2 adrenergic receptor agonist"
for _n, _t, _ind in (("Clonidine", ["Hypertension", "ADHD"], "Hypertension, attention-deficit/hyperactivity disorder, withdrawal symptoms (oral, transdermal)."),
                     ("Guanfacine", ["Hypertension", "ADHD"], "Hypertension, attention-deficit/hyperactivity disorder (oral)."), ("Methyldopa", ["Hypertension"], "Hypertension (oral).")):
    card(2, _n, _CA2, S(31), ["Autonomic", *_t], {
         "moa": [("Reduces central sympathetic outflow.", S(31))], "ind": [(_ind, S(31))], "ae": [("Sedation, dry mouth, bradycardia, rebound hypertension.", S(32))],
         "ix": [("Central depressants add sedation; rate-slowing medications add bradycardia.", S(32))], "pt": [("Taper rather than stop abruptly.", S(32))]})

# ---- adrenergic antagonists
_A1 = "Alpha-1 adrenergic receptor antagonist"


def _alpha1(ind, pt):
    return {"moa": [("Reduces vascular or genitourinary smooth-muscle contraction.", S(34))], "ind": [(ind, S(34))],
            "ae": [("First-dose syncope, orthostasis, dizziness.", S(35))],
            "ix": [("Other blood-pressure-lowering medications and phosphodiesterase type 5 inhibitors.", S(35))], "pt": [("Start cautiously to reduce orthostasis.", S(35)), *pt]}


card(2, "Prazosin", _A1, S(34), ["Autonomic", "Hypertension", "BPH"], _alpha1("Hypertension, benign prostatic hyperplasia, selected trauma-related nightmares.", [("Short half-life, about 3 hours.", "p. 164")]))
card(2, "Doxazosin", _A1, S(34), ["Autonomic", "Hypertension", "BPH"], _alpha1("Hypertension, benign prostatic hyperplasia.", [("Half-life about 22 hours.", "p. 164")]))
card(2, "Tamsulosin", _A1, S(34), ["Autonomic", "BPH"], _alpha1("Benign prostatic hyperplasia.", [("More prostate-selective.", S(35)), ("Raises the risk of floppy iris syndrome in cataract surgery.", "p. 164")]))
_NSA = "Nonselective alpha adrenergic receptor antagonist"
_nsa = {"ind": [("Pheochromocytoma and catecholamine excess.", S(36))], "ae": [("Orthostasis, reflex tachycardia, nasal congestion.", S(37))], "ix": [("Other vasodilators.", S(37))],
        "pt": [("Establish alpha blockade before beta blockade in pheochromocytoma.", S(37))]}
card(2, "Phenoxybenzamine", _NSA, S(36), ["Autonomic", "Pheochromocytoma"], {**_nsa, "moa": [("Blocks alpha-1 and alpha-2 receptors irreversibly.", S(36))]})
card(2, "Phentolamine", _NSA, S(36), ["Autonomic", "Pheochromocytoma"], {**_nsa, "moa": [("Blocks alpha-1 and alpha-2 receptors (intravenous).", S(36))]})
card(2, "Yohimbine", "Alpha-2 antagonist (teaching example)", S(6), ["Autonomic"], {
     "moa": [("Blocks alpha-2 receptors.", S(6))], "pt": [("A mechanistic example, not routine therapy.", S(6))]})
_WD = ("Myocardial ischemia with abrupt withdrawal: taper.", S(39, 41))
_BRADY = ("Other rate-slowing medications add bradycardia.", S(39, 41))
_BHF = ("One of the three beta blockers shown to reduce mortality in chronic heart failure.", "p. 172")
for _n, _pt in (("Metoprolol", [_WD, _BHF]), ("Atenolol", [_WD]), ("Bisoprolol", [_BHF]),
                ("Esmolol", [("Intravenous.", S(38)), ("Half-life about 10 minutes.", "p. 171")])):
    card(2, _n, "Beta-1-selective adrenergic receptor antagonist", S(38), ["Autonomic", "Hypertension", "Arrhythmia"], {
         "moa": [("Preferentially blocks cardiac beta-1 receptors.", S(38))], "ind": [("Hypertension, ischemic heart disease, arrhythmia, and heart failure depending on agent.", S(38))],
         "ae": [("Bradycardia, hypotension, fatigue, conduction block.", S(39))], "ix": [_BRADY], "pt": [("Selectivity is dose-dependent.", S(39)), *_pt]})
for _n, _ind, _pt in (("Propranolol", "Hypertension, tremor, migraine prevention, portal hypertension.", [("Taper chronic systemic therapy.", S(41))]),
                      ("Nadolol", "Hypertension, portal hypertension.", [_WD]),
                      ("Timolol", "Glaucoma (ophthalmic).", [("Enough can be absorbed from the eye to affect the heart and airways.", "p. 173")])):
    card(2, _n, "Nonselective beta adrenergic receptor antagonist", S(40), ["Autonomic", *(["Glaucoma"] if _n == "Timolol" else ["Hypertension"])], {
         "moa": [("Blocks beta-1 and beta-2 receptors.", S(40))], "ind": [(_ind, S(40))], "contra": [("Asthma.", S(41))],
         "ae": [("Bradycardia, hypotension, bronchospasm, fatigue.", S(41))], "ix": [("Beta-2 agonists are opposed; other rate-slowing medications add bradycardia.", S(41))], "pt": _pt})

# ================================================================ Period 3: sedative-hypnotics and alcohol
LEC = "L03"
_BZ = "Benzodiazepine"
_BZ_MOA = "Positive allosteric modulator of the GABA type A receptor: the chloride channel opens more often."
_BZ_IX = ("Opioids, ethanol, antihistamines, and other central depressants add respiratory and cognitive toxicity.", S(10))
_BZ_STOP = ("Taper after sustained use; stopping suddenly can cause seizures or delirium.", S(15))
_BZ_OLD = ("Older adults: about half the usual adult dose.", "p. 410")
_BZ_DEP = ("Dependence can develop within days to weeks, even when taken as prescribed.", S(10, 15))


def _benzo(name, route, uses, pt=(), sleep=False, tags=()):
    ae = [("Next-day impairment, amnesia, falls, airway obstruction, respiratory depression and arrest.", S(12))] if sleep else \
         [("Sedation, psychomotor impairment, anterograde amnesia, falls.", S(10)), ("Abuse, misuse, addiction, dependence, and withdrawal.", S(10))]
    ix = [("Opioids, ethanol, propofol, and other central depressants.", S(12))] if sleep else [_BZ_IX]
    card(3, name, _BZ, S(11 if sleep else 9), ["Sedative-hypnotic", *tags], {
         "moa": [(_BZ_MOA, S(5, 11 if sleep else 9))], "ind": uses, "ae": ae, "ix": ix,
         "pt": [*pt, _BZ_DEP, _BZ_STOP, _BZ_OLD], "extra": [(route, S(11 if sleep else 9))]})


_ANX = ("Short-term anxiety treatment and selected panic disorder.", S(9))
_AWS = ("Alcohol withdrawal, seizure prevention, and withdrawal delirium.", S(38))
_ACT = ("Has active metabolites that accumulate with repeated doses.", "p. 403")
_NOACT = ("Relies less on oxidative liver metabolism and has no active metabolites: preferred in liver disease.", S(39) + "; p. 403")
_benzo("Alprazolam", "Oral.", [_ANX], tags=["Anxiety"])
_benzo("Lorazepam", "Oral for anxiety; also intravenous or intramuscular in withdrawal.", [_ANX, _AWS], [_NOACT], tags=["Anxiety", "Alcohol withdrawal"])
_benzo("Diazepam", "Oral for anxiety; also intravenous in withdrawal.", [_ANX, _AWS], [("Longer-acting: smooths withdrawal when liver function and monitoring permit.", S(39)), _ACT], tags=["Anxiety", "Alcohol withdrawal"])
_benzo("Clonazepam", "Oral.", [_ANX], tags=["Anxiety"])
_benzo("Temazepam", "Oral.", [("Selected insomnia.", S(11))], [("Match the half-life to the purpose.", S(12))], sleep=True, tags=["Insomnia"])
_benzo("Triazolam", "Oral.", [("Selected insomnia.", S(11))], [("Very short half-life, about 2–3 hours.", "p. 403")], sleep=True, tags=["Insomnia"])
_benzo("Midazolam", "Intravenous or intramuscular for procedures.", [("Procedural sedation, premedication, and amnesia.", S(11))], [("Reduce exposure with obstructive sleep apnea or impaired clearance.", S(12))], sleep=True, tags=["Procedures"])
for _n, _pt in (("Chlordiazepoxide", [("Longer-acting: smooths withdrawal when liver function and monitoring permit.", S(39)), _ACT]), ("Oxazepam", [_NOACT])):
    card(3, _n, _BZ, S(38), ["Sedative-hypnotic", "Alcohol withdrawal"], {
         "moa": [("Restores inhibition at the GABA type A receptor.", S(38))], "ind": [_AWS],
         "ae": [("Sedation, respiratory depression, delirium from overexposure, falls.", S(39))], "ix": [("Opioids and other depressants add respiratory risk.", S(39))],
         "pt": [*_pt, _BZ_OLD]})
card(3, "Flumazenil", "Benzodiazepine-site antagonist", S(13), ["Antidote", "Benzodiazepine overdose"], {
     "moa": [("Competitively blocks the benzodiazepine site on the GABA type A receptor.", S(13))], "ind": [("Reversal of selected benzodiazepine effects (intravenous).", S(13))],
     "contra": [("Avoid in chronic benzodiazepine use, seizure disorders, or mixed proconvulsant overdose: it can precipitate seizures.", S(14))],
     "ae": [("Seizures, withdrawal, resedation; arrhythmia in mixed overdose.", S(14))], "ix": [("Does not reverse barbiturates, opioids, or ethanol.", S(14))],
     "pt": [("Half-life 0.7–1.3 hours, so sedation commonly returns.", "p. 408")]})
for _n, _hl in (("Zolpidem", "Half-life 1.5–3.5 hours."), ("Zaleplon", "Shortest-acting of the group: half-life 1–2 hours."), ("Eszopiclone", "Half-life about 6 hours.")):
    card(3, _n, "Nonbenzodiazepine hypnotic", S(17), ["Sedative-hypnotic", "Insomnia"], {
         "moa": [("Preferentially modulates selected GABA type A receptors.", S(17))], "ind": [("Short-term treatment of selected sleep-onset or sleep-maintenance insomnia.", S(17))],
         "contra": [("Any complex sleep behavior: stop and do not rechallenge.", S(18))], "ae": [("Next-day impairment, dizziness, amnesia, complex sleep behaviors.", S(18))],
         "ix": [("Ethanol and other central depressants add toxicity; metabolism inhibitors alter exposure.", S(18))],
         "pt": [("Use only when adequate sleep time remains.", S(18)), (_hl, "p. 404")]})
card(3, "Buspirone", "Serotonin type 1A receptor partial agonist", S(19), ["Anxiety"], {
     "moa": [("Partial agonist at serotonin type 1A receptors, with added dopaminergic metabolite effects.", S(19))], "ind": [("Generalized anxiety (oral).", S(19))],
     "contra": [("Monoamine oxidase inhibitors.", S(20))], "ae": [("Dizziness, nausea, headache, restlessness.", S(20))],
     "ix": [("Strong metabolism inhibitors raise exposure; rifampin lowers it.", S(20)), ("Grapefruit juice, erythromycin and ketoconazole raise levels.", "p. 403")],
     "pt": [("Takes several weeks to work.", S(20)), ("Minimal sedation, no anticonvulsant effect, and no role in acute benzodiazepine withdrawal.", S(20))]})
_mel = {"moa": [("Activates melatonin type 1 and type 2 receptors in circadian control.", S(21))],
        "ae": [("Dizziness, somnolence, fatigue, abnormal dreams or endocrine effects.", S(22))]}
card(3, "Ramelteon", "Melatonin receptor agonist", S(21), ["Insomnia"], {**_mel, "ind": [("Sleep-onset insomnia (oral).", S(21))], "contra": [("Fluvoxamine.", S(22))],
     "ix": [("Fluvoxamine raises levels more than 50-fold.", "p. 402"), ("Rifampin reduces exposure.", S(22))], "pt": [("Little withdrawal or abuse liability.", S(22))]})
card(3, "Tasimelteon", "Melatonin receptor agonist", S(21), ["Insomnia"], {**_mel, "ind": [("Non-24-hour sleep-wake disorder (oral).", S(21))],
     "ix": [("Rifampin reduces exposure.", S(22))], "pt": [("Little withdrawal or abuse liability.", S(22))]})
for _n in ("Suvorexant", "Lemborexant", "Daridorexant"):
    card(3, _n, "Dual orexin receptor antagonist", S(23), ["Insomnia"], {
         "moa": [("Blocks orexin-mediated wake signaling.", S(23))], "ind": [("Sleep-onset and sleep-maintenance insomnia (oral).", S(23))], "contra": [("Narcolepsy.", S(24))],
         "ae": [("Somnolence, next-day impairment, sleep paralysis, abnormal dreams, complex sleep behaviors.", S(24))],
         "ix": [("Strong metabolism inhibitors or inducers; other central depressants.", S(24))], "pt": [("Needs adequate sleep time; assess next-day driving risk.", S(24))]})
for _n, _r, _pt in (("Phenobarbital", "Selected seizure applications.", [("Very long half-life, 4–5 days.", "p. 403")]), ("Pentobarbital", "Selected seizure and anesthesia applications.", []),
                    ("Thiopental", "Selected anesthesia applications (intravenous).", [("Action ends quickly because the drug redistributes out of the brain.", "p. 407")])):
    card(3, _n, "Barbiturate", S(25), ["Sedative-hypnotic", *(["Seizures"] if _n != "Thiopental" else ["Anesthesia"])], {
         "moa": [("Prolongs GABA type A channel opening; at high exposure it opens the channel directly.", S(25))], "ind": [(_r + " Limited role in routine insomnia or anxiety.", S(25))],
         "contra": [("Acute intermittent porphyria (absolute).", "p. 411")], "ae": [("Respiratory depression, hypotension, coma, tolerance, physical dependence.", S(26))],
         "ix": [("Potent enzyme induction; opioids, ethanol, and other depressants add lethal toxicity.", S(26))],
         "pt": [("Narrower safety margin than benzodiazepines. Overdose care is supportive; flumazenil does not help.", S(26)), *_pt]})
for _n in ("Diphenhydramine", "Doxylamine"):
    card(3, _n, "First-generation (sedating) antihistamine", S(30), ["Insomnia", "Anticholinergic"], {
         "moa": [("Blocks histamine receptors, with antimuscarinic effects.", S(30))],
         "ae": [("Next-day impairment, dry mouth, constipation, urinary retention.", S(30))],
         "pt": [("Older adults: confusion and falls.", S(30)), ("Tolerance to the sedative effect develops.", S(30))]})
card(3, "Thiamine", "Vitamin B1", S(40), ["Alcohol withdrawal"], {
     "ind": [("Alcohol withdrawal or intoxication when deficiency risk is present.", S(40)), ("Prevents Wernicke-Korsakoff syndrome.", "p. 422")],
     "pt": [("Do not delay urgent glucose for hypoglycemia.", S(40))]}, ["Vitamin B1"])
card(3, "Naltrexone", "Opioid receptor antagonist", S(42), ["Alcohol use disorder", "Opioid use disorder"], {
     "moa": [("Blocks opioid receptors and reduces alcohol reward and craving.", S(42))],
     "ind": [("Alcohol use disorder; also opioid use disorder in an opioid-free patient (oral, intramuscular extended release).", S(42))],
     "contra": [("Current physiologic opioid dependence.", S(43))], "ae": [("Nausea, headache, liver injury at high exposure, precipitated opioid withdrawal.", S(43))],
     "ix": [("Opioid analgesics are blocked.", S(43)), ("Avoid with disulfiram: both can injure the liver.", "p. 423")],
     "pt": [("Opioid-free for at least 7–10 days after short-acting opioids.", S(43)), ("Review liver disease and any need for opioid pain relief.", S(43))]})
card(3, "Acamprosate", "Glutamate and GABA system modulator", S(44), ["Alcohol use disorder"], {
     "moa": [("Helps stabilize excitatory and inhibitory signaling after drinking stops; exact mechanism not fully established.", S(44))],
     "ind": [("Maintenance of abstinence in alcohol use disorder (oral).", S(44))], "contra": [("Creatinine clearance ≤30 milliliters/minute.", S(45))],
     "ae": [("Diarrhea, anxiety, weakness.", S(45))], "ix": [("Few metabolism-based interactions.", S(45))],
     "pt": [("Reduce the dose at creatinine clearance above 30–50 milliliters/minute.", S(45)), ("Works best after abstinence has begun. Liver disease may favor it.", S(45, 48))]})
card(3, "Disulfiram", "Aldehyde dehydrogenase inhibitor", S(46), ["Alcohol use disorder"], {
     "moa": [("Inhibits aldehyde dehydrogenase, so acetaldehyde accumulates after alcohol.", S(46))], "ind": [("Deterrent therapy for selected highly motivated patients (oral).", S(46))],
     "contra": [("Metronidazole.", S(47)), ("Never give without the patient’s knowledge.", S(47))],
     "ae": [("After alcohol: flushing, headache, nausea, hypotension.", S(47)), ("Hepatotoxicity, neuropathy.", S(47))],
     "ix": [("Alcohol-containing products, warfarin, phenytoin, isoniazid.", S(47))], "pt": [("Alcohol reactions are possible for 14 days after stopping.", S(47))]})
card(3, "Fomepizole", "Alcohol dehydrogenase inhibitor", "p. 424", ["Antidote", "Toxic alcohols"], {
     "moa": [("Blocks alcohol dehydrogenase, so toxic metabolites do not form.", "p. 424")], "ind": [("Methanol and ethylene glycol poisoning.", "p. 424; p. 425")]})

# ================================================================ Period 4: psychiatric
LEC = "L04"
_BIPO = ("Screen for bipolar disorder first; avoid antidepressant monotherapy in bipolar I disorder.", S(6, 25))
_DEP = ["Antidepressant", "Depression"]
_SSRI = "Selective serotonin reuptake inhibitor (SSRI)"
for _n, _pt, _ix in (
        ("Fluoxetine", [("Long half-life: fewest discontinuation symptoms, longest washout.", S(8) + "; p. 577")], [("Strong 2D6 inhibitor: raises tricyclic levels.", "p. 576")]),
        ("Sertraline", [("Discontinuation symptoms are possible: short half-life.", "p. 574")], []), ("Escitalopram", [("Relatively free of metabolism interactions.", "p. 576")], []),
        ("Citalopram", [("Cardiac repolarization concerns.", S(8)), ("Relatively free of metabolism interactions.", "p. 576")], []),
        ("Paroxetine", [("Prominent discontinuation symptoms; linked to cardiac septal defects in first-trimester exposure.", "p. 574")], [("Strong 2D6 inhibitor: raises tricyclic levels.", "p. 576")]),
        ("Fluvoxamine", [], [("Inhibits 1A2 and 3A4: many interactions.", "p. 576"), ("Contraindicated with ramelteon.", "P2 L03 S22")])):
    card(4, _n, _SSRI, S(7), [*_DEP, "Anxiety"], {
         "moa": [("Blocks the serotonin transporter and increases serotonin signaling.", S(7))],
         "ind": [("Depressive, anxiety, obsessive-compulsive, trauma-related, and selected other disorders (oral).", S(7))], "contra": [("Monoamine oxidase inhibitors.", S(8))],
         "ae": [("Gastrointestinal effects, sexual dysfunction, activation or insomnia, hyponatremia, bleeding risk.", S(8))],
         "ix": [("Other serotonergic medications: serotonin syndrome.", S(8, 22)), *_ix], "pt": [*_pt, ("Clinical benefit is delayed.", S(8)), _BIPO]})
for _n, _pt in (("Venlafaxine", [("Prominent discontinuation symptoms.", S(10))]), ("Desvenlafaxine", []), ("Duloxetine", [("Consider liver and kidney disease.", S(10))]), ("Levomilnacipran", [("Lower the dose with strong 3A4 inhibitors.", "p. 576")])):
    card(4, _n, "Serotonin-norepinephrine reuptake inhibitor (SNRI)", S(9), [*_DEP, "Anxiety", "Pain"], {
         "moa": [("Blocks serotonin and norepinephrine transporters.", S(9))], "ind": [("Depressive and anxiety disorders; selected pain indications (oral).", S(9))], "contra": [("Monoamine oxidase inhibitors.", S(10) + "; p. 576")],
         "ae": [("Nausea, sexual dysfunction, activation, blood-pressure increase, discontinuation symptoms.", S(10))], "ix": [("Serotonergic medications; metabolism interactions vary.", S(10))],
         "pt": [("Monitor blood pressure.", S(10)), *_pt, _BIPO]})
for _n, _low in (("Amitriptyline", 0), ("Nortriptyline", 1), ("Imipramine", 0), ("Clomipramine", 0), ("Desipramine", 1)):
    card(4, _n, "Tricyclic antidepressant", S(11), [*_DEP, "Pain", "Migraine"], {
         "moa": [("Blocks serotonin and norepinephrine transporters, plus muscarinic, histamine, alpha-1, and cardiac sodium-channel effects.", S(11))],
         "ind": [("Depression and selected pain, migraine, obsessive-compulsive, sleep, and enuresis uses (oral).", S(11))], "contra": [("Monoamine oxidase inhibitors.", S(12))],
         "ae": [("Anticholinergic effects, sedation, orthostasis, weight gain, cardiac conduction toxicity, seizure.", S(12))],
         "ix": [("Other anticholinergic, sedative, or cardiac-risk medications.", S(12)), ("Strong 2D6 inhibitors raise the level.", "p. 576")],
         "pt": [("Overdose can be lethal; sodium bicarbonate is used in treatment.", S(12) + "; p. 576"), ("Less anticholinergic burden than the tertiary amines." if _low else "Tertiary amine: more anticholinergic burden.", S(12))]})
for _n, _r in (("Phenelzine", "Oral."), ("Tranylcypromine", "Oral."), ("Selegiline", "Transdermal for depression.")):
    card(4, _n, "Monoamine oxidase inhibitor", S(13), _DEP, {
         "moa": [("Inhibits monoamine oxidase: less breakdown of serotonin, norepinephrine, and dopamine.", S(13))], "ind": [("Selected treatment-resistant or atypical depressive disorders.", S(13))],
         "contra": [("Most other antidepressants.", S(14))], "ae": [("Hypertensive crisis, serotonin syndrome, orthostasis, weight gain, sexual dysfunction, sleep disturbance.", S(14))],
         "ix": [("Serotonergic medications, sympathomimetics, and tyramine-containing foods.", S(14))],
         "pt": [("Washout: 2 weeks from most serotonergic drugs, 5 weeks from fluoxetine.", "p. 577")], "extra": [(_r, S(13))]})
card(4, "Bupropion", "Norepinephrine-dopamine reuptake inhibitor", S(15), [*_DEP, "Tobacco cessation"], {
     "moa": [("Inhibits norepinephrine and dopamine reuptake.", S(15))], "ind": [("Depression, seasonal affective disorder, and tobacco cessation (oral).", S(15))],
     "contra": [("Seizure disorders, current or prior anorexia or bulimia, and abrupt alcohol or sedative/antiepileptic withdrawal.", S(16))],
     "ae": [("Insomnia, activation, dry mouth, hypertension, seizure risk.", S(16))], "ix": [("Monoamine oxidase inhibitors, other bupropion products, drugs that lower the seizure threshold.", S(16))],
     "pt": [("Lower sexual adverse-effect burden.", S(16))]})
card(4, "Mirtazapine", "Noradrenergic and specific serotonergic antidepressant", S(17), _DEP, {
     "moa": [("Blocks presynaptic alpha-2 receptors and selected serotonin and histamine receptors.", S(17))], "ind": [("Depression, especially with insomnia or low appetite (oral).", S(17))],
     "ae": [("Sedation, increased appetite, weight gain, dry mouth.", S(18))], "ix": [("Other central depressants add sedation.", S(18))], "pt": [("Monitor weight and metabolic consequences.", S(18))]})
for _n, _ind, _pt in (("Trazodone", "Depression; insomnia (oral).", [("Orthostasis and priapism.", S(20)), ("The sleep dose is often below the antidepressant dose.", S(20))]), ("Vortioxetine", "Depression (oral).", []), ("Vilazodone", "Depression (oral).", [])):
    card(4, _n, "Serotonin modulator", S(19), [*_DEP, *(["Insomnia"] if _n == "Trazodone" else [])], {
         "moa": [("Combines serotonin-reuptake effects with its own serotonin-receptor actions.", S(19))], "ind": [(_ind, S(19))],
         "ae": [("Gastrointestinal effects, dizziness; sexual effects vary.", S(20))], "ix": [("Other serotonergic medications; metabolism interactions.", S(20))], "pt": _pt})
card(4, "Lithium", "Mood-stabilizing ion", S(29), ["Bipolar disorder"], {
     "moa": [("Alters intracellular signaling and second-messenger pathways; the mechanism is multifactorial.", S(29))], "ind": [("Acute mania, maintenance, and selected bipolar depression or augmentation (oral).", S(29))],
     "contra": [("Sick sinus syndrome.", "p. 554")], "ae": [("Tremor, gastrointestinal effects, polyuria, hypothyroidism, hyperparathyroidism, kidney effects.", S(30)), ("Toxicity: vomiting and coarse tremor, then ataxia and confusion, then seizures and coma.", S(28))],
     "ix": [("Raised by thiazides, NSAIDs, ACE inhibitors, angiotensin II receptor blockers, dehydration, and sodium depletion.", S(28, 30))],
     "pt": [("Monitor the level, kidney, thyroid, calcium, sodium and fluids, and pregnancy.", S(30)), ("Teratogenic and neonatal risks.", S(30)), ("Severe toxicity may require hemodialysis.", S(28, 30)), ("Draw the level 10–12 hours after the last dose.", "p. 553")]})
card(4, "Valproate", "Antiseizure mood stabilizer", S(31), ["Bipolar disorder"], {"ind": [("Acute mania and maintenance.", S(31))], "ae": [("Liver, platelet, metabolic, and pancreatic risks.", S(31))],
     "contra": [("Major reproductive risk: avoid when pregnancy is possible.", S(31))], "pt": [("May do better than lithium in mixed states and rapid cycling.", "p. 554")]}, ["Valproic acid", "Divalproex"])
card(4, "Lamotrigine", "Antiseizure mood stabilizer", S(31), ["Bipolar disorder"], {"ind": [("Bipolar depression and maintenance.", S(31))], "ae": [("Serious skin reactions.", S(31))],
     "pt": [("Titrate slowly; stop for a suspected drug-related rash.", S(31)), ("Not effective in acute mania.", "p. 555")]})
card(4, "Carbamazepine", "Antiseizure mood stabilizer", S(31), ["Bipolar disorder"], {"ind": [("Selected acute mania and maintenance use.", S(31))], "ae": [("Sodium, blood, liver, and skin risks.", S(31))],
     "ix": [("Enzyme induction lowers other drugs.", S(31))], "pt": [("Genetic risk for skin reactions.", S(31))]})
_FGA = "First-generation antipsychotic"
for _n, _pot in (("Haloperidol", 1), ("Fluphenazine", 1), ("Chlorpromazine", 0), ("Perphenazine", None)):
    card(4, _n, _FGA, S(35), ["Antipsychotic", "Schizophrenia"], {
         "moa": [("Prominent dopamine type 2 receptor antagonism.", S(35))], "ind": [("Schizophrenia and other psychotic disorders; selected acute agitation or antiemetic uses.", S(35))],
         "ae": [("Movement disorders, hyperprolactinemia, neuroleptic malignant syndrome, cardiac repolarization prolongation.", S(36))],
         "ix": [("Other dopamine blockers, cardiac-risk medications, central depressants.", S(36))],
         "pt": [*([("High potency: more movement effects.", S(36) + "; p. 549")] if _pot else [("Low potency: more anticholinergic, sedative, and orthostatic effects.", S(36) + "; p. 549")] if _pot == 0 else []),
                *([("Long-acting injection available.", "p. 547")] if _pot else [])]})
_SGA = "Second-generation antipsychotic"
for _n, _pt in (("Risperidone", [("Raises prolactin.", "p. 555"), ("Long-acting injection available.", "p. 547")]), ("Olanzapine", [("Large increases in weight and lipids.", "p. 546")]), ("Quetiapine", [("Low risk of tardive dyskinesia.", "p. 548"), ("Used in bipolar depression.", "p. 552")]),
                ("Ziprasidone", [("Least weight gain of the group; prolongs the QT interval.", "p. 546; p. 555")]), ("Lurasidone", [("Small increases in weight and lipids; used in bipolar depression.", "p. 546; p. 552")]), ("Paliperidone", [("Long-acting injection available.", "p. 547")])):
    card(4, _n, _SGA, S(37), ["Antipsychotic", "Schizophrenia", "Bipolar disorder"], {
         "moa": [("Dopamine and serotonin receptor antagonism or inverse agonism.", S(37))], "ind": [("Schizophrenia, bipolar disorder, psychotic depression, and selected other indications.", S(37))],
         "ae": [("Weight and metabolic effects, movement disorders, hyperprolactinemia, sedation, orthostasis.", S(38))], "ix": [("Other dopamine blockers, metabolism inhibitors or inducers, central depressants.", S(38))],
         "pt": [*_pt, ("Weigh at every visit; glucose and lipids every 3–6 months.", "p. 549")]})
for _n in ("Aripiprazole", "Brexpiprazole", "Cariprazine"):
    card(4, _n, "Dopamine partial agonist antipsychotic", S(39), ["Antipsychotic", "Schizophrenia", "Bipolar disorder"], {
         "moa": [("Partial dopamine receptor agonism with serotonin-receptor effects.", S(39))], "ind": [("Schizophrenia, bipolar disorder, and selected antidepressant augmentation.", S(39))],
         "ae": [("Akathisia, activation or insomnia, nausea, impulse-control symptoms.", S(40))], "ix": [("Metabolism inhibitors or inducers.", S(40))],
         "pt": [("Lower prolactin and metabolic burden for some agents.", S(40)), *([("Long-acting injection available.", "p. 547")] if _n == "Aripiprazole" else [])]})
card(4, "Clozapine", _SGA, S(46), ["Antipsychotic", "Schizophrenia"], {
     "moa": [("Complex dopamine and serotonin effects with low striatal type 2 occupancy.", S(46))], "ind": [("Treatment-resistant schizophrenia; recurrent suicidal behavior in schizophrenia or schizoaffective disorder (oral).", S(46))],
     "ae": [("Severe neutropenia, myocarditis and cardiomyopathy, seizure.", S(47)), ("Severe constipation and ileus, metabolic effects, sialorrhea, orthostasis.", S(47))],
     "ix": [("Marrow-suppressive, sedating, anticholinergic, or seizure-threshold-lowering drugs; smoking changes metabolism.", S(47))],
     "pt": [("Requires absolute neutrophil count monitoring.", S(47)), ("Fever, chest pain, or constipation needs same-day attention.", S(48)), ("Titrate slowly.", S(47))]})
for _n in ("Valbenazine", "Deutetrabenazine"):
    card(4, _n, "Vesicular monoamine transporter type 2 inhibitor", "p. 548", ["Tardive dyskinesia"], {
         "moa": [("Reversibly reduces dopamine release.", "p. 548")], "ind": [("Tardive dyskinesia.", S(42) + "; p. 548")], "ae": [("Fatigue, somnolence, headache; less often QT prolongation.", "p. 548")]})
_ADHD = ["ADHD"]
for _n, _rt in (("Methylphenidate", "Oral; transdermal for selected products."), ("Dexmethylphenidate", "Oral.")):
    card(4, _n, "Central nervous system stimulant", S(50), _ADHD, {
         "moa": [("Blocks norepinephrine and dopamine transporters.", S(50))], "ind": [("Attention-deficit/hyperactivity disorder and selected narcolepsy.", S(50))],
         "ae": [("Reduced appetite, insomnia, higher heart rate and blood pressure, anxiety; tics may change.", S(51))], "ix": [("Monoamine oxidase inhibitors; other sympathomimetics.", S(51))],
         "pt": [("Monitor growth, appetite, sleep, blood pressure, pulse, diversion, and misuse.", S(51))], "extra": [(_rt, S(50))]})
for _n, _rt in (("Mixed amphetamine salts", "Oral."), ("Dextroamphetamine", "Oral or transdermal."), ("Lisdexamfetamine", "Oral.")):
    card(4, _n, "Amphetamine stimulant", S(52), _ADHD, {
         "moa": [("Increases catecholamine release and reverses the transporter.", S(52))], "ind": [("Attention-deficit/hyperactivity disorder and selected narcolepsy.", S(52))],
         "ae": [("Reduced appetite, insomnia, higher heart rate and blood pressure, anxiety, psychosis or mania.", S(53))], "ix": [("Monoamine oxidase inhibitors; other sympathomimetics; urine pH changes elimination.", S(53))],
         "pt": [("Monitor growth, sleep, mood, psychosis, diversion, and misuse.", S(53))], "extra": [(_rt, S(52))]})
card(4, "Atomoxetine", "Selective norepinephrine reuptake inhibitor", S(54), _ADHD, {
     "moa": [("Blocks norepinephrine transporters.", S(54))], "ind": [("Attention-deficit/hyperactivity disorder (oral).", S(54))], "contra": [("Monoamine oxidase inhibitors.", S(55))],
     "ae": [("Suicidal ideation in children and adolescents; liver injury warning.", S(55)), ("Gastrointestinal effects, reduced appetite, sleepiness or insomnia, higher heart rate and blood pressure.", S(55))],
     "ix": [("Strong 2D6 inhibitors increase exposure.", S(55))], "pt": [("Delayed benefit compared with stimulants.", S(55))]})
card(4, "Viloxazine", "Serotonergic-noradrenergic nonstimulant", S(56), _ADHD, {
     "moa": [("Modulates norepinephrine and serotonin signaling.", S(56))], "ind": [("Attention-deficit/hyperactivity disorder (oral, extended release).", S(56))],
     "contra": [("Monoamine oxidase inhibitors; sensitive or narrow-therapeutic-index 1A2 substrates.", S(57))], "ae": [("Suicidal thoughts and behaviors, somnolence, fatigue, reduced appetite, insomnia, heart-rate increase.", S(57))],
     "pt": [("Monitor suicidal thoughts, blood pressure, pulse, sleep, and mood activation.", S(57))]})
for _n in ("Guanfacine", "Clonidine"):
    card(4, _n, "Central alpha-2 adrenergic receptor agonist", S(58), _ADHD, {
         "ind": [("Attention-deficit/hyperactivity disorder (extended release), especially with tics, poor sleep, or hyperarousal.", S(58))], "moa": [("Strengthens prefrontal cortical regulation.", S(58))],
         "ae": [("Sedation, hypotension, bradycardia, dizziness, dry mouth.", S(59))], "pt": [("Taper; monitor blood pressure, pulse, sedation, and school-day function.", S(59))]})

# ---------------------------------------------------------------- Period 5: seizure and migraine
LEC = "L05"
_EPI = ("Do not stop abruptly: seizures can return.", S(35))
_DEPR = ("Opioids, ethanol, and other central depressants add sedation and respiratory depression.", S(23))
_NAV = "Sodium-channel antiseizure medication"
card(5, "Phenytoin", _NAV, S(12), ["Seizure", "Status epilepticus"], {
     "moa": [("Enhances fast sodium-channel inactivation and reduces sustained high-frequency firing.", S(12))], "ind": [("Focal-onset and selected generalized tonic-clonic seizures (oral, intravenous).", S(12))],
     "contra": [("Can worsen absence and myoclonic seizures.", S(10) + "; p. 437")],
     "ae": [("Dizziness, diplopia, ataxia, skin reactions.", S(13)), ("Toxicity: nystagmus, ataxia, confusion. Long term: gingival overgrowth, bone and skin effects.", S(33)), ("Cardiac effects with rapid intravenous use.", S(13))],
     "ix": [("Enzyme inducer: lowers hormonal contraceptives and many drugs.", S(13, 35) + "; p. 438"), ("Many protein-binding interactions; valproate raises the free level.", S(13) + "; p. 437")],
     "pt": [("Nonlinear kinetics: a small dose change can cause a large level change.", S(33)), ("Therapeutic level 10–20 mcg/mL; read it with the albumin.", "p. 437; p. 438"), _EPI]})
card(5, "Fosphenytoin", _NAV, S(12), ["Seizure", "Status epilepticus"], {
     "moa": [("Prodrug of phenytoin: enhances fast sodium-channel inactivation.", S(12) + "; p. 437")], "ind": [("Longer-acting intravenous control in status epilepticus.", S(38, 41))],
     "ae": [("Cardiac and blood-pressure effects; tissue toxicity considerations.", S(41))], "ix": [("The same interactions as phenytoin.", S(41) + "; p. 437")],
     "pt": [("Better local tolerability than intravenous phenytoin.", S(33)), ("Monitor blood pressure and cardiac rhythm.", S(33, 41))]})
card(5, "Carbamazepine", "Sodium-channel antiseizure medication; mood stabilizer", S(12), ["Seizure", "Bipolar disorder"], {
     "moa": [("Enhances fast sodium-channel inactivation.", S(12))], "ind": [("Focal-onset and selected generalized tonic-clonic seizures (oral).", S(12)), ("Trigeminal neuralgia: usually first choice.", "p. 433")],
     "contra": [("Can worsen absence and myoclonic seizures.", S(10) + "; p. 432")],
     "ae": [("Dizziness, diplopia, ataxia, skin reactions.", S(13)), ("Agranulocytosis and aplastic anemia are rare.", S(34)), ("Stevens-Johnson syndrome: higher risk with HLA-B*1502.", "p. 436")],
     "ix": [("Autoinduction and many enzyme interactions, including hormonal contraceptives.", S(34, 35))], "pt": [("Review blood counts, liver, sodium, skin, and genetic risk.", S(13)), _EPI]})
card(5, "Oxcarbazepine", _NAV, S(12), ["Seizure"], {
     "moa": [("Enhances fast sodium-channel inactivation.", S(12))], "ind": [("Focal-onset and selected generalized tonic-clonic seizures (oral).", S(12))], "ae": [("Hyponatremia can be prominent.", S(13, 34)), ("Dizziness, diplopia, ataxia, skin reactions.", S(13))],
     "contra": [("Cross-reactive skin risk with carbamazepine.", S(34))], "ix": [("Fewer enzyme interactions than carbamazepine; can still weaken hormonal contraceptives.", S(34) + "; p. 436")], "pt": [("Check sodium.", S(36)), _EPI]})
card(5, "Lacosamide", "Slow sodium-channel inactivation enhancer", S(14), ["Seizure"], {
     "moa": [("Enhances slow inactivation of voltage-gated sodium channels.", S(14))], "ind": [("Focal seizures; adjunctive therapy for primary generalized tonic-clonic seizures (oral, intravenous).", S(14))],
     "ae": [("Dizziness, diplopia, ataxia, cardiac conduction slowing.", S(15))], "ix": [("Other conduction-slowing medications.", S(15))], "pt": [("Low interaction burden.", S(15)), ("Review conduction risk and kidney/liver function.", S(15)), _EPI]})
for _n, _ind, _pt in (("Levetiracetam", "Focal and selected generalized seizures; status epilepticus, off-label (oral, intravenous).", [("Requires kidney-function adjustment.", S(17)), ("Among the lowest known fetal risks.", "p. 456")]),
                      ("Brivaracetam", "Focal seizures (oral, intravenous).", [("May suit a patient whose mood suffered on levetiracetam; no benefit in combining them.", "p. 443")])):
    card(5, _n, "Synaptic vesicle protein 2A ligand", S(16), ["Seizure", *(["Status epilepticus"] if _n == "Levetiracetam" else [])], {
         "moa": [("Binds synaptic vesicle protein 2A and modulates neurotransmitter release.", S(16))], "ind": [(_ind, S(16))], "ae": [("Somnolence, dizziness, irritability, aggression or mood change.", S(17))],
         "ix": [("Few major pharmacokinetic interactions.", S(17))], "pt": [("Monitor behavioral and psychiatric effects.", S(17)), *_pt, _EPI]})
for _n, _pt in (("Gabapentin", [("May aggravate absence and myoclonic seizures.", "p. 439")]), ("Pregabalin", [("Also approved for fibromyalgia.", "p. 439")])):
    card(5, _n, "Alpha-2-delta calcium-channel ligand", S(18), ["Seizure", "Pain"], {
         "moa": [("Binds alpha-2-delta subunits of voltage-gated calcium channels and reduces excitatory transmitter release. Not a GABA receptor agonist.", S(18, 19))], "ind": [("Adjunctive focal-seizure treatment; neuropathic pain and selected other uses (oral).", S(18))],
         "ae": [("Dizziness, somnolence, edema, weight gain, misuse potential.", S(19))], "ix": [("Opioids and other depressants increase respiratory and sedation risk.", S(19))], "pt": [("Adjust for kidney function.", S(19)), *_pt]})
card(5, "Ethosuximide", "T-type calcium-current inhibitor", S(20), ["Seizure"], {
     "moa": [("Reduces thalamic T-type calcium currents.", S(20))], "ind": [("Absence seizures (oral).", S(20))], "ae": [("Gastrointestinal effects, fatigue, headache; skin or blood reactions are uncommon but serious.", S(21))],
     "ix": [("Few major interactions; valproate raises its level.", S(21) + "; p. 449")], "pt": [("Not broad-spectrum: does not cover tonic-clonic seizures.", S(21) + "; p. 448"), _EPI]})
card(5, "Valproate", "Broad-spectrum antiseizure medication; mood stabilizer", S(24), ["Seizure", "Status epilepticus", "Migraine", "Bipolar disorder"], {
     "moa": [("Multiple actions, including sodium-channel effects and increased GABA availability.", S(24))], "ind": [("Multiple generalized and focal seizure types; bipolar disorder; migraine prevention (oral, intravenous).", S(24)), ("Longer-acting intravenous control in status epilepticus.", S(38, 41))],
     "contra": [("Migraine prevention during pregnancy or without effective contraception.", S(25)), ("Avoid in major liver disease.", S(41)), ("Urea-cycle disorders.", "p. 447")],
     "ae": [("Liver injury, pancreatitis, thrombocytopenia, hyperammonemia, major fetal risk.", S(25)), ("Weight gain, tremor.", S(25))], "ix": [("Enzyme inhibition and protein binding: raises lamotrigine markedly.", S(25, 27))],
     "pt": [("Monitor liver, platelets, and reproductive counseling.", S(25)), _EPI]}, ["Valproic acid", "Divalproex"])
card(5, "Lamotrigine", "Broad-spectrum antiseizure medication; mood stabilizer", S(26), ["Seizure", "Bipolar disorder"], {
     "moa": [("Inhibits voltage-gated sodium channels and reduces glutamate release.", S(26))], "ind": [("Focal and generalized seizures; bipolar maintenance (oral).", S(26))], "ae": [("Serious rash; dizziness, diplopia, ataxia.", S(27))],
     "ix": [("Valproate markedly increases exposure.", S(27)), ("Enzyme inducers and estrogen-containing contraceptives lower exposure.", S(27))],
     "pt": [("Slow titration reduces rash risk; retitrate after an interruption.", S(27)), ("Among the lowest known fetal risks.", "p. 456"), _EPI]})
card(5, "Topiramate", "Broad-spectrum antiseizure medication", S(28), ["Seizure", "Migraine"], {
     "moa": [("Multiple actions: sodium-channel inhibition, GABA enhancement, glutamate antagonism, carbonic anhydrase inhibition.", S(28))], "ind": [("Focal and generalized seizures; migraine prevention (oral).", S(28))],
     "contra": [("Avoid in pregnancy when possible: oral clefts.", "p. 456")], "ae": [("Cognitive slowing, paresthesias, weight loss.", S(29)), ("Kidney stones, metabolic acidosis, eye emergency.", S(29))],
     "ix": [("Other carbonic anhydrase inhibitors; hormonal contraception concerns at higher exposure.", S(29))], "pt": [("Sudden eye pain or blurred vision needs same-day care: angle-closure glaucoma.", S(29) + "; p. 447"), ("Monitor bicarbonate, stones, cognition, weight, vision.", S(29)), _EPI]})
card(5, "Perampanel", "AMPA glutamate receptor antagonist", S(30), ["Seizure"], {
     "moa": [("Noncompetitive antagonist of the AMPA glutamate receptor.", S(30))], "ind": [("Focal and generalized tonic-clonic seizures (oral).", S(30))], "ae": [("Dizziness, gait impairment, falls, aggression and serious behavioral effects.", S(31))],
     "ix": [("Enzyme inducers reduce exposure; central depressants add sedation.", S(31))], "pt": [("Monitor mood, aggression, falls, and driving safety.", S(31)), ("Long half-life (70–110 hours) prolongs adverse effects.", S(31) + "; p. 443")]})
card(5, "Phenobarbital", "Barbiturate; GABA-A receptor enhancer", S(22), ["Seizure"], {
     "ind": [("Status epilepticus and selected chronic seizure syndromes.", S(22)), ("First-line for seizures in newborns.", "p. 444")], "ae": [("Sedation, respiratory depression, cognitive impairment, tolerance and dependence.", S(23))], "ix": [_DEPR, ("Enzyme induction.", S(23))],
     "pt": [("Narrower safety margin than a benzodiazepine.", S(23)), _EPI]})
for _n, _rt in (("Lorazepam", ("Intravenous first choice in status epilepticus; longer-lasting than diazepam.", S(39) + "; p. 455")), ("Midazolam", ("Intramuscular when there is no intravenous line.", S(39, 40) + "; p. 454")), ("Diazepam", ("Rectal gel or nasal spray for seizure clusters at home.", S(39) + "; p. 456"))):
    card(5, _n, "Benzodiazepine", S(22), ["Seizure", "Status epilepticus"], {
         "ind": [("Status epilepticus and out-of-hospital seizure rescue.", S(39))], "ae": [("Respiratory depression, hypotension, sedation.", S(40))], "ix": [("Opioids, ethanol, and other depressants.", S(40))],
         "pt": [_rt, ("Give promptly while supporting the airway; repeat doses increase respiratory risk.", S(40))]})
for _n, _w, _d in (("Tiagabine", "GABA reuptake inhibitor", ("Can cause nonconvulsive status epilepticus.", "p. 440")), ("Vigabatrin", "GABA transaminase inhibitor", ("Permanent bilateral visual field loss.", "p. 452")), ("Felbamate", "NMDA receptor antagonist", ("Aplastic anemia and hepatic failure: refractory seizures only.", "p. 445"))):
    card(5, _n, _w, S(6), ["Seizure"], {"moa": [({"Tiagabine": "Inhibits GABA reuptake.", "Vigabatrin": "Inhibits GABA breakdown.", "Felbamate": "Antagonizes the NMDA glutamate receptor."}[_n], S(6))],
         "ind": [({"Tiagabine": "Adjunct for focal seizures.", "Vigabatrin": "Infantile spasms; refractory focal seizures.", "Felbamate": "Refractory focal seizures and Lennox-Gastaut syndrome."}[_n], {"Tiagabine": "p. 440", "Vigabatrin": "p. 452", "Felbamate": "p. 445"}[_n])], "ae": [_d]})
for _n, _r in (("Sumatriptan", "Oral, intranasal, subcutaneous."), ("Rizatriptan", ""), ("Zolmitriptan", ""), ("Naratriptan", "")):
    card(5, _n, "Triptan (serotonin 1B/1D agonist)", S(45), ["Migraine"], {
         "moa": [("Activates serotonin receptors in trigeminovascular pathways and reduces neuropeptide signaling.", S(45))], "ind": [("Acute migraine treatment.", S(45))],
         "contra": [("Coronary artery disease, uncontrolled hypertension, significant vascular disease.", S(46)), ("Another triptan or an ergot within 24 hours.", S(46))],
         "ae": [("Tingling or warmth, dizziness, neck or chest pressure, rare vasospasm.", S(46))], "ix": [("Other serotonergic medications.", S(46))],
         "pt": [("Match the route to nausea and needed onset.", S(46)), ("Overuse headache at 10 or more days a month.", S(60))]})
card(5, "Lasmiditan", "Serotonin 1F agonist", S(47), ["Migraine"], {
     "moa": [("Activates serotonin type 1F receptors without direct vasoconstriction.", S(47))], "ind": [("Acute migraine treatment (oral).", S(47))], "ae": [("Dizziness, sedation, paresthesias, driving impairment.", S(48))],
     "ix": [("Other central depressants and serotonergic medications.", S(48))], "pt": [("No driving for at least 8 hours after dosing.", S(48)), ("No vasoconstriction: an option when a triptan is unsafe.", S(48, 61))]})
for _n, _ind, _r, _ae in (("Ubrogepant", "Acute migraine treatment (oral).", S(49), ("Nausea, somnolence or dry mouth, hypersensitivity; hypertension, Raynaud phenomenon.", S(50))), ("Zavegepant", "Acute migraine treatment (intranasal).", S(49), ("Nausea, hypersensitivity; hypertension, Raynaud phenomenon.", S(50))),
                          ("Rimegepant", "Acute migraine treatment and prevention (oral).", S(49, 57), ("Nausea, hypersensitivity, constipation, fatigue; hypertension, Raynaud phenomenon.", S(50, 58))), ("Atogepant", "Migraine prevention (oral).", S(57), ("Nausea, constipation, fatigue; hypertension, Raynaud phenomenon.", S(58)))):
    card(5, _n, "CGRP receptor antagonist (gepant)", _r, ["Migraine"], {
         "moa": [("Blocks calcitonin gene-related peptide receptors.", _r)], "ind": [(_ind, _r)], "ae": [_ae],
         "ix": [("Strong metabolism inhibitors or inducers affect oral agents.", S(50, 58))], "pt": [("No vasoconstriction.", S(50, 58)), ("Review liver/kidney function.", S(50, 58))]})
for _n, _r in (("Eptinezumab", "Intravenous."), ("Fremanezumab", "Subcutaneous."), ("Galcanezumab", "Subcutaneous.")):
    card(5, _n, "CGRP ligand antibody", S(53), ["Migraine"], {
         "moa": [("Binds the calcitonin gene-related peptide ligand and reduces receptor activation.", S(53))], "ind": [("Migraine prevention.", S(53))], "ae": [("Injection or infusion reactions, hypersensitivity, constipation (varies), hypertension, Raynaud phenomenon.", S(54))],
         "ix": [("Few pharmacokinetic interactions.", S(54))], "pt": [("Long duration simplifies adherence but prolongs adverse effects.", S(54)), ("Pregnancy experience is limited.", S(54))]})
card(5, "Erenumab", "CGRP receptor antibody", S(55), ["Migraine"], {
     "moa": [("Binds the calcitonin gene-related peptide receptor.", S(55))], "ind": [("Migraine prevention (subcutaneous).", S(55))], "ae": [("Constipation, injection reaction, hypertension warning, Raynaud phenomenon.", S(56))],
     "ix": [("Few pharmacokinetic interactions.", S(56))], "pt": [("Monitor bowel function and blood pressure.", S(56)), ("The only one of the four antibodies that targets the receptor.", S(53, 55))]})
for _n, _r in (("Dihydroergotamine", "Intranasal, intravenous, intramuscular."), ("Ergotamine", "Oral or rectal, depending on product.")):
    card(5, _n, "Ergot alkaloid", S(51), ["Migraine"], {
         "moa": [("Activates multiple serotonin and adrenergic receptors: prolonged vasoconstriction.", S(51))], "ind": [("Selected acute migraine treatment.", S(51))], "contra": [("Pregnancy and vascular disease.", S(52)), ("A triptan within 24 hours.", S(46))],
         "ae": [("Nausea, vasospasm, ischemia; fibrotic complications with sustained exposure.", S(52))], "ix": [("Triptans, strong metabolism inhibitors, other vasoconstrictors: severe ischemia.", S(52))]})
for _n, _pt in (("Propranolol", "Migraine prevention: consider airway, pulse, and blood pressure."), ("Amitriptyline", "Migraine prevention: useful when sleep is poor or pain is present."), ("Venlafaxine", "Migraine prevention: match to blood pressure.")):
    card(5, _n, {"Propranolol": "Nonselective beta blocker", "Amitriptyline": "Tricyclic antidepressant", "Venlafaxine": "Serotonin-norepinephrine reuptake inhibitor (SNRI)"}[_n], S(59), ["Migraine"], {"ind": [(_pt, S(59))]})
card(5, "OnabotulinumtoxinA", "Botulinum toxin", S(59), ["Migraine"], {"ind": [("Prevention of selected chronic migraine.", S(43, 59))], "pt": [("Patient-specific use.", S(59))]})

# ---------------------------------------------------------------- Period 6: movement and neurologic disorders
LEC = "L06"
_PD = ["Parkinson disease"]
card(6, "Levodopa/carbidopa", "Dopamine precursor combination", S(10), _PD, {
     "moa": [("Levodopa enters the brain and becomes dopamine; carbidopa reduces peripheral levodopa metabolism.", S(10))], "ind": [("Most effective symptomatic treatment for Parkinson disease motor symptoms (oral, enteral suspension).", S(10))],
     "contra": [("Nonselective monoamine oxidase inhibitors; 14-day washout.", S(11)), ("Psychosis, angle-closure glaucoma.", "p. 523")],
     "ae": [("Nausea, orthostasis, dyskinesia, motor fluctuations, hallucinations, confusion.", S(11))], "ix": [("Protein-rich meals alter absorption; dopamine blockers oppose effect.", S(11))],
     "pt": [("Use the lowest exposure that provides acceptable function; avoid abrupt discontinuation.", S(11)), ("Carbidopa limits peripheral effects but not central complications.", S(11))]}, ["Carbidopa/levodopa", "Levodopa", "Carbidopa"])
for _n, _rt, _x in (("Pramipexole", "Oral.", [("Cleared by the kidney: adjust the dose.", "p. 524")]), ("Ropinirole", "Oral.", [("Cleared by CYP1A2.", "p. 524")]), ("Rotigotine", "Transdermal.", [("Application-site reactions.", "p. 524")])):
    card(6, _n, "Dopamine receptor agonist", S(12), _PD, {
         "moa": [("Directly stimulates dopamine receptors.", S(12))], "ind": [("Early or adjunct Parkinson disease treatment.", S(12))], "contra": [("Avoid initial use over age 70 or with cognitive impairment or hallucinations.", S(13))],
         "ae": [("Nausea, orthostasis, hallucinations, sleep attacks, edema, impulse-control disorders.", S(13))], "ix": [("Dopamine antagonists oppose effect; central depressants add sedation.", S(13))],
         "pt": [("Counsel patient and family on impulse control and sleep attacks.", S(13)), *_x], "extra": [(_rt, S(12))]})
card(6, "Apomorphine", "Dopamine receptor agonist (rescue)", S(12), _PD, {
     "moa": [("Directly stimulates dopamine receptors.", S(12))], "ind": [("Selected off episodes in Parkinson disease (subcutaneous).", S(12))], "contra": [("5-HT₃ antagonists such as ondansetron.", S(13))],
     "ae": [("Nausea, orthostasis, hallucinations, sleep attacks, edema, impulse-control disorders.", S(13))], "pt": [("Works within about 10 minutes; pretreat with trimethobenzamide for nausea.", "p. 526")]})
for _n, _i, _x in (("Selegiline", "Early monotherapy or adjunct treatment (oral).", [("Metabolites can worsen insomnia.", S(15))]), ("Rasagiline", "Early monotherapy or adjunct treatment (oral).", []), ("Safinamide", "Adjunct to levodopa (oral).", [("Has additional glutamate effects.", S(15))])):
    card(6, _n, "Monoamine oxidase type B inhibitor", S(14), _PD, {
         "moa": [("Reduces dopamine breakdown by inhibiting monoamine oxidase type B.", S(14))], "ind": [(_i, S(14))], "contra": [("Meperidine, tramadol, dextromethorphan.", S(15))],
         "ae": [("Nausea, insomnia, dyskinesia, hallucinations, orthostasis.", S(15))], "ix": [("Serotonin syndrome and hypertensive crisis risk; levodopa adverse effects may increase.", S(15))], "pt": [("Selectivity decreases at excessive exposure.", S(15)), *_x]})
for _n, _x in (("Entacapone", [("Taken with each levodopa dose; no liver toxicity reported.", "p. 526")]), ("Opicapone", [("Once daily at bedtime.", "p. 526")]), ("Tolcapone", [("Can cause severe liver injury; requires stringent monitoring.", S(17))])):
    card(6, _n, "Catechol-O-methyltransferase (COMT) inhibitor", S(16), _PD, {
         "moa": [("Reduces levodopa metabolism and prolongs levodopa effect.", S(16))], "ind": [("Adjunct for wearing-off motor fluctuations (oral).", S(16))], "ae": [("Dyskinesia, diarrhea, orthostasis, orange-brown urine, hallucinations.", S(17))],
         "ix": [("Levodopa exposure increases; review other COMT substrates.", S(17))], "pt": [("Use only with levodopa.", S(17)), *_x]})
card(6, "Amantadine", "NMDA receptor antagonist with dopaminergic effects", S(18), _PD, {
     "moa": [("Reduces N-methyl-D-aspartate receptor signaling and may increase dopamine release.", S(18))], "ind": [("Parkinson disease symptoms and levodopa-induced dyskinesia (oral).", S(18)), ("Drug-induced parkinsonism.", S(39))],
     "ae": [("Confusion, hallucinations, edema, livedo reticularis, insomnia.", S(19))], "ix": [("Other central nervous system medications add confusion.", S(19))], "pt": [("Adjust for kidney function; taper after sustained use.", S(19))]})
for _n, _rt in (("Trihexyphenidyl", "Oral."), ("Benztropine", "Oral, intramuscular.")):
    card(6, _n, "Central antimuscarinic", S(20), ["Parkinson disease", "Movement disorder"], {
         "moa": [("Reduces striatal muscarinic receptor signaling.", S(20))], "ind": [("Selected tremor-predominant Parkinson disease and drug-induced parkinsonism.", S(20)), *([("Acute dystonia.", S(39))] if _n == "Benztropine" else [])],
         "contra": [("Avoid in older adults or cognitive impairment when possible.", S(21))], "ae": [("Memory impairment, confusion, blurred vision, dry mouth, urinary retention, constipation.", S(21))], "ix": [("Other antimuscarinics add toxicity.", S(21))],
         "pt": [("Helps tremor, not bradykinesia.", S(21)), ("May worsen tardive dyskinesia.", S(39))], "extra": [(_rt, S(20))]})
_VM = "Vesicular monoamine transporter type 2 (VMAT2) inhibitor"
for _n in ("Tetrabenazine", "Deutetrabenazine", "Valbenazine"):
    card(6, _n, _VM, S(27), ["Huntington disease", *(["Tardive dyskinesia"] if _n != "Tetrabenazine" else [])], {
         "moa": [("Reduces monoamine storage in vesicles and decreases dopamine release.", S(27))], "ind": [("Chorea associated with Huntington disease (oral).", S(27)), *([("Tardive dyskinesia.", S(40))] if _n != "Tetrabenazine" else [])],
         "contra": [("Suicidality or inadequately treated depression in Huntington disease.", S(28))] if _n != "Valbenazine" else [],
         "ae": [("Depression, suicidal ideation, akathisia, parkinsonism, sedation, cardiac repolarization effects.", S(28))], "ix": [("Monoamine oxidase inhibitors, dopamine blockers, central depressants; metabolism interactions vary.", S(28))],
         "pt": [("Assess depression and suicide risk before and during therapy; titrate to function.", S(28)), *([("CYP2D6 inhibitors raise its level.", "p. 531")] if _n == "Tetrabenazine" else [])]})
for _n in ("Clonidine", "Guanfacine"):
    card(6, _n, "Central alpha-2 adrenergic receptor agonist", S(32), ["Tics"], {"ind": [("Tic disorders, especially with attention-deficit/hyperactivity disorder or hyperarousal.", S(32))], "pt": [("Taper rather than stop abruptly.", S(33))]})
for _n in ("Aripiprazole", "Risperidone"):
    card(6, _n, "Second-generation antipsychotic", S(34), ["Tics"], {"ind": [("Moderate to severe tic disorders when benefits justify risk.", S(34))], "pt": [("Lowest effective exposure; monitor movement, metabolic, prolactin, mood, and impulse-control effects.", S(35))]})
card(6, "Interferon beta", "Injectable disease-modifying therapy", S(45), ["Multiple sclerosis"], {
     "moa": [("Alters immune signaling.", S(45))], "ind": [("Relapsing forms of multiple sclerosis (subcutaneous, intramuscular).", S(45))], "ae": [("Flu-like symptoms, liver and blood effects, injection reactions.", S(46))],
     "ix": [("Other immune-modifying therapy increases infection burden.", S(46))], "pt": [("Monitor blood counts, liver tests, mood.", S(46))]})
card(6, "Peginterferon beta-1a", "Injectable disease-modifying therapy (interferon beta)", "P2 L06 S45; drug guide", ["Multiple sclerosis"], {
     "moa": [("Alters immune signaling.", S(45))], "ind": [("Relapsing forms of multiple sclerosis (subcutaneous, intramuscular).", S(45) + "; drug guide")],
     "ae": [("Flu-like symptoms, liver and blood effects, injection reactions.", S(46))],
     "ix": [("Other immune-modifying therapy increases infection burden.", S(46))], "pt": [("Monitor blood counts, liver tests, mood, and disease activity.", S(46))]})
card(6, "Glatiramer", "Injectable disease-modifying therapy", S(45), ["Multiple sclerosis"], {
     "moa": [("Modifies antigen-specific immune responses.", S(45))], "ind": [("Relapsing forms of multiple sclerosis (injection).", S(45))], "ae": [("Injection reactions, immediate post-injection reaction, anaphylaxis.", S(46))],
     "ix": [("Other immune-modifying therapy increases infection burden.", S(46))], "pt": [("Monitor injection reactions and disease activity.", S(46))]}, ["Glatiramer acetate"])
for _n, _c, _x in (("Natalizumab", "Monoclonal antibody (multiple sclerosis)", ""), ("Ocrelizumab", "Anti-CD20 monoclonal antibody", " Also primary progressive multiple sclerosis."), ("Alemtuzumab", "Monoclonal antibody (multiple sclerosis)", ""), ("Teriflunomide", "Oral disease-modifying therapy", ""), ("Cladribine", "Oral disease-modifying therapy", "")):
    card(6, _n, _c, S(47), ["Multiple sclerosis"], {"ind": [("Disease modification in multiple sclerosis." + _x, S(44, 47))], "ae": [("Infection, autoimmune, and infusion risks differ by antibody." if "ntibody" in _c else "Mechanism and monitoring differ from the other oral therapies.", S(47))],
         "pt": [("Infection screening and vaccination review; pregnancy planning; monitoring specific to the agent.", S(48))]})
card(6, "Riluzole", "Glutamate-modulating medication", S(50), ["Amyotrophic lateral sclerosis"], {
     "moa": [("Reduces glutamatergic signaling through multiple proposed mechanisms.", S(50))], "ind": [("Disease-slowing treatment of amyotrophic lateral sclerosis (oral).", S(50))], "ae": [("Nausea, weakness, liver injury; neutropenia is uncommon.", S(51))],
     "ix": [("Smoking and metabolism interactions can change exposure.", S(51))], "pt": [("Monitor liver tests. Benefit is modest, not restorative.", S(51))]})
card(6, "Edaravone", "Free-radical scavenger", S(52), ["Amyotrophic lateral sclerosis"], {
     "moa": [("Free-radical scavenging; exact therapeutic mechanism unknown.", S(52))], "ind": [("Disease-slowing treatment of amyotrophic lateral sclerosis (intravenous, oral suspension).", S(52))], "contra": [("Sulfite hypersensitivity.", S(53))],
     "ae": [("Contusion, gait disturbance, headache, hypersensitivity.", S(53))], "ix": [("Few major pharmacokinetic interactions.", S(53))], "pt": [("Discuss treatment burden and eligible-patient evidence.", S(53))]})
card(6, "Tofersen", "Antisense oligonucleotide", S(54), ["Amyotrophic lateral sclerosis"], {
     "moa": [("Targets superoxide dismutase 1 messenger RNA, reducing protein production.", S(54))], "ind": [("Amyotrophic lateral sclerosis with a pathogenic SOD1 gene variant (intrathecal).", S(54))],
     "ae": [("Pain, fatigue, cerebrospinal fluid white cells; myelitis or radiculitis, raised intracranial pressure, aseptic meningitis.", S(55))], "ix": [("Few traditional metabolism interactions.", S(55))], "pt": [("Requires genetic confirmation and specialist administration. Accelerated approval.", S(55))]})
card(6, "Istradefylline", "Adenosine A2A receptor antagonist", "p. 527", _PD, {"moa": [("Selective antagonist of the adenosine A2A receptor.", "p. 527")], "ind": [("Reduces off periods in patients taking carbidopa-levodopa.", "p. 527")], "ae": [("Dyskinesia, hallucinations, dizziness, constipation, nausea.", "p. 527")]})
card(6, "Pimavanserin", "Serotonin 5-HT2A inverse agonist", "p. 522", _PD, {"ind": [("Hallucinations and delusions of Parkinson disease psychosis.", "p. 522")], "contra": [("Avoid with QT prolongation; not for dementia-related psychosis.", "p. 522")]})

# ---------------------------------------------------------------- Period 7: opioids and substance use
LEC = "L07"
_OP = ["Pain"]
_FULL = "Full mu opioid receptor agonist"
for _n, _rt, _x in (("Morphine", "Oral, intravenous, subcutaneous, intramuscular.", [("Polar metabolites can accumulate in kidney impairment: prolonged sedation or neuroexcitation.", S(17))]),
                    ("Hydromorphone", "Oral, intravenous, subcutaneous, intramuscular.", [("Polar metabolites can accumulate in kidney impairment.", S(17))]),
                    ("Oxycodone", "Oral.", []), ("Hydrocodone", "Oral.", [])):
    card(7, _n, _FULL, S(9), _OP, {
         "moa": [("Activates mu opioid receptors in brain, spinal cord, and peripheral tissues.", S(9))], "ind": [("Moderate to severe acute pain and selected chronic pain.", S(9))],
         "ae": [("Sedation, respiratory depression, constipation, nausea, miosis, pruritus, urinary retention.", S(10))], "ix": [("Benzodiazepines, ethanol, gabapentinoids, and other depressants increase toxicity.", S(10))],
         "pt": [("Start immediate-release; start bowel prevention; monitor breathing, sedation, falls, misuse risk.", S(10)), ("Sleep apnea magnifies the breathing risk.", S(18)), *_x], "extra": [(_rt, S(9))]})
card(7, "Codeine", "Opioid agonist (prodrug)", "p. 585", _OP, {
     "moa": [("Converted to morphine by CYP2D6.", "p. 585")], "ind": [("Mild to moderate pain; cough at a low dose.", "p. 601")],
     "pt": [("Poor metabolizers get no relief; ultra-rapid metabolizers risk respiratory depression. Avoid in children.", "p. 585")]})
card(7, "Meperidine", "Opioid agonist with antimuscarinic effects", "p. 598", _OP, {
     "ae": [("Seizures from normeperidine at high doses or with reduced kidney function.", "p. 584"), ("Tachycardia.", "p. 591")], "ix": [("Monoamine oxidase inhibitors: hyperpyrexic coma.", "p. 597")]})
card(7, "Fentanyl", "Highly potent synthetic opioid agonist", S(11), [*_OP, "Anesthesia"], {
     "moa": [("Potent full mu opioid receptor agonism with rapid brain entry.", S(11))], "ind": [("Anesthesia and severe pain; transdermal only for opioid-tolerant chronic pain patients.", S(11))], "contra": [("Transdermal products are not for acute pain or opioid-naive patients.", S(12))],
     "ae": [("Profound respiratory depression, chest-wall rigidity with rapid high exposure, sedation, constipation.", S(12))], "ix": [("Strong metabolism inhibitors increase exposure; other depressants add toxicity.", S(12))],
     "pt": [("Heat can increase patch absorption.", S(12)), ("No clinically important active kidney-cleared metabolites.", S(17))]})
card(7, "Methadone", "Long-acting full mu opioid receptor agonist", S(13, 27), [*_OP, "Opioid use disorder"], {
     "moa": [("Mu opioid receptor agonism plus NMDA receptor and monoamine effects.", S(13)), ("Suppresses withdrawal and craving.", S(27))], "ind": [("Pain; opioid use disorder treatment through an authorized program.", S(13, 27))],
     "ae": [("Respiratory depression, QT prolongation and torsades de pointes, sedation, constipation.", S(14, 28))], "ix": [("Many metabolism interactions; other cardiac-risk and sedative medications.", S(14))],
     "pt": [("Long, variable half-life creates accumulation risk; careful titration, especially early and at dose changes.", S(14, 28)), ("Useful with high tolerance or prior treatment response.", S(31))]})
for _n, _x in (("Tramadol", [("Contraindicated under age 12, and under 18 following tonsillectomy or adenoidectomy.", S(16))]), ("Tapentadol", [])):
    card(7, _n, "Atypical opioid analgesic", S(15), _OP, {
         "moa": [("Mu opioid receptor agonism plus monoamine reuptake effects." + (" Depends partly on active metabolism." if _n == "Tramadol" else ""), S(15))], "ind": [("Selected moderate pain (oral).", S(15))], "contra": [("Monoamine oxidase inhibitors; 14-day washout.", S(16)), *_x],
         "ae": [("Sedation, respiratory depression, seizure, serotonin syndrome, nausea.", S(16))], "ix": [("Serotonergic medications; other depressants.", S(16))], "pt": [("Not a safer substitute for opioids; review kidney, liver, and interactions.", S(16))]})
card(7, "Naloxone", "Opioid receptor antagonist (emergency reversal)", S(21), ["Opioid overdose"], {
     "moa": [("Competitively blocks opioid receptors.", S(21))], "ind": [("Emergency reversal of opioid-induced respiratory depression (intranasal, intramuscular, intravenous, subcutaneous).", S(21))],
     "ae": [("Precipitated withdrawal, agitation, vomiting, pain recurrence, rare pulmonary edema.", S(22))], "ix": [("Antagonizes opioids; no reversal of nonopioid sedatives.", S(22))],
     "pt": [("Support ventilation before and after. Can wear off first; repeat intranasal every 2–3 minutes as needed.", S(22))]})
card(7, "Buprenorphine", "Partial mu opioid receptor agonist", S(25), ["Opioid use disorder", *_OP], {
     "moa": [("High-affinity partial mu agonism and kappa antagonism.", S(25))], "ind": [("Opioid use disorder and selected pain applications (sublingual/buccal, long-acting injection).", S(25))],
     "ae": [("Sedation, constipation, precipitated withdrawal, respiratory depression with co-sedatives.", S(26))], "ix": [("Benzodiazepines, alcohol, other depressants; full agonists may be displaced.", S(26))],
     "pt": [("Begin in appropriate withdrawal or with a validated alternative induction strategy.", S(26)), ("Do not withhold solely because benzodiazepines are used.", S(26))]}, ["Buprenorphine/naloxone"])
card(7, "Naltrexone", "Long-acting opioid receptor antagonist", S(29), ["Opioid use disorder", "Alcohol use disorder"], {
     "moa": [("Blocks opioid receptors and prevents opioid effects.", S(29))], "ind": [("Relapse prevention after complete opioid withdrawal; also alcohol use disorder (intramuscular extended release preferred; oral).", S(29))],
     "ae": [("Nausea, headache, liver effects, precipitated withdrawal.", S(30))], "ix": [("Blocks opioid analgesia; other hepatotoxic medications.", S(30))], "pt": [("Requires opioid abstinence, typically 7–14 days. Overdose risk after discontinuation.", S(30))]})
card(7, "Cocaine", "Monoamine transporter inhibitor", S(37), ["Substance use"], {
     "moa": [("Blocks dopamine, norepinephrine, and serotonin transporters; also blocks sodium channels.", S(37))], "ind": [("No routine therapeutic systemic use; local anesthetic use is specialized.", S(37))],
     "ae": [("Hypertension, tachycardia, arrhythmia, ischemia, seizure, hyperthermia, psychosis.", S(38))], "ix": [("Other sympathomimetics; cardiac-risk and serotonergic medications.", S(38))], "pt": [("Toxicity: benzodiazepines for agitation or seizure; sodium bicarbonate for sodium-channel cardiotoxicity.", S(38))]})
for _n in ("Amphetamine", "Methamphetamine"):
    card(7, _n, "Monoamine-releasing stimulant", S(39), ["ADHD" if _n == "Amphetamine" else "Substance use"], {
         "moa": [("Reverses monoamine transporters and disrupts vesicular monoamine storage.", S(39))], "ind": [("Selected agents treat attention deficit hyperactivity disorder or narcolepsy; high misuse risk.", S(39))], "contra": [("Monoamine oxidase inhibitors; 14-day washout.", S(40))],
         "ae": [("Hypertension, tachycardia, hyperthermia, agitation, psychosis, seizure.", S(40))], "ix": [("Other sympathomimetics and serotonergic medications.", S(40))], "pt": [("Withdrawal: fatigue, sleep change, depressed mood, craving.", S(40))]})
card(7, "MDMA", "Substituted amphetamine", S(41), ["Substance use"], {
     "moa": [("Reverses monoamine transporters, prominently increasing serotonin release.", S(41))], "ind": [("No routine approved therapeutic use.", S(41))], "ae": [("Hyperthermia, hyponatremia, serotonin syndrome, cardiovascular toxicity, mood decline after use.", S(42))],
     "ix": [("Other serotonergic medications and stimulants.", S(42))], "pt": [("Heat, exertion, and excessive water intake can worsen toxicity.", S(42))]}, ["Methylenedioxymethamphetamine"])
for _n, _i in (("Tetrahydrocannabinol", "Cannabis; see dronabinol for medical use."), ("Dronabinol", "Refractory chemotherapy-induced nausea; AIDS-related anorexia (oral)."), ("Nabilone", "Refractory chemotherapy-induced nausea (oral).")):
    card(7, _n, "Cannabinoid receptor agonist", S(45), ["Substance use"] if _n[0] == "T" else ["Nausea"], {
         "moa": [("Activates cannabinoid type 1 and type 2 receptors; central effects are mainly type 1.", S(45))], "ind": [(_i, S(45))], "ae": [("Dizziness, drowsiness, tachycardia, orthostasis, impaired memory and coordination, psychosis at high exposure.", S(46))],
         "ix": [("Alcohol and other depressants add impairment; metabolism interactions.", S(46))], "pt": [("Driving and cognitive impairment are clinically important.", S(46))]}, ["THC"] if _n[0] == "T" else [])
card(7, "Cannabidiol", "Purified cannabidiol", S(47), ["Seizures"], {
     "moa": [("Complex mechanism; not direct cannabinoid type 1 or 2 receptor agonism.", S(47))], "ind": [("Lennox-Gastaut syndrome, Dravet syndrome, tuberous sclerosis complex (oral).", S(47))], "ae": [("Somnolence, diarrhea, reduced appetite, liver injury.", S(48))],
     "ix": [("Clobazam and valproate; many metabolism interactions.", S(48))], "pt": [("Monitor liver tests. Not the same as nonstandard retail products.", S(48))]})
for _n, _al in (("Psilocybin", []), ("Lysergic acid diethylamide", ["LSD"]), ("Mescaline", [])):
    card(7, _n, "Serotonergic psychedelic", S(49), ["Substance use"], {
         "moa": [("Partial agonism at serotonin type 2A receptors.", S(49))], "ind": [("No FDA-approved therapeutic indications; investigational use.", S(49))], "ae": [("Perceptual alteration, anxiety or panic, hypertension, psychosis risk in susceptible patients.", S(50))],
         "ix": [("Serotonergic and psychiatric medications may alter effects.", S(50))], "pt": [("Supportive care in a low-stimulation environment.", S(50))]}, _al)
for _n, _i, _al in (("Ketamine", "Anesthesia; off-label depression or pain treatment (intravenous, intramuscular).", []), ("Phencyclidine", "No therapeutic use.", ["PCP"])):
    card(7, _n, "Dissociative NMDA receptor antagonist", S(51), ["Anesthesia"] if _n == "Ketamine" else ["Substance use"], {
         "moa": [("Blocks N-methyl-D-aspartate receptor channels.", S(51))], "ind": [(_i, S(51))], "ae": [("Dissociation, hypertension, agitation, psychosis, nystagmus, injury risk.", S(52))],
         "ix": [("Other central depressants and sympathomimetics.", S(52))], "pt": [("Severe agitation may require sedation and medical monitoring.", S(52))]}, _al)
card(7, "Methylnaltrexone", "Peripheral mu opioid receptor antagonist", "p. 602", ["Constipation"], {"moa": [("Blocks opioid receptors in the gut; does not cross the blood-brain barrier.", "p. 602")], "ind": [("Opioid-induced constipation.", "p. 602")]})
card(7, "Nalmefene", "Opioid receptor antagonist", "p. 601", ["Opioid overdose"], {"moa": [("Pure opioid antagonist.", "p. 601")], "ind": [("Opioid overdose; half-life 8–10 hours, longer than naloxone.", "p. 601")]})


# ================================================================ Boxed warnings (student drug study guide, Periods 1-7)
# ---- Period 1
boxed(["Salmeterol"], "used alone in asthma, without an inhaled corticosteroid, it raises the risk of asthma-related death.", lec="L01")
boxed(["Montelukast"], "serious neuropsychiatric events, including suicidal thoughts and behavior.", lec="L01")
boxed(["Omalizumab"], "anaphylaxis after any dose, even after long-term use. Start in a health care setting and observe.", lec="L01")
boxed(["Reslizumab"], "anaphylaxis with infusion. Observe patients and be ready to treat it.", lec="L01")
boxed(["Isoniazid"], "severe, sometimes fatal hepatitis. Risk rises with age and daily alcohol use; monitor for liver symptoms.", lec="L01")
# ---- Period 2
boxed(["Midodrine"], "marked supine hypertension. Use only when severely impaired despite standard care.", lec="L02")
# metoprolol is left out on purpose: the study guide lists it, but its FDA label no longer boxes the abrupt-stop warning
boxed(["Atenolol"], "stopping abruptly can cause severe angina, myocardial infarction, and ventricular arrhythmias.", lec="L02")
boxed(["Nadolol"], "stopping abruptly can worsen angina and cause myocardial infarction. Taper over 1–2 weeks.", lec="L02")
boxed(["Timolol"], "(oral): stopping abruptly can worsen angina and cause myocardial infarction. Taper over 1–2 weeks.", lec="L02")
# ---- Period 3
_BZ_BOX = ("deep sedation, respiratory depression, coma, and death with opioids; abuse, misuse, and addiction; "
           "dependence, with life-threatening withdrawal (seizures) if stopped abruptly.",)
boxed(["Alprazolam", "Clonazepam", "Temazepam", "Triazolam", "Chlordiazepoxide", "Oxazepam"], *_BZ_BOX, lec="L03")
boxed(["Lorazepam", "Diazepam"], *_BZ_BOX, lec="L03 L05")
boxed(["Midazolam"], "respiratory depression and arrest, especially with rapid injection; in neonates, severe hypotension and seizures.", *_BZ_BOX, lec="L03 L05")
boxed(["Flumazenil"], "seizures, especially with long-term benzodiazepine use or serious tricyclic overdose.", lec="L03")
boxed(["Zolpidem", "Zaleplon", "Eszopiclone"], "complex sleep behaviors (sleep-walking, sleep-driving) can cause serious injury or death. Stop if one occurs.", lec="L03")
boxed(["Disulfiram"], "never give to someone intoxicated with alcohol or without their full knowledge.", lec="L03")
# ---- Period 4
_SUI = "increased suicidal thoughts and behavior in children, adolescents, and young adults (under 25)."
_DEM = "increased mortality in older adults with dementia-related psychosis."
_ABU = "abuse, misuse, and addiction can lead to overdose and death."
boxed(["Fluoxetine", "Sertraline", "Escitalopram", "Citalopram", "Paroxetine", "Fluvoxamine", "Venlafaxine", "Desvenlafaxine", "Duloxetine", "Levomilnacipran",
       "Amitriptyline", "Nortriptyline", "Imipramine", "Clomipramine", "Desipramine", "Phenelzine", "Mirtazapine", "Trazodone", "Vortioxetine", "Vilazodone"], _SUI, lec="L04")
boxed(["Bupropion"], _SUI, lec="L01 L04")
boxed(["Selegiline"], "(skin patch, for depression): " + _SUI + " Never under age 12.", lec="L04", label=True)
boxed(["Tranylcypromine"], _SUI, "hypertensive crisis with tyramine-rich foods or interacting drugs.", lec="L04")
boxed(["Lithium"], "toxicity occurs close to therapeutic levels. Monitor serum levels.", lec="L04")
boxed(["Haloperidol", "Fluphenazine", "Chlorpromazine", "Perphenazine", "Olanzapine", "Ziprasidone", "Paliperidone"], _DEM, lec="L04")
boxed(["Risperidone"], _DEM, lec="L04 L06")
boxed(["Quetiapine", "Lurasidone", "Brexpiprazole", "Cariprazine"], _DEM, _SUI, lec="L04")
boxed(["Aripiprazole"], _DEM, _SUI, lec="L04 L06")
boxed(["Clozapine"], "severe neutropenia; orthostatic hypotension, bradycardia, and syncope; seizures; myocarditis, pericarditis, and cardiomyopathy.", _DEM, lec="L04", label=True)
boxed(["Methylphenidate", "Dexmethylphenidate", "Mixed amphetamine salts", "Dextroamphetamine", "Lisdexamfetamine"], _ABU, lec="L04")
boxed(["Amphetamine", "Methamphetamine"], _ABU, lec="L07")
boxed(["Atomoxetine"], "increased suicidal thoughts in children and adolescents.", lec="L04")
boxed(["Viloxazine"], "suicidal thoughts and behavior.", lec="L04")
# ---- Period 5
boxed(["Phenytoin"], "(intravenous): rapid infusion can cause severe hypotension and arrhythmias.", lec="L05")
boxed(["Fosphenytoin"], "rapid infusion can cause severe hypotension and arrhythmias.", lec="L05")
boxed(["Carbamazepine"], "serious skin reactions (SJS/TEN), strongly linked to HLA-B*1502 in patients of Asian ancestry.", "aplastic anemia and agranulocytosis.", lec="L05")
boxed(["Valproate"], "liver failure, sometimes fatal: highest risk under age 2 and in mitochondrial disease.",
      "fetal harm (neural tube defects, other major malformations, lower IQ); pancreatitis, sometimes fatal.", lec="L05")
boxed(["Lamotrigine"], "serious rash, including Stevens-Johnson syndrome. Risk rises with valproate, a high starting dose, or fast titration.", lec="L05")
boxed(["Perampanel"], "serious psychiatric and behavioral reactions: hostility, aggression, homicidal ideation. Reduce the dose or stop.", lec="L05")
boxed(["Dihydroergotamine", "Ergotamine"], "with strong CYP3A4 inhibitors (protease inhibitors, macrolides): vasospasm with cerebral or limb ischemia.", lec="L05")
# ---- Period 6
boxed(["Tolcapone"], "potentially fatal acute liver failure. Use only if other add-on drugs fail; monitor liver tests.", lec="L06")
boxed(["Tetrabenazine", "Deutetrabenazine", "Valbenazine"], "depression and suicidality in patients with Huntington disease.", lec="L06")
boxed(["Glatiramer"], "life-threatening anaphylaxis, from the first dose to years later. Stop and seek care at once.", lec="L06")
# ---- Period 7
_OP_BOX = ("addiction, abuse, and misuse; life-threatening respiratory depression, worse with benzodiazepines or other CNS depressants; "
           "accidental ingestion; neonatal opioid withdrawal syndrome.")
_KIDS = "ultra-rapid CYP2D6 metabolism has caused deaths in children: never under 12, or under 18 after tonsil or adenoid surgery."
_OP_3A4 = _OP_BOX[:-1] + "; CYP3A4 inhibitors raise its level."
boxed(["Morphine", "Hydromorphone", "Tapentadol"], _OP_BOX, lec="L07")
boxed(["Oxycodone", "Hydrocodone"], _OP_3A4, lec="L07")
boxed(["Fentanyl"], _OP_3A4.replace("ingestion", "exposure"), "(patch): heat on the patch raises absorption and has caused fatal overdose.", lec="L07")
boxed(["Methadone"], "life-threatening QT prolongation.", _OP_BOX, "for opioid use disorder, dispensed only through authorized programs.", lec="L07")
boxed(["Tramadol"], _OP_BOX, _KIDS, "CYP3A4 and CYP2D6 interactions change its level.", lec="L07", label=True)
boxed(["Buprenorphine"], "(extended-release injection): serious harm or death if given intravenously; restricted program only.",
      "(pain patch, buccal film): the same opioid warnings as full agonists. Sublingual products for opioid use disorder have no boxed warning.", lec="L07")
boxed(["Cocaine"], "high potential for abuse and dependence.", lec="L07")

# ---------------- boxed on the FDA label, not marked in the study guide (owner asked for them to be added, January 2027)
boxed(["Moxifloxacin"], "tendinitis and tendon rupture, peripheral neuropathy, and CNS effects that can be permanent; worsens myasthenia gravis.", label=True)
boxed(["Tobramycin"], "(injection): kidney injury, irreversible hearing and balance loss, and fetal harm.", label=True)
boxed(["Methacholine"], "severe bronchoconstriction, even at the lowest dose. Never use when baseline FEV1 is low (under 60% predicted).", label=True)
boxed(["Phenobarbital"], "(Sezaby injection, for newborns): deep sedation, respiratory depression, and death with opioids; dependence and withdrawal.", label=True)
boxed(["Vigabatrin"], "permanent vision loss, at any dose and any time. Test vision at baseline and at least every 3 months.", label=True)
boxed(["Felbamate"], "aplastic anemia and acute liver failure. Only for severe epilepsy when the benefit outweighs the risk.", label=True)
boxed(["Natalizumab"], "progressive multifocal leukoencephalopathy (PML), a usually fatal or disabling brain infection. Stop at the first sign; restricted program.", label=True)
boxed(["Alemtuzumab"], "serious autoimmunity, infusion reactions, stroke, and malignancies. Restricted program.", label=True)
boxed(["Teriflunomide"], "liver injury, including liver failure; fetal harm. Check liver tests and exclude pregnancy before starting.", label=True)
boxed(["Cladribine"], "(oral): malignancies and fetal harm. Contraindicated with current cancer or pregnancy.", label=True)
boxed(["Codeine"], _OP_BOX, _KIDS, label=True)
boxed(["Meperidine"], _OP_3A4, "never with, or within 14 days of, an MAO inhibitor.", label=True)
boxed(["Pimavanserin"], _DEM, label=True)
boxed(["Botulinum toxin"], "toxin effect can spread from the injection site: weakness, trouble swallowing or breathing, even death. Risk is greatest in children treated for spasticity.", label=True)
