// The timing behind the re-entry lesson. One small simulation per loop drives all three pictures: the map of the loop, the 3D
// heart and the ECG. Tissue is a set of paths; "act" lists every wave that runs along one: it starts at time t, goes from place a
// to place b (0 to 1), and would need d seconds for the whole path. A place can fire again only when its recovery time (erp) has
// passed, and tools/check_reentry.mjs proves that this holds for every wave here. The times are examples chosen inside published
// ranges, not measurements from one patient. No drawing in this file.
import { Timeline, render, FS } from './engine.js';
import { FLUTTER } from './heart3d.js';

export const HV = 0.045;
const lerp = (x, ...k) => { for (let i = 1; i < k.length; i++) if (x <= k[i][0]) { const [a, u] = k[i - 1], [b, v] = k[i]; return u + (v - u) * Math.max(0, (x - a) / Math.max(1e-6, b - a)); } return k[k.length - 1][1]; };
const make = (paths) => { const act = Object.fromEntries(Object.keys(paths).map((k) => [k, []])); return { paths, act, go: (p, t, a, b, d) => { act[p].push({ t, a, b, d }); return t + Math.abs(b - a) * d; } }; };

// when was place x of a path last reached, at or before time t
export function last(act, x, t) { let m = -99; for (const a of act) { const lo = Math.min(a.a, a.b), hi = Math.max(a.a, a.b); if (x < lo - 1e-6 || x > hi + 1e-6) continue; const q = a.t + Math.abs(x - a.a) * a.d; if (q <= t + 1e-9 && q > m) m = q; } return m; }
// how long place x of a path needs before it can fire again after its latest wave. Tissue recovers more slowly after a slow beat than
// at a fast rate (that is why an early beat after a normal one meets a closed path), so a path may carry a longer time for slow beats: erp0
export function need(S, p, x, t) { const P = S.paths[p]; if (!P.erp0) return P.erp; const l = last(S.act[p], x, t); return l - last(S.act[p], x, l - 0.002) > 0.7 ? P.erp0 : P.erp; }
// a shock fires every place that is ready, all at once; places still recovering stay as they are
function shock(S, t) { for (const k of Object.keys(S.paths)) { const n = 60, on = []; for (let i = 0; i < n; i++) on.push(t - last(S.act[k], (i + 0.5) / n, t) >= need(S, k, (i + 0.5) / n, t)); for (let i = 0; i < n; i++) if (on[i]) { let j = i; while (j + 1 < n && on[j + 1]) j++; S.act[k].push({ t, a: i / n, b: (j + 1) / n, d: 0 }); i = j; } } }

function source(tl, dur, paint, events) {
  const leads = render(tl, { noise: false });
  return { kind: 'sim', id: 'reentry', fs: FS, duration: dur, loop: dur, loopStart: 0, leads, events: tl.sorted(), continuous: tl.continuous, heart: 'sinus', beats: [], paint, ...events };
}
const lit = (x, a, b, over = 0.12) => (x < a ? 0 : x < b ? 1 : Math.max(0, 1 - (x - b) / over));

