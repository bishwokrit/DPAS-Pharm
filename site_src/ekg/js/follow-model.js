// "Follow the beat": one beat, or a short run of beats, cut into the moments a reader should see. Every time comes from the events that
// drew the strip and from the heart's own clock (heart-beat.js), so the words, the strip and the heart cannot drift apart.
import { simSource } from './sources.js';

export const NAMES = { sa: 'SA node', atria: 'Atria', av: 'AV node', his: 'Bundles', vent: 'Ventricles', rest: 'Recovery' };
export const ORDER = Object.keys(NAMES);
const HV = 0.045, ms = (s) => `${Math.round(s * 1000)} ms`;
// seconds of ECG per second of watching. In a run of beats only the step that matters stays this slow
export const PACE = { sa: 0.02, atria: 0.022, av: 0.045, his: 0.03, vent: 0.045, rest: 0.16 }, IDLE = 0.5;

const N = { // the normal beat: what happens, what the strip shows, why it matters
  sa: ['The SA node fires', 'The beat starts here, high in the right atrium.', 'Nothing yet. The SA node is too small to show.', 'It sets the pace: 60 to 100 beats a minute at rest.'],
  atria: ['The atria fire', 'The wave spreads through the atrial muscle and closes in on the AV node.', 'The P wave.', 'No P wave in front of a QRS? Ask where that beat started.'],
  av: ['The AV node holds the wave', 'A short pause on purpose. It gives the ventricles time to fill.', 'The end of the P wave, then the flat PR segment.', 'Beta-blockers, diltiazem, verapamil, digoxin and adenosine all slow this step.'],
  his: ['Down the bundles', 'Once released, the wave races down the His bundle and both bundle branches.', 'Still flat. The bundles are too small to show.', 'A block down here is more dangerous than one in the AV node.'],
  vent: ['The ventricles fire', 'Purkinje fibers spread the wave, and both ventricles fire almost together.', 'The QRS.', 'Narrow means it came down the wiring. At 120 ms or more, it did not, or a bundle is blocked.'],
  rest: ['The ventricles recover', 'The muscle resets so it can take the next beat.', 'The flat ST segment, then the T wave.', 'Drugs that stretch this step stretch the QT.'],
};

