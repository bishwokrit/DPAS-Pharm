// The shapes behind "What bends the strip": potassium and drug effects as one slider each, and the QTc arithmetic. No drawing here.
// What changes, and in which order, comes from the trainer's own electrolyte and interval sheets (js/sheets.js). The sizes are teaching
// examples: a strip cannot tell you a potassium level, so no level is ever shown. tools/check_effects.mjs measures every setting.
import { Timeline, render, FS, QRS_TEMPLATES, qtFromRR } from './engine.js';

const N = QRS_TEMPLATES.normal;
export const lerp = (x, ...k) => { if (x <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (x <= k[i][0]) { const [a, u] = k[i - 1], [b, v] = k[i]; return u + ((v - u) * (x - a)) / (b - a); } return k[k.length - 1][1]; };
const mixV = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), size = (v, k) => v.map((x) => x * k);
// a T wave that ends at qt: the everyday lopsided one, sliding toward a narrow, even, pointed one as sym goes to 1
const T = (qt, { k = 1, sym = 0, v = N.tv, wide = 1 } = {}) => { const r = Math.cbrt(qt / 0.4), sr = lerp(sym, [0, 0.034 * r], [1, 0.034]) * wide; return { t: qt - 2.45 * sr, sl: lerp(sym, [0, 0.0609 * r], [1, 0.034]) * wide, sr, v: size(v, k), peak: sym }; };
const spread = (comps, w) => comps.map((c) => ({ t: c.t * w, s: c.s * w, v: c.v }));

// ---- potassium. x runs from -2 (very low) through 0 (normal) to 4 (sine wave)
export function potassium(x) {
  const w = lerp(x, [1.6, 1], [2, 1.06], [3, 1.8], [4, 2.6]), rr = 0.84, sine = lerp(x, [3, 0], [4, 1]);
  const qt = lerp(x, [-2, 0.385], [0, 0.378], [1, 0.355], [2, 0.365], [3, 0.44], [4, 0.78]);
  let comps = spread(N.comps, w);
  if (sine) { // the upstroke shrinks, a broad downstroke grows, and it runs straight into the T wave
    comps = comps.map((c) => ({ ...c, v: size(c.v, 1 - 0.95 * sine) })); comps.push({ t: 0.165 + 0.01 * sine, s: 0.030 + 0.057 * sine, v: size([-0.62, -0.60, -0.42], sine) });
  }
  const low = lerp(x, [-2, 1], [0, 0]);
  if (low) { comps.push({ t: 0.15, s: 0.05, v: size([-0.035, -0.055, -0.03], low) }); comps.push({ t: qt + 0.085, s: 0.038, v: size([0.03, 0.07, 0.14], 1.8 * low) }); }
  const tWave = T(qt, { k: lerp(x, [-2, 0.2], [0, 1], [1, 2.3], [2, 2.6], [3, 2.5], [4, 1.9]), sym: lerp(x, [0, 0], [1, 1]), wide: lerp(x, [1, 1], [3, 1.25]) });
  if (sine) Object.assign(tWave, { t: tWave.t + (0.575 - tWave.t) * sine, sl: tWave.sl + (0.105 - tWave.sl) * sine, sr: tWave.sr + (0.105 - tWave.sr) * sine, peak: 1 - sine });
  const pAmp = lerp(x, [0, 1], [1, 0.9], [2, 0.35], [2.6, 0]);
  return { rr, pr: pAmp ? lerp(x, [0, 0.16], [1, 0.165], [2, 0.235], [3, 0.29]) : null, pAmp, dur: 0.09 * w, qt: x >= 3.5 ? null : qt, end: qt, comps, tWave, u: low > 0.2 ? qt + 0.085 : null };
}