// ---------------------------------------------------------------- AV nodal re-entry (the clearest place to learn the idea)
function avnrt() {
  const SLOW = 0.30, FAST = 0.06, LAP = SLOW + FAST, N = 7, D = 7, S = make({ in: { erp: 0.2 }, fast: { erp: 0.35 }, slow: { erp: 0.22 }, out: { erp: 0.2 } }), { go } = S, tl = new Timeline(D, 4, { axis: 0, gain: 1 }), meet = (1 + FAST / SLOW) / 2;
  const sinus = (P) => { const A = go('in', P, 0, 1, 0.05); go('fast', A, 0, 1, FAST); go('slow', A, 0, meet, SLOW); go('slow', A + FAST, 1, meet, SLOW); const Q = go('out', A + FAST, 0, 1, HV); tl.QRS(Q, { from: tl.P(P), rr: 0.8 }); };
  sinus(0.30); sinus(1.10);
  const E = 1.34, A = go('in', E, 0, 1, 0.05), p = tl.P(E, 'ect3', { ectopic: true }), B0 = go('slow', A, 0, 1, SLOW); let end = 0;
  for (let i = 0; i < N; i++) {
    const B = B0 + i * LAP, Q = go('out', B, 0, 1, HV), top = go('fast', B, 1, 0, FAST); tl.QRS(Q, i ? { origin: 'reentry', rr: LAP } : { from: p, rr: 0.55 });
    go('in', top, 1, 0, 0.05); tl.P(B + 0.1, 'retro', { retro: true, amp: 0.8 }); go('slow', top, 0, i < N - 1 ? 1 : 0.5, SLOW); end = top;
  }
  const off = end + SLOW / 2; sinus(5.05); sinus(5.85);
  const paint = (s, t) => { if (t >= A && t < off + 0.2) { const u = t - B0, k = u < 0 ? 0.5 + (t - A) / SLOW / 2 : (() => { const m = u % LAP; return m < FAST ? m / FAST / 2 : 0.5 + (m - FAST) / SLOW / 2; })(); s.loop = [12, Math.min(k, t > end ? 0.75 : 1)]; } const o = lit(t, off - 0.01, off + 0.35, 0.3); if (o) { s.stop = o; s.stopAt = 'av'; } };
  return { S, lap: LAP, loop: ['fast', 'slow'], tl, view: [0.05, 6.45], src: source(tl, D, paint),
    stops: [{ p: 'fast', x: 0.02, t0: A, t1: A + 0.155, why: 'erp', say: 'Closed: still recovering' }, { p: 'slow', x: 0.5, t0: off, t1: 4.95, why: 'drug', say: 'Blocked: the loop stops' }], ready: { p: 'fast', x: 0.5, t0: B0 - 0.05, t1: B0 + 0.03, say: 'Open again' },
    marks: [[0.42, 'Normal beat'], [E + 0.02, 'Early beat', 1], [B0 + 2.5 * LAP, `One narrow QRS per lap: ${Math.round(60 / LAP)} a minute`], [off + 0.42, 'Loop stopped'], [5.5, 'Normal again']],
    steps: [
      { name: 'Normal beat', ring: 1, at: [[0.22, 0.72, 0.13], [0.72, 1.22, 0.4]], h: 'A normal beat uses both lanes', p: 'Some people have two lanes into the AV node, one fast and one slow. The fast lane wins. The two halves meet in the slow lane and cancel out.' },
      { name: 'Early beat', ring: 2, at: [[1.22, 1.36, 0.1], [1.36, 1.44, 0.03], [1.44, 1.62, 0.09]], h: 'An early beat finds one lane closed', p: 'The fast lane is quick, but it takes longer to recover. The early beat finds it still closed (red), so it creeps down the slow lane alone.' },
      { name: 'It turns', ring: 3, at: [[1.62, 1.675, 0.05], [1.675, 1.80, 0.022], [1.80, 1.92, 0.06]], h: 'The impulse finds a way back', p: 'The slow trip gave the fast lane time to recover (blue). So the impulse goes down to the ventricles and also back up to the atria.' },
      { name: 'It loops', ring: 3, at: [[1.92, 2.5, 0.13], [2.5, 3.75, 0.36]], h: 'Round and round it goes', p: 'Each lap fires the ventricles and the atria almost together, so the P wave hides in or just after the QRS. This is AVNRT, the most common SVT.' },
      { name: 'Stop it', ring: 0, at: [[3.75, off - 0.16, 0.2], [off - 0.16, off + 0.12, 0.07], [off + 0.12, 6.4, 0.55]], h: 'Block the AV node and the loop dies', p: 'The AV node is part of this loop. Vagal maneuvers or adenosine block it, the impulse hits a dead end, and the SA node takes over again.' },
    ] };
}

