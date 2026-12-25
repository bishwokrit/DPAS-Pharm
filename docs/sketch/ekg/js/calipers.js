// Graded caliper practice: measure PR, QRS, QT or R–R on a paper strip with two draggable
// calipers, then see your lines next to the true ones. The "true" interval is measured blind
// from the waveform itself (the same code that verifies every simulated rhythm), and the strip
// is only used when that measurement agrees with what the simulator was told to draw.
import { simSource, byId } from './sources.js';
import { measure } from './measure.js';
import { fitCanvas, drawTrace, PAPER } from './trace.js';
import * as store from './store.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export const CAL_KINDS = {
  pr: {
    name: 'PR interval', tol: 20,
    pool: ['nsr', 'sinus_brady', 'avb1', 'avb1', 'mobitz1', 'hyperk', 'wpw'],
    ask: 'Measure the PR interval of the marked beat.',
    how: 'From the very start of the P wave to the very start of the QRS (the first deflection, Q or R), not to the R peak. Use the lead where the P wave starts earliest and the QRS starts earliest; on simultaneous leads the vertical lines line up.',
    normal: 'Normal 120–200 ms. Over 200 ms is first-degree AV block; under 120 ms with a slurred upstroke suggests pre-excitation.',
  },
  qrs: {
    name: 'QRS duration', tol: 20,
    pool: ['nsr', 'sinus_brady', 'aivr', 'idioventricular', 'hyperk', 'pvc', 'avb3', 'mobitz2', 'wpw'],
    ask: 'Measure the QRS duration of the marked beat.',
    how: 'From the first deflection of the QRS to the J point, where the QRS ends and the ST segment begins. Measure in the lead where it is widest: part of the QRS can run along the baseline in one lead and show in another.',
    normal: 'Under 110 ms is narrow; 110–119 ms is an incomplete or nonspecific delay; 120 ms or more is wide (bundle branch block, ventricular origin, pacing, hyperkalemia, drugs).',
  },
  qt: {
    name: 'QT interval', tol: 40,
    pool: ['nsr', 'sinus_brady', 'long_qt', 'long_qt', 'hyperk', 'avb1'],
    ask: 'Measure the QT interval of the marked beat.',
    how: 'From the start of the QRS to the end of the T wave, where the T returns to baseline. On a gentle T wave, draw a tangent along the steepest part of the down-slope and use where it meets the baseline. Leave out any U wave. Lead II or V5 is usual.',
    normal: 'Correct for rate (QTc). Bazett: QT ÷ √(R–R in seconds). Prolonged at 450 ms or more in men and 460 ms or more in women; over 500 ms is high risk for torsades.',
  },
  rr: {
    name: 'R–R interval', tol: 20,
    pool: ['nsr', 'sinus_brady', 'sinus_tach', 'afib', 'aflutter_41', 'avb3', 'junctional', 'accel_junctional', 'sinus_arrhythmia'],
    ask: 'Measure the R–R interval from the marked beat to the next one.',
    how: 'Put both calipers on the same point of two neighbouring QRS complexes (the R peak, or the start of each QRS). Rate = 60 000 ÷ R–R in ms, or 1500 ÷ the number of small boxes.',
    normal: 'An R–R of 600–1000 ms is a rate of 60–100/min. In an irregular rhythm a single R–R gives only that beat\'s rate: count complexes over 6 s and multiply by 10 for the average.',
  },
};

const LEADS = ['II', 'V1', 'V5'];
const SECS = 4;          // seconds shown
const ROW_MM = 15;       // height of each lead row (mm)
const TOP = 34;          // px band above the strip for the caliper handles and readout

