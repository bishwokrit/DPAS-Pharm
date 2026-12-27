// Artifact module: the most common "arrhythmias" on a monitor are not cardiac at all.
// Noise is added to an electrode (RA, LA or LL), not to a lead, so it shows in exactly the
// leads that use that electrode (I = LA - RA, II = LL - RA, III = LL - LA). That is the real
// physics, and the main bedside clue: an arm-electrode problem spares one limb lead.
import { generate, byId } from './rhythms.js';
import { FS, rng } from './engine.js';
import { fitCanvas, drawTrace } from './trace.js';
import * as store from './store.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const DUR = 12, SECS = 8, T0 = 2;
const LIMB = ['I', 'II', 'III'];
const USES = { I: ['LA', 'RA'], II: ['LL', 'RA'], III: ['LL', 'LA'] }; // + then -
const ELEC = { RA: 'right arm', LA: 'left arm', LL: 'left leg' };

// one-pole low-pass filter in place
function lowpass(x, fc) { const a = 1 - Math.exp(-2 * Math.PI * fc / FS); let y = 0; for (let i = 0; i < x.length; i++) { y += a * (x[i] - y); x[i] = y; } return x; }
// surface EMG: band-limited (about 20-60 Hz) noise
function emg(n, r) {
  const w = Float32Array.from({ length: n }, () => r.normal());
  const lo = lowpass(Float32Array.from(w), 60), lo2 = lowpass(Float32Array.from(w), 20);
  for (let i = 0; i < n; i++) w[i] = lo[i] - lo2[i];
  let s = 0; for (let i = 0; i < n; i++) s += w[i] * w[i]; const k = 1 / Math.sqrt(s / n);
  for (let i = 0; i < n; i++) w[i] *= k;
  return w;
}
const zeros = (n) => ({ RA: new Float32Array(n), LA: new Float32Array(n), LL: new Float32Array(n) });