// ---- drugs. d runs from 0 (none) to 1 (full effect)
export const DRUGS = {
  node: (d) => { const rr = lerp(d, [0, 0.70], [1, 1.07]), qt = qtFromRR(rr); return { rr, pr: 0.16 + 0.055 * d, qt, comps: N.comps, tWave: T(qt) }; },
  qt: (d) => { const rr = 0.86, qt = qtFromRR(rr, 0.40 + 0.15 * d); return { rr, pr: 0.16, qt, comps: N.comps, tWave: T(qt) }; },
  dig: (d) => { const rr = 0.86, qt = qtFromRR(rr, 0.40 - 0.065 * d); // the ST segment sags in one smooth scoop, opposite to the QRS, then climbs quickly into a small T
    return { rr, pr: 0.16 + 0.05 * d, qt, comps: [...N.comps, { t: 0.155, sl: 0.045, sr: 0.036, v: size([-0.15, -0.13, 0.04], d) }], tWave: T(qt, { k: 1 - 0.55 * d }) }; },
  tca: (d) => { const rr = lerp(d, [0, 0.80], [1, 0.55]), w = 1 + 0.28 * d, qt = qtFromRR(rr) + 0.05 * d; // slow conduction everywhere, and the last part of the QRS points up and to the right, at aVR
    return { rr, pr: 0.16, qt, dur: 0.09 + 0.06 * d, comps: [...spread(N.comps, w).map((c, i) => (i === 2 ? { ...c, v: mixV(c.v, [-0.2, -0.05, -0.1], d) } : c)), { t: 0.072 + 0.036 * d, s: 0.0095 + 0.006 * d, v: size([-0.85, -0.12, 0.20], d) }], tWave: T(qt, { k: 1 - 0.2 * d }) }; },
};
export const shapeOf = (tool, x) => { const s = tool === 'k' ? potassium(x) : DRUGS[tool](x); return { pAmp: 1, dur: 0.09, end: s.qt, u: null, ...s }; };

// each slider: its range, the leads to show, and what is written at each stop (the nearest stop is the one shown)
export const TOOLS = {
  k: { min: -2, max: 4, start: 0, leads: ['II', 'V3'], ends: ['Low potassium', 'High potassium'], gain: 0.74, label: 'Potassium', stops: [
    [-2, 'Very low', 'The U wave takes over', 'The T is almost flat, the ST segment sags, and a U wave stands up after it. T and U can run together and look like a long QT. Torsades and VF are the danger.', 'Replace K⁺ and Mg²⁺.'],
    [-1, 'Low', 'The T wave sinks', 'Low potassium slows repolarization. The T flattens, the ST dips a little, and a small U wave appears after the T.', 'Replace K⁺ and Mg²⁺. Low Mg²⁺ makes K⁺ hard to correct.'],
    [0, 'Normal', 'Start here', 'A normal beat. Drag right to raise potassium, left to lower it. The gray line stays behind to show where you started.', ''],
    [1, 'High', 'First the T wave', 'Repolarization speeds up, so the T turns tall, narrow and pointed. Everything before it still looks normal.', 'ECG change plus high K⁺: IV calcium first.'],
    [2, 'Higher', 'Then the P and the PR', 'Conduction slows. The P flattens and the PR stretches. The T is still tall.', 'IV calcium first, then insulin with glucose and albuterol to shift K⁺, then remove it.'],
    [3, 'Very high', 'Then the QRS', 'The P has disappeared and the QRS is wide, because the wave now crawls through the ventricles. Watch it on the heart.', 'IV calcium now. Shift K⁺, then remove it with dialysis or binders.'],
    [4, 'Critical', 'A sine wave', 'QRS and T have run together into one smooth wave. VF, asystole or PEA can come next.', 'IV calcium now. This is an emergency.'] ] },
  node: { name: 'Beta-blocker or diltiazem', leads: ['II', 'V1'], gain: 0.9, stops: [
    [0, 'Before', 'Before the drug', 'Sinus rhythm in the 80s with a normal PR. Drag right to add the drug.', ''],
    [1, 'Full effect', 'Slower, with a longer PR', 'The SA node fires less often and the AV node holds each beat longer. The QRS does not change: the way through the ventricles is not affected.', 'Too slow with poor perfusion: atropine, then pacing. Never give either one in AF with WPW.'] ] },
  dig: { name: 'Digoxin', leads: ['II', 'V5'], gain: 0.9, stops: [
    [0, 'Before', 'Before the drug', 'A normal beat with a flat ST segment. Drag right to add digoxin.', ''],
    [1, 'Full effect', 'The ST segment sags', 'The “reverse tick”: a scooped ST, a small T and a short QT. This is the usual effect of digoxin. It does not mean toxicity.', 'Toxicity shows as an arrhythmia: atrial tachycardia with block, frequent PVCs, AV block or bidirectional VT.'] ] },
  qt: { name: 'QT-prolonging drugs', leads: ['II', 'V5'], gain: 0.9, stops: [
    [0, 'Before', 'Before the drug', 'The T wave ends before the halfway point to the next QRS. Drag right to add the drug.', ''],
    [1, 'Full effect', 'The T wave ends late', 'Repolarization takes too long. Past halfway to the next QRS, the QT is probably long, and an early beat here can start torsades. Check the QTc before and after starting one.', 'Class IA and III antiarrhythmics, macrolides, fluoroquinolones, antipsychotics, methadone, ondansetron.'] ] },
  tca: { name: 'TCA overdose', leads: ['II', 'aVR'], gain: 0.76, stops: [
    [0, 'Before', 'Before the overdose', 'A normal narrow QRS. In aVR the whole beat points down. Drag right to block the sodium channels.', ''],
    [1, 'Full effect', 'Wide QRS, tall R in aVR', 'Sodium channels are blocked, so every wave through the ventricles is slow. The last part of the QRS now points at aVR.', 'IV sodium bicarbonate.'] ] },
};
for (const k of ['node', 'dig', 'qt', 'tca']) Object.assign(TOOLS[k], { min: 0, max: 1, start: 0, ends: ['No drug', 'Full effect'], label: TOOLS[k].name });