// Build one question: a strip plus the target beat and the true interval (from measure()).
export function makeCaliperQ(kind, tries = 0) {
  const K = CAL_KINDS[kind];
  const id = pick(K.pool);
  const src = simSource(id, 1 + Math.floor(Math.random() * 1e6), 14);
  const m = measure(src.leads, src.fs);
  const evq = src.events.filter((e) => e.kind === 'QRS').sort((a, b) => a.t - b.t);
  const near = (t) => m.qrs.reduce((best, q) => (Math.abs(q.on - t) < Math.abs((best?.on ?? 1e9) - t) ? q : best), null);
  const cands = [];
  for (let i = 0; i < evq.length - 1; i++) {
    const e = evq[i], nx = evq[i + 1];
    if (e.t < 1.6 || e.t > src.duration - 3.5) continue;
    const q = near(e.t); if (!q || Math.abs(q.on - e.t) > 0.03) continue;
    if (id === 'pvc' && kind === 'qrs' && e.origin !== 'ventricular') continue;
    let a, b;
    if (kind === 'pr') {
      if (!e.pr || q.pr == null || Math.abs(q.pr - e.pr) > 0.03) continue;
      a = q.pOn; b = q.on;
    } else if (kind === 'qrs') {
      if (Math.abs(q.dur - e.dur) > 0.03) continue;
      a = q.on; b = q.off;
    } else if (kind === 'qt') {
      if (q.qt == null || Math.abs(q.qt - e.qt) > 0.04 || nx.t - e.t < e.qt + 0.15) continue;
      a = q.on; b = q.tEnd;
    } else {
      const q2 = near(nx.t); if (!q2 || Math.abs(q2.on - nx.t) > 0.03 || nx.t - e.t > SECS - 1.2) continue;
      // R peak to R peak when both complexes have the same shape; otherwise onset to onset
      a = q.on; b = q2.on;
    }
    cands.push({ e, nx, q, a, b, rrPrev: (() => { const p = evq[i - 1]; return p ? e.t - p.t : null; })() });
  }
  if (!cands.length) return tries < 10 ? makeCaliperQ(kind, tries + 1) : makeCaliperQ('rr', tries + 1);
  const c = pick(cands);
  // window: target sits about a third of the way in
  const t0 = Math.max(0, Math.min(src.duration - SECS, c.a - (kind === 'rr' ? 0.7 : 1.3)));
  return { kind, id, name: byId[id].name, src, t0, t1: t0 + SECS, a: c.a, b: c.b, truth: Math.round((c.b - c.a) * 1000), beatT: c.e.t, rr: c.nx.t - c.e.t, rrPrev: c.rrPrev };
}

