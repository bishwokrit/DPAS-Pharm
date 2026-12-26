// "Daily 10": a short, low-stress daily session. No timer on screen, no exam mode.
// Mistakes come back (spaced repetition) and feedback explains the likely reasoning behind a wrong pick.
import { fxName } from './effects-quiz.js';
import { copyLink, questionHash } from './share.js';
import { simSource, realSource, realIndex, byId, RHYTHMS, headerMeasurements } from './sources.js';
import { mountCompare } from './compare.js';
import { REAL_CATS, CONFUSERS, PAIR_HINTS, SCENARIOS, ACTIONS, CONCEPTS, LITFL, TWELVE_FEATURES } from './content.js';
import { Monitor, drawStatic } from './monitor.js';
import { Heart3D } from './heart3d.js';
import { heartBar, saved } from './heart-ui.js';
import { attachCalipers, caliperButton, monitorScale } from './caliper-tool.js';
import { printoutHTML, headerSwitch, wireHeader, headerOn } from './printout.js';
import * as store from './store.js';

const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const nameOf = (key) => byId[key]?.name || REAL_CATS[key]?.name || ({ vfib: 'Ventricular fibrillation', aflutter: 'Atrial flutter' }[key]) || key;
export function itemName(item) {
  const [kind, a, b] = item.split(':');
  if (kind === 'rx') return nameOf(a);
  if (kind === 'tx') return `Management: ${nameOf(a)}`;
  if (kind === 'ms') return { pr: 'Measuring the PR interval', qrs: 'Measuring QRS width', rate: 'Calculating the rate' }[a] || a;
  if (kind === 'tw') return `12-lead step: ${{ rate: 'rate', rhythm: 'rhythm', axis: 'axis', pr: 'PR interval', qrs: 'QRS width', qtc: 'QTc', lvh: 'hypertrophy', st: 'ST segments / STEMI' }[a] || a}`;
  if (kind === 'ax') return `Axis: ${{ normal: 'normal', lad: 'left axis deviation', rad: 'right axis deviation', extreme: 'extreme axis' }[a] || a}`;
  if (kind === 'cal') return `Calipers: ${{ pr: 'PR interval', qrs: 'QRS duration', qt: 'QT interval', rr: 'R–R interval' }[a] || a}`;
  if (kind === 'fx') return fxName(a);
  if (kind === 'art') return `Artifact: ${a}`;
  if (kind === 'c') return `Concept: ${CONCEPTS[+a]?.q || a}`;
  return item;
}
const featuresOf = (key) => byId[key]?.features || TWELVE_FEATURES[key] || [];

// which rhythm key a real record counts as
export const REAL_OVERRIDE = { 'ptbxl-16401': 'aflutter_41', 'ptbxl-23': 'aflutter_21' };
export const realKey = (rec) => REAL_OVERRIDE[rec.id] || REAL_CATS[rec.category]?.sim || rec.category;
// options that would be unfair for a particular real recording
const REAL_EXCLUDE = {
  afib: ['afib_rvr'], afib_rvr: ['afib'], pvc: ['multifocal_pvc'], nsr: ['sinus_arrhythmia'],
  'ptbxl-1063': ['stemi_inferior'], 'ptbxl-6303': ['pac'],
};
const CONF_EXTRA = { vfib: ['torsades', 'vt', 'asystole', 'afib_rvr'] };

function optionsFor(key, { exclude = [], realOnly = false } = {}) {
  let pool = (CONFUSERS[key] || CONF_EXTRA[key] || []).filter((k) => k !== key && !exclude.includes(k));
  if (realOnly) pool = pool.filter((k) => REAL_CATS[k] || byId[k]);
  const opts = shuffle(pool.slice(0, 5)).slice(0, 3);
  return shuffle([key, ...opts]);
}

