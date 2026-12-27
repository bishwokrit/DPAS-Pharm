// Rhythm catalogue: how each rhythm is built (exact timing rules), what it must measure as
// (spec, checked by tools/verify.mjs), and what to teach about it.
import { Timeline, render, FS } from './engine.js';

// --- helpers --------------------------------------------------------------
// run a sinus clock: calls onP(t, i) for each sinus P from t0 until end
function sinusClock(tl, rate, onP, { t0 = 0.25, jitter = 0.012, mod } = {}) {
  const r = tl.r; let t = t0, i = 0;
  while (t < tl.duration + 1) {
    onP(t, i++);
    let pp = 60 / rate;
    if (mod) pp *= mod(t);
    t += pp * (1 + jitter * r.normal());
  }
}
function conductAll(tl, rate, pr, morph = 'normal', extra = {}) {
  sinusClock(tl, rate, (t) => { const p = tl.P(t); tl.QRS(t + pr, { from: p, morph }); }, extra);
}
const prFor = (r, lo, hi) => r.range(lo, hi);

// --- catalogue -----------------------------------------------------------
// spec fields (checked from the waveform by the verifier):
//   rate: ventricular rate range (bpm) | regular: true/false/null | qrs: [min,max] ms
//   p: 'each' (every QRS preceded by a P), 'none', 'dissociated', 'more' (more P than QRS), 'any'
//   pr: [min,max] ms when constant; prPattern: 'progressive' | 'constant-drop'
export const RHYTHMS = [
  // ---------------- SINUS ----------------
  { id: 'nsr', name: 'Normal sinus rhythm', group: 'Sinus',
    build(tl) { const r = tl.r; conductAll(tl, r.range(64, 94), prFor(r, 0.14, 0.19)); },
    spec: { rate: [60, 100], regular: true, qrs: [70, 110], p: 'each', pr: [120, 200] },
    features: ['Upright P in II before every QRS, every P followed by a QRS', 'Rate 60–100', 'PR 120–200 ms, constant', 'Narrow QRS'],
    heart: 'sinus', shock: 'none' },
  { id: 'sinus_brady', name: 'Sinus bradycardia', group: 'Sinus',
    build(tl) { const r = tl.r; conductAll(tl, r.range(38, 54), prFor(r, 0.15, 0.20)); },
    spec: { rate: [35, 59], regular: true, qrs: [70, 110], p: 'each', pr: [120, 210] },
    features: ['Normal sinus P waves, 1:1 conduction', 'Rate below 60', 'PR normal and constant'],
    heart: 'sinus' },
  { id: 'sinus_tach', name: 'Sinus tachycardia', group: 'Sinus',
    build(tl) { const r = tl.r; tl.qtc = 0.38; conductAll(tl, r.range(106, 125), prFor(r, 0.12, 0.14), 'normal', { jitter: 0.006 }); },
    spec: { rate: [101, 135], regular: true, qrs: [70, 110], p: 'each', pr: [100, 170] },
    features: ['Upright P in II before every QRS (look just after the T wave)', 'Rate 101–150 (rarely >150 at rest)', 'Gradual onset/offset; look for the cause (pain, fever, hypovolemia, hypoxia, PE)'],
    heart: 'sinus' },
  { id: 'sinus_arrhythmia', name: 'Sinus arrhythmia', group: 'Sinus',
    build(tl) { const r = tl.r; const per = r.range(4, 5.5); const pr = prFor(r, 0.14, 0.18);
      conductAll(tl, r.range(62, 78), pr, 'normal', { jitter: 0.004, mod: (t) => 1 + 0.17 * Math.sin(2 * Math.PI * t / per) }); },
    spec: { rate: [50, 100], regular: false, qrs: [70, 110], p: 'each', pr: [120, 200] },
    features: ['Identical sinus P waves and constant PR', 'R–R varies gradually and cyclically (with breathing)', 'Normal finding, especially in the young'],
    heart: 'sinus' },
  { id: 'sinus_arrest', name: 'Sinus pause / arrest', group: 'Sinus',
    build(tl) { const r = tl.r; const rate = r.range(66, 82), pp = 60 / rate, pr = prFor(r, 0.14, 0.19);
      let t = 0.3, beat = 0, next = r.int(4, 6);
      while (t < tl.duration + 1) { const p = tl.P(t); tl.QRS(t + pr, { from: p }); beat++;
        if (beat === next) { t += pp * r.range(2.35, 2.75); next = beat + r.int(5, 7); tl.pauses = (tl.pauses || 0) + 1; } else t += pp * (1 + 0.01 * r.normal()); } },
    spec: { rate: [35, 100], regular: false, qrs: [70, 110], p: 'each', pr: [120, 200] },
    features: ['Sinus rhythm, then the sinus node simply stops: no P, no QRS', 'The pause is NOT an exact multiple of the P–P interval (that would suggest SA exit block)', 'Think sick sinus syndrome, vagal tone, drugs'],
    heart: 'sinus' },

  // ---------------- ATRIAL ----------------
  { id: 'pac', name: 'Sinus rhythm with PACs', group: 'Atrial',
    build(tl) { const r = tl.r; const rate = r.range(66, 84), pp = 60 / rate, pr = prFor(r, 0.14, 0.18);
      let t = 0.3, beat = 0, next = r.int(3, 5);
      while (t < tl.duration + 1) { const p = tl.P(t); tl.QRS(t + pr, { from: p }); beat++;
        if (beat === next) { const tp = t + pp * r.range(0.58, 0.70); const e = tl.P(tp, r.pick(['ect1', 'ect2', 'ect3']), { ectopic: true });
          tl.QRS(tp + pr + 0.02, { from: e }); t = tp + pp * 1.02; next = beat + r.int(4, 6); }
        else t += pp * (1 + 0.008 * r.normal()); } },
    spec: { rate: [55, 110], regular: false, qrs: [70, 110], p: 'most', pr: [110, 220] },
    features: ['Early beat with a P wave that looks different from the sinus P', 'Narrow QRS (normally conducted)', 'Pause after it is usually NOT fully compensatory (the sinus node is reset)'],
    heart: 'sinus' },
  { id: 'afib', name: 'Atrial fibrillation (controlled)', group: 'Atrial',
    build(tl) { const r = tl.r; const mean = 60 / r.range(70, 98); tl.cont('af', 0, tl.duration, { amp: r.range(0.05, 0.09), seed: r.int(1, 9999) });
      let t = 0.35; while (t < tl.duration + 1) { tl.QRS(t, { origin: 'conducted', info: { viaAF: true } }); t += Math.max(0.42, mean * r.range(0.6, 1.4)); } },
    spec: { rate: [55, 110], regular: false, qrs: [70, 110], p: 'none' },
    features: ['Irregularly irregular R–R with no pattern', 'No organized P waves; fibrillatory baseline (best seen in V1)', 'Narrow QRS unless there is a bundle branch block'],
    heart: 'af', shock: 'none' },
  { id: 'afib_rvr', name: 'Atrial fibrillation with RVR', group: 'Atrial',
    build(tl) { const r = tl.r; const mean = 60 / r.range(132, 165); tl.cont('af', 0, tl.duration, { amp: r.range(0.04, 0.08), seed: r.int(1, 9999) });
      let t = 0.3; while (t < tl.duration + 1) { tl.QRS(t, { info: { viaAF: true } }); t += Math.max(0.30, mean * r.range(0.72, 1.28)); } },
    spec: { rate: [115, 200], regular: false, qrs: [70, 110], p: 'none' },
    features: ['Fast, irregularly irregular, narrow complexes', 'No P waves', 'Unstable → synchronized cardioversion; stable → rate control (and think anticoagulation)'],
    heart: 'af', shock: 'sync-if-unstable' },
  { id: 'aflutter_21', name: 'Atrial flutter with 2:1 block', group: 'Atrial',
    build(tl) { buildFlutter(tl, () => 2); },
    spec: { rate: [125, 175], regular: true, qrs: [70, 110], p: 'flutter' },
    features: ['Regular narrow tachycardia at about 150 (300 ÷ 2): always suspect flutter', 'Sawtooth flutter waves, negative in II/III/aVF; one is often hidden in the QRS or T', 'Vagal maneuvers / adenosine slow the ventricles and unmask the waves (they do not convert flutter)'],
    heart: 'flutter', shock: 'sync-if-unstable' },
  { id: 'aflutter_41', name: 'Atrial flutter with 4:1 block', group: 'Atrial',
    build(tl) { buildFlutter(tl, () => 4); },
    spec: { rate: [60, 90], regular: true, qrs: [70, 110], p: 'flutter' },
    features: ['Obvious sawtooth flutter waves at ~300/min', 'Four flutter waves for every QRS → ventricular rate ~75', 'Regular R–R'],
    heart: 'flutter' },
  { id: 'aflutter_var', name: 'Atrial flutter with variable block', group: 'Atrial',
    build(tl) { const r = tl.r; buildFlutter(tl, () => r.pick([2, 3, 4, 4, 2, 3])); },
    spec: { rate: [60, 150], regular: false, qrs: [70, 110], p: 'flutter' },
    features: ['Sawtooth flutter waves throughout', 'R–R irregular but in multiples of the flutter cycle (2:1, 3:1, 4:1) – "regularly irregular"', 'Do not confuse with AF: in AF there are no organized atrial waves'],
    heart: 'flutter' },
  { id: 'svt', name: 'SVT (AV nodal re-entry)', group: 'Atrial',
    build(tl) { const r = tl.r; const rr = 60 / r.range(160, 205); let t = 0.3;
      while (t < tl.duration + 1) { const q = tl.QRS(t, { origin: 'reentry', info: { avnrt: true } }); tl.P(t + 0.055, 'retro', { retro: true, amp: 0.8 }); t += rr * (1 + 0.003 * r.normal()); } },
    spec: { rate: [150, 220], regular: true, qrs: [70, 125], p: 'any' },
    features: ['Regular narrow-complex tachycardia, usually 150–220', 'No visible P before the QRS (retrograde P hidden in or just after the QRS – "pseudo-r′" in V1)', 'Abrupt onset/offset; vagal maneuvers, then adenosine if stable'],
    heart: 'avnrt', shock: 'sync-if-unstable' },
  // ---------------- PRE-EXCITATION (WPW) ----------------
  { id: 'wpw', name: 'Pre-excitation (WPW pattern)', group: 'Pre-excitation',
    build(tl) { const r = tl.r; conductAll(tl, r.range(62, 92), r.range(0.085, 0.105), 'wpw'); },
    spec: { rate: [55, 100], regular: true, qrs: [105, 160], p: 'each', pr: [60, 125] },
    features: ['Short PR (under 120 ms) with no isoelectric PR segment', 'Delta wave: slurred, slow upstroke of the QRS', 'QRS widened (110 ms or more) because the ventricle starts early through ordinary muscle', 'Often secondary ST/T changes; can mimic infarction or bundle branch block'],
    heart: 'wpw' },
  { id: 'avrt_ortho', name: 'Orthodromic AVRT (WPW circuit)', group: 'Pre-excitation',
    build(tl) { const r = tl.r; const rr = 60 / r.range(165, 225), rp = r.range(0.10, 0.13); let t = 0.3;
      while (t < tl.duration + 1) { tl.QRS(t, { origin: 'reentry', rr, info: { avrt: 'ortho' } }); tl.P(t + rp, 'retro', { retro: true, amp: 0.85, site: 'retro_way' }); t += rr * (1 + 0.003 * r.normal()); } },
    spec: { rate: [150, 240], regular: true, qrs: [70, 125], p: 'any' },
    features: ['Regular narrow-complex tachycardia, often 180–240', 'Down the AV node, up the accessory pathway: no delta wave during the tachycardia', 'Retrograde P waves after the QRS (in the ST segment, RP over 70 ms): unlike AVNRT, where P hides in the QRS', 'Treat like SVT: vagal maneuvers, adenosine; synchronized cardioversion if unstable'],
    heart: 'avrt_o', shock: 'sync-if-unstable' },
  { id: 'avrt_anti', name: 'Antidromic AVRT (wide, pre-excited)', group: 'Pre-excitation',
    build(tl) { const r = tl.r; const rr = 60 / r.range(165, 215); let t = 0.3;
      while (t < tl.duration + 1) { tl.QRS(t, { morph: 'wpw_full', origin: 'reentry', rr, info: { avrt: 'anti' } }); tl.P(t + rr * 0.56, 'retro', { retro: true, hidden: true }); // up the AV node: the atria fire after the QRS, buried in the T wave
        t += rr * (1 + 0.003 * r.normal()); } },
    spec: { rate: [150, 230], regular: true, qrs: [130, 210], p: 'any' },
    features: ['Regular wide-complex tachycardia: down the accessory pathway, back up the AV node', 'Looks like VT and should be treated as VT if in doubt', 'Stable: procainamide (or amiodarone); unstable: synchronized cardioversion', 'Avoid AV-nodal blockers if the rhythm is uncertain'],
    heart: 'avrt_a', shock: 'sync-if-unstable' },
  { id: 'af_wpw', name: 'Pre-excited AF (AF with WPW)', group: 'Pre-excitation',
    build(tl) { const r = tl.r; tl.cont('af', 0, tl.duration, { amp: r.range(0.03, 0.06), seed: r.int(1, 9999) });
      const mean = 60 / r.range(200, 245); let t = 0.3;
      while (t < tl.duration + 1) {
        const k = r(), morph = k < 0.55 ? 'wpw_full' : k < 0.88 ? 'wpw' : 'normal';
        tl.QRS(t, { morph, rr: mean, info: { viaAF: true, preexcited: morph !== 'normal' } }); t += Math.max(0.27, mean * r.range(0.65, 1.45)); } },
    // at R-R gaps near 270 ms a wide beat can run into the previous T wave; allow 3 merged beats in ~60
    spec: { rate: [160, 300], regular: false, qrs: [90, 210], p: 'none', countTolerance: 3 },
    features: ['Very fast (often over 200), irregularly irregular, wide complexes', 'QRS width and shape change from beat to beat (varying pre-excitation)', 'Dangerous: can degenerate into VF', 'NO AV-nodal blockers (adenosine, beta-blockers, calcium-channel blockers, digoxin, amiodarone): they push conduction down the pathway. Procainamide or synchronized cardioversion'],
    heart: 'af', shock: 'sync-if-unstable' },
  { id: 'mat', name: 'Multifocal atrial tachycardia', group: 'Atrial',
    build(tl) { buildMultifocal(tl, tl.r.range(101, 112)); },
    spec: { rate: [96, 150], regular: false, qrs: [70, 110], p: 'most' },
    features: ['≥3 different P-wave shapes with varying PR intervals', 'Irregular rhythm, rate >100', 'Classic in COPD/hypoxia: treat the cause – often mistaken for AF'],
    heart: 'mat' },
  { id: 'wap', name: 'Wandering atrial pacemaker', group: 'Atrial',
    build(tl) { buildMultifocal(tl, tl.r.range(66, 92)); },
    spec: { rate: [55, 100], regular: false, qrs: [70, 110], p: 'each' },
    features: ['≥3 P-wave shapes, varying PR', 'Rate <100 (same as MAT but slower)', 'Usually benign'],
    heart: 'mat' },

  // ---------------- JUNCTIONAL ----------------
  { id: 'junctional', name: 'Junctional escape rhythm', group: 'Junctional',
    build(tl) { buildJunctional(tl, tl.r.range(42, 58)); },
    spec: { rate: [38, 60], regular: true, qrs: [70, 110], p: 'any' },
    features: ['Regular narrow QRS at 40–60', 'P waves absent, or inverted in II just before (PR <120 ms) or just after the QRS', 'A safety net when the sinus node fails'],
    heart: 'junctional' },
  { id: 'accel_junctional', name: 'Accelerated junctional rhythm', group: 'Junctional',
    build(tl) { buildJunctional(tl, tl.r.range(64, 98)); },
    spec: { rate: [60, 100], regular: true, qrs: [70, 110], p: 'any' },
    features: ['Narrow, regular, rate 60–100', 'Inverted/absent P waves as in junctional rhythm', 'Think digoxin toxicity, post-cardiac surgery, inferior MI'],
    heart: 'junctional' },

  // ---------------- VENTRICULAR ----------------
  { id: 'pvc', name: 'Sinus rhythm with unifocal PVCs', group: 'Ventricular',
    build(tl) { const gap = tl.r.int(4, 6); buildPVC(tl, (k) => k % gap === gap - 1 ? 1 : 0, ['pvc_rv']); },
    spec: { rate: [55, 110], regular: false, qrs: [70, 200], p: 'any' },
    features: ['Early, wide, bizarre QRS with no P wave in front', 'T wave points opposite to the QRS', 'Usually a full compensatory pause (the sinus node keeps its own time)'],
    heart: 'sinus' },
  { id: 'bigeminy', name: 'Ventricular bigeminy', group: 'Ventricular',
    build(tl) { buildPVC(tl, () => 1, ['pvc_rv']); },
    spec: { rate: [64, 150], regular: false, qrs: [70, 220], p: 'any', pattern: 'NV' },
    features: ['Every other beat is a PVC: normal, PVC, normal, PVC…', 'Pulse may feel half the monitor rate (PVCs may not perfuse)'],
    heart: 'sinus' },
  { id: 'trigeminy', name: 'Ventricular trigeminy', group: 'Ventricular',
    build(tl) { buildPVC(tl, (k) => k % 2 === 1 ? 1 : 0, ['pvc_lv']); },
    spec: { rate: [60, 130], regular: false, qrs: [70, 220], p: 'any', pattern: 'NNV' },
    features: ['Every third beat is a PVC: normal, normal, PVC…'], heart: 'sinus' },
  { id: 'couplet', name: 'PVC couplets', group: 'Ventricular',
    build(tl) { buildPVC(tl, (k) => (k % 4 === 3 ? 2 : 0), ['pvc_rv']); },
    spec: { rate: [60, 130], regular: false, qrs: [70, 200], p: 'any' },
    features: ['Two PVCs in a row', 'Three or more in a row at >100 = (non-sustained) VT'], heart: 'sinus' },
  { id: 'multifocal_pvc', name: 'Multifocal PVCs', group: 'Ventricular',
    build(tl) { const gap = tl.r.int(2, 3); buildPVC(tl, (k) => k % gap === gap - 1 ? 1 : 0, ['pvc_rv', 'pvc_lv', 'pvc_apex']); },
    spec: { rate: [55, 120], regular: false, qrs: [70, 200], p: 'any' },
    features: ['PVCs with two or more different shapes (different foci)', 'More irritable ventricle: check K⁺, Mg²⁺, ischemia'], heart: 'sinus' },
  { id: 'nsvt', name: 'Non-sustained VT (runs)', group: 'Ventricular',
    build(tl) { buildPVC(tl, (k) => (k % 8 === 5 ? tl.r.int(3, 6) : 0), ['vt'], 0.36); },
    spec: { rate: [60, 160], regular: false, qrs: [70, 200], p: 'any' },
    features: ['Runs of ≥3 consecutive wide beats at >100/min lasting <30 s', 'Sustained VT = lasting ≥30 s, or needing termination sooner because of instability'], heart: 'sinus' },
  { id: 'vt', name: 'Monomorphic VT', group: 'Ventricular',
    build(tl) { const r = tl.r; const rr = 60 / r.range(150, 185); let t = 0.3;
      while (t < tl.duration + 1) { tl.QRS(t, { morph: 'vt', origin: 'ventricular', rr, qtc: 0.36, focus: 'lv' }); t += rr * (1 + 0.004 * r.normal()); }
      sinusClock(tl, r.range(68, 88), (t) => tl.P(t, 'sinus', { dissociated: true })); },
    spec: { rate: [140, 210], regular: true, qrs: [130, 220], p: 'any' },
    features: ['Regular, wide (≥120 ms), identical complexes, usually 150–250', 'AV dissociation (P waves marching through) strongly points to VT', 'Pulseless → defibrillate; unstable with pulse → synchronized cardioversion; stable → amiodarone/procainamide + expert help'],
    heart: 'vt', shock: 'defib-if-pulseless' },
  { id: 'torsades', name: 'Torsades de pointes', group: 'Ventricular',
    build(tl) { const r = tl.r; tl.cont('tdp', 0, tl.duration, { rate: r.range(210, 255), twist: r.range(2.0, 2.8), amp: r.range(0.9, 1.2) }); },
    spec: { rate: null, regular: null, qrs: null, p: 'none', continuous: true },
    features: ['Polymorphic VT whose QRS axis "twists" around the baseline (spindles)', 'Occurs with a long QT', 'Magnesium sulfate IV; pulseless → defibrillate; remove QT-prolonging drugs, correct K⁺'],
    heart: 'tdp', shock: 'defib-if-pulseless' },
  { id: 'vf_coarse', name: 'Ventricular fibrillation (coarse)', group: 'Ventricular',
    build(tl) { const r = tl.r; tl.cont('vf', 0, tl.duration, { amp: r.range(1.05, 1.4), seed: r.int(1, 9999) }); },
    spec: { rate: null, regular: null, qrs: null, p: 'none', continuous: true },
    features: ['Chaotic, irregular deflections of varying shape and size', 'No identifiable P, QRS or T', 'Pulseless arrest: CPR and defibrillate immediately'],
    heart: 'vf', shock: 'defib' },
  { id: 'vf_fine', name: 'Ventricular fibrillation (fine)', group: 'Ventricular',
    build(tl) { const r = tl.r; tl.cont('vf', 0, tl.duration, { amp: r.range(0.2, 0.28), seed: r.int(1, 9999) }); },
    spec: { rate: null, regular: null, qrs: null, p: 'none', continuous: true },
    features: ['Low-amplitude chaotic baseline – can look like asystole', 'Check gain and a second lead before calling asystole', 'Still a shockable rhythm'],
    heart: 'vf', shock: 'defib' },
  { id: 'idioventricular', name: 'Idioventricular rhythm', group: 'Ventricular',
    build(tl) { const r = tl.r; const rr = 60 / r.range(24, 39); let t = 0.5;
      while (t < tl.duration + 1) { tl.QRS(t, { morph: 'idio', origin: 'ventricular', rr, focus: 'rv' }); t += rr * (1 + 0.01 * r.normal()); } },
    spec: { rate: [20, 40], regular: true, qrs: [130, 230], p: 'none' },
    features: ['Wide QRS at 20–40, no P waves', 'Ventricular escape when higher pacemakers fail – do NOT suppress it with antiarrhythmics', 'Often pulseless (PEA) in arrest'],
    heart: 'idio' },
  { id: 'aivr', name: 'Accelerated idioventricular rhythm', group: 'Ventricular',
    build(tl) { const r = tl.r; const rr = 60 / r.range(52, 95); let t = 0.4;
      while (t < tl.duration + 1) { tl.QRS(t, { morph: 'idio', origin: 'ventricular', rr, focus: 'rv' }); t += rr * (1 + 0.008 * r.normal()); } },
    spec: { rate: [45, 105], regular: true, qrs: [130, 230], p: 'none' },
    features: ['Wide regular rhythm at 50–110', 'Classic reperfusion rhythm after opening an occluded artery', 'Usually benign and self-limited: do not treat with antiarrhythmics'],
    heart: 'idio' },

  // ---------------- AV BLOCKS ----------------
  { id: 'avb1', name: 'First-degree AV block', group: 'AV block',
    build(tl) { const r = tl.r; const pr = prFor(r, 0.24, 0.34); let rate = r.range(54, 82);
      // keep each P clear of the preceding T wave so the long PR is measurable
      while (60 / rate - pr < 0.4 * Math.cbrt(60 / rate) + 0.08) rate -= 2;
      conductAll(tl, rate, pr); },
    spec: { rate: [50, 100], regular: true, qrs: [70, 110], p: 'each', pr: [221, 380] },
    features: ['Every P conducts, but PR >200 ms (one big box) and constant', 'Not really a "block": a delay, usually in the AV node'], heart: 'sinus' },
  { id: 'mobitz1', name: 'Second-degree AV block, Mobitz I (Wenckebach)', group: 'AV block',
    build(tl) { const r = tl.r; const pp = 60 / r.range(68, 92), base = r.range(0.16, 0.20), inc = r.range(0.09, 0.12);
      let t = 0.3; tl.prSeq = [];
      while (t < tl.duration + 1) { const n = r.pick([3, 4, 4, 5]); // n P waves, n-1 conducted
        for (let k = 0; k < n; k++) { const p = tl.P(t);
          if (k < n - 1) { const prk = base + 2 * inc * (1 - Math.pow(0.5, k)); // increments shrink: +inc, +inc/2, +inc/4
            tl.QRS(t + prk, { from: p }); tl.prSeq.push(Math.round(prk * 1000)); } else { p.blocked = true; tl.prSeq.push('drop'); }
          t += pp * (1 + 0.004 * r.normal()); } } },
    spec: { rate: [40, 95], regular: false, qrs: [70, 110], p: 'more', prPattern: 'progressive' },
    features: ['PR gets progressively longer until a P wave is not conducted', 'The PR after the dropped beat is the shortest', 'Groups of beats ("group beating"); block is usually in the AV node – often benign'],
    heart: 'sinus' },
  { id: 'mobitz2', name: 'Second-degree AV block, Mobitz II', group: 'AV block',
    build(tl) { const r = tl.r; const pp = 60 / r.range(66, 90), pr = r.range(0.16, 0.20); const morph = r.pick(['rbbb', 'rbbb_lafb', 'normal']);
      let t = 0.3; while (t < tl.duration + 1) { const n = r.pick([3, 4, 4, 5]);
        for (let k = 0; k < n; k++) { const p = tl.P(t); if (k < n - 1) tl.QRS(t + pr, { from: p, morph }); else { p.blocked = true; p.block = 'his'; } t += pp * (1 + 0.004 * r.normal()); } } },
    spec: { rate: [40, 90], regular: false, qrs: [70, 170], p: 'more', prPattern: 'constant-drop' },
    features: ['Constant PR before AND after the dropped beat', 'Sudden non-conducted P with no warning', 'Block below the AV node (often wide QRS) – can progress to complete block: prepare to pace'],
    heart: 'sinus' },
  { id: 'avb_21', name: '2:1 AV block', group: 'AV block',
    build(tl) { const r = tl.r; const pp = 60 / r.range(72, 100), pr = r.range(0.16, 0.24), morph = r.pick(['normal', 'rbbb']);
      let t = 0.3, k = 0; while (t < tl.duration + 1) { const p = tl.P(t); if (k++ % 2 === 0) tl.QRS(t + pr, { from: p, morph }); else { p.blocked = true; p.block = morph === 'normal' ? 'av' : 'his'; } t += pp * (1 + 0.004 * r.normal()); } },
    spec: { rate: [33, 52], regular: true, qrs: [70, 170], p: 'more' },
    features: ['Exactly two P waves for every QRS; the second P is often in or near the T wave', 'Cannot tell Mobitz I from II (never see two PRs in a row)', 'Narrow QRS favors a nodal block; wide QRS favors infranodal'],
    heart: 'sinus' },
  { id: 'avb_high', name: 'High-grade (advanced) AV block', group: 'AV block',
    build(tl) { const r = tl.r; const pp = 60 / r.range(78, 100), pr = r.range(0.18, 0.22), morph = r.pick(['normal', 'rbbb']);
      let t = 0.3, k = 0; while (t < tl.duration + 1) { const p = tl.P(t); if (k++ % 3 === 0) tl.QRS(t + pr, { from: p, morph }); else { p.blocked = true; p.block = morph === 'normal' ? 'av' : 'his'; } t += pp * (1 + 0.004 * r.normal()); } },
    spec: { rate: [22, 36], regular: true, qrs: [70, 170], p: 'more' },
    features: ['Two or more consecutive P waves not conducted (here 3:1)', 'The conducted beats have a constant PR (that is what separates it from complete block)', 'Treat like complete heart block: pacing'],
    heart: 'sinus' },
  { id: 'avb3', name: 'Third-degree (complete) AV block', group: 'AV block',
    build(tl) { const r = tl.r; const atr = r.range(72, 98); const wide = r() < 0.5;
      let vr = wide ? r.range(26, 38) : r.range(38, 50); const morph = wide ? 'idio' : 'normal';
      // keep the two clocks away from an integer ratio, which could mimic fixed conduction
      while (Math.abs(atr / vr - Math.round(atr / vr)) < 0.2) vr += 1.3;
      sinusClock(tl, atr, (t) => tl.P(t, 'sinus', { dissociated: true, block: wide ? 'his' : 'av' }), { t0: r.range(0.1, 0.6), jitter: 0.006 });
      let t = r.range(0.6, 1.2); const rr = 60 / vr; while (t < tl.duration + 1) { tl.QRS(t, { morph, origin: wide ? 'ventricular' : 'junctional', rr, focus: 'rv' }); t += rr * (1 + 0.004 * r.normal()); }
      tl.escape = wide ? 'ventricular' : 'junctional'; },
    spec: { rate: [20, 52], regular: true, qrs: [70, 230], p: 'dissociated' },
    features: ['P waves and QRS complexes each regular but completely independent ("P waves march through")', 'PR intervals vary randomly; atrial rate > ventricular rate', 'Escape: narrow (junctional, 40–60) or wide (ventricular, 20–40). Treat: pacing'],
    heart: 'avb3' },

  // ---------------- PACEMAKER ----------------
  { id: 'paced_v', name: 'Ventricular paced rhythm', group: 'Pacemaker',
    build(tl) { const r = tl.r; const rr = 60 / r.pick([60, 70, 72, 80]); let t = 0.4;
      while (t < tl.duration + 1) { tl.spike(t, 'V'); tl.QRS(t + 0.008, { morph: 'paced', origin: 'paced', rr, focus: 'apex' }); t += rr; } },
    spec: { rate: [55, 85], regular: true, qrs: [130, 230], p: 'none' },
    features: ['Pacing spike immediately followed by a wide QRS (LBBB-like from the RV apex)', 'Fixed rate (e.g. 60, 70, 72, 80)', 'Discordant T waves are normal for paced beats'],
    heart: 'paced' },
  { id: 'paced_av', name: 'AV sequential (dual-chamber) pacing', group: 'Pacemaker',
    build(tl) { const r = tl.r; const rr = 60 / r.pick([60, 70, 75]), av = r.range(0.15, 0.19); let t = 0.4;
      while (t < tl.duration + 1) { tl.spike(t, 'A'); const p = tl.P(t + 0.005, 'ect4', { paced: true, amp: 0.8 }); tl.spike(t + av, 'V'); tl.QRS(t + av + 0.008, { morph: 'paced', origin: 'paced', rr, focus: 'apex', from: p }); t += rr; } },
    spec: { rate: [55, 80], regular: true, qrs: [130, 230], p: 'each' },
    features: ['Two spikes per beat: atrial spike → P wave, then ventricular spike → wide QRS', 'The pacemaker sets the AV delay'], heart: 'paced' },
  { id: 'pace_fail_capture', name: 'Pacemaker failure to capture', group: 'Pacemaker',
    build(tl) { const r = tl.r; const rr = 60 / r.pick([70, 72, 80]); let t = 0.4, k = 0; const miss = r.int(3, 4);
      while (t < tl.duration + 1) { tl.spike(t, 'V'); if (++k % miss !== 0) tl.QRS(t + 0.008, { morph: 'paced', origin: 'paced', rr, focus: 'apex' }); t += rr; } },
    spec: { rate: [25, 80], regular: false, qrs: [130, 230], p: 'none', spikesExceedQRS: true },
    features: ['A pacing spike that is NOT followed by a QRS', 'Causes: lead displacement/fracture, high threshold (ischemia, hyperkalemia, drugs)', 'If symptomatic: transcutaneous pacing'], heart: 'paced' },
  { id: 'pace_fail_sense', name: 'Pacemaker failure to sense (undersensing)', group: 'Pacemaker',
    build(tl) { const r = tl.r; const rate = r.range(72, 84), pr = r.range(0.15, 0.18), pacedRR = 60 / r.pick([60, 64, 66]);
      const qrs = []; sinusClock(tl, rate, (t) => { const p = tl.P(t); p._pr = pr; qrs.push(p); }, { jitter: 0.004 });
      // fixed-rate spikes regardless of native beats
      const spikes = []; for (let t = r.range(0.5, 1.0); t < tl.duration + 1; t += pacedRR) spikes.push(t);
      let si = 0; const nat = qrs.map((p) => p.t + pr);
      const events = [...spikes.map((t) => ({ t, s: 1 })), ...nat.map((t, i) => ({ t, n: i }))].sort((a, b) => a.t - b.t);
      let lastV = -9;
      for (const e of events) {
        if (e.s) { tl.spike(e.t, 'V'); if (e.t - lastV > 0.42) { tl.QRS(e.t + 0.008, { morph: 'paced', origin: 'paced', focus: 'apex' }); lastV = e.t; } }
        else { if (e.t - lastV > 0.38) { tl.QRS(e.t, { from: qrs[e.n] }); lastV = e.t; } else qrs[e.n].blocked = true; }
      } },
    spec: { rate: [55, 140], regular: false, qrs: [70, 230], p: 'any', countTolerance: 3 },
    features: ['Pacing spikes appear at a fixed rate regardless of the patient\'s own beats', 'Spikes land in the wrong places (even on T waves – risk of R-on-T VF)', 'The pacemaker is not "seeing" native QRS complexes'], heart: 'sinus' },

  // ---------------- ARREST ----------------
  { id: 'asystole', name: 'Asystole', group: 'Arrest',
    build(tl) { tl.cont('drift', 0, tl.duration, { seed: tl.r.int(1, 999) }); },
    spec: { rate: null, regular: null, qrs: null, p: 'none', continuous: true },
    features: ['Flat line – confirm in two leads, check gain and connections', 'Not shockable: CPR, epinephrine, find reversible causes (Hs & Ts)'],
    heart: 'asys', shock: 'none' },
  { id: 'p_asystole', name: 'Ventricular standstill (P-wave asystole)', group: 'Arrest',
    build(tl) { const r = tl.r; tl.cont('drift', 0, tl.duration, { seed: r.int(1, 999) }); sinusClock(tl, r.range(60, 85), (t) => { const p = tl.P(t); p.blocked = true; }); },
    spec: { rate: null, regular: null, qrs: null, p: 'more', continuous: true },
    features: ['P waves continue but no QRS follows', 'Complete AV block without an escape rhythm', 'Cardiac arrest: treat as asystole (CPR, epinephrine)'], heart: 'pasys', shock: 'none' },

  // ---------------- PATTERNS (simulated) ----------------
  { id: 'hyperk', name: 'Hyperkalemia (peaked T waves)', group: 'Electrolytes & QT', simulatedPattern: true,
    build(tl) { const r = tl.r; const pr = r.range(0.19, 0.23);
      sinusClock(tl, r.range(58, 80), (t) => { const p = tl.P(t, 'sinus', { amp: 0.75 }); const q = tl.QRS(t + pr, { from: p, qt: r.range(0.34, 0.37) }); q.tSym = true; q.tFactor = r.range(2.1, 2.5); }); },
    spec: { rate: [52, 85], regular: true, qrs: [70, 120], p: 'each' },
    features: ['Tall, narrow, symmetric "peaked" T waves (narrow base)', 'Then: flattened P, longer PR, wide QRS → sine wave → VF/asystole', 'Calcium (membrane stabilizer) first, then shift K⁺ (insulin + glucose, albuterol), then remove it'],
    heart: 'sinus' },
  { id: 'hypok', name: 'Hypokalemia (U waves)', group: 'Electrolytes & QT', simulatedPattern: true,
    build(tl) { const r = tl.r; const pr = r.range(0.16, 0.19);
      sinusClock(tl, r.range(54, 70), (t) => { const p = tl.P(t); const q = tl.QRS(t + pr, { from: p }); q.tFactor = 0.25; q.uWave = r.range(1.5, 1.9); q.st = [-0.035, -0.055, -0.03]; }); },
    spec: { rate: [50, 75], regular: true, qrs: [70, 110], p: 'each' },
    features: ['Flat T waves, ST depression and a prominent U wave after the T', 'T–U fusion can mimic a long QT', 'Risk of torsades; replace K⁺ and Mg²⁺'], heart: 'sinus' },
  { id: 'long_qt', name: 'Long QT', group: 'Electrolytes & QT',
    build(tl) { const r = tl.r; tl.qtc = r.range(0.53, 0.58); conductAll(tl, r.range(58, 76), r.range(0.15, 0.18)); },
    spec: { rate: [55, 80], regular: true, qrs: [70, 110], p: 'each', qtc: [500, 600] },
    features: ['QTc ≥450 ms (men) / ≥460 ms (women) is prolonged; >500 ms = high risk of torsades', 'T wave ends well past halfway between two QRS complexes', 'Risk of torsades: stop QT-prolonging drugs, correct K⁺/Mg²⁺'], heart: 'sinus' },
];

