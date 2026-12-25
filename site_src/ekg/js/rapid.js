// Rapid-fire flashcards: a 5-second strip, four names, pick fast. No feedback until the end,
// then a review of every card with the strip, your answer and the right one.
import { RHYTHMS, byId } from './sources.js';
import { qIdentify, nameOf } from './game.js';
import { UNITS } from './path.js';
import { fitCanvas, drawTrace } from './trace.js';
import { pickWindow } from './compare.js';
import * as store from './store.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SECS = 5;

function stripOf(src) {
  const lead = src.leads.II ? 'II' : src.leads.MLII ? 'MLII' : src.leadNames[0];
  return { arr: src.leads[lead], fs: src.fs, t0: src.kind === 'sim' ? (src._t0 ??= Math.max(src.loopStart || 0, pickWindow(src) + 0.5)) : 0, lead };
}
export function drawStrip(cv, src, ratio = 0.24) {
  let f = fitCanvas(cv); cv.style.height = `${Math.round(f.w * ratio)}px`; f = fitCanvas(cv);
  const { arr, fs, t0, lead } = stripOf(src);
  let lo = 0, hi = 0; for (let i = Math.floor(t0 * fs); i < Math.min(arr.length, (t0 + SECS) * fs); i++) { lo = Math.min(lo, arr[i]); hi = Math.max(hi, arr[i]); }
  const mv = (f.w / SECS / 25) * 10, pad = 10;
  const gain = (hi - lo) * mv > f.h - 2 * pad ? 0.5 : 1;
  const base = Math.min(0.85, Math.max(0.15, (pad + hi * mv * gain + (f.h - 2 * pad - (hi - lo) * mv * gain) / 2) / f.h));
    drawTrace(f.ctx, { x: 0, y: 0, w: f.w, h: f.h }, arr, fs, t0, t0 + SECS, { base, gain, label: gain === 1 ? lead : `${lead} ×½` });
}

export class RapidPage {
  constructor(main) {
    this.main = main;
    this.opts = { n: 20, timer: 8, scope: 'all' };
    this.setup();
  }
  stop() { this.dead = true; clearInterval(this.tick); }