export class CaliperPage {
  constructor(main, kind) {
    this.main = main;
    this.mode = CAL_KINDS[kind] ? kind : 'mixed';
    this.n = 0; this.hit = 0; this.err = 0;
    main.innerHTML = `
      <section class="cal-page">
        <div class="page-head">
          <p class="eyebrow">Caliper practice</p>
          <h1>Measure it yourself, then see how close you were</h1>
          <p class="lead">Drag the two blue calipers onto the strip (or click to drop the nearer one). The answer is measured from the waveform by the same code that checks every simulated rhythm, so it is the true value to the millisecond. Within half a small box (20 ms; 40 ms for QT) counts as right.</p>
        </div>
        <div class="chips" id="calkinds">${['mixed', ...Object.keys(CAL_KINDS)].map((k) => `<button class="chip${k === this.mode ? ' on' : ''}" data-k="${k}">${k === 'mixed' ? 'Mixed' : CAL_KINDS[k].name}</button>`).join('')}</div>
        <div class="panel cal-card">
          <p class="eyebrow" id="calrx"></p>
          <h2 id="calask"></h2>
          <div class="cal-paper"><canvas id="calcv" tabindex="0" aria-label="ECG strip with two calipers. Arrow keys move the active caliper; Tab switches between them."></canvas></div>
          <div class="cal-bar">
            <span class="cal-read" id="calread">Place both calipers</span>
            <span class="sp"></span>
            <span class="muted small">Keys: ← → or 1 4 move 4 ms (Shift: 40 ms) · Space switch caliper · Enter or 2 check / next · ? all keys</span>
            <button class="btn" id="calclear">Clear</button>
            <button class="btn primary" id="calgo" disabled>Check</button>
          </div>
          <div class="feedback" id="calfb" aria-live="polite" hidden></div>
          <p class="muted small" id="calscore"></p>
        </div>
        <details class="panel cal-method"><summary>How to measure each interval</summary>
          ${Object.values(CAL_KINDS).map((k) => `<h3>${k.name}</h3><p>${esc(k.how)}</p><p class="muted">${esc(k.normal)}</p>`).join('')}
          <p class="muted small">Paper: 25 mm/s, so a small box is 40 ms and a big box 200 ms. A lead drawn at half size is marked ×½ (amplitude only; time is unchanged).</p>
        </details>
      </section>`;
    this.$ = (s) => main.querySelector(s);
    this.cv = this.$('#calcv');
    this.$('#calkinds').onclick = (ev) => {
      const b = ev.target.closest('[data-k]'); if (!b) return;
      this.mode = b.dataset.k;
      this.$('#calkinds').querySelectorAll('.chip').forEach((x) => x.classList.toggle('on', x === b));
      history.replaceState(null, '', `#/calipers${this.mode === 'mixed' ? '' : `/${this.mode}`}`);
      this.next();
    };
    this.$('#calclear').onclick = () => { if (this.done) return; this.c = [null, null]; this.draw(); this.read(); };
    this.$('#calgo').onclick = () => (this.done ? this.next() : this.check());
    this.bindPointer();
    this.onResize = () => this.draw(); window.addEventListener('resize', this.onResize);
    this.next();
  }
  stop() { window.removeEventListener('resize', this.onResize); }

  next() {
    const kind = this.mode === 'mixed' ? pick(Object.keys(CAL_KINDS)) : this.mode;
    this.q = makeCaliperQ(kind);
    this.c = [null, null]; this.active = 0; this.done = false; this.t0 = performance.now();
    const K = CAL_KINDS[this.q.kind];
    this.$('#calrx').textContent = `${K.name} · ${this.q.name}`;
    this.$('#calask').textContent = K.ask;
    this.$('#calfb').hidden = true;
    this.$('#calgo').textContent = 'Check';
    this.draw(); this.read();
  }

  // geometry
  geo() {
    const { w } = fitCanvas(this.cv);
    const pxs = w / SECS, mm = pxs / 25;
    const h = Math.round(TOP + LEADS.length * ROW_MM * mm + 4);
    this.cv.style.height = `${h}px`;
    return { w, h, pxs, mm };
  }
  x2t(x) { return this.q.t0 + x / this.g.pxs; }
  t2x(t) { return (t - this.q.t0) * this.g.pxs; }