// ---------------------------------------------------------------- AVRT, down the AV node and up an accessory pathway
function avrt() {
  const AT = 0.045, WAY = 0.015, V = 0.09, NODE = 0.195, LAP = AT + WAY + V + NODE, N = 7, D = 7, S = make({ sa: { erp: 0.2 }, atria: { erp: 0.2 }, node: { erp: 0.25 }, vent: { erp: 0.22 }, way: { erp: 0.33, erp0: 0.38 } }), { go } = S, tl = new Timeline(D, 4, { axis: 0, gain: 1 });
  const sinus = (P) => { const A = go('sa', P, 0, 1, 0.04), L = go('atria', A, 0, 1, AT), Q = go('way', L, 0, 1, WAY), n = go('node', A, 0, 1, 0.13), x = (0.14 + Q - n) / 0.23; go('vent', Q, 1, x, 0.14); go('vent', n, 0, x, V); tl.QRS(Q, { morph: 'wpw', from: tl.P(P), rr: 0.85 }); };
  sinus(0.30); sinus(1.20);
  const E = 1.49, A = go('sa', E, 0, 1, 0.04), top = go('atria', A, 0, 1, AT), Q0 = go('node', A, 0, 1, 0.23), p = tl.P(E, 'ect3', { ectopic: true }); let end = 0; const qs = [];
  for (let i = 0; i < N; i++) { const Q = Q0 + i * LAP; qs.push(Q); tl.QRS(Q, i ? { origin: 'reentry', rr: LAP } : { from: p, rr: 0.6 }); const w = go('vent', Q, 0, 1, V), a = go('way', w, 1, 0, WAY); tl.P(a, 'retro', { retro: true, amp: 0.85, site: 'retro_way' }); end = go('atria', a, 1, 0, AT); go('node', end, 0, i < N - 1 ? 1 : 0.45, NODE); }
  const off = end + 0.45 * NODE, va = V + WAY; sinus(4.95); sinus(5.80);
  const paint = (s, t, L) => {
    const k = L.avrt, half = (k.his + k.wayV) * 0.42; let x = null;
    if (t >= A && t < Q0) x = lerp(t, [A, 0], [Q0 - HV, k.his], [Q0, half]); else if (t >= Q0 && t < off + 0.05) { const q = qs.filter((v) => v <= t).at(-1); x = lerp(t - q, [0, half], [V, k.wayV], [va, k.wayA], [va + AT * 0.8, k.cs], [va + AT, 1], [LAP - HV, 1 + k.his], [LAP, 1 + half]); if (t > end) x = Math.min(x, 1 + k.his * 0.6); }
    if (x != null) s.loop = [13, x % 1]; const o = lit(t, off - 0.01, off + 0.35, 0.3); if (o) { s.stop = o; s.stopAt = 'av'; }
  };
  return { S, lap: LAP, va, loop: ['atria', 'node', 'vent', 'way'], tl, view: [0.05, 6.45], src: source(tl, D, paint),
    stops: [{ p: 'way', x: 0.1, t0: top, t1: top + 0.18, why: 'erp', say: 'Closed: still recovering' }, { p: 'node', x: 0.45, t0: off, t1: 4.85, why: 'drug', say: 'Blocked: the loop stops' }], ready: { p: 'way', x: 0.5, t0: Q0 + 0.02, t1: Q0 + V + 0.03, say: 'Open again' },
    marks: [[0.44, 'Delta wave'], [E + 0.02, 'Early beat', 1], [qs[2] + LAP / 2, `Narrow QRS, then a P wave: ${Math.round(60 / LAP)} a minute`], [off + 0.42, 'Loop stopped'], [5.42, 'Delta wave is back']],
    steps: [
      { name: 'Normal beat', ring: 1, at: [[0.22, 0.62, 0.1], [0.62, 1.35, 0.5]], h: 'WPW: two doors into the ventricles', p: 'The usual door is the AV node, which holds the impulse. The extra pathway has no delay, so the ventricle starts early: a short PR and a slurred delta wave.' },
      { name: 'Early beat', ring: 2, at: [[1.35, 1.55, 0.12], [1.55, 1.60, 0.02], [1.60, 1.755, 0.06]], h: 'An early beat finds the extra door closed', p: 'The pathway is still recovering (red), so the impulse can only go down the AV node. The QRS is narrow and the delta wave is gone.' },
      { name: 'It turns', ring: 3, at: [[1.755, 1.93, 0.03], [1.93, 2.1, 0.07]], h: 'It comes back up the extra door', p: 'By the time the ventricles have fired, the pathway is open again (blue). The impulse climbs back to the atria: a P wave after the QRS.' },
      { name: 'It loops', ring: 3, at: [[2.1, 2.6, 0.11], [2.6, 3.7, 0.33]], h: 'A bigger loop, so the P comes later', p: 'Down the AV node, across the ventricles, up the pathway, back across the atria. The trip is longer, so the P lands over 70 ms after the QRS starts. This is orthodromic AVRT.' },
      { name: 'Stop it', ring: 0, at: [[3.7, off - 0.2, 0.2], [off - 0.2, off + 0.1, 0.07], [off + 0.1, 6.4, 0.55]], h: 'The AV node is in this loop too', p: 'Vagal maneuvers or adenosine block the AV node and the loop stops. Back in sinus rhythm, the delta wave returns.' },
    ] };
}