// ---------------- question builders ----------------
export async function qIdentify(key, preferReal = Math.random() < 0.35) {
  const idx = await realIndex();
  const reals = idx.records.filter((r) => realKey(r) === key && r.leadset !== undefined);
  let src;
  if (reals.length && (preferReal || !byId[key])) { const rec = pick(reals); src = await realSource(rec.id); src.key = key; }
  else if (byId[key]) { src = simSource(key); src.key = key; }
  else return null;
  return identifyFrom(src, key);
}
// one question from a shared link: #/q/sim/<rhythm>/<seed> or #/q/real/<record>
export async function qShared(kind, id, seed) {
  let src, key;
  if (kind === 'sim' && byId[id]) { src = simSource(id, +seed || 1); key = id; }
  else if (kind === 'real') { const rec = (await realIndex()).records.find((r) => r.id === id); if (!rec) return null; src = await realSource(id); key = realKey(rec); }
  else return null;
  src.key = key;
  return identifyFrom(src, key);
}
function identifyFrom(src, key) {
  const excl = [...(REAL_EXCLUDE[src.kind === 'real' ? key : '__'] || []), ...(REAL_EXCLUDE[src.id] || [])];
  const twelve = !byId[key];
  return { type: twelve ? 'twelve' : 'identify', item: `rx:${key}`, src, answer: key,
    prompt: twelve ? 'Real 12-lead ECG. What is the main diagnosis?' : 'What is this rhythm?',
    options: optionsFor(key, { exclude: excl }).map((k) => ({ key: k, label: nameOf(k) })) };
}

export function qScenario(rid, si) {
  const cands = SCENARIOS.map((s, i) => [s, i]).filter(([s]) => s.r.includes(rid));
  const [sc, i] = si != null ? [SCENARIOS[si], si] : pick(cands);
  const rhythm = si != null ? pick(sc.r) : rid;
  let src = simSource(rhythm);
  // the strip must match the story (e.g. "wide escape complexes" needs wide QRS complexes)
  for (let k = 0; sc.needWide && k < 40 && src.events.some((e) => e.kind === 'QRS' && e.dur < 0.12); k++) src = simSource(rhythm);
  src.key = rhythm; src.anon = true;
  return { type: 'scenario', item: `tx:${rhythm}:${i}`, src, answer: sc.a, scenario: sc,
    prompt: `${sc.stem} The monitor shows this rhythm. What is the best next step?`,
    options: shuffle([sc.a, ...sc.d]).map((k) => ({ key: k, label: ACTIONS[k] })) };
}

function qGrid(key) {
  const others = shuffle((CONFUSERS[key] || []).filter((k) => byId[k])).slice(0, 3);
  const tiles = shuffle([key, ...others]).map((k) => { const s = simSource(k, undefined, 12); s.key = k; return s; });
  return { type: 'grid', item: `rx:${key}`, answer: key, tiles, prompt: `Tap the strip that shows: ${nameOf(key)}`,
    options: tiles.map((t) => ({ key: t.key, label: nameOf(t.key) })) };
}