// ---- more builders ----
function buildFlutter(tl, ratioFn) {
  const r = tl.r; const cl = r.range(0.195, 0.225), delay = r.range(0.22, 0.30);
  tl.cont('flutter', 0, tl.duration, { cycle: cl, amp: r.range(0.16, 0.24), phase: 0 });
  // flutter wave i starts at i*cl; we place an atrial event for the ladder/heart at each wave
  let i = 0, nextQ = 1; let ratio = ratioFn();
  while (i * cl < tl.duration + 1) {
    const p = tl.P(i * cl, 'flutter', { hidden: true, flutter: true });
    if (i === nextQ) { tl.QRS(i * cl + delay, { from: p, rr: cl * ratio }); ratio = ratioFn(); nextQ = i + ratio; } else p.blocked = true;
    i++;
  }
  tl.flutterCycle = cl;
}
function buildMultifocal(tl, rate) {
  const r = tl.r; const types = ['sinus', 'ect1', 'ect2', 'ect3', 'ect4'];
  let t = 0.3, last = '';
  while (t < tl.duration + 1) {
    let ty; do { ty = r.pick(types); } while (ty === last); last = ty;
    const p = tl.P(t, ty, { ectopic: ty !== 'sinus', amp: ty === 'sinus' ? 1 : 1.3 }); tl.QRS(t + r.range(0.12, 0.21), { from: p });
    t += (60 / rate) * r.range(0.88, 1.18);
  }
}
function buildJunctional(tl, rate) {
  const r = tl.r; const mode = r.pick(['before', 'hidden', 'after']); const rr = 60 / rate;
  let t = 0.4; tl.pMode = mode;
  while (t < tl.duration + 1) {
    const q = tl.QRS(t, { origin: 'junctional', rr });
    if (mode === 'before') tl.P(t - 0.085, 'retro', { retro: true });
    else if (mode === 'after') tl.P(t + 0.13, 'retro', { retro: true });
    else tl.P(t + 0.02, 'retro', { retro: true, hidden: true });
    t += rr * (1 + 0.004 * r.normal());
  }
}
// pvcAt(k) -> number of PVCs to insert after the k-th sinus beat
function buildPVC(tl, pvcAt, morphs, coupling) {
  const r = tl.r; const rate = r.range(66, 84), pp = 60 / rate, pr = r.range(0.14, 0.18);
  const cpl = coupling ?? r.range(0.42, 0.52);
  const sinusP = []; sinusClock(tl, rate, (t) => sinusP.push(t), { jitter: 0.004 });
  let k = 0, blockedUntil = -1, mi = 0;
  for (const pt of sinusP) {
    if (pt < blockedUntil) { const p = tl.P(pt); p.blocked = true; continue; } // P falls in PVC/refractory: not conducted
    const p = tl.P(pt); const q = tl.QRS(pt + pr, { from: p });
    const n = pvcAt(k++);
    let tq = q.t;
    for (let j = 0; j < n; j++) {
      tq += j === 0 ? cpl : 0.40;
      const morph = morphs[mi++ % morphs.length];
      tl.QRS(tq, { morph, origin: 'ventricular', rr: cpl, qtc: 0.38, focus: morph });
      blockedUntil = tq + 0.42; // a sinus P landing inside the PVC's QRS-T cannot conduct (ventricles refractory)
    }
  }
}

export const byId = Object.fromEntries(RHYTHMS.map((x) => [x.id, x]));

// Build + render one rhythm. Returns {leads, events, meta}
export function generate(id, { seed = 1, duration = 60, noise = false } = {}) {
  const def = byId[id];
  const tl = new Timeline(duration, seed);
  def.build(tl);
  const events = tl.sorted().filter((e) => e.t < duration + 0.5);
  const leads = render(tl, { noise, noiseSeed: seed });
  return { id, seed, duration, fs: FS, leads, events, continuous: tl.continuous, tl, def };
}
