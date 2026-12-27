// Quick explainers: short, reel-style lessons. Each one is a few captioned steps; every step
// jumps the SAME simulated strip and heart to the moment being described, so the caption,
// the heart and the trace always show the same thing.
import { hashQuery, setHash, copyLink } from './share.js';
import { simSource } from './sources.js';
import { Monitor } from './monitor.js';
import { Heart3D } from './heart3d.js';
import { heartBar, saved } from './heart-ui.js';
import { SegmentBar, beatAt, segments } from './strip.js';
import * as store from './store.js';

// ---- helpers that find a moment in a strip ----------------------------------------------
const QRS = (src) => src.events.filter((e) => e.kind === 'QRS' && e.t > src.loopStart + 0.3);
const spanOf = (src, n, k, pre = 0.02, post = 0.02) => { // [start, end] of segment k in beat n, padded
  const q = QRS(src).filter((e) => e.origin !== 'ventricular')[n];
  const sg = segments(beatAt(src, q.t)).find((x) => x.k === k);
  return sg ? [sg.a - pre, sg.b + post] : [q.t - 0.1, q.t + 0.3];
};
const beatStart = (src, n) => { const q = QRS(src)[n]; const b = beatAt(src, q.t); return (b.p || b.q).t - 0.06; };
const blockedP = (src, after = 1) => src.events.find((e) => e.kind === 'P' && !e.conducted && e.type !== 'retro' && e.t > src.loopStart + after)?.t - 0.08;
const firstWhere = (src, pred, lead = 0.12) => (src.events.find((e) => e.t > src.loopStart + 0.5 && pred(e))?.t ?? src.loopStart + 1) - lead;
const ventBeat = (e) => e.kind === 'QRS' && e.origin === 'ventricular';
const spike = (e) => e.kind === 'spike';
// last QRS before the longest pause in the strip
const pauseAt = (src) => { const q = QRS(src); let best = null, g = 0; for (let i = 1; i < q.length; i++) { const d = q[i].t - q[i - 1].t; if (d > g) { g = d; best = q[i - 1]; } } return best.t; };
const ectopicP = (src) => src.events.find((e) => e.kind === 'P' && e.ectopic && e.t > src.loopStart + 1)?.t;
const nthVent = (src, n) => QRS(src).filter((e) => e.origin === 'ventricular')[n]?.t;
// first ventricular beat that starts a run (followed by another ventricular beat within 0.6 s)
const runStart = (src) => { const q = QRS(src); for (let i = 0; i + 1 < q.length; i++) if (q[i].origin === 'ventricular' && q[i + 1].origin === 'ventricular' && q[i + 1].t - q[i].t < 0.6 && (i === 0 || q[i - 1].origin !== 'ventricular')) return q[i].t; return null; };
// a pacing spike with no QRS after it (failure to capture)
const lostSpike = (src) => src.events.find((e) => e.kind === 'spike' && e.t > src.loopStart + 1 && !src.events.some((q) => q.kind === 'QRS' && q.t > e.t && q.t - e.t < 0.05))?.t;
// a ventricular pacing spike that fires within 0.45 s after a native QRS (undersensing)
const badSpike = (src) => src.events.find((e) => e.kind === 'spike' && e.t > src.loopStart + 1 && src.events.some((q) => q.kind === 'QRS' && q.origin !== 'paced' && e.t > q.t && e.t - q.t < 0.45))?.t;
const firstSpike = (src, ch) => src.events.find((e) => e.kind === 'spike' && e.chamber === ch && e.t > src.loopStart + 0.5)?.t;