export function qMeasure(kind, tries = 0) {
  const pools = { pr: ['nsr', 'avb1', 'sinus_brady', 'hyperk'], qrs: ['nsr', 'aivr', 'paced_v', 'idioventricular', 'sinus_brady', 'mobitz2'], rate: ['nsr', 'sinus_brady', 'sinus_tach', 'junctional', 'avb3', 'aflutter_41', 'accel_junctional'] };
  const id = pick(pools[kind]); const src = simSource(id); src.key = id;
  const q = src.events.filter((e) => e.kind === 'QRS' && e.t > 1 && e.t < 7);
  let truth, opts, unit;
  if (kind === 'pr') {
    const prs = q.filter((e) => e.pr).map((e) => e.pr * 1000); if (!prs.length) return qMeasure('rate');
    truth = Math.round(prs.reduce((a, b) => a + b) / prs.length); unit = 'ms';
    // never ask about a value that sits right on a category boundary
    if (tries < 8 && [120, 200, 280].some((e) => Math.abs(truth - e) < 12)) return qMeasure(kind, tries + 1);
    const bins = [[0, 119, 'Under 120 ms'], [120, 200, '120–200 ms (normal)'], [201, 280, '201–280 ms'], [281, 999, 'Over 280 ms']];
    opts = bins;
  } else if (kind === 'qrs') {
    truth = Math.round(q[0].dur * 1000); unit = 'ms';
    opts = [[0, 109, 'Narrow (under 110 ms)'], [110, 119, 'Borderline (110–119 ms)'], [120, 999, 'Wide (120 ms or more)']];
  } else {
    const all = src.events.filter((e) => e.kind === 'QRS' && e.t < 10.5);
    truth = Math.round(60 * (all.length - 1) / (all[all.length - 1].t - all[0].t)); unit = '/min';
    const c = Math.round(truth / 10) * 10; const set = new Set([c - 30, c - 15, c, c + 15, c + 30].filter((x) => x > 15));
    opts = [...set].map((x) => [x - 7, x + 7, `≈ ${x} /min`]);
    if (!opts.some(([a, b]) => truth >= a && truth <= b)) opts.push([truth - 7, truth + 7, `≈ ${truth} /min`]);
    opts = shuffle(opts).slice(0, 4); if (!opts.some(([a, b]) => truth >= a && truth <= b)) opts[0] = [truth - 7, truth + 7, `≈ ${truth} /min`];
    opts.sort((a, b) => a[0] - b[0]);
  }
  const answer = opts.find(([a, b]) => truth >= a && truth <= b)[2];
  const prompt = { pr: 'Open the calipers and measure. What is the PR interval?', qrs: 'Measure one QRS complex. How wide is it?', rate: 'What is the ventricular rate?' }[kind];
  return { type: 'measure', item: `ms:${kind}`, src, answer, truth, unit, kind, prompt,
    options: opts.map((o) => ({ key: o[2], label: o[2] })) };
}

function qConcept(i = Math.floor(Math.random() * CONCEPTS.length)) {
  const c = CONCEPTS[i];
  return { type: 'concept', item: `c:${i}`, answer: c.a, prompt: c.q, concept: c, options: shuffle([c.a, ...c.d]).map((k) => ({ key: k, label: k })) };
}

async function fromItem(item) {
  const [kind, a, b] = item.split(':');
  if (kind === 'rx') return byId[a] && Math.random() < 0.3 ? qGrid(a) : qIdentify(a, Math.random() < 0.5);
  if (kind === 'tx') return qScenario(a, b != null ? +b : undefined);
  if (kind === 'ms') return qMeasure(a);
  if (kind === 'c') return qConcept(+a);
  return null;
}

// Reviews only: up to n due items (the "Review now" button).
export async function buildReview(n = 10) {
  const qs = [];
  for (const it of store.dueItems().slice(0, n)) { const q = await fromItem(it); if (q) qs.push(q); }
  return shuffle(qs);
}
// Build today's 10: reviews that are due first (up to 6), then weak areas, then fresh material.
export async function buildSession(n = 10) {
  const qs = []; const used = new Set();
  const add = (q) => { if (q && !used.has(q.item)) { used.add(q.item); qs.push(q); } };
  for (const it of store.dueItems().slice(0, 6)) add(await fromItem(it));
  const st = store.stats();
  const weak = Object.values(st).filter((s) => s.n >= 2 && s.acc < 0.7 && s.item.startsWith('rx:')).map((s) => s.item);
  for (const it of shuffle(weak).slice(0, 2)) add(await fromItem(it));
  const seen = (k) => st[`rx:${k}`]?.n || 0;
  const rhythmKeys = RHYTHMS.map((r) => r.id);
  const idx = await realIndex();
  const twelveKeys = [...new Set(idx.records.filter((r) => REAL_CATS[r.category]?.twelve).map((r) => r.category))];
  // weight unseen rhythms higher
  const weightedPick = (keys) => { const w = keys.map((k) => 1 / (1 + seen(k))); let x = Math.random() * w.reduce((a, b) => a + b); for (let i = 0; i < keys.length; i++) { x -= w[i]; if (x <= 0) return keys[i]; } return keys[0]; };
  const plan = shuffle(['identify', 'identify', 'identify', 'identify', 'twelve', 'scenario', 'scenario', 'grid', 'measure', 'concept']);
  let guard = 0;
  while (qs.length < n && guard++ < 60) {
    const type = plan[(qs.length + guard) % plan.length];
    if (type === 'identify') add(await qIdentify(weightedPick(rhythmKeys)));
    else if (type === 'twelve') add(await qIdentify(weightedPick(twelveKeys), true));
    else if (type === 'scenario') add(qScenario(pick(SCENARIOS.flatMap((s) => s.r))));
    else if (type === 'grid') add(qGrid(weightedPick(rhythmKeys.filter((k) => (CONFUSERS[k] || []).length >= 3))));
    else if (type === 'measure') add(qMeasure(pick(['pr', 'qrs', 'rate'])));
    else add(qConcept());
  }
  return shuffle(qs).slice(0, n);
}

