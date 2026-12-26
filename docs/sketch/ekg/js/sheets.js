// Printable cheat sheets: one A4/Letter page each, black on white when printed.
import { TERRITORIES } from './stemi.js';
import { RHYTHMS, simSource } from './sources.js';
import { drawStatic } from './monitor.js';
import { pickWindow } from './compare.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const flow = (rows) => `<div class="flow">${rows.map((r) => `<div class="fl-row">${r.map((b) => `<div class="fl-box ${b.k || ''}">${b.h ? `<b>${b.h}</b>` : ''}${b.t ? `<span>${b.t}</span>` : ''}</div>`).join('')}</div>`).join('<div class="fl-arrow">↓</div>')}</div>`;

export const SHEETS = [
  { id: 'normals', title: 'Normal values & measuring', html: `
    <table class="sh-t">
      <tr><th>Paper (25 mm/s, 10 mm/mV)</th><td>Small box 1 mm = 40 ms and 0.1 mV · big box 5 mm = 200 ms and 0.5 mV · 5 big boxes = 1 s</td></tr>
      <tr><th>Heart rate</th><td>60–100/min. Regular: 300 ÷ big boxes between R waves, or 1500 ÷ small boxes. Irregular: QRS complexes in 6 s × 10.</td></tr>
      <tr><th>P wave</th><td>Under 120 ms wide and under 2.5 mm tall in II; upright in I and II, inverted in aVR. Sinus = a P before every QRS, a QRS after every P, same shape.</td></tr>
      <tr><th>PR interval</th><td>120–200 ms, start of P to start of QRS. Over 200 = first-degree AV block. Under 120 with a delta wave = pre-excitation (WPW).</td></tr>
      <tr><th>QRS duration</th><td>Under 110 ms narrow · 110–119 incomplete block / nonspecific delay · 120 ms or more wide (BBB, ventricular origin, paced, hyperkalemia, drugs).</td></tr>
      <tr><th>QT / QTc</th><td>QRS start to T end; exclude U waves. Bazett QTc = QT ÷ √RR(s); Fridericia QT ÷ ∛RR(s) is better at fast or slow rates. Prolonged: ≥ 450 ms men, ≥ 460 ms women. Over 500 ms: high torsades risk. Under 340–360 ms: short QT.</td></tr>
      <tr><th>Axis</th><td>Normal −30° to +90° · left axis deviation −30° to −90° · right +90° to +180° · extreme −90° to −180°. Quick: I and aVF both positive = normal; I+ aVF− = check II (positive = normal, negative = LAD); I− aVF+ = RAD; both negative = extreme.</td></tr>
      <tr><th>LVH voltage</th><td>Sokolow–Lyon: S in V1 + R in V5 or V6 ≥ 35 mm. Cornell: R in aVL + S in V3 > 28 mm (men), > 20 mm (women). Supportive: lateral ST depression / T inversion ("strain").</td></tr>
      <tr><th>Bundle branch blocks</th><td>RBBB: QRS ≥ 120, rSR′ in V1, wide slurred S in I and V6. LBBB: QRS ≥ 120, broad notched R in I, aVL, V5–V6, deep S in V1, no septal q in lateral leads; ST/T discordant.</td></tr>
      <tr><th>Fascicular blocks</th><td>LAFB: axis −45° to −90°, qR in aVL, rS in II, III, aVF. LPFB: axis over +90° with rS in I, qR in III (exclude RVH and other causes).</td></tr>
    </table>
    <p class="sh-note">The reading order that never skips a step: rate → rhythm → axis → intervals (PR, QRS, QT) → hypertrophy → ST segments and T waves → compare with an old ECG.</p>` },
  { id: 'avblock', title: 'AV block: which degree?', html: `
    ${flow([
      [{ h: 'Is every P followed by a QRS?' }],
      [{ h: 'Yes', t: 'PR over 200 ms, constant → <b>first-degree AV block</b>', k: 'ok' }, { h: 'No: some P waves are blocked', t: 'Look at the PR of the conducted beats', k: 'q' }],
      [{ h: 'PR lengthens, then a P is dropped', t: '<b>Mobitz I (Wenckebach)</b>. Usually the AV node; narrow QRS; often benign.' }, { h: 'PR constant, then a sudden drop', t: '<b>Mobitz II</b>. Below the AV node; often wide QRS; can progress to complete block: pace.', k: 'bad' }, { h: 'Every other P blocked (2:1)', t: '<b>2:1 AV block</b>: cannot tell I from II. Narrow QRS → probably nodal; wide → probably infranodal.' }],
      [{ h: 'Two or more P waves in a row blocked', t: '<b>High-grade (advanced) AV block</b>', k: 'bad' }, { h: 'No relationship at all: P waves march through, R–R regular, PR varies', t: '<b>Third-degree (complete) block</b>. Narrow escape (40–60) = junctional; wide escape (20–40) = ventricular.', k: 'bad' }],
    ])}
    <table class="sh-t">
      <tr><th>Trick</th><td>Map the P waves first with calipers (P–P is regular in sinus rhythm), then ask which ones conduct.</td></tr>
      <tr><th>Atropine</th><td>Works at the AV node (first-degree, Wenckebach); often fails in infranodal block (Mobitz II, complete block with wide escape) and after heart transplant.</td></tr>
      <tr><th>Unstable bradycardia</th><td>Atropine 1 mg IV every 3–5 min (max 3 mg) → transcutaneous pacing, or dopamine 5–20 mcg/kg/min, or epinephrine 2–10 mcg/min → expert consult, transvenous pacing.</td></tr>
      <tr><th>Look for causes</th><td>Inferior MI (RCA supplies the AV node), drugs (beta-blockers, calcium-channel blockers, digoxin), hyperkalemia, Lyme disease, raised vagal tone.</td></tr>
    </table>` },
  { id: 'tachy', title: 'Tachycardia: narrow or wide?', html: `
    ${flow([
      [{ h: 'Rate over 100 with a pulse. Unstable?', t: 'Hypotension, altered mental status, signs of shock, ischemic chest pain, acute heart failure' }],
      [{ h: 'Yes → synchronized cardioversion', t: 'Narrow regular 50–100 J · narrow irregular (AF) 120–200 J biphasic · wide regular 100 J · wide irregular: defibrillation dose, NOT synchronized', k: 'bad' }, { h: 'No → QRS width', k: 'q' }],
      [{ h: 'Narrow (< 120 ms), regular', t: 'Sinus tach · SVT (AVNRT, AVRT) · atrial flutter 2:1 (rate ≈ 150) · atrial tachycardia. Vagal manoeuvres → adenosine 6 mg, then 12 mg (rapid push + flush).' }, { h: 'Narrow, irregular', t: 'AF · flutter with variable block · MAT. Rate control (beta-blocker or diltiazem); anticoagulation decision. Treat the cause of MAT (lung disease).' }],
      [{ h: 'Wide (≥ 120 ms), regular', t: 'VT until proven otherwise · SVT with aberrancy · pre-excited tachycardia. Expert consult; amiodarone 150 mg over 10 min or procainamide; adenosine only if regular and monomorphic.', k: 'bad' }, { h: 'Wide, irregular', t: 'AF with bundle branch block · pre-excited AF (WPW: NO AV-nodal blockers, give procainamide or cardiovert) · polymorphic VT / torsades (magnesium 1–2 g IV).', k: 'bad' }],
    ])}
    <table class="sh-t">
      <tr><th>Favours VT</th><td>AV dissociation (P waves marching through) · capture or fusion beats · precordial concordance (all V-leads point the same way) · extreme axis (−90° to ±180°) · QRS over 160 ms · history of MI or cardiomyopathy.</td></tr>
      <tr><th>Never</th><td>Calcium-channel blockers for a wide tachycardia of unknown origin · AV-nodal blockers in pre-excited AF · adenosine for irregular or polymorphic wide-complex tachycardia.</td></tr>
      <tr><th>Sinus or not?</th><td>Sinus tach builds up and slows gradually and has a cause (pain, fever, bleeding, hypoxia, PE). Re-entry starts and stops abruptly. A fixed rate of ≈ 150 is flutter 2:1 until you have looked for flutter waves.</td></tr>
    </table>` },
  { id: 'stemi', title: 'STEMI: criteria, territories, mimics', html: `
    <table class="sh-t">
      <tr><th>Criteria (4th Universal Definition of MI)</th><td>New ST elevation at the J point in 2 contiguous leads: ≥ 1 mm in all leads except V2–V3; in V2–V3 ≥ 2 mm (men ≥ 40), ≥ 2.5 mm (men &lt; 40), ≥ 1.5 mm (women). Posterior V7–V9 ≥ 0.5 mm (≥ 1 mm men &lt; 40). Right V3R–V4R ≥ 0.5 mm (≥ 1 mm men &lt; 30).</td></tr>
    </table>
    <table class="sh-t sh-terr"><tr><th>Territory</th><th>ST elevation</th><th>Reciprocal</th><th>Artery</th></tr>
      ${TERRITORIES.map((t) => `<tr><td><b>${esc(t.name)}</b></td><td>${t.up.join(', ')}</td><td>${t.down.join(', ') || '—'}</td><td>${esc(t.artery)}</td></tr>`).join('')}</table>
    <table class="sh-t">
      <tr><th>STEMI equivalents</th><td>Posterior MI (ST depression V1–V3 with tall R) · new LBBB or paced rhythm meeting Sgarbossa / modified Sgarbossa criteria · de Winter T waves (upsloping ST depression with tall T in V1–V6) · Wellens (deep or biphasic T in V2–V3: critical LAD, pain-free) · ST elevation in aVR with diffuse depression (left main / multivessel).</td></tr>
      <tr><th>Sgarbossa (LBBB / paced)</th><td>Concordant ST elevation ≥ 1 mm (5 points) · concordant ST depression ≥ 1 mm in V1–V3 (3 points) · discordant ST elevation ≥ 5 mm (2 points). Original rule: ≥ 3 points. Modified (Smith) rule: any one of concordant STE ≥ 1 mm, concordant STD ≥ 1 mm in V1–V3, or discordant STE ≥ 25% of the preceding S-wave depth.</td></tr>
      <tr><th>Mimics</th><td>Early repolarization (notched J point, young, stable) · pericarditis (diffuse concave STE, PR depression, no reciprocal change except aVR/V1) · LVH (deep S V1–V3 with STE) · LBBB / paced · Brugada · left ventricular aneurysm (old Q waves, persistent STE) · hyperkalemia · Takotsubo.</td></tr>
      <tr><th>Inferior MI</th><td>Get V4R (RV involvement: fluids, avoid nitrates) and look at V1–V3 for posterior extension; watch for AV block.</td></tr>
    </table>` },
  { id: 'lytes', title: 'Electrolytes, drugs and the QT', html: `
    <table class="sh-t">
      <tr><th>Hyperkalemia</th><td>In rough order as K⁺ rises: tall, narrow, peaked T waves → PR lengthens, P flattens and disappears → QRS widens → bizarre wide complexes merging into a sine wave → VF, asystole or PEA. The ECG can be near-normal even at dangerous levels. Treat: IV calcium (membrane), insulin + glucose and nebulized albuterol (shift), remove K⁺ (dialysis, binders).</td></tr>
      <tr><th>Hypokalemia</th><td>Flattened T waves, ST depression, prominent U waves (T and U can fuse into a long "QU"), ectopy; risk of torsades and VF, worse with digoxin. Replace K⁺ and Mg²⁺.</td></tr>
      <tr><th>Hypercalcemia</th><td>Short QT (short ST segment); at very high levels, Osborn-like J waves and bradyarrhythmias.</td></tr>
      <tr><th>Hypocalcemia</th><td>Long QT from a long, flat ST segment (the T wave itself is normal).</td></tr>
      <tr><th>Hypomagnesemia</th><td>Long QT, torsades de pointes; often with low K⁺ and Ca²⁺. Magnesium 1–2 g IV for torsades.</td></tr>
      <tr><th>Hypothermia</th><td>Osborn (J) waves, bradycardia, long intervals, shivering artefact, AF; VF below about 28 °C.</td></tr>
      <tr><th>Digoxin</th><td>Effect: "reverse tick" sagging ST depression, short QT. Toxicity: almost any arrhythmia, classically atrial tachycardia with block, bidirectional VT, frequent PVCs, and AV block.</td></tr>
      <tr><th>Sodium-channel blockers (TCA overdose)</th><td>Wide QRS, tall terminal R in aVR, right axis shift, sinus tachycardia. Sodium bicarbonate.</td></tr>
      <tr><th>QT-prolonging drugs</th><td>Class IA and III antiarrhythmics, macrolides and fluoroquinolones, antipsychotics, methadone, ondansetron and others: check the QTc before and after starting them.</td></tr>
    </table>
    <p class="sh-note no-print">See it move: <a href="#/effects">potassium</a>, <a href="#/effects/drugs">drugs</a>, <a href="#/effects/qtc">QTc calculator</a>.</p>` },
  { id: 'acls', title: 'ACLS doses at a glance (adult)', html: `
    <table class="sh-t">
      <tr><th>VF / pulseless VT</th><td>CPR, shock (biphasic per manufacturer, often 120–200 J; monophasic 360 J), CPR 2 min. Epinephrine 1 mg IV/IO after the 2nd shock, then every 3–5 min. Amiodarone 300 mg after the 3rd shock, then 150 mg; or lidocaine 1–1.5 mg/kg, then 0.5–0.75 mg/kg.</td></tr>
      <tr><th>Asystole / PEA</th><td>CPR, epinephrine 1 mg as soon as possible, then every 3–5 min. No shock, no atropine. Hs and Ts: hypovolemia, hypoxia, hydrogen ion (acidosis), hypo-/hyperkalemia, hypothermia; tension pneumothorax, tamponade, toxins, thrombosis (pulmonary, coronary).</td></tr>
      <tr><th>CPR quality</th><td>100–120/min, at least 5 cm deep, full recoil, minimal pauses (under 10 s), avoid over-ventilation. End-tidal CO₂ under 10 mmHg: improve CPR; a sudden rise to 35–40: likely ROSC.</td></tr>
      <tr><th>Bradycardia with poor perfusion</th><td>Atropine 1 mg every 3–5 min (max 3 mg) → transcutaneous pacing, or dopamine 5–20 mcg/kg/min, or epinephrine 2–10 mcg/min.</td></tr>
      <tr><th>Tachycardia</th><td>Unstable: synchronized cardioversion. Stable narrow regular: vagal → adenosine 6 mg, then 12 mg. Stable wide: amiodarone 150 mg over 10 min (repeat as needed) or procainamide 20–50 mg/min (avoid if long QT or heart failure). Torsades: magnesium 1–2 g IV.</td></tr>
      <tr><th>After ROSC</th><td>SpO₂ 92–98%, systolic BP ≥ 90 / MAP ≥ 65, 12-lead ECG (STEMI → emergency angiography), deliberate temperature control and fever prevention if not following commands.</td></tr>
    </table>
    <p class="sh-note">Based on the AHA adult algorithms (2020 guidelines, 2023 focused update). Always follow current guidelines and local protocols.</p>` },
];

