// A "source" is anything the monitor can play: a simulated rhythm or a real recording.
// Both are turned into the same shape so the monitor, heart model and quiz treat them alike.
import { generate, byId, RHYTHMS } from './rhythms.js';
import { FS } from './engine.js';
import { measure } from './measure.js';
import { REAL_CATS } from './content.js';

export { RHYTHMS, byId };

// The monitor loops a recording. To make the seam invisible (no short or long R-R, which would
// also make the heart-rate number wrong), the loop ends just before a beat that matches the first
// beat, at the same offset: the beat after the seam then arrives at a natural R-R interval.
export function setLoop(src) {
  const Q = src.events.filter((e) => e.kind === 'QRS');
  src.loopStart = 0; src.loop = src.duration;
  if (Q.length >= 3) {
    const first = Q[0];
    const S = Math.max(0, first.t - 0.5 * (Q[1].t - first.t)); // start half a beat before the first QRS
    const minLen = Math.min(src.duration * 0.5, 30);
    for (let m = Q.length - 1; m > 1; m--) {
      const q = Q[m], L = q.t - first.t;
      if (q.t > src.duration - 0.6 || L < minLen) continue;
      if (Q[m - 1].t >= S + L) continue; // the beat before the seam must be inside the loop
      if (q.origin === first.origin && q.morph === first.morph) { src.loopStart = S; src.loop = L; break; }
    }
  }
  const S = src.loopStart, E = S + src.loop;
  src.events = src.events.filter((e) => e.t >= S && e.t < E);
  src.beats = src.beats.filter((t) => t >= S && t < E);
  return src;
}

// ---- simulated ------------------------------------------------------------------------
export function simSource(id, seed = 1 + Math.floor(Math.random() * 1e6), duration = 60) {
  return setLoop(simRaw(id, seed, duration));
}
function simRaw(id, seed, duration) {
  const g = generate(id, { seed, duration });
  const def = byId[id];
  return {
    kind: 'sim', id, seed, name: def.name, group: def.group, fs: FS, duration,
    leads: g.leads, leadNames: Object.keys(g.leads),
    beats: g.events.filter((e) => e.kind === 'QRS').map((e) => e.t),
    events: g.events, continuous: g.continuous, heart: def.heart, def,
    twelve: true,
  };
}

// ---- real -----------------------------------------------------------------------------
let indexCache = null;
export async function realIndex() {
  if (!indexCache) indexCache = await (await fetch('data/real/index.json')).json();
  return indexCache;
}
const cache = new Map();

export async function realSource(recId) {
  const idx = await realIndex();
  const meta = idx.records.find((r) => r.id === recId);
  if (!cache.has(recId)) cache.set(recId, await (await fetch(`data/real/${recId}.json`)).json());
  const d = cache.get(recId);
  const leads = {};
  for (const [k, arr] of Object.entries(d.leads)) {
    const f = new Float32Array(arr.length);
    for (let i = 0; i < arr.length; i++) f[i] = arr[i] / 100; // stored in 0.01 mV
    leads[k] = f;
  }
  const n = Object.values(leads)[0].length;
  const cat = REAL_CATS[meta.category] || { name: meta.category };
  const beatList = (d.beats || []).map((b) => (Array.isArray(b) ? { t: b[0], sym: b[1] } : { t: b, sym: 'N' }));
  return setLoop({
    kind: 'real', id: recId, category: meta.category, name: cat.name, group: cat.group,
    fs: d.fs || 250, duration: n / (d.fs || 250), leads, leadNames: Object.keys(leads),
    beats: beatList.map((b) => b.t), events: realEvents(meta, beatList),
    continuous: realContinuous(meta.category, n / (d.fs || 250)), heart: realHeartMode(meta.category),
    meta, source: idx.sources[meta.source], twelve: meta.leadset === '12',
  });
}

