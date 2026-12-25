// Printable cheat sheets: one A4/Letter page each, black on white when printed.
import { TERRITORIES } from './stemi.js';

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
    </table>` },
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

export class SheetsPage {
  constructor(main, id) {
    const one = SHEETS.find((s) => s.id === id);
    const list = one ? [one] : SHEETS;
    main.innerHTML = `
      <section class="sheets">
        <div class="page-head no-print">
          <p class="eyebrow">Cheat sheets</p><h1>One page each, made to print</h1>
          <p class="lead">Print a single sheet or all of them (they print black on white, one per page, whatever theme you use on screen).</p>
          <div class="chips">${SHEETS.map((s) => `<a class="chip${s === one ? ' on' : ''}" href="#/sheets/${s.id}">${esc(s.title)}</a>`).join('')}${one ? '<a class="chip" href="#/sheets">All sheets</a>' : ''}</div>
          <p><button class="btn primary" id="print">Print ${one ? 'this sheet' : 'all sheets'}</button></p>
        </div>
        ${list.map((s) => `<article class="sheet panel"><header><h2>${esc(s.title)}</h2><span>EKG Mastery · study aid</span></header>${s.html}</article>`).join('')}
      </section>`;
    main.querySelector('#print').onclick = () => window.print();
  }
}