// the same ring run backwards: shown already running, because how it starts differs from person to person
function anti() {
  const V = 0.12, NODE = 0.17, AT = 0.045, WAY = 0.015, LAP = V + NODE + AT + WAY, D = 5.5, S = make({ sa: { erp: 0.2 }, atria: { erp: 0.2 }, node: { erp: 0.28 }, vent: { erp: 0.22 }, way: { erp: 0.28 } }), { go } = S, tl = new Timeline(D, 4, { axis: 0, gain: 1 }), qs = [], Z = 0.2 + LAP * 8 + 0.03;
  for (let i = -3; i < 9; i++) { const Q = 0.2 + i * LAP; qs.push(Q); tl.QRS(Q, { morph: 'wpw_full', origin: 'reentry', rr: LAP }); if (i === 8) { go('vent', Q, 1, 1 - 0.03 / V, V); break; } const n = go('vent', Q, 1, 0, V), a = go('node', n, 1, 0, NODE), l = go('atria', a, 0, 1, AT); tl.P(a, 'retro', { retro: true, hidden: true }); go('way', l, 0, 1, WAY); }
  shock(S, Z);
  const sinus = (P) => { const A = go('sa', P, 0, 1, 0.04), L = go('atria', A, 0, 1, AT), Q = go('way', L, 0, 1, WAY), n = go('node', A, 0, 1, 0.13), x = (0.14 + Q - n) / 0.23; go('vent', Q, 1, x, 0.14); go('vent', n, 0, x, 0.09); tl.QRS(Q, { morph: 'wpw', from: tl.P(P), rr: 0.85 }); }; sinus(4.0); sinus(4.85);
  const paint = (s, t, L) => { if (t < Z) { const k = L.avrt, q = qs.filter((v) => v <= t).at(-1), va = V + NODE; s.loop = [13, 1 - lerp(t - q, [0, 1 - k.wayV], [V, 1 - k.his], [va, 1], [va + AT * 0.6, 2 - k.cs], [va + AT, 2 - k.wayA], [LAP, 2 - k.wayV]) % 1, -1]; } zap(s, t, Z); };
  return { S, lap: LAP, base: 0.62, gain: 0.55, va: V + NODE, loop: ['way', 'vent', 'node', 'atria'], back: true, shockAt: Z, tl, view: [0, 5.3], src: source(tl, D, paint, { shockAt: Z }), stops: [],
    marks: [[1.4, `Wide QRS every lap: ${Math.round(60 / LAP)} a minute`], [Z, 'Shock', 1], [4.4, 'Normal again']],
    steps: [
      { name: 'Backwards', ring: 3, at: [[0.15, 0.9, 0.08]], h: 'The same ring, run the other way', p: 'This time the impulse goes down the extra pathway and climbs back up through the His bundle and AV node. This is antidromic AVRT, and it is rare.' },
      { name: 'Wide QRS', ring: 3, at: [[0.9, 2.6, 0.26]], h: 'It looks just like VT', p: 'The impulse crosses the ventricles muscle to muscle, not through the bundles, so every QRS is wide. The P is buried. If you are not sure, treat it as VT.' },
      { name: 'Stop it', ring: 0, at: [[2.6, Z - 0.06, 0.2], [Z - 0.06, Z + 0.1, 0.03], [Z + 0.1, 5.25, 0.5]], h: 'Shock it if the patient is unstable', p: 'A synchronized shock fires all the ready muscle at once. The impulse finds nothing left to move into, so the loop dies. Stable: procainamide.' },
    ] };
}
function zap(s, t, Z) { if (t >= Z && t < Z + 0.45) { s.aO = s.aO.map(() => 0); s.vO = s.vO.map(() => 0); s.slow = [0, 0]; s.aS = [Z, 0.26, 0, 1]; s.vS = [Z, 0.3, 0, 1]; s.head = s.head.map(() => [1, lit(t, Z, Z + 0.02, 0.2), 9, 9]); } }