// ---- the lessons. from/to pick the stretch of strip by its P waves and QRS complexes; say() changes the words where this rhythm differs
export const LESSONS = [
  { id: 'nsr', name: 'Normal beat', seed: 7, lead: 'Six steps, one beat. Learn this one and every other rhythm is a change to one step.', span: (P) => [P[2].t, P[3].t] },
  { id: 'avb1', name: 'First-degree', seed: 5, watch: 'av', lead: 'Same six steps. Watch how long the AV node holds on.', span: (P) => [P[2].t, P[3].t],
    say: { av: (x) => ['The AV node holds on too long', 'The wave still gets through, every time. It is only late.', `A long flat stretch. PR is ${ms(x.pr)}; normal is 120 to 200.`, 'Look for a drug that slows the AV node before you blame the heart.'] } },
  { id: 'mobitz1', name: 'Wenckebach', seed: 3, watch: 'av', run: true, lead: 'Watch the AV node on each beat. It takes longer, then longer again, then lets one drop.', span: (P) => [P[0].t, P[4].t],
    say: { av: (x) => (x.stop ? ['The AV node lets one drop', 'This wave dies in the node. The ventricles never hear about it.', 'A P wave with no QRS after it.', 'The rest lets the node recover, so the next PR is the shortest.']
      : [x.n ? 'Held longer than the last beat' : 'The shortest hold of the group', x.n ? 'The node is tiring. Each wave takes longer to get through.' : 'The node is rested, so the wave gets through quickly.', `PR is ${ms(x.pr)}${x.last ? `, up from ${ms(x.last)}` : ''}.`, 'Longer, longer, longer, drop: that is Wenckebach.']) } },
  { id: 'mobitz2', name: 'Mobitz II', seed: 3, watch: 'his', run: true, lead: 'The AV node behaves. The trouble is below it, and it comes without warning.', span: (P) => [P[1].t, P[5].t],
    say: { av: (x) => ['The AV node does its job', 'Same short hold on every beat.', x.stop ? 'The P wave looks like all the others.' : `PR is ${ms(x.pr)}, the same every time.`, 'A PR that never changes is the clue.'],
      his: (x) => (x.stop ? ['It stops below the AV node', 'The wave got through the node, then died in the bundles.', 'A P wave with no QRS, and no warning before it.', 'This can turn into complete block. Prepare to pace.'] : null) } },
  { id: 'avb3', name: 'Complete block', seed: 15, watch: 'vent', run: true, lead: 'Two separate rhythms: the atria keep their time and the ventricles keep their own.', span: (P, Q) => [P.filter((p) => p.t < Q[1].t).pop().t, P.find((p) => p.t > Q[2].t).t],
    say: { av: (x) => x.low ? ['It passes the AV node', 'The node lets the wave through, but the wiring below is cut.', 'The P wave, right on time.', 'Atria and ventricles no longer talk to each other.'] : ['It stops at the AV node', 'No wave gets through, however many arrive.', 'A P wave with no QRS of its own.', 'Atria and ventricles no longer talk to each other.'],
      his: () => ['It stops here, every time', 'No wave from the atria reaches the ventricles.', 'A P wave with no QRS of its own.', 'Atria and ventricles no longer talk to each other.'],
      vent: (x) => (x.wide ? ['A backup pacemaker fires', 'A spot low in the ventricles takes over. It spreads muscle to muscle.', 'A wide QRS that ignores the P waves.', 'Wide escape: 20 to 40 a minute. Treatment is pacing.'] : ['A backup pacemaker fires', 'A spot at the AV junction takes over and uses the normal wiring.', 'A narrow QRS that ignores the P waves.', 'Narrow escape: 40 to 60 a minute. Treatment is pacing.']) } },
  { id: 'pvc', name: 'PVC', seed: 4, watch: 'vent', run: true, lead: 'One normal beat, then a beat that starts in the wrong place.', span: (P, Q) => { const v = Q.find((q) => q.origin === 'ventricular'), i = P.findIndex((p) => p.t > v.t); return [P[i - 1].t, P[i + 1].t]; },
    say: { vent: (x) => (x.wide ? ['The ventricle fires on its own', 'An irritable spot jumps in early. The wave crawls from muscle to muscle.', 'An early, wide QRS with no P wave in front.', 'No fast wiring, so it is slow. Slow is wide.'] : null),
      rest: (x) => (x.wide ? ['Recovery runs in a new order', 'The beat started in the wrong place, so the muscle resets in a different order too.', 'A T wave pointing the opposite way from the QRS.', 'Expected after a PVC. It is not ischemia by itself.'] : null),
      av: (x) => (x.stop ? ['The next wave arrives too soon', 'The sinus beat comes on time, but the tissue is still recovering from the PVC.', 'A P wave with no QRS, often hidden in the T wave.', 'That is the pause after a PVC. The sinus node never lost its place.'] : null) } },
  { id: 'afib', name: 'AFib', seed: 2, watch: 'atria', run: true, lead: 'No single wave to follow. The atria quiver and the AV node lets beats through at random.', span: () => [1.78, 4.72],
    say: { atria: () => ['The atria quiver', 'Many disorganized waves at once. The SA node is drowned out.', 'No P waves, just a wavy baseline.', 'Blood can pool in atria that do not squeeze. That is the stroke risk.'],
      av: () => ['The AV node lets one through', 'It is hit from all sides and passes a wave on at random.', 'You cannot see this coming.', 'Rate control works here: it lets fewer waves through.'],
      vent: (x) => ['The ventricles fire', 'The wave uses the normal wiring, so the beat itself is normal.', `A narrow QRS${x.rr ? `, ${ms(x.rr)} after the last one` : ''}.`, 'The gaps never settle: irregularly irregular.'] } },
  { id: 'wpw', name: 'WPW', seed: 2, watch: 'his', names: { his: 'Extra pathway' }, lead: 'There is a second door between atria and ventricles, and it has no AV node to slow it down.', span: (P) => [P[2].t, P[3].t],
    say: { av: (x) => ['The AV node holds the wave', 'As usual. But a second wave has already found the extra pathway.', `Almost no flat PR segment. PR is ${ms(x.pr)}.`, 'A PR under 120 ms: ask what skipped the AV node.'],
      his: () => ['The shortcut gets there first', 'One ventricle starts early, slowly, through ordinary muscle.', 'The delta wave: a slurred start to the QRS.', 'If AF ever runs down this pathway, drugs that block the AV node can be deadly.'],
      vent: () => ['The normal route catches up', 'The two waves meet and finish the ventricles together.', 'The rest of a wide QRS: two beats in one.', 'Short PR, delta wave, wide QRS: the WPW pattern.'] } },
];
export const lesson = (id) => LESSONS.find((l) => l.id === id) || LESSONS[0];