export const KINDS = [
  { id: 'tremor', name: 'Muscle tremor / shivering', short: 'muscle tremor', rhythm: 'nsr', elec: 'LA',
    mimics: ['afib', 'vf_fine'],
    look: 'Fine, irregular, fast fuzz on the baseline, coming and going in bursts as the patient tenses.',
    clue: 'The left-arm electrode is involved, so leads I and III are noisy while lead II stays clean, and the P waves and QRS complexes are still there underneath. AF has no P waves in any lead.',
    fix: 'Warm, relaxed patient; arms supported; for rhythm monitoring, electrodes on the torso over bone rather than muscle.',
    make(n, r) { const e = zeros(n), m = emg(n, r); const b1 = r.range(0, 6.28); for (let i = 0; i < n; i++) { const t = i / FS; const env = Math.max(0, 0.25 + 0.75 * Math.sin(2 * Math.PI * 0.23 * t + b1)); e.LA[i] = 0.09 * env * m[i]; } return e; } },
  { id: 'parkinson', name: 'Rhythmic (Parkinsonian) tremor', short: 'rhythmic tremor', rhythm: 'nsr', elec: 'RA',
    mimics: ['aflutter_41', 'afib'],
    look: 'Regular little waves at 4–6 per second (240–360 per minute): the same range as flutter waves.',
    clue: 'Flutter waves are clearest in II, III and aVF, and in V1. Here a right-arm tremor shows in I and II and spares lead III, where flutter would be obvious, and normal P waves still precede each QRS.',
    fix: 'Rest the arms on the bed, move the arm electrodes to the shoulders for rhythm monitoring, or look at the lead that spares the shaking limb.',
    make(n, r) { const e = zeros(n), f = r.range(4.6, 5.6), ph = r.range(0, 6.28); for (let i = 0; i < n; i++) { const t = i / FS; const a = 0.11 * (0.75 + 0.25 * Math.sin(2 * Math.PI * 0.15 * t)); const p = 2 * Math.PI * f * t + ph + 0.4 * Math.sin(2 * Math.PI * 0.3 * t); e.RA[i] = a * (Math.sin(p) + 0.3 * Math.sin(2 * p + 1)); } return e; } },
  { id: 'hum', name: 'Mains (60 Hz) interference', short: 'mains hum', rhythm: 'nsr', elec: 'all',
    mimics: ['vf_fine', 'afib'],
    look: 'A thick, perfectly regular fuzz: 60 tiny waves per second (12 in every big box; 50 per second in countries with 50 Hz power), the same in every beat.',
    clue: 'Nothing biological is that fast and that regular. The P, QRS and T are all visible through the fuzz.',
    fix: 'Check electrode contact and gel, keep cables away from power cords, unplug nearby devices, and use the monitor’s mains filter.',
    make(n, r) { const e = zeros(n), ph = r.range(0, 6.28), ka = r.range(0.05, 0.075); for (let i = 0; i < n; i++) { const s = Math.sin(2 * Math.PI * 60 * i / FS + ph); e.RA[i] = ka * s; e.LA[i] = -0.3 * ka * s; e.LL[i] = 0.4 * ka * s; } return e; } },
  { id: 'wander', name: 'Wandering baseline', short: 'wandering baseline', rhythm: 'nsr', elec: 'all', quiz: false,
    mimics: [],
    look: 'The whole trace drifts up and down slowly, usually with breathing (12–20 times a minute).',
    clue: 'It does not change the rhythm, but it can fake or hide ST changes: judge the ST segment against the PR segment of the same beat, never against the paper line.',
    fix: 'Clean, dry skin and fresh electrodes; leave slack in the cables; the monitor’s baseline filter (with care for ST analysis).',
    make(n, r) { const e = zeros(n), f = r.range(0.22, 0.3), ph = r.range(0, 6.28); let w = 0; for (let i = 0; i < n; i++) { const t = i / FS; w = 0.999 * w + 0.004 * r.normal(); const b = 0.45 * Math.sin(2 * Math.PI * f * t + ph) + w; e.LL[i] = b; e.RA[i] = -0.3 * b; e.LA[i] = 0.15 * b; } return e; } },
  { id: 'loose', name: 'Loose electrode / lead off', short: 'loose electrode', rhythm: 'nsr', elec: 'LA',
    mimics: ['asystole', 'sinus_arrest'],
    look: 'Sudden jumps and spikes as the electrode moves, then a flat or random line while it is off.',
    clue: 'The flat line is in leads I and III only: lead II shows the rhythm carrying on. Real asystole or a pause shows in every lead. Always check the patient and the connections before calling asystole.',
    fix: 'Replace the electrode; on a monitor, “LEADS OFF” or “check electrodes” messages mean exactly this.',
    make(n, r) { const e = zeros(n); const off0 = T0 + r.range(3.2, 4.2), off1 = off0 + r.range(2.2, 2.8); let v = 0; const pops = [T0 + r.range(0.8, 1.6), T0 + r.range(2.0, 2.8), off0 - 0.05, off1 + 0.05, off1 + r.range(0.7, 1.3)];
      for (let i = 0; i < n; i++) { const t = i / FS; v *= Math.exp(-1 / (0.25 * FS)); for (const p of pops) if (Math.abs(t - p) < 0.5 / FS) v += r.range(-1.6, 1.6); e.LA[i] = v; }
      return Object.assign(e, { off: { elec: 'LA', t0: off0, t1: off1 } }); } },
  { id: 'motion', name: 'Motion artifact (brushing teeth, shaking, tapping)', short: 'motion artifact', rhythm: 'nsr', elec: 'LA',
    mimics: ['vt', 'vf_coarse', 'torsades'],
    look: 'Several seconds of big, fast, irregular waves that look like VT or VF, starting and stopping abruptly.',
    clue: 'Narrow QRS complexes march straight through the “VT” at the same steady rate as before and after (look at lead II, which spares the left arm). A patient who is talking or brushing their teeth is not in VF.',
    fix: 'Look at the patient first. Then look for the QRS complexes marching through, and at a lead without the moving limb.',
    make(n, r) { const e = zeros(n), m0 = T0 + r.range(1.6, 2.4), m1 = m0 + r.range(3.8, 4.6), f = r.range(4.2, 5.5), ph = r.range(0, 6.28);
      for (let i = 0; i < n; i++) { const t = i / FS; if (t < m0 || t > m1) continue; const env = Math.min(1, (t - m0) / 0.25, (m1 - t) / 0.25); const p = 2 * Math.PI * f * (t - m0) + ph + 1.6 * Math.sin(2 * Math.PI * 0.6 * t); e.LA[i] = 1.05 * env * (Math.sin(p) + 0.35 * Math.sin(2.1 * p + 0.5)) * (0.75 + 0.25 * Math.sin(2 * Math.PI * 0.9 * t)); }
      return e; } },
  { id: 'cpr', name: 'CPR compressions', short: 'CPR artifact', rhythm: 'asystole', elec: 'all',
    mimics: ['vt', 'vf_coarse'],
    look: 'Large, regular, rounded waves at exactly the compression rate (100–120 per minute) during chest compressions.',
    clue: 'The “rhythm” is the compressions: you cannot read the real rhythm during CPR. The underlying rhythm here is asystole, only visible in the pause.',
    fix: 'Pause compressions briefly (under 10 seconds) at the 2-minute rhythm check, read the rhythm, and restart at once.',
    make(n, r) { const e = zeros(n), stop = T0 + r.range(5.0, 5.6), base = 60 / r.range(104, 116);
      // each compression a little different in timing, depth and shape, as with a real rescuer
      for (let t = 0; t < stop; t += base * r.range(0.93, 1.07)) {
        const amp = r.range(0.85, 1.25), up = r.range(0.38, 0.5), d = base * r.range(0.95, 1.05), sk = r.range(-0.15, 0.15);
        for (let i = Math.floor(t * FS); i < Math.min(n, (t + d) * FS) && i / FS < stop; i++) { const ph = (i / FS - t) / d; const w = ph < up ? Math.sin(Math.PI * ph / up) * (1 + sk * Math.sin(2 * Math.PI * ph / up)) : -0.25 * Math.sin(Math.PI * (ph - up) / (1 - up)); const a = amp * w * Math.min(1, (stop - i / FS) / 0.1); e.LL[i] += a; e.RA[i] -= 0.35 * a; e.LA[i] += 0.2 * a; }
      }
      const m = emg(n, r); for (let i = 0; i < n && i / FS < stop; i++) e.LL[i] += 0.02 * m[i];
      return e; } },
  { id: 'spikes', name: 'Device spikes (TENS unit, infusion pump)', short: 'device spikes', rhythm: 'nsr', elec: 'all',
    mimics: ['pace_fail_capture', 'paced_v'],
    look: 'Tall, narrow spikes at a fixed rate that has nothing to do with the QRS complexes.',
    clue: 'No pacemaker, spikes that do not match any pacing interval, and normal narrow QRS complexes with P waves in between. They stop when the device is switched off.',
    fix: 'Ask what devices are attached; switch off the TENS unit or move it, then recheck.',
    make(n, r) { const e = zeros(n), cl = 60 / r.range(100, 140), ph = r.range(0, cl);
      for (let i = 0; i < n; i++) { const t = i / FS - ph; if (t < 0) continue; const k = t % cl; if (k < 1 / FS) { e.LL[i] += 1.5; e.RA[i] -= 0.5; } else if (k < 2 / FS) { e.LL[i] -= 0.9; e.RA[i] += 0.3; } }
      return e; } },
];
export const kindById = Object.fromEntries(KINDS.map((k) => [k.id, k]));
const QUIZ_KINDS = KINDS.filter((k) => k.quiz !== false);
const TRUE_RHYTHMS = ['vf_coarse', 'vf_fine', 'vt', 'torsades', 'aflutter_41', 'afib', 'asystole', 'pace_fail_capture'];