// ---------------------------------------------------------------- typical atrial flutter. Place 0 is the septal end of the isthmus; the wave climbs the septum, crosses the roof, comes down the outer wall and re-enters the isthmus at 2/3
function flutter() {
  const LAP = 0.2, D = 8.2, T = 0.333, IS = 0.667, S = make({ sa: { erp: 0.15 }, ring: { erp: 0.15, erp0: 0.21 }, isth: { erp: 0.185, erp0: 0.3 }, left: { erp: 0.15 }, node: { erp: 0.3 } }), { go } = S, tl = new Timeline(D, 4, { axis: 0, gain: 1 }), K = 1 - IS, r = (x) => x / IS; // ring: 0 to 1 over the first two thirds of a lap
  const RD = IS * LAP, ID = K * LAP, sinus = (P) => { const A = go('sa', P, 0, 1, 0.02), e = A + r(T) * RD, f = A + (1 - r(T)) * RD, m = 0.5 + (e - f) / (2 * ID) * -1; go('ring', A, r(T), 0, RD); go('ring', A, r(T), 1, RD); go('left', A + 0.01, 0, 1, 0.07); go('isth', e, 1, 1 - m, ID); go('isth', f, 0, 1 - m, ID); const Q = go('node', e, 0, 1, 0.085); tl.QRS(Q, { from: tl.P(P), rr: 0.85 }); };
  sinus(0.30); sinus(1.15);
  const E = 1.15 + 0.02 + r(T) * RD + 0.23, ad = 3.55, wake = 5.1, cut = 6.05, laps = []; tl.P(E, 'ect2', { ectopic: true, blocked: true }); let k = 0;
  for (;; k++) { const t = E + k * LAP; laps.push(t); go('left', t, 0, 1, 0.07); const e = go('ring', t, 0, 1, RD), through = e < cut; const drug = t > ad && t < wake, pass = k % 2 === 1 && !drug; if (pass) go('node', t, 0, 1, 0.23); else if (drug && k % 2) go('node', t, 0, 0.4, 0.23); if (pass) tl.QRS(t + 0.23, { rr: 0.4 }); go('isth', e, 0, through ? 1 : 0.5, ID); if (!through) break; }
  const off = laps.at(-1) + RD + ID / 2; tl.duration = D;
  const paint = (s, t, L) => { const cs = L.flutter.cs; if (t >= E && t < off + 0.02) s.loop = [11, (cs + (t - E) / LAP) % 1]; const drugStop = t > ad && t < wake ? 1 : 0; if (drugStop) { s.stop = 0.9; s.stopAt = 'av'; } };
  tl.cont('flutter', E, off, { cycle: LAP, amp: 0.27, phase: 0 });
  return { S, lap: LAP, loop: ['ring', 'isth'], tl, E, view: [0.05, 8.1], ad, wake, needPhase: true, paint, dur: D, off,
    stops: [{ p: 'isth', x: 0.98, t0: E, t1: E + 0.12, why: 'erp', say: 'Closed: still recovering' }, { p: 'node', x: 0.4, t0: ad, t1: wake, why: 'drug', say: 'AV node blocked', quiet: true }, { p: 'isth', x: 0.5, t0: off, t1: 6.8, why: 'line', say: 'Line across the isthmus' }], ready: { p: 'isth', x: 0.3, t0: E + 0.05, t1: E + 0.15, say: 'Open again' },
    marks: [[0.42, 'Normal beat'], [E, 'Early beat', 1], [2.75, '2:1, so the QRS rate is 150'], [4.35, 'Only sawtooth: the loop is still running'], [off + 0.35, 'Loop stopped'], [7.35, 'Normal again']],
    sinusEnd: () => { sinus(6.95); sinus(7.72); },
    steps: [
      { name: 'Normal beat', ring: 1, at: [[0.24, 0.62, 0.09], [0.62, 1.2, 0.5]], h: 'The tricuspid valve makes a natural ring', p: 'Atrial muscle runs all the way round the valve. A normal wave goes down both sides, meets in the narrow strip at the bottom (the isthmus) and cancels out.' },
      { name: 'Early beat', ring: 2, at: [[1.2, E, 0.12], [E, E + 0.035, 0.012], [E + 0.035, E + 0.1, 0.03]], h: 'An early beat can only go one way', p: 'The isthmus is still recovering (red), so the wave cannot cross it. It heads up the septum instead.' },
      { name: 'It loops', ring: 3, at: [[E + 0.1, E + 0.6, 0.045], [E + 0.6, 2.4, 0.12]], h: 'One lap, one flutter wave', p: 'Up the septum, over the roof, down the outer wall, slowly through the isthmus. About 300 laps a minute, and each one draws a sawtooth. The left atrium just follows.' },
      { name: '2:1', ring: 3, at: [[2.4, 3.55, 0.25]], h: 'The AV node lets every second lap through', p: 'The ventricles cannot keep up with 300. At 2:1 the QRS rate is about 150. A regular narrow rhythm at 150? Look for flutter.' },
      { name: 'Adenosine', ring: 3, at: [[3.55, 5.1, 0.3]], h: 'Adenosine shows it but does not stop it', p: 'The AV node is not part of this loop. Block it and the QRS drop out for a few seconds, the sawtooth stands alone, and the loop keeps running.' },
      { name: 'Stop it', ring: 0, at: [[5.1, off - 0.12, 0.25], [off - 0.12, off + 0.05, 0.04], [off + 0.05, 8.05, 0.5]], h: 'The ring itself has to be broken', p: 'Ablation burns a line across the isthmus, so the wave hits a dead end. A synchronized shock stops it too, by firing the whole ring at once.' },
    ] };
}