// ---------------- feedback ----------------
function measuredLine(src) {
  if (!src) return '';
  const m = headerMeasurements(src, 0, Math.min(10, src.duration));
  const parts = [];
  if (m.hr) parts.push(`rate ≈ ${Math.round(m.hr)}/min`);
  if (m.pr) parts.push(`PR ≈ ${m.pr} ms`);
  if (m.qrs) parts.push(`QRS ≈ ${m.qrs} ms`);
  if (m.qtc && src.kind === 'real') parts.push(`QTc ${m.qtc} ms`);
  if (src.kind === 'real' && src.meta?.note) parts.push(src.meta.note);
  return parts.length ? `On this strip: ${parts.join(' · ')}.` : '';
}

export function feedback(q, picked) {
  const ok = picked === q.answer;
  const A = q.options.find((o) => o.key === q.answer)?.label || q.answer;
  const B = q.options.find((o) => o.key === picked)?.label || picked;
  let html = '';
  if (q.type === 'identify' || q.type === 'twelve' || q.type === 'grid') {
    const feats = featuresOf(q.answer);
    if (ok) html = `<p><b>Yes: ${esc(A)}.</b> ${measuredLine(q.src || q.tiles?.find((t) => t.key === q.answer))}</p>`;
    else {
      const hint = PAIR_HINTS[`${q.answer}|${picked}`];
      html = `<p>The answer was <b>${esc(A)}</b>. I can see why you picked <b>${esc(B)}</b>: ` +
        (hint ? esc(hint) : `it shares some features with this strip. ${esc(B)} would usually show: ${esc(featuresOf(picked).slice(0, 2).join('; ') || 'a different pattern')}. Here, notice instead: ${esc(feats.slice(0, 2).join('; '))}.`) + `</p>` +
        `<p class="muted">${measuredLine(q.src || q.tiles?.find((t) => t.key === q.answer))}</p>`;
    }
    if (feats.length) html += `<details ${ok ? '' : 'open'}><summary>What to look for in ${esc(A)}</summary><ul>${feats.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></details>`;
  } else if (q.type === 'scenario') {
    html = ok ? `<p><b>Yes.</b> ${esc(q.scenario.why)}</p>` :
      `<p>The best answer was <b>${esc(A)}</b>. I can see why you picked "${esc(B)}"${picked === 'sync' || picked === 'defib' ? ': electricity feels decisive' : picked === 'amio' ? ': it is a familiar antiarrhythmic' : ''}. But notice: ${esc(q.scenario.why)}</p>`;
    html += `<p class="muted">Rhythm shown: ${esc(nameOf(q.src.key))}. Study aid only — follow current guidelines and local protocols.</p>`;
  } else if (q.type === 'measure') {
    const how = { pr: 'From the START of the P wave to the START of the QRS. One small box = 40 ms, one big box = 200 ms.',
      qrs: 'From where the QRS leaves the baseline to where it returns (the J point). 3 small boxes = 120 ms.',
      rate: 'Regular rhythm: 300 ÷ big boxes between R waves (or 1500 ÷ small boxes). Irregular: QRS count in 6 s × 10.' }[q.kind];
    html = `<p>${ok ? '<b>Yes.</b>' : `The answer was <b>${esc(A)}</b>.`} The strip was drawn with ${q.kind === 'rate' ? 'a rate' : `a ${q.kind.toUpperCase()}`} of <b>${q.truth} ${q.unit}</b> (${(q.truth / 40).toFixed(1)} small boxes${q.kind === 'rate' ? ' is not relevant here' : ''}). ${esc(how)}</p>`;
    if (q.kind === 'rate') html = html.replace(/ \([\d.]+ small boxes is not relevant here\)/, '');
    if (!ok && q.kind === 'pr') html += '<p class="muted">Common slip: measuring from the peak of the P, or to the peak of the R. Use the very first deflection of each.</p>';
    html += `<p class="muted">Rhythm: ${esc(nameOf(q.src.key))}.</p>`;
  } else if (q.type === 'concept') {
    html = `<p>${ok ? '<b>Yes.</b>' : `The answer was <b>${esc(A)}</b>; "${esc(B)}" is a common mix-up.`} ${esc(q.concept.why)}</p>`;
  }
  const key = q.src?.key || q.answer;
  const credit = q.src?.kind === 'real' ? `<p class="credit">Real recording: ${esc(q.src.meta.record)} — ${esc(q.src.source.name)}, ${esc(q.src.source.licence)}. <a href="${q.src.source.url}" target="_blank" rel="noopener">source</a></p>` : '';
  const lit = LITFL[key] ? `<a href="${LITFL[key]}" target="_blank" rel="noopener">Read more on LITFL ↗</a>` : '';
  return { ok, html: html + credit + (lit ? `<p class="more">${lit}</p>` : '') };
}