// a run of identical beats, ready for the strip and the 3D heart. q0 = the first beat to show, laps = how long the seamless loop is
export function effectSource(shape, seconds = 9, body = { axis: 0, gain: 1 }) {
  const tl = new Timeline(seconds + 1, 3, body), q0 = 0.5;
  for (let t = q0 - 2 * shape.rr; t < seconds + 1.4; t += shape.rr) { const p = shape.pr ? tl.P(t - shape.pr, 'sinus', { amp: shape.pAmp }) : null, q = tl.QRS(t, { from: p, qt: shape.end }); q.qt = shape.end; q.dur = shape.dur; q.comps = shape.comps; q.tWave = shape.tWave; }
  return { kind: 'sim', id: 'effects', fs: FS, duration: seconds + 1, loop: seconds, loopStart: 0, leads: render(tl, { noise: false }), events: tl.sorted(), continuous: [], heart: 'sinus', beats: [], q0, rr: shape.rr };
}

// ---- the QT arithmetic (limits: the intervals sheet)
export const bazett = (qt, hr) => qt / Math.sqrt(60 / hr), fridericia = (qt, hr) => qt / Math.cbrt(60 / hr);
export const limit = (sex) => (sex === 'f' ? 460 : 450);
export function judge(qtc, sex) { const v = Math.round(qtc);
  if (v > 500) return { k: 'risk', word: 'High torsades risk', say: 'Over 500 ms. Stop QT-prolonging drugs, correct K⁺ and Mg²⁺, and keep the patient on a monitor.' };
  if (v >= limit(sex)) return { k: 'long', word: 'Prolonged', say: `At or over the ${sex === 'f' ? 'women’s' : 'men’s'} limit of ${limit(sex)} ms. Look for a drug, low K⁺, low Mg²⁺ or low Ca²⁺.` };
  if (v < 340) return { k: 'short', word: 'Short', say: 'Under 340 ms. Think of high calcium or digoxin.' };
  if (v < 360) return { k: 'short', word: 'Borderline short', say: 'Cut-offs for a short QT run from 340 to 360 ms. High calcium and digoxin both shorten it.' };
  return { k: 'ok', word: 'Normal', say: `Under the ${sex === 'f' ? 'women’s' : 'men’s'} limit of ${limit(sex)} ms.` }; }
// Bazett over-corrects at fast rates and under-corrects at slow ones, so outside 60 to 100 read Fridericia
export const which = (hr) => (hr < 60 || hr > 100 ? 'f' : 'b');