const LOOPS = { svt: '', flutter: '/flutter', flutter21: '/flutter', avrt: '/avrt', antiavrt: '/avrt/back', vt: '/vt' }, SLIDERS = { hyperk: '?at=1', hypok: '?at=-1', longqt: '/drugs/qt?at=1' }; // explainers whose loop has its own step-by-step lesson
// step: { at(src) -> seconds into the strip, speed, text, dur (s) }
export const EXPLAINERS = [
  { group: 'The waves', id: 'p', title: 'The P wave', rhythm: 'nsr', seed: 11, steps: [
    { expect: ['P'], at: (s) => { const [a] = spanOf(s, 1, 'P', 0.03); return [a, a + 0.07]; }, speed: 0.04, text: 'The SA node, high in the right atrium, fires on its own. It is the heart\u2019s natural pacemaker.' },
    { expect: ['P'], at: (s) => spanOf(s, 2, 'P', 0, 0), speed: 0.05, text: 'The impulse spreads across the right atrium, then over Bachmann\u2019s bundle to the left. That spread is the P wave.' },
    { at: (s) => beatStart(s, 3), speed: 0.5, text: 'Normal P: upright in II, under 120 ms wide and under 2.5 mm tall, one before every QRS. That is sinus rhythm.' },
  ] },
  { group: 'The waves', id: 'pr', title: 'The PR interval', rhythm: 'nsr', seed: 11, steps: [
    { expect: ['P', 'PR'], at: (s) => { const [a, b] = spanOf(s, 1, 'P', 0, 0); return [b - 0.04, b + 0.03]; }, speed: 0.04, text: 'After the atria, the impulse reaches the AV node, which deliberately slows it down.' },
    { expect: ['PR'], at: (s) => spanOf(s, 2, 'PR', 0, -0.005), speed: 0.04, text: 'That pause lets the atria finish emptying into the ventricles. On the ECG it is the flat PR segment.' },
    { at: (s) => beatStart(s, 3), speed: 0.4, text: 'Normal PR: 120\u2013200 ms (3\u20135 small boxes). Longer = first-degree AV block. Shorter: think pre-excitation (WPW) or a junctional origin.' },
  ] },
  { group: 'The waves', id: 'qrs', title: 'The QRS complex', rhythm: 'nsr', seed: 11, steps: [
    { expect: ['PR'], at: (s) => { const [a] = spanOf(s, 1, 'QRS', 0, 0); return [a - 0.045, a + 0.012]; }, speed: 0.03, text: 'The impulse leaves the AV node and races down the His bundle into the right and left bundle branches.' },
    { expect: ['QRS'], at: (s) => spanOf(s, 2, 'QRS', 0.005, 0.01), speed: 0.04, text: 'Purkinje fibers deliver it to the whole ventricular muscle almost at once. The septum goes first, left to right. That is the QRS.' },
    { at: (s) => beatStart(s, 3), speed: 0.4, text: 'Normal QRS is under 110 ms. Wide is 120 ms (3 small boxes) or more, from slow muscle-to-muscle spread: bundle branch block, a ventricular origin, pacing or hyperkalemia.' },
  ] },
  { group: 'The waves', id: 'stt', title: 'ST segment, T wave and QT', rhythm: 'nsr', seed: 11, steps: [
    { expect: ['ST'], at: (s) => spanOf(s, 1, 'ST', 0, 0), speed: 0.06, text: 'ST segment: every ventricular cell is depolarized (the plateau, phase 2). No voltage difference, so the line sits flat on the baseline.' },
    { expect: ['T'], at: (s) => spanOf(s, 2, 'T', 0, 0), speed: 0.08, text: 'T wave: the ventricles repolarize, starting from the outer wall, the reverse direction. So a normal T points the same way as the QRS.' },
    { at: (s) => beatStart(s, 3), speed: 0.4, text: 'QT = start of QRS to end of T. Correct it for rate (QTc). 450 ms or more (men) or 460 ms or more (women) is prolonged; over 500 ms is high risk for torsades.' },
  ] },

  { group: 'Heart blocks', id: 'avb1', title: 'First-degree AV block', rhythm: 'avb1', seed: 5, steps: [
    { expect: ['PR'], at: (s) => spanOf(s, 1, 'PR', 0, -0.01), speed: 0.08, text: 'Every P wave conducts, but each one is held in the AV node longer than normal.' },
    { at: (s) => beatStart(s, 2), speed: 0.4, text: 'PR is over 200 ms and the same every beat. Nothing is dropped.' },
    { at: (s) => beatStart(s, 4), speed: 1, text: 'Usually benign: high vagal tone, drugs that slow the AV node (beta-blockers, calcium-channel blockers, digoxin) or AV-node disease.' },
  ] },
  { group: 'Heart blocks', id: 'mobitz1', title: 'Wenckebach (Mobitz I)', rhythm: 'mobitz1', seed: 3, steps: [
    { at: (s) => blockedP(s, 3) - 2.6, speed: 0.5, text: 'The AV node tires a little more with every beat, so the PR interval gets longer and longer\u2026' },
    { expect: ['BLOCK'], at: (s) => [blockedP(s, 3), blockedP(s, 3) + 0.5], speed: 0.15, text: '\u2026until one P wave is not conducted at all: a dropped beat (watch the AV node turn red).' },
    { at: (s) => blockedP(s, 3) + 0.3, speed: 0.4, text: 'The pause lets the node recover, so the next PR is the shortest. The block is in the AV node and is usually benign.' },
  ] },
  { group: 'Heart blocks', id: 'mobitz2', title: 'Mobitz II', rhythm: 'mobitz2', seed: 3, steps: [
    { at: (s) => blockedP(s, 1) - 2.2, speed: 0.5, text: 'The PR stays exactly the same, beat after beat\u2026' },
    { expect: ['BLOCK'], at: (s) => [blockedP(s, 1), blockedP(s, 1) + 0.5], speed: 0.15, text: '\u2026then a P wave suddenly fails to conduct, with no warning. The block is below the AV node, in the His\u2013Purkinje system.' },
    { at: (s) => blockedP(s, 1) + 0.3, speed: 0.6, text: 'It can progress to complete heart block without warning. Prepare to pace.' },
  ] },
  { group: 'Heart blocks', id: 'avb3', title: 'Complete heart block', rhythm: 'avb3', seed: 4, steps: [
    { at: (s) => blockedP(s, 1), speed: 0.2, text: 'No atrial impulse gets through the AV conduction system.' },
    { at: (s) => s.loopStart + 1, speed: 0.6, text: 'The atria and ventricles beat on their own: P waves march through at the sinus rate, QRS complexes at a slower escape rate.' },
    { at: (s) => s.loopStart + 4, speed: 1, text: 'Narrow escape = junctional (40\u201360). Wide escape = ventricular (20\u201340). Treatment: pacing.' },
  ] },

  { group: 'Fast rhythms', id: 'afib', title: 'Atrial fibrillation', rhythm: 'afib', seed: 2, steps: [
    { at: (s) => s.loopStart + 1, speed: 0.25, text: 'Many disorganized waves cross the atria at once, often set off by the pulmonary veins. No organized P waves, just a wavy baseline.' },
    { at: (s) => s.loopStart + 2, speed: 0.6, text: 'The AV node lets impulses through at random, so the rhythm is irregularly irregular.' },
    { at: (s) => s.loopStart + 5, speed: 1, text: 'Risks: stroke from atrial clots, and fast rates. Think rate control, rhythm control and anticoagulation.' },
  ] },
  { group: 'Fast rhythms', id: 'flutter', title: 'Atrial flutter', rhythm: 'aflutter_41', seed: 2, steps: [
    { at: (s) => s.loopStart + 1, speed: 0.15, text: 'One big loop circles the tricuspid valve in the right atrium, about 300 times a minute. The left atrium just follows along.' },
    { at: (s) => s.loopStart + 2, speed: 0.5, text: 'Each lap makes one saw-tooth flutter wave, best seen in II, III and aVF.' },
    { at: (s) => s.loopStart + 4, speed: 1, text: 'The AV node passes only some: 4:1 gives a rate of 75, 2:1 gives 150. A regular rate of exactly ~150? Look for flutter.' },
  ] },
  { group: 'Fast rhythms', id: 'svt', title: 'SVT (AV nodal re-entry)', rhythm: 'svt', seed: 2, steps: [
    { at: (s) => s.loopStart + 1, speed: 0.15, text: 'A tiny loop spins at the AV node: down a slow pathway, back up a fast one.' },
    { at: (s) => s.loopStart + 2, speed: 0.4, text: 'Each lap fires the ventricles and the atria at the same time, so the P waves hide in or just after the QRS.' },
    { at: (s) => s.loopStart + 3, speed: 1, text: 'Regular, narrow, usually 150\u2013220. Vagal maneuvers, then adenosine, can break the circuit.' },
  ] },

  { group: 'Pre-excitation', id: 'wpw', title: 'WPW: short PR and the delta wave', rhythm: 'wpw', seed: 2, steps: [
    { expect: ['P'], at: (s) => { const [a] = spanOf(s, 1, 'P', 0.03); return [a, a + 0.07]; }, speed: 0.05, text: 'The sinus node fires and the P wave spreads across the atria, as usual.' },
    { at: (s) => { const q = QRS(s)[1]; return [q.t - 0.05, q.t + 0.012]; }, speed: 0.04, text: 'But there is a second door: an accessory pathway bridges atrium and ventricle with no AV-node delay. The PR is short (under 120 ms), with no flat PR segment.' },
    { expect: ['QRS'], at: (s) => { const q = QRS(s)[1]; return [q.t + 0.004, q.t + 0.11]; }, speed: 0.04, text: 'The ventricle starts early and slowly through ordinary muscle: the slurred delta wave. Then the normal route catches up and the two fronts fuse, so the QRS is about 120 ms.' },
    { at: (s) => s.loopStart + 1, speed: 1, text: 'Short PR + delta wave + wide QRS = WPW pattern. With palpitations it is WPW syndrome: the pathway can carry a re-entry circuit (AVRT) or let AF through.' },
  ] },
  { group: 'Pre-excitation', id: 'avrt', title: 'Orthodromic AVRT', rhythm: 'avrt_ortho', seed: 2, steps: [
    { at: (s) => s.loopStart + 1, speed: 0.12, text: 'A well-timed early beat starts a big circuit: down the AV node and bundles, so the QRS is narrow…' },
    { at: (s) => s.loopStart + 1.6, speed: 0.2, text: '…then back up the accessory pathway to the atria, and round again. No delta wave during the tachycardia: the ventricles are reached the normal way.' },
    { at: (s) => s.loopStart + 2.5, speed: 1, text: 'Each retrograde P follows its QRS (RP over 70 ms, often in the ST segment). Treat like SVT: vagal maneuvers, adenosine; synchronized cardioversion if unstable.' },
  ] },
  { group: 'Pre-excitation', id: 'antiavrt', title: 'Antidromic AVRT', rhythm: 'avrt_anti', seed: 2, steps: [
    { at: (s) => s.loopStart + 1, speed: 0.12, text: 'The same circuit run the other way: down the accessory pathway, back up the His bundle and AV node.' },
    { at: (s) => s.loopStart + 1.6, speed: 0.3, text: 'Every beat is fully pre-excited, spreading muscle to muscle, so the QRS is wide and the rhythm looks like VT.' },
    { at: (s) => s.loopStart + 2.5, speed: 1, text: 'A regular wide tachycardia is VT until proven otherwise: treat it as VT if unsure. Procainamide or cardioversion; avoid AV-nodal blockers.' },
  ] },
  { group: 'Pre-excitation', id: 'afwpw', title: 'Pre-excited AF (AF with WPW)', rhythm: 'af_wpw', seed: 3, steps: [
    { at: (s) => s.loopStart + 1, speed: 0.15, text: 'AF bombards both routes. The AV node rations what gets through; the accessory pathway has no such brake.' },
    { at: (s) => s.loopStart + 1.5, speed: 0.4, text: 'So the ventricles are driven very fast and irregularly, and each beat is pre-excited to a different degree: QRS width changes beat to beat.' },
    { at: (s) => s.loopStart + 2.5, speed: 1, text: 'Rates over 250 can degenerate into VF. NO AV-nodal blockers (adenosine, beta-blockers, calcium-channel blockers, digoxin, IV amiodarone): procainamide or synchronized cardioversion.' },
  ] },

  { group: 'Ventricular', id: 'pvc', title: 'PVC', rhythm: 'pvc', seed: 4, steps: [
    { at: (s) => [firstWhere(s, ventBeat, 0.25), firstWhere(s, ventBeat, -0.01)], speed: 0.12, text: 'An irritable spot in the ventricle fires early, before the next sinus beat.' },
    { expect: 'vent', at: (s) => [firstWhere(s, ventBeat, 0), firstWhere(s, ventBeat, -0.4)], speed: 0.12, text: 'It spreads muscle to muscle instead of through the Purkinje system: a wide, bizarre QRS with a T wave pointing the opposite way.' },
    { at: (s) => firstWhere(s, ventBeat, 0.9), speed: 0.5, text: 'Then a full compensatory pause: the sinus node keeps its own time, but its next P lands while the ventricles are still refractory.' },
  ] },
  { group: 'Ventricular', id: 'vt', title: 'Ventricular tachycardia', rhythm: 'vt', seed: 3, steps: [
    { at: (s) => s.loopStart + 1, speed: 0.12, text: 'The commonest kind is a loop at the edge of an old scar, usually 150\u2013250 a minute. Each lap breaks out at the same spot, so every QRS looks the same.' },
    { at: (s) => s.loopStart + 2, speed: 0.4, text: 'Every QRS is wide. The sinus node may keep firing on its own: P waves marching through (AV dissociation) strongly point to VT.' },
    { at: (s) => s.loopStart + 3, speed: 1, text: 'Pulseless: defibrillate. Pulse but unstable: synchronized cardioversion. Stable: antiarrhythmic and expert help.' },
  ] },
  { group: 'Ventricular', id: 'vf', title: 'Ventricular fibrillation', rhythm: 'vf_coarse', seed: 2, steps: [
    { at: (s) => s.loopStart + 1, speed: 0.2, text: 'Many waves break up and collide all over the ventricles. The muscle quivers and pumps nothing.' },
    { at: (s) => s.loopStart + 2, speed: 0.6, text: 'No P waves, no QRS, no T: only chaotic waves of varying size.' },
    { at: (s) => s.loopStart + 4, speed: 1, text: 'Pulseless and shockable: high-quality CPR and early defibrillation.' },
  ] },
  { group: 'Pacemakers', id: 'paced', title: 'Paced rhythm', rhythm: 'paced_v', seed: 2, steps: [
    { expect: 'spike', at: (s) => [firstWhere(s, spike, 0.03), firstWhere(s, spike, -0.012)], speed: 0.02, text: 'The pacemaker fires a spike from the lead tip in the right ventricular apex.' },
    { expect: 'paced', at: (s) => [firstWhere(s, spike, -0.005), firstWhere(s, spike, -0.16)], speed: 0.05, text: 'The ventricles are activated cell to cell from the apex: a wide QRS that looks like LBBB, with a T wave pointing the other way.' },
    { at: (s) => s.loopStart + 2, speed: 1, text: 'Every spike should be followed by a QRS (capture). A spike with no QRS = failure to capture.' },
  ] },

  { group: 'Electrolytes & QT', id: 'hyperk', title: 'Hyperkalemia', rhythm: 'hyperk', seed: 2, steps: [
    { expect: ['T'], at: (s) => spanOf(s, 1, 'T', 0, 0), speed: 0.08, text: 'High potassium speeds up repolarization first: tall, narrow, peaked T waves.' },
    { at: (s) => beatStart(s, 2), speed: 0.3, text: 'As it rises further (not shown on this strip), conduction slows: the P flattens, the PR lengthens and the QRS widens, heading toward a sine wave and VF.' },
    { at: (s) => beatStart(s, 3), speed: 1, text: 'Treat urgently: IV calcium to stabilize the membrane, then shift potassium into cells (insulin with glucose, albuterol) and remove it.' },
  ] },
  { group: 'Electrolytes & QT', id: 'longqt', title: 'Long QT', rhythm: 'long_qt', seed: 2, steps: [
    { expect: ['T'], at: (s) => spanOf(s, 1, 'T', 0, 0.02), speed: 0.1, text: 'Repolarization takes too long, so the T wave ends late and the QT is prolonged.' },
    { at: (s) => beatStart(s, 2), speed: 0.4, text: 'Rule of thumb: if the T ends past halfway to the next QRS, the QT is probably long. Then calculate the QTc.' },
    { at: (s) => beatStart(s, 3), speed: 1, text: 'An early beat in that long window can trigger torsades. Common causes: drugs, low K\u207a or Mg\u00b2\u207a, congenital. Magnesium treats torsades.' },
  ] },
  { group: 'Sinus & atrial', id: 'brady', title: 'Sinus bradycardia', rhythm: 'sinus_brady', seed: 3, steps: [
    { at: (s) => beatStart(s, 1), speed: 0.5, text: 'Normal sinus P waves, each followed by a normal QRS, just slower: under 60 a minute.' },
    { expect: ['PR'], at: (s) => spanOf(s, 2, 'PR', 0, -0.01), speed: 0.1, text: 'Everything else is normal: PR 120\u2013200 ms, narrow QRS. Only the SA node\u2019s firing rate is low.' },
    { at: (s) => beatStart(s, 3), speed: 1, text: 'Normal in athletes and in sleep; also vagal tone, beta-blockers, hypothermia, hypothyroidism. Treat only if symptomatic: atropine first, then pacing or an infusion.' },
  ] },
  { group: 'Sinus & atrial', id: 'tachy', title: 'Sinus tachycardia', rhythm: 'sinus_tach', seed: 3, steps: [
    { expect: ['P'], at: (s) => spanOf(s, 2, 'P', 0.02, 0), speed: 0.08, text: 'A normal sinus P before every QRS, at over 100 a minute. At fast rates the P sits close behind the previous T wave.' },
    { at: (s) => beatStart(s, 3), speed: 0.6, text: 'It is a response, not a disease: pain, fever, hypovolemia, bleeding, hypoxia, PE, sepsis, anemia, thyrotoxicosis, stimulants.' },
    { at: (s) => beatStart(s, 5), speed: 1, text: 'Treat the cause, not the rate. A regular narrow rhythm far above about 150 at rest is more likely SVT or flutter.' },
  ] },
  { group: 'Sinus & atrial', id: 'sarrhythmia', title: 'Sinus arrhythmia', rhythm: 'sinus_arrhythmia', seed: 3, steps: [
    { at: (s) => beatStart(s, 1), speed: 0.6, text: 'Every beat is a normal sinus beat: same P wave, same PR\u2026' },
    { at: (s) => beatStart(s, 3), speed: 1, text: '\u2026but the R\u2013R interval stretches and shrinks smoothly with breathing: faster on breathing in (less vagal tone), slower on breathing out.' },
    { at: (s) => beatStart(s, 6), speed: 1, text: 'A normal finding, most obvious in children and young adults. It fades with age, diabetes and heart failure.' },
  ] },
  { group: 'Sinus & atrial', id: 'pause', title: 'Sinus pause / arrest', rhythm: 'sinus_arrest', seed: 3, steps: [
    { at: (s) => pauseAt(s) - 1.8, speed: 0.6, text: 'Normal sinus rhythm\u2026' },
    { at: (s) => [pauseAt(s) + 0.45, pauseAt(s) + 1.4], speed: 0.4, text: '\u2026then the SA node simply fails to fire: no P wave, no QRS, a flat pause.' },
    { at: (s) => pauseAt(s) - 0.3, speed: 1, text: 'If the pause is an exact multiple of the P\u2013P interval, think SA exit block instead. Causes: sick sinus syndrome, vagal surges, drugs, ischemia. Symptomatic pauses need a pacemaker.' },
  ] },
  { group: 'Sinus & atrial', id: 'pac', title: 'Premature atrial complex (PAC)', rhythm: 'pac', seed: 4, steps: [
    { at: (s) => [ectopicP(s) - 0.3, ectopicP(s) + 0.1], speed: 0.15, text: 'An irritable spot in the atria fires early, before the SA node is ready. Its P wave looks different from the sinus P.' },
    { at: (s) => [ectopicP(s), ectopicP(s) + 0.4], speed: 0.15, text: 'It goes through the AV node and bundles normally, so the QRS is narrow and looks like the others.' },
    { at: (s) => ectopicP(s) - 0.9, speed: 0.6, text: 'The early beat resets the SA node, so the pause after it is usually NOT fully compensatory. Usually harmless: caffeine, alcohol, stress, lung disease.' },
  ] },
  { group: 'Sinus & atrial', id: 'mat', title: 'Multifocal atrial tachycardia', rhythm: 'mat', seed: 3, steps: [
    { at: (s) => beatStart(s, 1), speed: 0.3, text: 'Several different spots in the atria take turns firing: three or more different P-wave shapes.' },
    { at: (s) => beatStart(s, 3), speed: 0.6, text: 'Each focus has its own PR, and the rhythm is irregular at over 100 a minute.' },
    { at: (s) => beatStart(s, 6), speed: 1, text: 'Often mistaken for AF, but every QRS has a P wave in front. Classic in severe lung disease and hypoxia: treat the cause and correct K\u207a and Mg\u00b2\u207a. Cardioversion does not work.' },
  ] },
  { group: 'Sinus & atrial', id: 'wap', title: 'Wandering atrial pacemaker', rhythm: 'wap', seed: 3, steps: [
    { at: (s) => beatStart(s, 1), speed: 0.3, text: 'The pacemaker site drifts between the SA node and other atrial spots, so the P waves change shape.' },
    { at: (s) => beatStart(s, 3), speed: 0.6, text: 'Three or more P-wave shapes and varying PR, like MAT\u2026' },
    { at: (s) => beatStart(s, 6), speed: 1, text: '\u2026but under 100 a minute. Usually benign (high vagal tone, athletes, sleep).' },
  ] },
  { group: 'Fast rhythms', id: 'afrvr', title: 'AF with rapid ventricular response', rhythm: 'afib_rvr', seed: 3, steps: [
    { at: (s) => s.loopStart + 1, speed: 0.3, text: 'Atrial fibrillation, and the AV node is letting impulses through fast: irregularly irregular, narrow, over 100.' },
    { at: (s) => s.loopStart + 2, speed: 0.7, text: 'With little time to fill between beats, cardiac output falls: hypotension, chest pain, heart failure.' },
    { at: (s) => s.loopStart + 4, speed: 1, text: 'Unstable: synchronized cardioversion. Stable: rate control (beta-blocker or diltiazem; avoid diltiazem in decompensated heart failure). Look for a trigger: sepsis, dehydration, thyroid.' },
  ] },
  { group: 'Fast rhythms', id: 'flutter21', title: 'Flutter with 2:1 block', rhythm: 'aflutter_21', seed: 3, steps: [
    { at: (s) => s.loopStart + 1, speed: 0.5, text: 'A regular, narrow tachycardia at about 150 a minute.' },
    { at: (s) => s.loopStart + 2, speed: 0.12, text: 'Flutter waves at about 300: every second one conducts, and the other one hides in the QRS or the T wave.' },
    { at: (s) => s.loopStart + 4, speed: 1, text: 'Regular and close to 150? Always look for flutter. Vagal maneuvers or adenosine slow the AV node for a moment and unmask the waves (they do not cure it).' },
  ] },
  { group: 'Junctional', id: 'junct', title: 'Junctional escape rhythm', rhythm: 'junctional', seed: 3, steps: [
    { at: (s) => beatStart(s, 1), speed: 0.5, text: 'The SA node has failed or slowed too much, so the AV junction takes over at its own rate: 40\u201360.' },
    { at: (s) => beatStart(s, 2), speed: 0.15, text: 'The impulse goes down the normal pathway (narrow QRS) and back up into the atria: an inverted P in II just before, hidden in, or just after the QRS.' },
    { at: (s) => beatStart(s, 4), speed: 1, text: 'It is a safety net, not the problem. Find out why the sinus node failed: drugs, ischemia, sick sinus syndrome.' },
  ] },
  { group: 'Junctional', id: 'ajr', title: 'Accelerated junctional rhythm', rhythm: 'accel_junctional', seed: 3, steps: [
    { at: (s) => beatStart(s, 1), speed: 0.5, text: 'The same junctional focus, firing faster than its usual 40\u201360: here 60\u2013100.' },
    { at: (s) => beatStart(s, 2), speed: 0.15, text: 'Narrow QRS with an absent or inverted P, exactly as in a junctional escape rhythm.' },
    { at: (s) => beatStart(s, 4), speed: 1, text: 'Think digoxin toxicity, inferior MI, after cardiac surgery, myocarditis. Over 100 it is called junctional tachycardia.' },
  ] },
  { group: 'Ventricular', id: 'bigem', title: 'Ventricular bigeminy', rhythm: 'bigeminy', seed: 3, steps: [
    { at: (s) => nthVent(s, 1) - 1.1, speed: 0.5, text: 'Normal beat, PVC, normal beat, PVC: every second beat is premature and ventricular.' },
    { expect: 'vent', at: (s) => [nthVent(s, 2), nthVent(s, 2) + 0.3], speed: 0.12, text: 'Each PVC is wide and bizarre with no P wave in front, and its T wave points the other way.' },
    { at: (s) => nthVent(s, 3) - 0.5, speed: 1, text: 'The pulse may be half the monitor rate: early PVCs often eject little blood. Check K\u207a, Mg\u00b2\u207a, ischemia and drugs (digoxin).' },
  ] },
  { group: 'Ventricular', id: 'trigem', title: 'Ventricular trigeminy', rhythm: 'trigeminy', seed: 3, steps: [
    { at: (s) => nthVent(s, 1) - 1.6, speed: 0.5, text: 'Normal, normal, PVC: every third beat is a premature ventricular beat.' },
    { expect: 'vent', at: (s) => [nthVent(s, 2), nthVent(s, 2) + 0.3], speed: 0.12, text: 'This focus is in the left ventricle, so its PVC looks RBBB-like (in the right ventricle it would look LBBB-like).' },
    { at: (s) => nthVent(s, 3) - 0.5, speed: 1, text: 'Same work-up as any frequent PVCs: electrolytes, ischemia, drugs, structural heart disease.' },
  ] },
  { group: 'Ventricular', id: 'couplet', title: 'PVC couplets', rhythm: 'couplet', seed: 3, steps: [
    { at: (s) => runStart(s) - 1, speed: 0.5, text: 'Sinus rhythm\u2026' },
    { expect: 'vent', at: (s) => [runStart(s) - 0.02, runStart(s) + 0.3], speed: 0.15, text: '\u2026then two PVCs in a row: a couplet.' },
    { at: (s) => runStart(s) + 0.9, speed: 1, text: 'Three or more in a row at over 100 a minute is ventricular tachycardia. Frequent couplets mean an irritable ventricle.' },
  ] },
  { group: 'Ventricular', id: 'multipvc', title: 'Multifocal PVCs', rhythm: 'multifocal_pvc', seed: 3, steps: [
    { expect: 'vent', at: (s) => [nthVent(s, 1), nthVent(s, 1) + 0.3], speed: 0.15, text: 'One PVC from one spot\u2026' },
    { expect: 'vent', at: (s) => [nthVent(s, 2), nthVent(s, 2) + 0.3], speed: 0.15, text: '\u2026and another with a different shape, from a different spot. Different shapes = different foci.' },
    { at: (s) => nthVent(s, 3) - 0.6, speed: 1, text: 'A more irritable ventricle than unifocal PVCs: check K\u207a and Mg\u00b2\u207a, look for ischemia, hypoxia and drug toxicity.' },
  ] },
  { group: 'Ventricular', id: 'nsvt', title: 'Non-sustained VT', rhythm: 'nsvt', seed: 3, steps: [
    { at: (s) => runStart(s) - 1, speed: 0.5, text: 'Sinus rhythm\u2026' },
    { expect: 'vent', at: (s) => [runStart(s), runStart(s) + 0.9], speed: 0.25, text: '\u2026then three or more wide beats in a row at over 100 a minute: a run of VT.' },
    { at: (s) => runStart(s) + 1.2, speed: 1, text: 'It stops on its own within 30 seconds: non-sustained. Sustained VT lasts 30 s or more, or needs stopping sooner because the patient is unstable. Look for structural heart disease.' },
  ] },
  { group: 'Ventricular', id: 'tdp', title: 'Torsades de pointes', rhythm: 'torsades', seed: 3, steps: [
    { at: (s) => s.loopStart + 1, speed: 0.3, text: 'Polymorphic VT: the QRS axis twists around the baseline, so the complexes swell and shrink in spindles.' },
    { at: (s) => s.loopStart + 2, speed: 1, text: 'It happens with a long QT, usually started by an early beat landing on the T wave.' },
    { at: (s) => s.loopStart + 4, speed: 1, text: 'Magnesium sulfate IV. Pulseless: defibrillate. Stop QT-prolonging drugs and correct K\u207a.' },
  ] },
  { group: 'Ventricular', id: 'finevf', title: 'Fine VF', rhythm: 'vf_fine', seed: 3, steps: [
    { at: (s) => s.loopStart + 1, speed: 0.5, text: 'Low-amplitude chaos: easy to mistake for asystole.' },
    { at: (s) => s.loopStart + 2, speed: 1, text: 'Before calling asystole: check the leads, turn up the gain and look in a second lead.' },
    { at: (s) => s.loopStart + 4, speed: 1, text: 'Fine VF is still shockable: CPR and defibrillate.' },
  ] },
  { group: 'Ventricular', id: 'idio', title: 'Idioventricular rhythm', rhythm: 'idioventricular', seed: 3, steps: [
    { at: (s) => beatStart(s, 1), speed: 0.5, text: 'Every higher pacemaker has failed. A ventricular focus fires on its own, at 20\u201340 a minute.' },
    { expect: 'vent', at: (s) => [QRS(s)[2].t, QRS(s)[2].t + 0.3], speed: 0.15, text: 'Wide QRS, no P waves: the impulse spreads cell to cell from where it starts.' },
    { at: (s) => beatStart(s, 3), speed: 1, text: 'Never suppress it with antiarrhythmics: it may be all that keeps the heart beating. Check for a pulse (often PEA in arrest), treat the cause, pace if needed.' },
  ] },
  { group: 'Ventricular', id: 'aivr', title: 'Accelerated idioventricular rhythm', rhythm: 'aivr', seed: 3, steps: [
    { at: (s) => beatStart(s, 1), speed: 0.5, text: 'A ventricular focus firing faster than an escape rhythm but slower than VT: about 50\u2013110.' },
    { expect: 'vent', at: (s) => [QRS(s)[2].t, QRS(s)[2].t + 0.3], speed: 0.15, text: 'Wide, regular complexes without P waves in front.' },
    { at: (s) => beatStart(s, 3), speed: 1, text: 'The classic reperfusion rhythm after a blocked coronary artery is opened. Usually benign and self-limited: do not treat it with antiarrhythmics.' },
  ] },
  { group: 'Heart blocks', id: 'avb21', title: '2:1 AV block', rhythm: 'avb_21', seed: 3, steps: [
    { expect: ['BLOCK'], at: (s) => [blockedP(s, 1), blockedP(s, 1) + 0.4], speed: 0.15, text: 'Every second P wave is blocked: two P waves for every QRS.' },
    { at: (s) => blockedP(s, 1) - 0.8, speed: 0.5, text: 'The blocked P often sits in or near the T wave, so it is easy to miss and call it sinus bradycardia.' },
    { at: (s) => blockedP(s, 1) + 1.5, speed: 1, text: 'You never see two PRs in a row, so Mobitz I and II cannot be told apart. Narrow QRS favors the AV node; wide QRS favors a block below it.' },
  ] },
  { group: 'Heart blocks', id: 'avbhigh', title: 'High-grade AV block', rhythm: 'avb_high', seed: 3, steps: [
    { expect: ['BLOCK'], at: (s) => [blockedP(s, 1), blockedP(s, 1) + 0.4], speed: 0.15, text: 'Two or more P waves in a row fail to conduct.' },
    { at: (s) => blockedP(s, 1) - 0.9, speed: 0.5, text: 'The P waves that do conduct have the same PR every time: that is what separates it from complete heart block.' },
    { at: (s) => blockedP(s, 1) + 1.5, speed: 1, text: 'Very slow and unstable: treat it like complete heart block and prepare to pace.' },
  ] },
  { group: 'Pacemakers', id: 'dualpace', title: 'Dual-chamber pacing', rhythm: 'paced_av', seed: 3, steps: [
    { expect: 'spike', at: (s) => [firstSpike(s, 'A') - 0.02, firstSpike(s, 'A') + 0.09], speed: 0.04, text: 'The atrial lead fires first: a small spike, then a P wave.' },
    { expect: 'paced', at: (s) => [firstSpike(s, 'V') + 0.005, firstSpike(s, 'V') + 0.16], speed: 0.05, text: 'After a programmed AV delay the ventricular lead fires: a second spike and a wide, LBBB-like QRS.' },
    { at: (s) => s.loopStart + 2, speed: 1, text: 'Pacing both chambers in order keeps AV synchrony, so the atria still top up the ventricles before each beat.' },
  ] },
  { group: 'Pacemakers', id: 'nocapture', title: 'Failure to capture', rhythm: 'pace_fail_capture', seed: 3, steps: [
    { expect: 'spike', at: (s) => [lostSpike(s) - 0.6, lostSpike(s) + 0.02], speed: 0.3, text: 'The pacemaker fires its spike on time\u2026' },
    { at: (s) => [lostSpike(s), lostSpike(s) + 0.5], speed: 0.2, text: '\u2026but no QRS follows: the spike did not capture the ventricle.' },
    { at: (s) => lostSpike(s) - 1.5, speed: 1, text: 'Causes: lead displacement or fracture, a higher capture threshold (ischemia, hyperkalemia, drugs), low output. Symptomatic: transcutaneous pacing and a device check.' },
  ] },
  { group: 'Pacemakers', id: 'undersense', title: 'Failure to sense', rhythm: 'pace_fail_sense', seed: 3, steps: [
    { at: (s) => badSpike(s) - 1.2, speed: 0.5, text: 'The patient\u2019s own beats are coming through\u2026' },
    { expect: 'spike', at: (s) => [badSpike(s) - 0.3, badSpike(s) + 0.05], speed: 0.15, text: '\u2026but the pacemaker fires anyway at its fixed rate: it is not sensing them (undersensing).' },
    { at: (s) => badSpike(s) + 0.3, speed: 1, text: 'A spike landing on a T wave can trigger VF (R-on-T). The device needs interrogation and reprogramming.' },
  ] },
  { group: 'Arrest', id: 'asys', title: 'Asystole', rhythm: 'asystole', seed: 3, steps: [
    { at: (s) => s.loopStart + 1, speed: 1, text: 'No electrical activity: a flat line with only slight drift.' },
    { at: (s) => s.loopStart + 3, speed: 1, text: 'Confirm it: check leads and connections, turn up the gain, look in a second lead (fine VF can hide).' },
    { at: (s) => s.loopStart + 5, speed: 1, text: 'Not shockable. CPR, epinephrine as soon as possible, and look for reversible causes (Hs and Ts).' },
  ] },
  { group: 'Arrest', id: 'pasys', title: 'P-wave asystole', rhythm: 'p_asystole', seed: 3, steps: [
    { expect: ['BLOCK'], at: (s) => [blockedP(s, 1), blockedP(s, 1) + 0.4], speed: 0.2, text: 'P waves keep coming: the atria are still depolarizing\u2026' },
    { at: (s) => blockedP(s, 1) + 0.2, speed: 1, text: '\u2026but nothing gets through, and no escape rhythm takes over: no QRS at all.' },
    { at: (s) => blockedP(s, 3), speed: 1, text: 'This is cardiac arrest. Treat it as asystole: CPR and epinephrine.' },
  ] },
  { group: 'Electrolytes & QT', id: 'hypok', title: 'Hypokalemia', rhythm: 'hypok', seed: 3, steps: [
    { expect: ['ST', 'T'], at: (s) => spanOf(s, 1, 'T', 0.02, 0), speed: 0.1, text: 'Low potassium slows repolarization: the T wave flattens and the ST segment sags.' },
    { at: (s) => { const [, b] = spanOf(s, 2, 'T', 0, 0); return [b - 0.05, b + 0.2]; }, speed: 0.1, text: 'A U wave appears after the T wave, best seen in V2\u2013V3.' },
    { at: (s) => beatStart(s, 3), speed: 1, text: 'T and U can merge and look like a long QT. Risk of torsades: replace K\u207a and Mg\u00b2\u207a.' },
  ] },
];