export function build(def, heart) {
  const src = simSource(def.id, def.seed), P = src.events.filter((e) => e.kind === 'P' && e.type !== 'flutter'), Q = src.events.filter((e) => e.kind === 'QRS'), af = src.continuous.some((c) => c.type === 'af');
  const [a, z] = def.span(P, Q).map((t) => t - (af ? 0 : 0.03)), arrive = (p) => p.t + heart.avArrival(p), items = [], marks = []; let n = 0, last = 0, beat = 0;
  const put = (k, from, to, x = {}) => { const w = def.say?.[k]?.(x) || N[k]; items.push({ k, a: from, z: to, len: to - from, beat, wide: !!x.wide, h: w[0], p: w[1], strip: w[2], why: w[3], stop: !!x.stop }); };
  const down = (q, x = {}) => { put('vent', q.k0 ?? q.t, q.t + q.dur, x); put('rest', q.t + q.dur, q.t + q.qt, x); };
  for (const p of P) {
    if (p.t < a - 1e-6 || p.t > z - 0.1) continue; const at = arrive(p), q = p.conducted ? p.qrs : null; beat++;
    put('sa', p.t - 0.03, p.t + 0.008); put('atria', p.t + 0.008, at);
    if (!q) { const low = p.block === 'his'; if (low) { put('av', at, p.t + 0.115, { stop: def.id !== 'avb3' ? 1 : 0, low }); items.at(-1).stop = false; put('his', p.t + 0.115, p.t + 0.42, { stop: 1 }); } else put('av', at, p.t + 0.42, { stop: 1 }); marks.push(def.id === 'avb3' ? [p.t + 0.05, 'P', 0] : [p.t + 0.3, 'No QRS', 1]); continue; }
    const pr = q.t - p.t, x = { pr, n, last }; marks.push([p.t + pr / 2, `PR ${ms(pr)}`, pr > 0.2 || pr < 0.12]); n++;
    if (q.morph === 'wpw') { put('av', at, q.t, x); put('his', q.t, q.t + 0.045, x); down({ ...q, k0: q.t + 0.045 }, x); } else { const go = Math.max(at + 0.03, q.t - HV); put('av', at, go, x); put('his', go, q.t, x); down(q, x); }
    last = pr;
  }
  for (const q of Q) {
    if (q.t < a || q.t > z - 0.1 || q.from || P.some((p) => p.qrs === q)) continue;
    beat++; if (af) { const i = Q.indexOf(q), rr = q.t - Q[i - 1].t; put('av', q.t - HV - 0.09, q.t - HV); put('his', q.t - HV, q.t); down(q, { rr }); if (Q[i - 1].t > a) marks.push([q.t - rr / 2, ms(rr), 0]); } else { down(q, { wide: q.origin === 'ventricular' }); marks.push([q.t + q.dur / 2, def.id === 'avb3' ? 'QRS' : 'PVC', 1]); }
  }
  if (af) { const beats = items.filter((i) => i.k === 'av').map((i) => i.a), ends = [a, ...items.filter((i) => i.k === 'rest').map((i) => i.z)]; ends.forEach((e, i) => { const to = beats[i] ?? z; if (to > e + 0.02) { put('atria', e, to); items.at(-1).beat = items.find((x) => x.a === to)?.beat; } }); }
  marks.sort((p, q) => p[0] - q[0]); items.sort((p, q) => p.a - q.a); items.forEach((it, i) => { const nx = items[i + 1]; if (nx && nx.a < it.z) it.z = nx.a; }); // the newest event takes the stage
  return { def, src, a, z, items: items.filter((i) => i.z - i.a > 0.004), marks, names: { ...NAMES, ...def.names } };
}
// which steps this beat has really been through by moment i: a PVC never touched the SA node, and a dropped beat never reached the ventricles
export const been = (m, i) => new Set(m.items.slice(0, i + 1).filter((x) => x.beat === m.items[i].beat).map((x) => x.k));
export const itemAt = (m, t) => { let i = m.items.findIndex((x) => t < x.z); return i < 0 ? m.items.length - 1 : i; }; // the current moment, or the one coming up
export function pace(m, t) { const x = m.items[itemAt(m, t)]; if (t < x.a || t >= x.z) return IDLE; const v = x.k === 'atria' && m.def.id === 'afib' ? 0.09 : PACE[x.k]; return m.def.run && x.k !== m.def.watch && !x.stop ? v * 2.6 : x.stop ? Math.max(v, 0.07) : v; }