// Build a three-limb-lead strip: {clean, leads, kind, rhythm}
export function makeStrip(kindId, seed = 1) {
  const kind = kindById[kindId];
  const g = generate(kind ? kind.rhythm : kindId, { seed, duration: DUR, noise: !kind });
  const n = g.leads.II.length, clean = {}, leads = {};
  for (const L of LIMB) { clean[L] = g.leads[L]; leads[L] = Float32Array.from(g.leads[L]); }
  if (kind) {
    const e = kind.make(n, rng(seed * 7919 + 13));
    for (const L of LIMB) { const [p, m] = USES[L]; const o = leads[L]; for (let i = 0; i < n; i++) o[i] += e[p][i] - e[m][i]; }
    if (e.off) { // electrode off: the leads that use it show a near-flat line
      const r = rng(seed + 99);
      for (const L of LIMB) if (USES[L].includes(e.off.elec)) { const o = leads[L], a = Math.floor(e.off.t0 * FS), b = Math.min(n, Math.floor(e.off.t1 * FS)); const lvl = o[a]; for (let i = a; i < b; i++) o[i] = lvl * Math.exp(-(i - a) / (0.15 * FS)) + 0.01 * r.normal(); }
    }
  }
  return { kind, rhythm: kind ? kind.rhythm : kindId, clean, leads, fs: FS };
}