// ---------------------------------------------------------------- VT around a scar. "out": good muscle round the outside, from the exit (0) to the entrance (1). "chan": the thin living strand through the scar, from the entrance (0) to the exit (1)
function vt() {
  const OUT = 0.12, CH = 0.24, LAP = OUT + CH, D = 7.4, N = 9, S = make({ in: { erp: 0.24 }, out: { erp: 0.24, erp0: 0.28 }, chan: { erp: 0.33, erp0: 0.38 }, exit: { erp: 0.24 } }), { go } = S, tl = new Timeline(D, 4, { axis: 0, gain: 1 });
  const sinus = (P) => { const Q = P + 0.16, a = go('in', Q, 0, 1, 0.02), e = a + OUT / 2; go('out', a, 0.5, 0, OUT); go('out', a, 0.5, 1, OUT); go('chan', e, 0, 0.5, CH); go('chan', e, 1, 0.5, CH); go('exit', e, 0, 1, 0.05); tl.QRS(Q, { from: tl.P(P), rr: 0.85 }); };
  sinus(0.30); sinus(1.15);
  const E = 1.15 + 0.16 + 0.02 + OUT / 2 + 0.30, xs = [], Z = E + LAP * (N - 1) + 0.03;
  for (let i = 0; i < N; i++) { const t = E + i * LAP; xs.push(t); go('exit', t, 0, i < N - 1 ? 1 : 0.55, 0.05); tl.QRS(t, { morph: 'vt', origin: 'ventricular', rr: i ? LAP : 0.6, qtc: 0.36, focus: 'lv' }); if (i === N - 1) { go('out', t, 0, 0.03 / OUT, OUT); break; } const m = go('out', t, 0, 1, OUT); go('chan', m, 0, 1, CH); }
  for (let p = 2.0; p < Z - 0.1; p += 0.85) tl.P(p, 'sinus', { dissociated: true });
  shock(S, Z); sinus(5.75); sinus(6.6);
  const paint = (s, t) => { if (t >= E && t < Z) { const q = xs.filter((v) => v <= t).at(-1); s.loop = [14, lerp(t - q, [0, 0], [OUT, 0.5], [LAP, 1]) % 1]; } if (s.start?.at === 'V6' && t < E + LAP) s.start = { ...s.start, name: 'Early beat', short: 'Early beat' }; else if (s.start?.at === 'V6') s.start = { ...s.start, name: 'Exit from the scar', short: 'Exit' }; zap(s, t, Z); };
  return { S, lap: LAP, base: 0.42, gain: 0.5, loop: ['out', 'chan'], shockAt: Z, tl, view: [0.05, 7.3], src: source(tl, D, paint, { shockAt: Z }),
    stops: [{ p: 'chan', x: 0.98, t0: E, t1: E + 0.10, why: 'erp', say: 'Closed: still recovering' }], ready: { p: 'chan', x: 0.12, t0: E + 0.05, t1: E + 0.15, say: 'Open again' },
    marks: [[0.5, 'Normal beat'], [E + 0.06, 'Early beat', 1], [xs[4], `Wide, identical QRS: ${Math.round(60 / LAP)} a minute`], [Z, 'Shock', 1], [6.35, 'Normal again']],
    steps: [
      { name: 'Normal beat', ring: 1, at: [[0.3, 0.75, 0.08], [0.75, 1.25, 0.45]], h: 'An old scar with a living strand inside', p: 'After an infarct, thin strands of muscle can survive in the scar and conduct slowly. A normal beat enters the strand from both ends, meets in the middle and cancels.' },
      { name: 'Early beat', ring: 2, at: [[1.25, E, 0.13], [E, E + 0.03, 0.01], [E + 0.03, E + 0.11, 0.025]], h: 'An early beat can only go around', p: 'This end of the strand is still recovering (red). The impulse runs round the outside of the scar to the other end.' },
      { name: 'It turns', ring: 3, at: [[E + 0.11, E + LAP + 0.04, 0.05]], h: 'Slowly through the scar', p: 'The far end has recovered. The impulse crawls through the strand, and when it comes out, the muscle outside is ready to fire again (blue).' },
      { name: 'It loops', ring: 3, at: [[E + LAP + 0.04, E + 3 * LAP, 0.13], [E + 3 * LAP, Z - 0.3, 0.4]], h: 'Every lap comes out at the same spot', p: 'From there it spreads muscle to muscle, so the QRS is wide and every beat looks the same: monomorphic VT. The SA node keeps firing on its own underneath.' },
      { name: 'Stop it', ring: 0, at: [[Z - 0.3, Z - 0.05, 0.15], [Z - 0.05, Z + 0.1, 0.025], [Z + 0.1, 7.25, 0.55]], h: 'This loop is nowhere near the AV node', p: 'Blocking the AV node does nothing. A shock fires all the ready muscle at once, so the loop has nowhere to go. Stable with a pulse: an antiarrhythmic, such as amiodarone.' },
    ] };
}