// ---- the check: a frozen moment with the heart or the strip covered
export const CHECK = [
  { l: 'nsr', k: 'av', hide: 'strip', q: 'Where is the impulse right now?', o: ['AV node', 'SA node', 'Bundle branches', 'Left ventricle'] },
  { l: 'nsr', k: 'atria', hide: 'strip', q: 'What is the strip drawing at this moment?', o: ['The P wave', 'The QRS', 'The T wave', 'The ST segment'], why: 'The wave is crossing the atria. That is the P wave.' },
  { l: 'nsr', k: 'vent', hide: 'heart', q: 'The dot is on the QRS. What is the heart doing?', o: ['Both ventricles are firing', 'The atria are firing', 'The AV node is holding the wave', 'The ventricles are recovering'] },
  { l: 'nsr', k: 'rest', at: 0.75, hide: 'heart', q: 'The dot is on the T wave. What is the heart doing?', o: ['The ventricles are recovering', 'The ventricles are firing', 'The atria are firing', 'The SA node is firing'] },
  { l: 'nsr', k: 'av', at: 0.75, hide: 'heart', q: 'The dot is on the flat stretch before the QRS. Which drug makes this stretch longer?', o: ['Metoprolol', 'Atropine', 'Lidocaine', 'Epinephrine'], why: 'Beta-blockers slow the AV node, so the PR gets longer. Atropine and epinephrine speed it up, and lidocaine works in the ventricles.' },
  { l: 'mobitz1', k: 'av', stop: 1, hide: 'strip', q: 'Each beat was held a little longer, and this one never gets out. Name the rhythm.', o: ['Wenckebach (Mobitz I)', 'Mobitz II', 'First-degree AV block', 'Sinus pause'], why: 'Longer, longer, drop, with the block in the AV node: Wenckebach.' },
  { l: 'mobitz2', k: 'his', stop: 1, hide: 'strip', q: 'The PR never changed, and the wave stops here. What do you prepare?', o: ['Pacing', 'Adenosine', 'Metoprolol', 'Discharge'], why: 'A drop below the AV node with a steady PR is Mobitz II. It can become complete block.' },
  { l: 'pvc', k: 'vent', wide: 1, hide: 'strip', q: 'This beat starts in the ventricle. How will its QRS look?', o: ['Early and wide', 'Early and narrow', 'On time and narrow', 'There will be no QRS'], why: 'It spreads muscle to muscle instead of down the fast wiring. Slow is wide.' },
  { l: 'wpw', k: 'his', hide: 'heart', q: 'The QRS starts with this slur. What caused it?', o: ['A pathway that skips the AV node', 'A blocked bundle branch', 'A slow AV node', 'A second pacemaker in the atria'], why: 'The extra pathway starts one ventricle early: the delta wave.' },
  { l: 'afib', k: 'atria', hide: 'heart', q: 'There is no P wave here, only a wavy line. What are the atria doing?', o: ['Quivering, with many waves at once', 'Firing once, on time', 'Running one steady loop', 'Nothing at all'], why: 'Atrial fibrillation: many disorganized waves, so no P wave. One steady loop would be flutter, with a sawtooth line.' },
];
