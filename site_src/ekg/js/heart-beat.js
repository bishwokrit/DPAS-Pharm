// One beat in slow motion, in named steps. The heart runs on the ECG's own clock; this only changes how fast that clock is allowed to go,
// so the wave can be followed from the SA node to the AV node (about 45 ms in life) and the pause in the AV node can be seen.
export const STEPS = [
  { k: 'sa', name: 'SA node', say: 'The SA node fires. The beat starts here.' },
  { k: 'atria', name: 'Atria', say: 'The wave spreads through the atrial muscle and closes in on the AV node: the P wave.' },
  { k: 'av', name: 'AV node', say: 'The AV node holds the wave while the ventricles fill: the flat PR segment.' },
  { k: 'his', name: 'Bundles', say: 'Once released, it races down the His bundle and both bundle branches.' },
  { k: 'vent', name: 'Ventricles', say: 'Purkinje fibers spread it and both ventricles fire: the QRS.' },
  { k: 'rest', name: 'Recovery', say: 'The ventricles reset for the next beat: the T wave.' },
];
const PACE = { sa: 0.02, atria: 0.022, av: 0.045, his: 0.045, vent: 0.08, rest: 0.3 }, HV = 0.045;
// the steps of the conducted beat around t, in seconds, or null when there is no such beat (fibrillation, a blocked P, a ventricular rhythm)
export function beatSteps(heart, t) {
  const P = heart.last?.(heart.ps || [], t + 0.03); if (!P || !P.conducted || !P.qrs || P.type !== 'sinus' || P.qrs.morph === 'wpw' || (heart.cont || []).some((c) => t >= c.t0 && t < c.t1)) return null;
  const Q = P.qrs, at = P.t + heart.avArrival(P), go = Math.max(at + 0.03, Q.t - HV); return { P, Q, edges: [['sa', P.t - 0.03, P.t + 0.008], ['atria', P.t + 0.008, at], ['av', at, go], ['his', go, Q.t], ['vent', Q.t, Q.t + Q.dur], ['rest', Q.t + Q.dur, Q.t + Q.qt]] };
}
export function stepAt(heart, t) { const b = beatSteps(heart, t), e = b?.edges.find(([, a, z]) => t >= a && t < z); return e ? { k: e[0], share: (t - e[1]) / (e[2] - e[1]), from: e[1], to: e[2] } : null; }
// how fast the clock should run at t: slow through the steps above, slow through any other QRS, quicker while nothing happens
export function paceAt(heart, t) {
  const s = stepAt(heart, t); if (s) return PACE[s.k];
  if ((heart.cont || []).some((c) => t >= c.t0 && t < c.t1)) return 0.12;
  const near = (list, a, z) => { const e = heart.last(list, t + a); return e && t < e.t + (z ?? e.dur ?? 0.1); };
  return near(heart.ps || [], 0.02, 0.12) ? 0.05 : near(heart.qrs || [], 0.05) ? 0.08 : 0.45;
}
export const ease = (v, to, dt) => v + (to - v) * (1 - Math.exp(-dt * 9)); // speeds change smoothly, never in a jerk