function rowFit(a, rowH, pxs) {
  let lo = 0, hi = 0; for (let i = T0 * FS; i < (T0 + SECS) * FS; i++) { lo = Math.min(lo, a[i]); hi = Math.max(hi, a[i]); }
  const mv = pxs / 25 * 10, gain = (hi - lo) * mv > rowH - 12 ? 0.5 : 1;
  return { gain, base: Math.min(0.88, Math.max(0.12, (6 + hi * mv * gain + (rowH - 12 - (hi - lo) * mv * gain) / 2) / rowH)) };
}
// Three limb leads stacked; with showClean, the artifact-free rhythm is drawn on top in color
function paint(cv, s, showClean) {
  const rowH = 118; cv.style.height = `${rowH * 3}px`;
  const f = fitCanvas(cv), pxs = f.w / SECS;
  LIMB.forEach((L, j) => {
    const box = { x: 0, y: j * rowH, w: f.w, h: rowH }, { gain, base } = rowFit(s.leads[L], rowH, pxs);
    drawTrace(f.ctx, box, s.leads[L], FS, T0, T0 + SECS, { base, gain, label: gain === 1 ? L : `${L} ×½` });
    if (showClean) drawTrace(f.ctx, box, s.clean[L], FS, T0, T0 + SECS, { base, gain, grid: false, color: 'rgba(11,87,184,0.85)', lineWidth: 1.6 });
  });
}
const optLabel = (key) => key.startsWith('art:') ? `Artifact: ${kindById[key.slice(4)].short}` : byId[key.slice(3)]?.name || key;

export function makeQuestion(r) {
  const art = r() < 0.6;
  let answer, strip, opts;
  if (art) {
    const k = QUIZ_KINDS[Math.floor(r() * QUIZ_KINDS.length)];
    answer = `art:${k.id}`; strip = makeStrip(k.id, 1 + Math.floor(r() * 9999));
    const pool = [...k.mimics];
    for (const x of TRUE_RHYTHMS) if (pool.length < 3 && !pool.includes(x)) if (r() < 0.4) pool.push(x);
    while (pool.length < 3) { const x = TRUE_RHYTHMS[Math.floor(r() * TRUE_RHYTHMS.length)]; if (!pool.includes(x)) pool.push(x); }
    opts = [answer, ...pool.slice(0, 3).map((x) => `rx:${x}`)];
  } else {
    const id = TRUE_RHYTHMS[Math.floor(r() * TRUE_RHYTHMS.length)];
    answer = `rx:${id}`; strip = makeStrip(id, 1 + Math.floor(r() * 9999));
    const arts = QUIZ_KINDS.filter((k) => k.mimics.includes(id)).map((k) => `art:${k.id}`);
    const others = TRUE_RHYTHMS.filter((x) => x !== id && QUIZ_KINDS.some((k) => k.mimics.includes(x) && k.mimics.includes(id))).map((x) => `rx:${x}`);
    const pool = [...arts.slice(0, 2), ...others];
    for (const x of [...QUIZ_KINDS.map((k) => `art:${k.id}`), ...TRUE_RHYTHMS.map((x) => `rx:${x}`)]) if (pool.length < 3 && x !== answer && !pool.includes(x)) pool.push(x);
    opts = [answer, ...pool.slice(0, 3)];
  }
  for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
  return { answer, strip, options: opts.map((k) => ({ key: k, label: optLabel(k) })) };
}