// ---- the two big ones: a cram sheet for the whole course, and one printed page to carry ----
// First moves, condensed from the ACLS, tachycardia, AV block and electrolyte sheets above.
const MOVE = {
  sinus_brady: 'Unstable: atropine 1 mg IV, then pace', sinus_tach: 'Treat the cause', afib: 'Rate control, stroke risk', afib_rvr: 'Stable: rate control. Unstable: synchronized shock', aflutter_21: 'As for AF. Vagal or adenosine only unmasks it', svt: 'Vagal, then adenosine 6 mg, then 12 mg',
  avrt_ortho: 'Vagal, then adenosine. Unstable: synchronized shock', avrt_anti: 'Procainamide. Unstable: synchronized shock', af_wpw: 'No AV-nodal blockers. Procainamide or cardiovert', mat: 'Treat the lungs and hypoxia', idioventricular: 'Do not suppress it', aivr: 'Usually leave it alone',
  vt: 'Pulse and stable: amiodarone 150 mg. Unstable: synchronized shock. No pulse: defibrillate', torsades: 'Magnesium 1–2 g IV. No pulse: defibrillate', vf_coarse: 'CPR and defibrillate', vf_fine: 'Still shockable: defibrillate', mobitz1: 'Often benign. Symptomatic: atropine', mobitz2: 'Prepare to pace', avb_high: 'Pace', avb3: 'Pace',
  pace_fail_capture: 'Symptomatic: transcutaneous pacing', asystole: 'CPR and epinephrine. No shock', p_asystole: 'Treat as asystole. Pacing may capture', hyperk: 'Calcium first, then shift, then remove', hypok: 'Replace K⁺ and Mg²⁺', long_qt: 'Stop QT drugs, correct K⁺ and Mg²⁺',
};
const STEPS8 = [['Rate', '300 ÷ big boxes, or QRS in 6 s × 10'], ['Rhythm', 'P before every QRS? Regular?'], ['Axis', 'I and aVF both up = normal'], ['PR', '120–200 ms'], ['QRS', 'Under 110 narrow, 120 or more wide'], ['QTc', 'Under 450 men, under 460 women'], ['Hypertrophy', 'S V1 + R V5 or V6 ≥ 35 mm'], ['ST and T', '2 contiguous leads, look for reciprocal change']];
const gallery = () => `<div class="cram-grid">${RHYTHMS.map((r) => `<a class="cram-r" href="#/explore?r=${r.id}"><canvas data-r="${r.id}" aria-hidden="true"></canvas><small>${esc(r.group)}</small><b>${esc(r.name)}</b><ul>${r.features.slice(0, 2).map((f) => `<li>${esc(f)}</li>`).join('')}</ul>${MOVE[r.id] ? `<p>${esc(MOVE[r.id])}</p>` : ''}</a>`).join('')}</div>`;
const part = (id) => { const x = SHEETS.find((q) => q.id === id); return `<section class="panel cram-s" id="cram-${id}"><h2>${esc(x.title)}</h2>${x.html}</section>`; };
const CRAM = () => `<nav class="cram-nav no-print" aria-label="Cram sheet sections">${[['steps', 'The read'], ['normals', 'Numbers'], ['rhythms', 'Every rhythm'], ['avblock', 'AV block'], ['tachy', 'Tachycardia'], ['stemi', 'STEMI'], ['lytes', 'Electrolytes, QT'], ['acls', 'ACLS doses']].map(([k, t]) => `<button class="chip" data-to="cram-${k}">${t}</button>`).join('')}</nav>
  <section class="panel cram-s" id="cram-steps"><h2>The read, in the same order every time</h2><ol class="cram-steps">${STEPS8.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol></section>
  ${part('normals')}<section class="panel cram-s" id="cram-rhythms"><h2>Every rhythm: what it shows, what you do</h2>${gallery()}</section>${['avblock', 'tachy', 'stemi', 'lytes', 'acls'].map(part).join('')}`;