const STEP_S = 6; // seconds per step

export class LearnPage {
  constructor(main, id) {
    this.main = main;
    const ORDER = ['The waves', 'Sinus & atrial', 'Junctional', 'Heart blocks', 'Fast rhythms', 'Pre-excitation', 'Ventricular', 'Pacemakers', 'Arrest', 'Electrolytes & QT'];
    const groups = [...new Set([...ORDER, ...EXPLAINERS.map((e) => e.group)])].filter((g) => EXPLAINERS.some((e) => e.group === g));
    main.innerHTML = `
      <section class="learn">
        <aside class="learn-list panel">
          <p class="eyebrow">Quick explainers</p>
          <h1>One idea, 20 seconds</h1>
          <p class="muted small">Each explainer walks the strip and the heart through one concept. ← → (or swipe) to step, Space to pause, ⛶ for full screen.</p>
          ${groups.map((g) => `<h2 class="h3">${g}</h2><div class="lchips">${EXPLAINERS.filter((e) => e.group === g).map((e) => `<a class="chip" data-x="${e.id}" href="#/learn/${e.id}">${e.title}</a>`).join('')}</div>`).join('')}
        </aside>
        <div class="reel holo">
          <div class="reel-bars" id="bars"></div>
          <div class="reel-head"><span class="title" id="xtitle"></span><span class="sp"></span><span class="muted small" id="xcount"></span></div>
          <div class="heart-host" id="xheart"></div>
          <div id="xbar"></div>
          <p class="reel-cap" id="xcap"></p>
          <canvas class="segbar" id="xseg"></canvas>
          <div class="reel-mon"><canvas class="monitor" id="xmon"></canvas></div>
          <div class="reel-ctl">
            <button class="btn" id="xprev" title="Previous step">\u2039</button>
            <button class="btn play" id="xplay" title="Pause / play">\u275a\u275a</button>
            <button class="btn" id="xnext" title="Next step">\u203a</button>
            <span class="sp"></span>
            <a class="btn" id="xloop" hidden>See the loop step by step</a>
            <button class="btn" id="xsim">Open in simulator</button>
            <button class="btn" id="xlink" title="Copy a link to this step">Copy link</button>
            <button class="btn" id="xfull" title="Full screen">\u26f6</button>
            <button class="btn primary" id="xnextx">Next explainer \u203a</button>
          </div>
        </div>
      </section>`;
    this.heart = new Heart3D(main.querySelector('#xheart'), saved()); heartBar(main.querySelector('#xbar'), this.heart);
    this.seg = new SegmentBar(main.querySelector('#xseg'));
    this.mon = new Monitor(main.querySelector('#xmon'), { onTick: (t) => this.tick(t) });
    this.paused = false;
    main.querySelector('#xprev').onclick = () => this.go(this.i - 1);
    main.querySelector('#xnext').onclick = () => this.go(this.i + 1);
    main.querySelector('#xplay').onclick = () => this.toggle();
    // swipe left / right on the reel = next / previous step (phones)
    const reel = main.querySelector('.reel');
    let sx = null, sy = null;
    reel.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    reel.addEventListener('touchend', (e) => {
      if (sx == null) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) this.go(this.i + (dx < 0 ? 1 : -1));
    }, { passive: true });
    // full screen: a vertical, edge-to-edge reel (CSS class, so it also works on iPhone Safari)
    main.querySelector('#xfull').onclick = () => { reel.classList.toggle('immersive'); document.body.classList.toggle('no-scroll', reel.classList.contains('immersive')); window.dispatchEvent(new Event('resize')); };
    main.querySelector('#xnextx').onclick = () => { location.hash = `#/learn/${EXPLAINERS[(EXPLAINERS.indexOf(this.x) + 1) % EXPLAINERS.length].id}`; };
    main.querySelector('#xsim').onclick = () => { location.hash = `#/explore?r=${this.x.rhythm}&s=${this.x.seed}`; };
    main.querySelector('#xlink').onclick = (e) => copyLink(location.hash, e.currentTarget);
    this.open(EXPLAINERS.find((e) => e.id === id) || EXPLAINERS[0], (+hashQuery().get('step') || 1) - 1);
    this.mon.start();
  }
  open(x, step = 0) {
    this.x = x; this.src = simSource(x.rhythm, x.seed);
    this.mon.mode = 'sweep'; this.mon.lead1 = 'II'; this.mon.lead2 = 'V1'; this.mon.setSource(this.src);
    this.heart.setSource(this.src);
    this.main.querySelector('#xtitle').textContent = x.title; const lp = this.main.querySelector('#xloop'); const sl = x.id in SLIDERS; lp.hidden = !(x.id in LOOPS || sl); lp.textContent = sl ? 'Drag it yourself' : 'See the loop step by step'; if (!lp.hidden) lp.href = sl ? `#/effects${SLIDERS[x.id]}` : `#/reentry${LOOPS[x.id]}`;
    this.main.querySelector('#bars').innerHTML = x.steps.map(() => '<span><i></i></span>').join('');
    this.main.querySelectorAll('.lchips .chip').forEach((c) => c.classList.toggle('on', c.dataset.x === x.id));
    this.go(step);
  }
  go(i) {
    const n = this.x.steps.length; this.i = Math.max(0, Math.min(n - 1, i));
    setHash(`#/learn/${this.x.id}${this.i ? `?step=${this.i + 1}` : ''}`);
    const st = this.x.steps[this.i];
    let at = st.at(this.src); this.win = null;
    if (Array.isArray(at)) { this.win = at; at = at[0]; }
    if (!Number.isFinite(at)) { at = this.src.loopStart + 1; this.win = null; }
    this.mon.seek(at); this.mon.speed = st.speed; if (!this.paused) this.mon.freeze(false);
    this.stepStart = performance.now(); this.elapsed = 0;
    this.main.querySelector('#xcap').textContent = st.text;
    this.main.querySelector('#xcount').textContent = `${this.i + 1} / ${n}`;
    this.main.querySelectorAll('#bars span').forEach((b, k) => b.classList.toggle('done', k < this.i));
    if (this.i === n - 1) store.markSeen(this.x.id);
  }
  toggle() {
    this.paused = !this.paused; this.mon.freeze(this.paused);
    if (!this.paused) this.stepStart = performance.now() - this.elapsed * 1000;
    this.main.querySelector('#xplay').textContent = this.paused ? '\u25b6' : '\u275a\u275a';
  }
  key(e) {
    if (e.key === 'Escape' && this.main.querySelector('.reel.immersive')) { this.main.querySelector('#xfull').click(); return; }
    if (e.key === ' ') { e.preventDefault(); this.toggle(); }
    else if (e.key === 'ArrowRight' || e.key === '4') this.go(this.i + 1);
    else if (e.key === 'ArrowLeft' || e.key === '1') this.go(this.i - 1);
    else if (e.key === '2') this.main.querySelector('#xnextx')?.click();
  }
  tick(t) {
    if (this.mon.src !== this.src) return;
    if (this.win && (t > this.win[1] || t < this.win[0] - 0.05)) { this.mon.seek(this.win[0]); t = this.mon.localTime(); }
    this.heart.update(t); this.seg.draw(this.src, t);
    if (!this.paused) this.elapsed = (performance.now() - this.stepStart) / 1000;
    const bar = this.main.querySelectorAll('#bars span')[this.i]?.querySelector('i');
    if (bar) bar.style.width = `${Math.min(100, (this.elapsed / STEP_S) * 100)}%`;
    if (!this.paused && this.elapsed >= STEP_S) {
      if (this.i + 1 < this.x.steps.length) this.go(this.i + 1);
      else { this.go(0); } // loop the explainer
    }
  }
  stop() { this.mon.stop(); this.heart?.destroy(); }
}