export const BUILD = { avnrt, avrt, anti, flutter, vt };
// flutter needs one number from the 3D heart (where its isthmus ends) so that the atrial wave, the loop and the sawtooth agree
export function scene(id, cs = 0.2176) {
  const m = BUILD[id](); if (m.needPhase) { const c = m.tl.continuous[0]; c.params.phase = m.E - (cs - FLUTTER) * m.lap; m.sinusEnd(); m.src = source(m.tl, m.dur, m.paint); }
  // the ring stays visible on the heart from the first step, unlit, and an abnormal start is simply called the early beat
  const run = m.src.paint, ring = { avnrt: 12, avrt: 13, anti: 13, flutter: 11, vt: 14 }[id]; m.src.paint = (s, t, L) => { run(s, t, L); if (!s.loop[0]) s.loop = [ring, 0, 0]; if (s.start && id !== 'avrt' && id !== 'anti' && s.start.at[0] === 'A') s.start = { ...s.start, name: 'Early beat', short: 'Early beat' }; };
  // the "Closed" sign comes down as that tissue recovers, and only then does "Open again" show
  const back = (q) => last(m.S.act[q.p].filter((a) => a.t < q.t0 - 0.001), q.x, q.t0) + need(m.S, q.p, q.x, q.t0 - 0.001);
  for (const s of m.stops) if (s.why === 'erp') s.t1 = Math.min(s.t1, back(s) - 0.015);
  if (m.ready) { m.ready.t0 = Math.max(m.ready.t0, back(m.ready) - 0.02); m.ready.t1 = Math.max(m.ready.t1, m.ready.t0 + 0.08); }
  let v = 0; m.steps = m.steps.map((s) => { const v0 = v, seg = s.at.map(([a, b, sp]) => { const r = { v, d: (b - a) / sp, a, sp }; v += r.d; return r; }); return { ...s, v0, v1: v, seg }; }); m.total = v; m.id = id;
  m.time = (x) => { const s = m.steps.find((q) => x < q.v1) || m.steps.at(-1), g = s.seg.find((q) => x < q.v + q.d) || s.seg.at(-1); return g.a + Math.min(Math.max(0, x - g.v), g.d) * g.sp; };
  return m;
}