export class ArtifactPage {
  constructor(main, sub) {
    this.main = main; this.seed = 1;
    if (sub === 'quiz') this.quiz(); else this.gallery(kindById[sub] ? sub : 'motion');
  }
  stop() { this.dead = true; window.removeEventListener('resize', this.onResize); }
  setResize(fn) { window.removeEventListener('resize', this.onResize); this.onResize = fn; window.addEventListener('resize', fn); }

  gallery(id) {
    this.mode = 'gallery'; this.kid = id;
    const k = kindById[id];
    store.markSeen(`art:${id}`);
    this.main.innerHTML = `
      <section class="art-page">
        <div class="page-head"><p class="eyebrow">Artifact</p><h1>Is it the heart, or the wires?</h1>
          <p class="lead">Artifact is the most common “arrhythmia” on any monitor. Three habits catch almost all of it: <b>look at the patient</b>, <b>look at another lead</b>, and <b>look for QRS complexes marching through the noise</b>.</p>
          <div class="chips" id="kinds">${KINDS.map((x) => `<a class="chip${x.id === id ? ' on' : ''}" href="#/artifacts/${x.id}">${esc(x.name)}</a>`).join('')}</div>
          <p><a class="btn primary" href="#/artifacts/quiz">Quiz: artifact or arrhythmia?</a></p></div>
        <div class="panel">
          <div class="panel-h"><h2>${esc(k.name)}</h2><span class="sp"></span>
            <label class="small"><input type="checkbox" id="clean"> Show the real rhythm underneath</label>
            <button class="btn" id="anew">Another example</button></div>
          <canvas class="artc" id="artc" aria-label="Leads I, II and III with ${esc(k.short)}"></canvas>
          <p class="small muted">Leads I, II and III at 25 mm/s, 10 mm/mV. Noise source: ${k.elec === 'all' ? 'all electrodes' : `the ${ELEC[k.elec]} electrode (${k.elec}), so it shows in ${LIMB.filter((L) => USES[L].includes(k.elec)).join(' and ')} and spares lead ${LIMB.find((L) => !USES[L].includes(k.elec))}`}. Underlying rhythm: ${esc(byId[k.rhythm].name.toLowerCase())}.</p>
          <div class="art-grid">
            <div><h3>What it looks like</h3><p>${k.look}</p></div>
            <div><h3>How to tell</h3><p>${k.clue}</p></div>
            <div><h3>What to do</h3><p>${k.fix}</p></div>
          </div>
        </div>
        <div class="panel"><div class="panel-h"><h3>Which leads see which electrode</h3></div>
          <p>Lead I = left arm − right arm · lead II = left leg − right arm · lead III = left leg − left arm. So a problem at one electrode appears in the two limb leads that use it and <b>spares the third</b>: right arm spares III, left arm spares II, left leg spares I. aVR, aVL and aVF and the chest leads use all three electrodes, so they pick up a little of any limb-electrode noise.</p></div>
      </section>`;
    const cv = this.main.querySelector('#artc'), cb = this.main.querySelector('#clean');
    const draw = () => paint(cv, this.strip, cb.checked);
    this.strip = makeStrip(id, this.seed);
    requestAnimationFrame(draw);
    cb.onchange = draw;
    this.main.querySelector('#anew').onclick = () => { this.seed++; this.strip = makeStrip(id, this.seed); draw(); };
    this.setResize(draw);
  }