const rows = (list) => list.map(([a, ...b]) => `<tr><th>${a}</th>${b.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('');
const POCKET = `<article class="sheet pocket"><header><h2>ECG pocket sheet</h2><span>Study aid. Follow local protocols and current guidelines.</span></header><div class="pk">
  <section><h3>Read in order</h3><p>Rate · rhythm · axis · PR · QRS · QTc · hypertrophy · ST and T · compare with the old ECG</p></section>
  <section><h3>Paper and rate</h3><table>${rows([['Small box', '40 ms, 0.1 mV'], ['Big box', '200 ms, 0.5 mV'], ['Regular', '300 ÷ big boxes: 300, 150, 100, 75, 60, 50'], ['Irregular', 'QRS in 6 s × 10']])}</table></section>
  <section><h3>Normal intervals</h3><table>${rows([['PR', '120–200 ms'], ['QRS', 'under 110 ms. Wide: 120 or more'], ['QTc', 'under 450 men, 460 women. Over 500: torsades risk'], ['Quick QT', 'T ends before halfway to the next QRS']])}</table></section>
  <section><h3>Axis</h3><table>${rows([['I up, aVF up', 'normal'], ['I up, aVF down', 'II up: normal. II down: left axis'], ['I down, aVF up', 'right axis'], ['Both down', 'extreme']])}</table></section>
  <section><h3>AV blocks</h3><table>${rows([['First degree', 'PR over 200 ms, every P conducts'], ['Mobitz I', 'PR grows, then a dropped QRS'], ['Mobitz II', 'PR constant, sudden dropped QRS: get the pacer'], ['Third degree', 'P and QRS unrelated: pace']])}</table></section>
  <section class="wide"><h3>Rhythm, clue, first move</h3><table class="three">${rows([
    ['Sinus tachycardia', '101–150, P before each QRS', 'Find the cause'], ['SVT', 'Regular, narrow, 150–220, no clear P', 'Vagal, adenosine 6 then 12 mg'], ['Flutter 2:1', 'Regular, about 150, sawtooth in II, III, aVF', 'Rate control'], ['AF', 'Irregularly irregular, no P', 'Rate control, stroke risk'], ['MAT', '3 or more P shapes, over 100', 'Treat the lungs'],
    ['Pre-excited AF', 'Fast, irregular, wide, changing shape', 'No nodal blockers. Procainamide or shock'], ['VT', 'Regular, wide: VT until proven otherwise', 'Stable: amiodarone 150 mg over 10 min'], ['Torsades', 'Twisting, long QT', 'Magnesium 1–2 g IV'], ['VF, pulseless VT', 'Chaos, or VT with no pulse', 'CPR, defibrillate, epinephrine 1 mg'], ['Asystole, PEA', 'Flat, or a rhythm with no pulse', 'CPR, epinephrine 1 mg, Hs and Ts'], ['Hyperkalemia', 'Peaked T, wide QRS, sine wave', 'Calcium, insulin + glucose, albuterol']])}</table></section>
  <section><h3>Bundle branch blocks</h3><table>${rows([['RBBB', 'rSR′ in V1, wide S in I and V6'], ['LBBB', 'Broad notched R in I and V6, deep S in V1. Use Sgarbossa for STEMI']])}</table></section>
  <section><h3>Unstable with a pulse?</h3><p>Low BP, altered, shock, ischemic pain, acute heart failure</p><table>${rows([['Fast', 'Synchronized shock. Narrow regular 50–100 J, AF 120–200 J, wide regular 100 J'], ['Slow', 'Atropine 1 mg every 3–5 min (max 3 mg), then pace, or dopamine or epinephrine drip']])}</table></section>
  <section><h3>Cardiac arrest</h3><table>${rows([['CPR', '100–120/min, 5 cm deep, pauses under 10 s'], ['Epinephrine', '1 mg every 3–5 min'], ['Amiodarone', '300 mg after the 3rd shock, then 150 mg']])}</table></section>
  <section><h3>STEMI map</h3><table class="three">${rows([['Inferior', 'II, III, aVF', 'RCA (most). Get V4R'], ['Anterior', 'V1–V4', 'LAD'], ['Lateral', 'I, aVL, V5, V6', 'Circumflex or diagonal'], ['Posterior', 'ST depression V1–V3', 'Get V7–V9']])}</table><p>1 mm or more in 2 contiguous leads. V2–V3: 2 mm (men 40+), 2.5 mm (men under 40), 1.5 mm (women)</p></section>
  <section><h3>Never</h3><p>Diltiazem or verapamil for a wide tachycardia you are not sure of. Nodal blockers in pre-excited AF. Nitrates in a right ventricular infarct.</p></section>
</div></article>`;

export class SheetsPage {
  constructor(main, id) {
    const one = SHEETS.find((s) => s.id === id), big = id === 'cram' || id === 'pocket', chips = [['cram', 'Cram sheet'], ['pocket', 'Pocket sheet'], ...(big ? [['', 'Single topics']] : SHEETS.map((s) => [s.id, s.title]))];
    const title = id === 'cram' ? ['The whole course, one scroll', 'Every number, every rhythm with its strip, and the first move. Tap a rhythm to open it live.'] : id === 'pocket' ? ['Pocket sheet', 'One printed page for the first day: numbers, rhythms and first moves.'] : one ? [one.title, 'One page. Prints black on white.'] : ['Sheets', 'Cram the whole course, or print one page to carry.'];
    main.innerHTML = `
      <section class="sheets">
        <div class="sheets-top no-print"><div><h1>${esc(title[0])}</h1><p class="lead">${title[1]}</p></div>${id !== 'cram' && (big || one) ? '<button class="btn primary big" id="print">Print this page</button>' : ''}</div>
        ${id && (one || big) ? `<div class="chips no-print">${chips.map(([k, t]) => `<a class="chip${k === id ? ' on' : ''}" href="#/sheets${k ? `/${k}` : ''}">${esc(t)}</a>`).join('')}</div>` : ''}
        ${id === 'cram' ? CRAM() : id === 'pocket' ? POCKET : one ? `<article class="sheet panel"><header><h2>${esc(one.title)}</h2><span>EKG Mastery · study aid</span></header>${one.html}</article>`
          : `<div class="go-grid two"><a class="go-card tall" href="#/sheets/cram"><strong>Cram sheet</strong><span>The whole course on one scroll: the read, the numbers, all ${RHYTHMS.length} rhythms with strips and first moves, STEMI, electrolytes and ACLS doses.</span></a><a class="go-card tall" href="#/sheets/pocket"><em>Print</em><strong>Pocket sheet</strong><span>One page for your pocket. Made for a first day on the floor, when you need an answer in five seconds.</span></a></div><h2 class="sheets-h">Single topics</h2><div class="go-grid three">${SHEETS.map((s) => `<a class="go-card" href="#/sheets/${s.id}"><strong>${esc(s.title)}</strong></a>`).join('')}</div>`}
      </section>`;
    const pb = main.querySelector('#print'); if (pb) pb.onclick = () => window.print();
    main.querySelectorAll('[data-to]').forEach((b) => { b.onclick = () => document.getElementById(b.dataset.to).scrollIntoView({ behavior: document.documentElement.dataset.motion === 'reduce' ? 'auto' : 'smooth', block: 'start' }); });
    const draw = (c) => { const src = simSource(c.dataset.r, 11, 24); drawStatic(c, src, { secs: 5, t0: pickWindow(src) }); };
    if ('IntersectionObserver' in window) { this.io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { this.io.unobserve(e.target); draw(e.target); } }), { rootMargin: '500px' }); main.querySelectorAll('canvas[data-r]').forEach((c) => this.io.observe(c)); } else main.querySelectorAll('canvas[data-r]').forEach(draw);
  }
  stop() { this.io?.disconnect(); }
}