  setup() {
    clearInterval(this.tick); this.cards = null;
    const o = this.opts;
    const chip = (k, v, l) => `<button class="chip${o[k] === v ? ' on' : ''}" data-k="${k}" data-v="${v}">${l}</button>`;
    this.main.innerHTML = `
      <section class="card hero rapid-setup">
        <p class="eyebrow">Rapid fire</p>
        <h1>Name it in seconds</h1>
        <p class="lead">Five-second strips, one after another. No feedback until the end, like the pace of a real shift; then every card is reviewed with the strip in front of you.</p>
        <div class="rf-row"><span>Cards</span>${chip('n', 10, '10')}${chip('n', 20, '20')}${chip('n', 40, '40')}</div>
        <div class="rf-row"><span>Time per card</span>${chip('timer', 0, 'No limit')}${chip('timer', 8, '8 s')}${chip('timer', 5, '5 s')}</div>
        <div class="rf-row"><span>Rhythms</span>${chip('scope', 'all', 'Everything')}${UNITS.filter((u) => u.quiz.some((k) => byId[k])).map((u) => chip('scope', u.id, u.name)).join('')}</div>
        <button class="btn primary big" id="go">Start</button>
        <p class="muted small">Keys: 1 2 3 4 to answer (Space also picks 3) · → or swipe left to skip</p>
      </section>`;
    this.main.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { const v = b.dataset.v; this.opts[b.dataset.k] = /^\d+$/.test(v) ? +v : v; this.setup(); }; });
    this.main.querySelector('#go').onclick = () => this.start();
  }

  async start() {
    const o = this.opts;
    const keys = o.scope === 'all' ? RHYTHMS.map((r) => r.id) : UNITS.find((u) => u.id === o.scope).quiz.filter((k) => byId[k]);
    this.main.innerHTML = '<section class="card"><p>Shuffling strips…</p></section>';
    const list = []; while (list.length < o.n) list.push(...[...keys].sort(() => Math.random() - 0.5));
    this.cards = [];
    for (const k of list.slice(0, o.n)) { const q = await qIdentify(k, Math.random() < 0.25); if (q) this.cards.push({ q, picked: null, ms: null }); }
    if (this.dead) return;
    this.i = 0;
    this.main.innerHTML = `
      <section class="card rapid">
        <div class="rf-top"><span id="rfn"></span><span class="sp"></span><span id="rft"></span></div>
        <div class="rf-timer"><i id="rfbar"></i></div>
        <canvas id="rfcv" aria-label="Five-second rhythm strip"></canvas>
        <div class="opts" id="rfopts"></div>
        <p class="muted small rf-hint">1–4 to answer · → or swipe left to skip</p>
      </section>`;
    const cv = this.main.querySelector('#rfcv');
    let x0 = null;
    cv.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    cv.addEventListener('pointerup', (e) => { if (x0 != null && x0 - e.clientX > 60) this.answer(null); x0 = null; });
    this.show();
  }

  show() {
    const c = this.cards[this.i];
    this.main.querySelector('#rfn').textContent = `${this.i + 1} / ${this.cards.length}`;
    this.main.querySelector('#rfopts').innerHTML = c.q.options.map((o, j) => `<button class="opt" data-k="${esc(o.key)}"><span class="kbd">${j + 1}</span>${esc(o.label)}</button>`).join('');
    this.main.querySelectorAll('#rfopts .opt').forEach((b) => { b.onclick = () => this.answer(b.dataset.k); });
    drawStrip(this.main.querySelector('#rfcv'), c.q.src);
    this.t0 = performance.now();
    clearInterval(this.tick);
    const bar = this.main.querySelector('#rfbar'), tl = this.main.querySelector('#rft');
    const T = this.opts.timer;
    bar.style.width = T ? '100%' : '0';
    tl.textContent = T ? `${T} s` : '';
    if (T) this.tick = setInterval(() => {
      const left = T - (performance.now() - this.t0) / 1000;
      bar.style.width = `${Math.max(0, 100 * left / T)}%`; tl.textContent = `${Math.max(0, Math.ceil(left))} s`;
      if (left <= 0) this.answer(null);
    }, 100);
  }

  answer(k) {
    if (!this.cards || this.i >= this.cards.length) return;
    clearInterval(this.tick);
    const c = this.cards[this.i];
    c.picked = k; c.ms = Math.round(performance.now() - this.t0);
    const ok = k === c.q.answer;
    store.record({ qtype: 'rapid', item: `rx:${c.q.answer}`, correct: ok, picked: k || '(no answer)', answer: c.q.answer, ms: c.ms, source: c.q.src.kind, rec: c.q.src.id });
    this.i++;
    if (this.i < this.cards.length) this.show(); else this.results();
  }

  key(e) {
    if (!this.cards || this.i >= this.cards.length) {
      if ((e.key === 'Enter' || e.key === ' ') && (this.main.querySelector('#go') || this.main.querySelector('#again'))) { e.preventDefault(); this.start(); }
      return;
    }
    const map = { 1: 0, 2: 1, 3: 2, 4: 3, ' ': 2 };
    if (e.key in map) { e.preventDefault(); const o = this.cards[this.i].q.options[map[e.key]]; if (o) this.answer(o.key); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); this.answer(null); }
  }

  results() {
    const cs = this.cards, right = cs.filter((c) => c.picked === c.q.answer).length;
    const answered = cs.filter((c) => c.picked);
    const avg = answered.length ? answered.reduce((a, c) => a + c.ms, 0) / answered.length / 1000 : 0;
    store.finishSession(right, cs.length);
    this.main.innerHTML = `
      <section class="card hero">
        <p class="eyebrow">Rapid fire</p>
        <h1>${right} / ${cs.length}</h1>
        <p class="lead">Average ${avg.toFixed(1)} s per answer${cs.length - answered.length ? ` · ${cs.length - answered.length} skipped or timed out` : ''}. Misses go into your review queue.</p>
        <div class="row"><button class="btn" id="setup">Change settings</button><button class="btn primary" id="again">Again</button></div>
      </section>
      <section class="rf-review">
        ${[['Missed', cs.filter((c) => c.picked !== c.q.answer)], ['Right', cs.filter((c) => c.picked === c.q.answer)]].map(([h, list]) => (list.length ? `<h3>${h} (${list.length})</h3>` : '') + list.map((c) => { const j = cs.indexOf(c), ok = c.picked === c.q.answer; return `<div class="panel rf-card ${ok ? 'ok' : 'miss'}">
          <div class="rf-card-h"><b>${j + 1}. ${esc(nameOf(c.q.answer))}</b><span class="sp"></span>${ok ? '<span class="pill ok">Right</span>' : `<span class="pill">You: ${esc(c.picked ? nameOf(c.picked) : 'no answer')}</span>`}<span class="muted small">${c.picked ? (c.ms / 1000).toFixed(1) + ' s' : ''}</span></div>
          <canvas data-j="${j}"></canvas>
          <p class="credit">${c.q.src.kind === 'real' ? `Real recording: ${esc(c.q.src.meta.record)} (${esc(c.q.src.source.licence)})` : 'Simulated strip'}</p></div>`; }).join('')).join('')}
      </section>`;
    this.main.querySelector('#again').onclick = () => this.start();
    this.main.querySelector('#setup').onclick = () => this.setup();
    // misses first in view: draw every strip
    this.main.querySelectorAll('.rf-review canvas').forEach((cv) => drawStrip(cv, cs[+cv.dataset.j].q.src, 0.24));
  }
}