// ---------------- UI ----------------
export class DailyGame {
  constructor(root) { this.root = root; this.monitor = null; }

  home() {
    const s = store.get(); const due = store.dueItems().length;
    const doneToday = s.sessions.some((x) => x.day === store.today());
    this.root.innerHTML = `
      <section class="card hero">
        <h1>Daily 10</h1>
        <p class="lead">Ten questions, about ten minutes. No timer, no exam mode. Missed questions come back on later days until they stick.</p>
        <div class="stats-row">
          <div class="stat"><span class="num">${s.streak.count}</span><span>day streak</span></div>
          <div class="stat"><span class="num">${s.xp}</span><span>XP</span></div>
          <div class="stat"><span class="num">${due}</span><span>reviews due today</span></div>
        </div>
        <div class="row"><button class="btn primary big" id="start">${doneToday ? 'Do another 10' : 'Start today\'s 10'}</button>${due ? `<button class="btn big" id="review">Review now (${Math.min(10, due)})</button>` : ''}<a class="btn big" href="#/practice">Endless practice</a><a class="btn big" href="#/rapid">Rapid fire</a></div>
        <p class="muted small">Keys: 1–4 choose an answer · Enter = next · F = freeze</p>
      </section>`;
    this.root.querySelector('#start').onclick = () => this.start();
    const rv = this.root.querySelector('#review');
    if (rv) rv.onclick = () => this.startWith(() => buildReview(10), { title: 'Review', back: '#/daily', backLabel: 'Daily 10', build: () => buildReview(10), onFinish: () => `<p class="lead">${store.dueItems().length ? `${store.dueItems().length} more due today.` : 'All reviews done for today.'} Each right answer pushes that item further out.</p>` });
  }

  // A fixed set of questions with its own ending (the learning-path checks use this).
  async startWith(build, custom) {
    this.custom = custom;
    this.root.innerHTML = `<section class="card"><p>Building ${esc(custom.title)}…</p></section>`;
    this.qs = (await build()).filter(Boolean); this.i = 0; this.score = 0; this.misses = [];
    if (!this.qs.length) { this.root.innerHTML = '<section class="card"><h1>Link not found</h1><p>That link does not match a strip in this version of the site.</p><p><a class="btn primary" href="#/daily">Go to the Daily 10</a></p></section>'; return; }
    this.show();
  }

  async start() {
    this.custom = null;
    this.root.innerHTML = '<section class="card"><p>Building today\'s questions…</p></section>';
    this.qs = await buildSession(10); this.i = 0; this.score = 0; this.misses = [];
    this.show();
  }