  draw() {
    if (!this.q) return;
    this.g = this.geo();
    const f = fitCanvas(this.cv), ctx = f.ctx, { w, mm } = this.g;
    ctx.fillStyle = PAPER.bg; ctx.fillRect(0, 0, f.w, f.h);
    const { src, t0, t1 } = this.q;
    LEADS.forEach((L, r) => {
      const y = TOP + r * ROW_MM * mm, hh = ROW_MM * mm, arr = src.leads[L];
      let lo = 0, hi = 0;
      for (let i = Math.floor(t0 * src.fs); i < Math.min(arr.length, t1 * src.fs); i++) { lo = Math.min(lo, arr[i]); hi = Math.max(hi, arr[i]); }
      const gain = (hi - lo) * 10 > ROW_MM - 1 ? 0.5 : 1;
      const pad = 1.5 * mm, mv = mm * 10 * gain;
      const base = Math.min(0.85, Math.max(0.15, (pad + hi * mv + (hh - 2 * pad - (hi - lo) * mv) / 2) / hh));
      drawTrace(ctx, { x: 0, y, w, h: hh }, arr, src.fs, t0, t1, { gain, base, label: gain === 1 ? L : `${L} ×½` });
    });
    // target beat marker
    const tx = this.t2x(this.q.kind === 'pr' ? this.q.a + 0.04 : this.q.beatT + 0.03);
    ctx.fillStyle = PAPER.mark;
    ctx.font = '600 12px Inter, system-ui, sans-serif';
    ctx.beginPath(); ctx.moveTo(tx - 6, TOP - 12); ctx.lineTo(tx + 6, TOP - 12); ctx.lineTo(tx, TOP - 4); ctx.fill();
    ctx.textAlign = tx > w - 120 ? 'right' : 'left';
    ctx.fillText(this.q.kind === 'rr' ? 'this beat → next' : 'this beat', tx + (tx > w - 120 ? -10 : 10), TOP - 5);
    ctx.textAlign = 'left';
    // true lines (after checking)
    if (this.done) {
      ctx.save(); ctx.setLineDash([6, 4]); ctx.lineWidth = 2; ctx.strokeStyle = PAPER.mark;
      for (const t of [this.q.a, this.q.b]) { const x = Math.round(this.t2x(t)) + 0.5; ctx.beginPath(); ctx.moveTo(x, TOP - 2); ctx.lineTo(x, f.h); ctx.stroke(); }
      ctx.restore();
    }
    // calipers
    const col = PAPER.caliper;
    this.c.forEach((t, i) => {
      if (t == null) return;
      const x = Math.round(this.t2x(t)) + 0.5;
      ctx.strokeStyle = col; ctx.lineWidth = i === this.active && !this.done ? 2 : 1.4;
      ctx.beginPath(); ctx.moveTo(x, 14); ctx.lineTo(x, f.h); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 7, 4); ctx.lineTo(x + 7, 4); ctx.lineTo(x, 15); ctx.fill();
    });
    if (this.c[0] != null && this.c[1] != null) {
      const [xa, xb] = this.c.map((t) => this.t2x(t)).sort((p, q) => p - q);
      ctx.strokeStyle = col; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(xa, 22); ctx.lineTo(xb, 22); ctx.stroke();
    }
  }

  ms() { return this.c[0] == null || this.c[1] == null ? null : Math.round(Math.abs(this.c[1] - this.c[0]) * 1000); }
  read() {
    const d = this.ms();
    this.$('#calread').innerHTML = d == null ? 'Place both calipers' : `<b>${d} ms</b> · ${(d / 40).toFixed(1)} small boxes${this.q.kind === 'rr' ? ` · ${Math.round(60000 / d)} /min` : ''}`;
    this.$('#calgo').disabled = !this.done && d == null;
  }

  bindPointer() {
    let drag = -1;
    const xOf = (ev) => ev.clientX - this.cv.getBoundingClientRect().left;
    this.cv.addEventListener('pointerdown', (ev) => {
      if (this.done) return;
      const x = xOf(ev);
      // grab a caliper within 12 px; otherwise drop the empty one, or the nearer one
      let i = this.c.findIndex((t) => t != null && Math.abs(this.t2x(t) - x) < 12);
      if (i < 0) i = this.c[0] == null ? 0 : this.c[1] == null ? 1 : (Math.abs(this.t2x(this.c[0]) - x) < Math.abs(this.t2x(this.c[1]) - x) ? 0 : 1);
      this.c[i] = this.x2t(x); this.active = i; drag = i;
      this.cv.setPointerCapture(ev.pointerId); this.draw(); this.read();
      ev.preventDefault();
    });
    this.cv.addEventListener('pointermove', (ev) => {
      if (drag < 0) return;
      this.c[drag] = Math.max(this.q.t0, Math.min(this.q.t1, this.x2t(xOf(ev)))); this.draw(); this.read();
    });
    const up = () => { drag = -1; };
    this.cv.addEventListener('pointerup', up); this.cv.addEventListener('pointercancel', up);
  }

  key(ev) {
    if (ev.target.closest?.('input, select, textarea')) return;
    if (ev.key === 'Enter' || (this.done && ev.key === 'n')) {
      if (this.done) this.next(); else if (this.ms() != null) this.check();
      ev.preventDefault(); return;
    }
    if (ev.key === '2') { ev.preventDefault(); if (this.done) this.next(); else if (this.ms() != null) this.check(); return; }
    if (this.done) return;
    if (ev.key === ' ' || (ev.key === 'Tab' && document.activeElement === this.cv)) { this.active = 1 - this.active; this.draw(); ev.preventDefault(); return; }
    if (ev.key === '1' || ev.key === '4') { const orig = ev; ev = { key: orig.key === '1' ? 'ArrowLeft' : 'ArrowRight', shiftKey: false, preventDefault: () => orig.preventDefault() }; }
    else if (document.activeElement !== this.cv) return;
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
      const i = this.active;
      if (this.c[i] == null) this.c[i] = this.q.t0 + (i ? 0.6 : 0.4) * SECS;
      this.c[i] += (ev.key === 'ArrowLeft' ? -1 : 1) * (ev.shiftKey ? 0.04 : 0.004);
      this.c[i] = Math.max(this.q.t0, Math.min(this.q.t1, this.c[i]));
      this.draw(); this.read(); ev.preventDefault();
    }
  }

  check() {
    const d = this.ms(); if (d == null) return;
    const q = this.q, K = CAL_KINDS[q.kind];
    const [ua, ub] = [...this.c].sort((a, b) => a - b);
    const err = d - q.truth, ok = Math.abs(err) <= K.tol;
    // for R–R any matching point on both beats is fine: grade the distance only
    const sErr = Math.round((ua - q.a) * 1000), eErr = Math.round((ub - q.b) * 1000);
    this.done = true; this.n++; if (ok) this.hit++; this.err += Math.abs(err);
    store.record({ qtype: 'caliper', item: `cal:${q.kind}`, correct: ok, picked: `${d} ms`, answer: `${q.truth} ms`, ms: Math.round(performance.now() - this.t0), source: 'sim', rhythm: q.id });
    const side = (e, what) => (Math.abs(e) <= 12 ? `your ${what} was spot on` : `your ${what} was ${Math.abs(e)} ms ${e < 0 ? 'early' : 'late'}`);
    let extra = '';
    if (q.kind === 'qt') {
      const rr = q.rrPrev || q.rr, qtc = Math.round(q.truth / Math.sqrt(rr));
      extra = `<p>With the preceding R–R of ${Math.round(rr * 1000)} ms, QTc (Bazett) = ${q.truth} ÷ √${rr.toFixed(2)} = <b>${qtc} ms</b>${qtc >= 500 ? ' (over 500: high risk)' : qtc >= 460 ? ' (prolonged)' : qtc >= 450 ? ' (prolonged in a man)' : ' (normal)'}.</p>`;
    }
    if (q.kind === 'rr') extra = `<p>Rate for this beat: 60 000 ÷ ${q.truth} = <b>${Math.round(60000 / q.truth)} /min</b>.</p>`;
    const fb = this.$('#calfb');
    fb.hidden = false; fb.className = `feedback${ok ? ' ok' : ''}`;
    fb.innerHTML = `<p><b>${ok ? 'Within tolerance.' : 'Not quite.'}</b> You measured <b>${d} ms</b>; the true ${K.name} is <b>${q.truth} ms</b> (off by ${Math.abs(err)} ms; tolerance ±${K.tol} ms). The dashed orange lines show where it really starts and ends.</p>
      ${q.kind === 'rr' ? '' : `<p class="muted">${side(sErr, 'start')}, and ${side(eErr, 'end')}.</p>`}
      ${extra}<p class="muted small">${esc(K.how)} ${esc(K.normal)}</p>`;
    this.$('#calgo').textContent = 'Next strip ›'; this.$('#calgo').disabled = false;
    this.$('#calscore').textContent = `This session: ${this.hit} of ${this.n} within tolerance · average error ${Math.round(this.err / this.n)} ms`;
    this.draw();
  }
}