// The heart model needs events. For real recordings we only know where the QRS complexes are
// (from the database / detector), so the atrial timing shown is an approximation.
const MORPH = { lbbb: 'lbbb', rbbb: 'rbbb', bifascicular: 'rbbb_lafb', paced_v: 'paced', vtach: 'vt' };
const NO_P = new Set(['afib', 'afib_rvr', 'aflutter', 'vtach', 'vfib', 'asystole', 'svt', 'paced_v', 'avb3', 'avb2_21']);
function realEvents(meta, beats) {
  const ev = [];
  const pr = (meta.measured?.pr || 160) / 1000;
  for (const b of beats) {
    const ventricular = b.sym === 'V' || b.sym === 'E' || meta.category === 'vtach';
    const morph = ventricular ? (meta.category === 'vtach' ? 'vt' : 'pvc_lv') : (b.sym === 'L' ? 'lbbb' : b.sym === 'R' ? 'rbbb' : b.sym === '/' ? 'paced' : MORPH[meta.category] || 'normal');
    const q = { t: b.t, kind: 'QRS', morph, dur: (meta.measured?.qrs || (ventricular ? 160 : 90)) / 1000, qt: (meta.measured?.qt || 380) / 1000, origin: ventricular ? 'ventricular' : 'conducted', focus: ventricular ? morph : undefined };
    if (!ventricular && !NO_P.has(meta.category) && b.t - pr > 0) {
      const p = { t: b.t - pr, kind: 'P', type: 'sinus', conducted: true, qrs: q };
      q.from = p; q.pr = pr; ev.push(p);
    }
    if (b.sym === '/' || meta.category === 'paced_v') ev.push({ t: b.t - 0.004, kind: 'spike', chamber: 'V' });
    ev.push(q);
  }
  return ev.sort((a, b) => a.t - b.t);
}
function realContinuous(cat, dur) {
  if (cat === 'afib' || cat === 'afib_rvr') return [{ type: 'af', t0: 0, t1: dur, params: {} }];
  if (cat === 'aflutter') return [{ type: 'flutter', t0: 0, t1: dur, params: { cycle: 0.2 } }];
  if (cat === 'vfib') return [{ type: 'vf', t0: 0, t1: dur, params: {} }];
  return [];
}
function realHeartMode(cat) {
  return { afib: 'af', afib_rvr: 'af', aflutter: 'flutter', svt: 'avnrt', vtach: 'vt', vfib: 'vf', asystole: 'asys', paced_v: 'paced', avb3: 'avb3' }[cat] || 'sinus';
}

// ---- measurements shown in the 12-lead header ----------------------------------------------
export function headerMeasurements(src, from = 0, to = 10) {
  if (src.kind === 'real' && src.meta.measured) {
    const m = src.meta.measured;
    return { hr: m.hr, pr: m.pr, qrs: m.qrs, qt: m.qt, qtc: m.qtc, axis: m.axis, by: 'GE 12SL algorithm (from PTB-XL+)' };
  }
  const m = measure(src.leads, src.fs, { from, to: Math.min(to, src.duration) });
  let axis = null;
  if (src.leads.I && src.leads.aVF && m.qrs.length) {
    let si = 0, sf = 0;
    for (const q of m.qrs) {
      const a = Math.floor(q.on * src.fs), b = Math.ceil(q.off * src.fs);
      for (let i = a; i < b; i++) { si += src.leads.I[i]; sf += src.leads.aVF[i]; }
    }
    axis = Math.round(Math.atan2(sf, si) * 180 / Math.PI);
  }
  const r = (x) => (x == null || Number.isNaN(x) ? null : Math.round(x));
  // A PR interval only means something when P waves are linked to the QRS complexes.
  // No P (AF, VT...), flutter waves, AV dissociation or a changing PR -> do not print one number.
  const spec = src.def?.spec || {};
  let prOk = !['none', 'flutter', 'dissociated'].includes(spec.p) && spec.prPattern !== 'progressive' && m.pFraction >= 0.6;
  if (prOk && m.prAll.length > 2) { const lo = Math.min(...m.prAll), hi = Math.max(...m.prAll); if (hi - lo > 0.04) prOk = false; }
  if (!prOk) m.pr = null;
  return { hr: r(m.hr), pr: m.pr ? r(m.pr * 1000) : null, qrs: m.qrsDur ? r(m.qrsDur * 1000) : null,
    qt: m.qt ? r(m.qt * 1000) : null, qtc: m.qtcF ? r(m.qtcF * 1000) : null, axis, by: 'this app\'s own measurement code (blind to the answer)' };
}