  quiz() {
    this.mode = 'quiz'; this.n = 10; this.i = 0; this.right = 0; this.r = rng(Date.now() % 100000);
    this.show();
  }
  show() {
    if (this.i >= this.n) return this.done();
    this.q = makeQuestion(this.r); this.answered = false;
    this.main.innerHTML = `
      <section class="art-page">
        <div class="panel">
          <div class="panel-h"><h1 class="eyebrow">Artifact or arrhythmia? · ${this.i + 1} / ${this.n}</h1><span class="sp"></span><span class="small muted">${this.right} right</span></div>
          <p class="prompt">The monitor alarms. What is it? (Assume the patient is not yet examined.)</p>
          <canvas class="artc" id="artc"></canvas>
          <div class="opts">${this.q.options.map((o, j) => `<button class="opt" data-k="${esc(o.key)}"><span class="kbd">${j + 1}</span>${esc(o.label)}</button>`).join('')}</div>
          <div id="fb" aria-live="polite"></div>
        </div>
      </section>`;
    const cv = this.main.querySelector('#artc');
    this.draw = () => paint(cv, this.q.strip, this.answered && !!this.q.strip.kind);
    requestAnimationFrame(this.draw); this.setResize(this.draw);
    this.main.querySelectorAll('.opt').forEach((b) => { b.onclick = () => this.answer(b.dataset.k); });
  }
  answer(k) {
    if (this.answered) return;
    this.answered = true;
    const q = this.q, ok = k === q.answer;
    if (ok) this.right++;
    this.main.querySelectorAll('.opt').forEach((b) => { b.disabled = true; if (b.dataset.k === q.answer) b.classList.add('right'); else if (b.dataset.k === k) b.classList.add('wrong'); });
    const kind = q.strip.kind;
    store.record({ qtype: 'artifact', item: kind ? `art:${kind.id}` : q.answer, correct: ok, picked: optLabel(k), answer: optLabel(q.answer), ms: 0, source: 'sim' });
    const why = kind
      ? `<p><b>${esc(kind.name)}</b> over ${esc(byId[kind.rhythm].name.toLowerCase())} (the real rhythm is now drawn on top in color). ${kind.clue}</p>`
      : `<p><b>${esc(byId[q.strip.rhythm].name)}</b>: it is present in all three limb leads with the same timing, and no organized QRS complexes march through it at another rate. ${q.strip.rhythm.startsWith('vf') || q.strip.rhythm === 'vt' || q.strip.rhythm === 'torsades' || q.strip.rhythm === 'asystole' ? 'Check the patient and pulse at once: a monitor never diagnoses cardiac arrest on its own.' : ''}</p>`;
    this.main.querySelector('#fb').innerHTML = `<div class="feedback ${ok ? 'ok' : 'bad'}">${ok ? '<b>Right.</b>' : '<b>Not quite.</b>'} ${why}<p class="row"><button class="btn primary" id="next">${this.i + 1 < this.n ? 'Next' : 'Finish'}</button>${kind ? ` <a class="btn" href="#/artifacts/${kind.id}">About this artifact</a>` : ''}</p></div>`;
    this.main.querySelector('#next').onclick = () => { this.i++; this.show(); };
    this.draw();
  }
  done() {
    store.finishSession(this.right, this.n);
    this.main.innerHTML = `<section class="card hero"><p class="eyebrow">Artifact or arrhythmia?</p><h1>${this.right} / ${this.n}</h1>
      <p class="lead">Look at the patient, look at another lead, look for QRS complexes marching through.</p>
      <div class="row"><a class="btn" href="#/artifacts">Artifact gallery</a><button class="btn primary" id="again">Again</button></div></section>`;
    this.main.querySelector('#again').onclick = () => this.quiz();
  }
  key(e) {
    if (this.mode !== 'quiz') return;
    if (this.i >= this.n) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.quiz(); } return; }
    const map = { 1: 0, 2: 1, 3: 2, 4: 3, ' ': 2 };
    if (this.answered) { if (e.key in map || e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); this.i++; this.show(); } return; }
    if (e.key in map) { e.preventDefault(); const o = this.q.options[map[e.key]]; if (o) this.answer(o.key); }
  }
}
