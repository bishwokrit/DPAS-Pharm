// Synthetic ECG engine.
// Each wave is a small set of "heart vectors" (x = patient's left, y = inferior, z = anterior)
// switched on and off with smooth time curves. Every lead is the projection of the same vectors
// onto that lead's axis, so all 12 leads stay consistent with each other (e.g. sinus P is
// upright in II and negative in aVR because that is where the atrial vector points).
// Builders (rhythms.js) only place events (P, QRS, pacing spikes, continuous activity) on a
// timeline; this file turns events into millivolts. The same event list drives the heart
// animation and the ladder diagram, so the picture and the strip can never disagree.

export const FS = 250; // samples per second
export const LEADS = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'];

const d2r = Math.PI / 180;
const frontal = (deg) => [Math.cos(deg * d2r), Math.sin(deg * d2r), 0];
const precordial = (deg, gain) => [Math.cos(deg * d2r) * gain, 0.12 * gain, Math.sin(deg * d2r) * gain];
export const LEAD_VEC = {
  I: frontal(0), II: frontal(60), III: frontal(120), aVR: frontal(-150), aVL: frontal(-30), aVF: frontal(90),
  V1: precordial(120, 1.0), V2: precordial(95, 1.45), V3: precordial(72, 1.55),
  V4: precordial(48, 1.5), V5: precordial(25, 1.25), V6: precordial(5, 1.0),
};