  show() {
    this.monitor?.stop(); this.heart?.destroy(); this.heart = null; this.heartTick = null;
    const q = this.q = this.qs[this.i]; this.answered = false; this.t0 = performance.now();
    const dots = this.qs.map((_, j) => `<span class="dot ${j < this.i ? 'done' : j === this.i ? 'cur' : ''}"></span>`).join('');
    const opts = q.options.map((o, j) => `<button class="opt" data-k="${esc(o.key)}"><span class="kbd">${j + 1}</span>${esc(o.label)}</button>`).join('');
    let display = '';
    if (q.type === 'identify' || q.type === 'scenario' || q.type === 'measure' || q.type === 'twelve') {
      display = `<div class="monitor-wrap ${q.type === 'twelve' ? 'tall' : ''}"><div id="qhead"></div><canvas class="monitor" id="qmon"></canvas></div>
        <div class="toolbar small">
          ${q.type !== 'twelve' ? `<label>Lead <select id="qlead">${q.src.leadNames.map((l) => `<option ${l === 'II' || l === 'MLII' ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          <button class="btn" id="qfreeze">Freeze</button>` : ''}
          ${q.src.twelve && q.type !== 'twelve' ? '<button class="btn" id="q12">12-lead</button>' : ''}
          <label>Gain <select id="qgain"><option value="0.5">×0.5</option><option value="1" selected>×1</option><option value="2">×2</option><option value="4">×4</option></select></label>
          <button class="btn" id="qcal">Calipers</button>${headerSwitch('qhdr')}
        </div>`;
    } else if (q.type === 'grid') {
      display = `<div class="grid4">${q.tiles.map((t, j) => `<button class="tile" data-k="${esc(t.key)}"><span class="kbd">${j + 1}</span><canvas></canvas></button>`).join('')}</div>`;
    }
    this.root.innerHTML = `
      <section class="card quiz">
        <div class="progress-dots">${dots}<span class="qn">${this.i + 1} / ${this.qs.length}</span></div>
        <h2 class="prompt">${esc(q.prompt)}</h2>
        ${display}
        ${q.type === 'grid' ? '' : `<div class="opts">${opts}</div>`}
        <div class="feedback" aria-live="polite" hidden></div>
        <div class="after" hidden>
          ${q.src && q.type !== 'twelve' && q.type !== 'concept' ? '<button class="btn" id="showheart">Show the conduction</button>' : ''}
          ${q.src && q.type !== 'twelve' && q.type !== 'grid' && q.type !== 'concept' ? '<button class="btn" id="qmarks" aria-pressed="false">Mark P · QRS · T</button>' : ''}
          ${(q.type === 'identify' || q.type === 'twelve') && q.src ? '<button class="btn" id="qlink" title="Copy a link to this exact strip">Copy link</button>' : ''}
          <button class="btn primary" id="next">${this.i + 1 < this.qs.length ? 'Next' : 'Finish'} →</button>
        </div>
        <div class="heart-reveal" hidden><div class="holo"><div class="heart-host h3-dark"></div><div class="gbar"></div></div></div>
      </section>`;
    if (q.src && q.type !== 'grid' && q.type !== 'concept') {
      const m = this.monitor = new Monitor(this.root.querySelector('#qmon'), { onTick: (t, mon) => this.heartTick?.(t, mon) });
      const head = () => { const on = headerOn(); this.root.querySelector('#qhead').innerHTML = printoutHTML(q.src, { level: on ? 'numbers' : 'off', hide: q.type === 'measure' ? [q.kind === 'rate' ? 'hr' : q.kind] : [] }); m.bare = on; m.resize(); m.draw(); };
      m.setSource(q.src);
      if (q.type === 'twelve') m.mode = 'twelve';
      wireHeader(this.root.querySelector('#qhdr'), head); head();
      if (q.src.leadNames.includes('MLII')) m.lead1 = 'MLII';
      m.hideHR = q.type === 'measure' && q.kind === 'rate';
      m.start();
      const cal = attachCalipers(m.c, monitorScale(m), { onOpen: () => { if (m.mode === 'sweep' && !m.frozen) m.freeze(true); setCal(true); }, onClose: () => setCal(false) }), setCal = caliperButton(this.root.querySelector('#qcal'), cal); m.onFreeze = (on) => { const b = this.root.querySelector('#qfreeze'); if (b) b.textContent = on ? 'Unfreeze' : 'Freeze'; if (!on && m.mode === 'sweep') cal.close(); };
      const sel = this.root.querySelector('#qlead'); if (sel) sel.onchange = () => { m.lead1 = sel.value; m.draw(); };
      const fr = this.root.querySelector('#qfreeze'); if (fr) fr.onclick = () => m.freeze();
      const b12 = this.root.querySelector('#q12'); if (b12) b12.onclick = () => { m.mode = m.mode === 'twelve' ? 'sweep' : 'twelve'; b12.textContent = m.mode === 'twelve' ? 'Monitor' : '12-lead'; m.draw(); cal.paint(); };
      this.root.querySelector('#qgain').onchange = (e) => { m.gain = +e.target.value; m.draw(); };
    }
    if (q.type === 'grid') {
      requestAnimationFrame(() => this.root.querySelectorAll('.tile').forEach((b, j) => drawStatic(b.querySelector('canvas'), q.tiles[j], { secs: 10, t0: 0.5 })));
      this.root.querySelectorAll('.tile').forEach((b) => { b.onclick = () => this.answer(b.dataset.k); });
    }
    this.root.querySelectorAll('.opt').forEach((b) => { b.onclick = () => this.answer(b.dataset.k); });
    this.root.querySelector('#next').onclick = () => this.next();
    const sh = this.root.querySelector('#showheart'); if (sh) sh.onclick = () => this.revealHeart();
    const qm = this.root.querySelector('#qmarks');
    if (qm) qm.onclick = () => { const m = this.monitor; if (!m) return; m.marks = !m.marks; qm.classList.toggle('on', m.marks); qm.setAttribute('aria-pressed', String(m.marks)); m.draw(); };
    const ql = this.root.querySelector('#qlink'); if (ql) ql.onclick = () => copyLink(questionHash(q.src), ql);
  }

  revealHeart() {
    const box = this.root.querySelector('.heart-reveal'); box.hidden = false;
    const src = this.q.type === 'grid' ? this.q.tiles.find((t) => t.key === this.q.answer) : this.q.src;
    const heart = this.heart = new Heart3D(box.querySelector('.heart-host'), saved()); heart.setSource(src); heartBar(box.querySelector('.gbar'), heart);
    this.heartTick = (t) => heart.update(t);
    if (this.q.type === 'grid') { // grid has no live monitor: start one for the answer strip
      const wrap = document.createElement('div'); wrap.className = 'monitor-wrap'; wrap.innerHTML = '<canvas class="monitor"></canvas>';
      box.prepend(wrap); const m = this.monitor = new Monitor(wrap.querySelector('canvas'), { onTick: (t, mon) => this.heartTick(t, mon) }); m.setSource(src); m.start();
    }
    if (this.monitor && this.monitor.speed === 1) this.monitor.speed = 0.5;
    this.root.querySelector('#showheart').remove();
  }

  answer(k) {
    if (this.answered) return; this.answered = true;
    const q = this.q, ms = Math.round(performance.now() - this.t0);
    const fb = feedback(q, k);
    store.record({ qtype: q.type, item: q.type === 'grid' || q.type === 'identify' || q.type === 'twelve' ? `rx:${q.answer}` : q.item, correct: fb.ok, picked: k, answer: q.answer, ms, source: q.src?.kind || (q.tiles ? 'sim' : 'text'), rec: q.src?.id });
    if (fb.ok) this.score++; else this.misses.push({ q, picked: k });
    this.root.querySelectorAll('.opt, .tile').forEach((b) => {
      b.disabled = true;
      if (b.dataset.k === q.answer) b.classList.add('right');
      else if (b.dataset.k === k) b.classList.add('wrong');
    });
    if (q.type === 'grid') this.root.querySelectorAll('.tile').forEach((b) => { const lab = document.createElement('span'); lab.className = 'tile-label'; lab.textContent = nameOf(b.dataset.k); b.appendChild(lab); });
    const f = this.root.querySelector('.feedback'); f.innerHTML = fb.html; f.hidden = false; f.classList.toggle('ok', fb.ok);
    // wrong rhythm call: show the two side by side with the feature that separates them
    if (!fb.ok && (q.type === 'identify' || q.type === 'grid')) {
      // a real strip has no beat-by-beat ground truth to mark, so its simulated twin is compared
      let shown = q.type === 'grid' ? q.tiles.find((t) => t.key === q.answer) : q.src, twin = false;
      if (shown?.kind === 'real') { shown = byId[q.answer] ? simSource(q.answer, undefined, 20) : null; twin = true; }
      const pickedTile = q.type === 'grid' ? q.tiles.find((t) => t.key === k) : null;
      const cmp = document.createElement('div'); cmp.className = 'cmp';
      const d = f.querySelector('details'); if (d) d.before(cmp); else f.appendChild(cmp);
      if (!shown || !mountCompare(cmp, shown, nameOf(q.answer), k, nameOf(k), pickedTile, twin)) cmp.remove();
    }
    this.root.querySelector('.after').hidden = false;
  }

  next() {
    if (!this.answered) return;
    this.i++;
    if (this.i < this.qs.length) this.show(); else this.finish();
  }

  finish() {
    this.monitor?.stop();
    store.finishSession(this.score, this.qs.length);
    const s = store.get();
    if (this.custom) {
      const c = this.custom, extra = c.onFinish(this.score, this.qs.length);
      this.root.innerHTML = `
        <section class="card hero">
          <p class="eyebrow">${esc(c.title)}</p>
          <h1>${this.score} / ${this.qs.length}</h1>
          ${extra}
          ${this.misses.length ? `<h3>Missed</h3><ul class="misslist">${this.misses.map((m) => `<li><b>${esc(m.q.options.find((o) => o.key === m.q.answer)?.label || m.q.answer)}</b> — you picked ${esc(m.q.options.find((o) => o.key === m.picked)?.label || m.picked)}</li>`).join('')}</ul>` : ''}
          <div class="row"><a class="btn" href="${c.back}">${esc(c.backLabel || 'Back to the path')}</a><button class="btn primary" id="again">Try again</button></div>
        </section>`;
      this.root.querySelector('#again').onclick = () => this.startWith(c.build, c);
      return;
    }
    this.root.innerHTML = `
      <section class="card hero">
        <h1>${this.score} / ${this.qs.length}</h1>
        <p class="lead">${this.score >= 9 ? 'Excellent work.' : this.score >= 7 ? 'Solid session.' : 'Good practice: the misses are exactly what makes this stick.'} Streak: <b>${s.streak.count} day${s.streak.count === 1 ? '' : 's'}</b> · ${s.xp} XP</p>
        ${this.misses.length ? `<h3>Coming back for review</h3><ul class="misslist">${this.misses.map((m) => `<li><b>${esc(m.q.options.find((o) => o.key === m.q.answer)?.label || m.q.answer)}</b> — you picked ${esc(m.q.options.find((o) => o.key === m.picked)?.label || m.picked)}</li>`).join('')}</ul><p class="muted">These return tomorrow, then at growing intervals once you get them right.</p>` : '<p>No misses today.</p>'}
        <div class="row"><a class="btn" href="#/progress">See my progress</a><button class="btn primary" id="again">Another 10</button></div>
      </section>`;
    this.root.querySelector('#again').onclick = () => this.start();
  }

  key(e) {
    if (!this.q || !this.root.isConnected) return;
    const ring = { 1: 0, 2: 1, 3: 2, ' ': 2, 4: 3 }[e.key];
    if (ring != null && !this.answered) {
      e.preventDefault();
      const list = this.q.type === 'grid' ? this.q.tiles.map((t) => t.key) : this.q.options.map((o) => o.key);
      const k = list[ring]; if (k) this.answer(k);
    } else if ((ring != null || e.key === 'Enter' || e.key === 'ArrowRight') && this.answered) { e.preventDefault(); this.next(); }
    else if ((e.key === 'f' || e.key === 'F') && this.monitor) this.monitor.freeze();
  }
}