// ---------- seeded random ----------
export function rng(seed) {
  let a = (seed >>> 0) || 1;
  const f = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.range = (lo, hi) => lo + (hi - lo) * f();
  f.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * f());
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  f.normal = () => { let u = 0, v = 0; while (!u) u = f(); while (!v) v = f(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  return f;
}

// ---------- wave templates ----------
// component: t = center (s, from wave onset), s = width (s) or sl/sr for asymmetric, v = vector (mV)
export const P_TEMPLATES = {
  sinus:   [{ t: 0.030, s: 0.014, v: [0.02, 0.12, 0.06] }, { t: 0.066, s: 0.016, v: [0.07, 0.05, -0.06] }],
  // low atrial / retrograde: vector points up (superior) -> inverted in II, III, aVF; upright in aVR
  retro:   [{ t: 0.035, s: 0.016, v: [0.02, -0.12, 0.02] }],
  // back up a left lateral accessory pathway: the left atrium fires first, so the P is also negative in I and positive in V1
  retro_way: [{ t: 0.035, s: 0.016, v: [-0.08, -0.09, 0.05] }],
  // ectopic atrial foci (PACs, MAT, ectopic atrial tachycardia)
  ect1:    [{ t: 0.035, s: 0.017, v: [0.12, 0.04, 0.05] }],   // upper terminal crest (right atrial side wall): leftward, upright in I and II
  ect2:    [{ t: 0.035, s: 0.015, v: [-0.04, 0.13, 0.07] }],  // left upper pulmonary vein: rightward, positive in V1, negative in aVL
  ect3:    [{ t: 0.040, s: 0.018, v: [0.03, -0.12, -0.04] }], // mouth of the coronary sinus: inverted in II, III, aVF
  ect4:    [{ t: 0.035, s: 0.016, v: [0.05, 0.17, -0.09] }],  // right atrial appendage (also the atrial pacing lead): upright in II, negative in V1
  flat:    [{ t: 0.035, s: 0.016, v: [0.01, 0.05, 0.02] }], // hyperkalemia: flattened P
};

// QRS templates. dur = nominal QRS duration (s). tv = T-wave vector, tk = T width scale.
export const QRS_TEMPLATES = {
  normal: { dur: 0.09, comps: [
    { t: 0.012, s: 0.0055, v: [-0.16, 0.05, 0.22] },   // septum: left -> right, anterior
    { t: 0.037, s: 0.0092, v: [1.00, 0.78, -0.36] },   // LV free wall
    { t: 0.060, s: 0.0072, v: [-0.20, -0.12, -0.24] }, // basal, terminal
  ], tv: [0.21, 0.21, 0.30] },
  rbbb: { dur: 0.14, comps: [
    { t: 0.013, s: 0.0065, v: [-0.16, 0.05, 0.24] },
    { t: 0.042, s: 0.0110, v: [1.00, 0.72, -0.40] },
    { t: 0.098, s: 0.0170, v: [-0.48, 0.02, 0.50] },   // late, slow right ventricle: R' in V1, wide S in I/V6
  ], tv: [0.22, 0.20, -0.14] },
  lbbb: { dur: 0.15, comps: [
    { t: 0.020, s: 0.0110, v: [0.22, 0.04, -0.20] },   // septum activated right -> left: no septal q in I/V6
    { t: 0.062, s: 0.0190, v: [0.72, 0.18, -0.60] },
    { t: 0.110, s: 0.0170, v: [0.70, 0.16, -0.42] },
  ], tv: [-0.26, -0.06, 0.40] },
  rbbb_lafb: { dur: 0.14, comps: [ // bifascicular: RBBB + left anterior fascicular block (left axis)
    { t: 0.013, s: 0.0065, v: [-0.06, 0.26, 0.22] },
    { t: 0.044, s: 0.0115, v: [1.05, -1.35, -0.38] },
    { t: 0.098, s: 0.0170, v: [-0.48, -0.06, 0.50] },
  ], tv: [0.20, 0.10, -0.14] },
  // ventricular origin: wide, notched, T opposite to the main QRS
  // two overlapping slow components = one broad, slurred complex (no "M" notch)
  pvc_rv: { dur: 0.17, comps: [ // right-ventricular outflow focus: LBBB-like, inferior axis
    { t: 0.046, s: 0.0190, v: [0.55, 1.55, -1.00] },
    { t: 0.092, s: 0.0210, v: [0.50, 1.15, -0.85] },
  ], tv: [-0.30, -0.55, 0.42] },
  pvc_lv: { dur: 0.17, comps: [ // left-ventricular focus: RBBB-like, superior axis
    { t: 0.046, s: 0.0190, v: [-0.85, -1.05, 1.10] },
    { t: 0.092, s: 0.0210, v: [-0.65, -0.85, 0.90] },
  ], tv: [0.40, 0.48, -0.45] },
  pvc_apex: { dur: 0.17, comps: [
    { t: 0.046, s: 0.0190, v: [-0.75, -1.50, -0.75] },
    { t: 0.092, s: 0.0210, v: [-0.50, -1.05, -0.70] },
  ], tv: [0.35, 0.60, 0.35] },
  vt: { dur: 0.17, comps: [
    { t: 0.046, s: 0.0190, v: [-0.85, -1.25, 0.90] },
    { t: 0.094, s: 0.0220, v: [-0.60, -0.85, 0.75] },
  ], tv: [0.36, 0.52, -0.40] },
  idio: { dur: 0.17, comps: [ // ventricular escape, LBBB-like with an inferior-left axis (clearly visible in II)
    { t: 0.045, s: 0.0220, v: [0.55, 0.65, -0.75] },
    { t: 0.110, s: 0.0240, v: [0.40, 0.50, -0.55] },
  ], tv: [-0.28, -0.32, 0.35] },
  // pre-excitation (left lateral accessory pathway, the most common): the ventricle starts early and
  // slowly through ordinary muscle (the delta wave: slurred upstroke, positive in II and V1,
  // negative in I/aVL), then normal conduction catches up and fuses with it. Short PR, QRS ~120 ms.
  wpw: { dur: 0.12, comps: [
    { t: 0.030, sl: 0.0120, sr: 0.0150, v: [-0.12, 0.42, 0.40] },  // delta wave
    { t: 0.064, s: 0.0090, v: [0.95, 0.78, -0.12] },              // normal LV activation fuses in
    { t: 0.088, s: 0.0080, v: [-0.18, -0.10, -0.20] },
  ], tv: [0.10, 0.10, 0.06] },
  // fully pre-excited (antidromic AVRT, the widest beats of pre-excited AF): all via the pathway
  wpw_full: { dur: 0.16, comps: [
    { t: 0.042, sl: 0.0160, sr: 0.0160, v: [-0.40, 0.80, 0.85] },
    { t: 0.088, s: 0.0170, v: [-0.20, 0.95, 0.60] },
  ], tv: [0.12, -0.24, -0.26] },
  paced: { dur: 0.16, comps: [ // RV apical pacing: LBBB-like with superior axis
    { t: 0.045, s: 0.0200, v: [0.50, -1.40, -1.05] },
    { t: 0.110, s: 0.0230, v: [0.45, -0.95, -0.80] },
  ], tv: [-0.28, 0.50, 0.44] },
};
export const MORPHS = Object.keys(QRS_TEMPLATES);
export const qrsDuration = (m) => QRS_TEMPLATES[m].dur;

// Fridericia: QT = QTc * RR^(1/3)
export const qtFromRR = (rr, qtc = 0.40) => qtc * Math.cbrt(Math.max(0.25, Math.min(2.5, rr)));

const gauss = (x) => Math.exp(-0.5 * x * x);

// rotate a vector in the frontal plane (axis shift) - used for natural variation between patients
function rotFrontal(v, deg) {
  const c = Math.cos(deg * d2r), s = Math.sin(deg * d2r);
  return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
}
const scale = (v, k) => [v[0] * k, v[1] * k, v[2] * k];

// ---------- timeline builder ----------
export class Timeline {
  constructor(duration, seed = 1, opts = {}) {
    this.duration = duration;
    this.r = rng(seed);
    this.events = [];      // {t, kind:'P'|'QRS'|'spike', ...}
    this.continuous = [];  // {type, t0, t1, params}
    this.axis = opts.axis ?? this.r.range(-12, 12);   // patient's frontal axis jitter (degrees)
    this.gain = opts.gain ?? this.r.range(0.9, 1.15);
    this.qtc = opts.qtc ?? 0.40;
    this.tScale = opts.tScale ?? 1;
    this.lastQRS = null;
  }
  P(t, type = 'sinus', info = {}) {
    const e = { t, kind: 'P', type, conducted: false, ...info };
    this.events.push(e);
    return e;
  }
  // QRS at time t. opts: morph, rr (for QT), qtc, tFactor, conductedFrom (P event), origin
  QRS(t, opts = {}) {
    const morph = opts.morph || 'normal';
    const prevQ = this.lastQRS;
    const rr = opts.rr ?? (prevQ ? t - prevQ.t : 0.85);
    const wide = QRS_TEMPLATES[morph].dur - 0.09;
    const qt = (opts.qt ?? qtFromRR(rr, opts.qtc ?? this.qtc)) + Math.max(0, wide) * 0.8;
    const e = { t, kind: 'QRS', morph, qt, dur: QRS_TEMPLATES[morph].dur, origin: opts.origin || 'conducted', ...opts.info };
    if (opts.from) { opts.from.conducted = true; opts.from.qrs = e; e.from = opts.from; e.pr = t - opts.from.t; }
    if (opts.tFactor) e.tFactor = opts.tFactor;
    if (opts.focus) e.focus = opts.focus;
    this.events.push(e);
    if (t >= (this.lastQRS?.t ?? -1)) this.lastQRS = e;
    return e;
  }
  spike(t, chamber = 'V') { const e = { t, kind: 'spike', chamber }; this.events.push(e); return e; }
  cont(type, t0, t1, params = {}) { this.continuous.push({ type, t0, t1, params }); }
  sorted() { return this.events.sort((a, b) => a.t - b.t); }
}

// ---------- rendering ----------
export function render(tl, opts = {}) {
  const n = Math.round(tl.duration * FS);
  const out = {};
  for (const L of LEADS) out[L] = new Float32Array(n);
  const vec = new Float64Array(n * 3); // heart vector over time
  const addComp = (t0, c, k, rot) => {
    const v = rotFrontal(scale(c.v, k), rot);
    const sl = c.sl ?? c.s, sr = c.sr ?? c.s;
    const ctr = t0 + c.t;
    const a = Math.max(0, Math.floor((ctr - 4.5 * sl) * FS));
    const b = Math.min(n - 1, Math.ceil((ctr + 4.5 * sr) * FS));
    for (let i = a; i <= b; i++) {
      const x = i / FS - ctr;
      const u = x / (x < 0 ? sl : sr);
      const g = typeof c.peak === 'number' ? (1 - c.peak) * gauss(u) + c.peak * Math.exp(-Math.pow(Math.abs(u), 1.25) - 0.15 * u * u * u * u) : c.peak ? Math.exp(-Math.pow(Math.abs(u), 1.25) - 0.15 * u * u * u * u) : gauss(u); // 'peak' = tented, pointed wave that still ends cleanly
      vec[i * 3] += v[0] * g; vec[i * 3 + 1] += v[1] * g; vec[i * 3 + 2] += v[2] * g;
    }
  };
  const ax = tl.axis, G = tl.gain;
  for (const e of tl.events) {
    if (e.kind === 'P') {
      if (e.hidden) continue;
      const tpl = P_TEMPLATES[e.site] || P_TEMPLATES[e.type] || P_TEMPLATES.sinus;
      for (const c of tpl) addComp(e.t, c, G * (e.amp ?? 1), ax);
    } else if (e.kind === 'QRS') {
      const tpl = QRS_TEMPLATES[e.morph];
      const k = G * (e.amp ?? 1);
      const rot = ax + (e.rot ?? 0);
      for (const c of e.comps || tpl.comps) addComp(e.t, c, k, rot); // e.comps: a shape made for one lesson (js/effects-model.js)
      // ST deviation (rarely used: hypokalemia)
      if (e.st) addComp(e.t, { t: tpl.dur + 0.06, s: 0.05, v: e.st }, 1, rot);
      // T wave: asymmetric, slow upstroke / faster downstroke, ends at QT
      if (e.tWave) { addComp(e.t, e.tWave, k, rot); continue; }
      const tf = (e.tFactor ?? 1) * tl.tScale;
      const qt = e.qt;
      const sym = e.tSym; // hyperkalemia: narrow, tall, symmetric
      const tc = qt - (sym ? 0.075 : 0.085) * Math.cbrt(qt / 0.4);
      const sl = sym ? 0.034 : 0.058 * Math.cbrt(qt / 0.4) * 1.05;
      const sr = sym ? 0.034 : 0.034 * Math.cbrt(qt / 0.4);
      addComp(e.t, { t: tc, sl, sr, v: tpl.tv, peak: !!sym }, k * tf, rot);
      if (e.uWave) addComp(e.t, { t: qt + 0.085, s: 0.038, v: [0.03, 0.06, 0.14] }, e.uWave, ax);
    }
  }
  // project the vector onto every lead
  for (const L of LEADS) {
    const lv = LEAD_VEC[L], o = out[L];
    for (let i = 0; i < n; i++) o[i] = vec[i * 3] * lv[0] + vec[i * 3 + 1] * lv[1] + vec[i * 3 + 2] * lv[2];
  }
  // continuous activity (fibrillation, flutter, torsades) - already per lead
  for (const c of tl.continuous) CONT[c.type](out, c, tl, n);
  // pacing spikes: one-sample deflection (a monitor shows it as a vertical line)
  for (const e of tl.events) if (e.kind === 'spike') {
    const i = Math.round(e.t * FS);
    if (i < 0 || i >= n) continue;
    const sv = e.chamber === 'A' ? [0.4, 0.9, 0.5] : [0.3, -1.0, -0.6];
    for (const L of LEADS) { const lv = LEAD_VEC[L]; out[L][i] += 1.4 * (sv[0] * lv[0] + sv[1] * lv[1] + sv[2] * lv[2]) / 1.2; }
  }
  // baseline: optional very small noise (off for teaching strips by default)
  if (opts.noise) {
    const r = rng(opts.noiseSeed || 7);
    for (const L of LEADS) { let w = 0; const o = out[L]; for (let i = 0; i < n; i++) { w = 0.995 * w + 0.004 * r.normal(); o[i] += w + 0.006 * r.normal(); } }
  }
  return out;
}

// continuous generators
const CONT = {
  // atrial fibrillation: several 5-7 Hz wavelets with drifting amplitude; biggest in V1
  af(out, c, tl, n) {
    const r = rng(c.params.seed || 3);
    const amp = c.params.amp ?? 0.06;
    const waves = Array.from({ length: 5 }, () => ({
      f: r.range(5.2, 7.4), ph: r.range(0, 6.28), m: r.range(0.15, 0.5), mp: r.range(0, 6.28),
      v: [r.range(-0.3, 0.5), r.range(0.1, 0.6), r.range(0.6, 1.0)],
    }));
    for (let i = Math.floor(c.t0 * FS); i < Math.min(n, c.t1 * FS); i++) {
      const t = i / FS; let x = 0, y = 0, z = 0;
      for (const w of waves) {
        const a = Math.sin(2 * Math.PI * w.f * t + w.ph + 1.3 * Math.sin(2 * Math.PI * 0.4 * t + w.mp)) * (0.6 + 0.4 * Math.sin(2 * Math.PI * w.m * t + w.mp));
        x += a * w.v[0]; y += a * w.v[1]; z += a * w.v[2];
      }
      const k = amp / 2.2;
      for (const L of LEADS) { const lv = LEAD_VEC[L]; out[L][i] += k * (x * lv[0] + y * lv[1] + z * lv[2]); }
    }
  },
  // typical (counter-clockwise) flutter: negative sawtooth in II/III/aVF, positive in V1
  flutter(out, c, tl, n) {
    const cl = c.params.cycle; // seconds per flutter wave
    const amp = c.params.amp ?? 0.20;
    const v = rotFrontal([0.05, -1.0, 0.45], tl.axis * 0.3);
    const shape = (ph) => { // ph 0..1: slow fall, steeper fall, quick rise
      if (ph < 0.62) return 0.45 - 0.9 * (ph / 0.62) * 0.75;
      if (ph < 0.80) return -0.225 - 0.775 * ((ph - 0.62) / 0.18);
      return -1.0 + 1.45 * ((ph - 0.80) / 0.20);
    };
    const off = c.params.phase ?? 0;
    for (let i = Math.floor(c.t0 * FS); i < Math.min(n, c.t1 * FS); i++) {
      const t = i / FS; const ph = (((t - off) / cl) % 1 + 1) % 1;
      const a = amp * shape(ph);
      for (const L of LEADS) { const lv = LEAD_VEC[L]; out[L][i] += a * (v[0] * lv[0] + v[1] * lv[1] + v[2] * lv[2]); }
    }
  },
  // ventricular fibrillation: chaotic, no identifiable QRS; coarse or fine
  vf(out, c, tl, n) {
    const r = rng(c.params.seed || 11);
    const amp = c.params.amp ?? 0.6;
    const tmp = {}; for (const L of LEADS) tmp[L] = new Float32Array(n);
    const waves = Array.from({ length: 6 }, () => ({
      f: r.range(3.8, 7.2), ph: r.range(0, 6.28), m: r.range(0.1, 0.45), mp: r.range(0, 6.28), fm: r.range(0.2, 0.7),
      v: [r.range(-1, 1), r.range(-1, 1), r.range(-1, 1)],
    }));
    for (let i = Math.floor(c.t0 * FS); i < Math.min(n, c.t1 * FS); i++) {
      const t = i / FS; let x = 0, y = 0, z = 0;
      for (const w of waves) {
        const a = Math.sin(2 * Math.PI * w.f * t + w.ph + 2.2 * Math.sin(2 * Math.PI * w.fm * t)) * (0.45 + 0.55 * Math.abs(Math.sin(2 * Math.PI * w.m * t + w.mp)));
        x += a * w.v[0]; y += a * w.v[1]; z += a * w.v[2];
      }
      for (const L of LEADS) { const lv = LEAD_VEC[L]; tmp[L][i] = x * lv[0] + y * lv[1] + z * lv[2]; }
    }
    // normalize so lead II has the requested typical peak-to-peak size (coarse vs fine stays honest)
    let ss = 0, cnt = 0; for (let i = 0; i < n; i++) { ss += tmp.II[i] * tmp.II[i]; cnt++; }
    const k = amp / (2.6 * Math.sqrt(ss / Math.max(1, cnt)) || 1);
    for (const L of LEADS) for (let i = 0; i < n; i++) out[L][i] += k * tmp[L][i];
  },
  // torsades de pointes: fast wide complexes whose axis twists around the baseline
  tdp(out, c, tl, n) {
    const f = c.params.rate / 60, twist = c.params.twist ?? 2.4, amp = c.params.amp ?? 1.1;
    for (let i = Math.floor(c.t0 * FS); i < Math.min(n, c.t1 * FS); i++) {
      const t = i / FS - c.t0;
      const th = Math.PI * t / twist;                 // axis rotates 180 degrees every `twist` seconds
      const u = [Math.cos(th) * 0.8, Math.sin(th) * 0.9 + 0.15, 0.45 * Math.cos(th + 0.6)];
      const env = 0.25 + 0.75 * Math.abs(Math.sin(Math.PI * t / twist + 0.35));
      const ph = 2 * Math.PI * f * t;
      const w = amp * env * (Math.sin(ph) + 0.28 * Math.sin(2 * ph + 0.9));
      for (const L of LEADS) { const lv = LEAD_VEC[L]; out[L][i] += w * (u[0] * lv[0] + u[1] * lv[1] + u[2] * lv[2]); }
    }
  },
  // asystole: slow baseline drift only
  drift(out, c, tl, n) {
    const r = rng(c.params.seed || 5);
    const comps = Array.from({ length: 3 }, () => ({ f: r.range(0.08, 0.35), ph: r.range(0, 6.28), v: [r.range(-1, 1), r.range(-1, 1), r.range(-1, 1)] }));
    for (let i = 0; i < n; i++) {
      const t = i / FS; let x = 0, y = 0, z = 0;
      for (const w of comps) { const a = 0.025 * Math.sin(2 * Math.PI * w.f * t + w.ph); x += a * w.v[0]; y += a * w.v[1]; z += a * w.v[2]; }
      for (const L of LEADS) { const lv = LEAD_VEC[L]; out[L][i] += x * lv[0] + y * lv[1] + z * lv[2]; }
    }
  },
};
