// "What bends the strip": drag potassium or a drug's effect and the beat, the strip and the 3D heart all change together; and a QTc
// calculator that draws the numbers typed in. The shapes and the arithmetic live in js/effects-model.js.
import { TOOLS, shapeOf, effectSource, bazett, fridericia, limit, judge, which } from './effects-model.js';
import { Heart3D, LOOK } from './heart3d.js';
import { drawTrace, fitCanvas, PAPER } from './trace.js';
import { FS } from './engine.js';
import { setHash, hashQuery } from './share.js';
import { reducedMotion as still } from './prefs.js';

const CH = [['potassium', 'Potassium', ''], ['drugs', 'Drugs', ''], ['qtc', 'QTc calculator', '']];
const ms = (x) => Math.round(x * 1000), DRUG = ['node', 'dig', 'qt', 'tca'];
const LIMITS = [['Normal', 'men under 450 ms, women under 460 ms'], ['Prolonged', '450 or more in men, 460 or more in women'], ['High torsades risk', 'over 500 ms'], ['Short', 'under 340 to 360 ms']];

export class EffectsPage {
  constructor(main, id = 'potassium', sub) {
    this.ch = CH.some((c) => c[0] === id) ? id : 'potassium'; this.tool = this.ch === 'drugs' ? (DRUG.includes(sub) ? sub : 'node') : 'k'; this.on = true;
    main.innerHTML = `<section class="re fx${this.ch === 'drugs' ? ' fx-d' : ''}"><header class="re-head"><h1>${this.ch === 'qtc' ? 'Is this QT too long?' : this.ch === 'drugs' ? 'What a drug does to the strip' : 'What potassium does to the strip'}</h1>
      <nav class="re-ch" aria-label="Tools">${CH.map(([k, n], i) => `<a href="#/effects${i ? `/${k}` : ''}" ${k === this.ch ? 'class="on" aria-current="page"' : ''}><b>${n}</b></a>`).join('')}</nav></header><div class="re-body"></div></section>`;
    this.root = main.querySelector('.re-body'); if (location.hostname === 'localhost') window.__fx = this; this.ch === 'qtc' ? this.calculator() : this.slider();
  }
  $(q) { return this.root.querySelector(q); }

  // ---- one slider, one beat, one heart, one strip
  slider() {
    const T = this.T = TOOLS[this.tool], drugs = this.ch === 'drugs';
    this.root.innerHTML = `${drugs ? `<nav class="fx-pick" aria-label="Drug">${DRUG.map((k) => `<a class="chip${k === this.tool ? ' on' : ''}" ${k === this.tool ? 'aria-current="page"' : ''} href="#/effects/drugs/${k}">${TOOLS[k].name}</a>`).join('')}<span class="muted">Adenosine:</span><a class="chip" href="#/reentry?step=5">stops AVNRT</a><a class="chip" href="#/reentry/flutter?step=5">only unmasks flutter</a></nav>` : ''}
      <div class="re-tell"><div class="re-say"><div aria-live="polite"><h2 id="fxh"></h2><p id="fxp"></p><p class="fx-do" id="fxd"></p></div>
          <div class="fx-slide"><input type="range" id="fxr" min="0" max="1000" aria-label="${T.label}"><div class="fx-stops${drugs ? ' two' : ''}">${T.stops.map((s, i) => `<button data-i="${i}" style="left:${(100 * (s[0] - T.min)) / (T.max - T.min)}%">${s[1]}</button>`).join('')}</div></div></div>
        <div class="re-need fx-num"><h3>On this strip</h3><dl>${['Rate', 'PR', 'QRS', 'QT', 'QTc'].map((n) => `<div><dt>${n}${n === 'QTc' ? ' <small>Fridericia</small>' : ''}</dt><dd id="fx${n}"></dd></div>`).join('')}</dl></div></div>
      <div class="re-stage"><div class="fx-paper"><canvas id="fxbeat" role="img" aria-label="One beat in leads ${T.leads.join(' and ')}. The gray line is the normal beat, the black line is the beat now."></canvas></div>
        <div class="holo"><div class="holo-bar"><span class="re-cap">The same beat in the heart</span></div><div class="heart-host" id="fxheart"></div></div></div>
      <div class="re-strip"><canvas id="fxstrip" role="img" aria-label="Rhythm strip, lead II"></canvas></div>
      <p class="small muted re-src">${drugs ? 'One typical pattern, drawn to teach the shape. How far a real patient’s strip moves depends on the drug, the dose and the patient.' : 'The strip cannot tell you the potassium level. An ECG can look near-normal even when the level is dangerous, so send the blood test.'} <a href="#/sheets/lytes">Electrolytes, drugs and the QT sheet</a> · <a href="#/practice/effects">Test yourself</a></p>`;
    const at = parseFloat(hashQuery().get('at')); this.x = Number.isFinite(at) ? Math.max(T.min, Math.min(T.max, at)) : T.start; this.base = effectSource(shapeOf(this.tool, 0), 4); this.normal = shapeOf(this.tool, 0); this.phase = 0; this.playing = !still();
    this.heart = new Heart3D(this.$('#fxheart'), { ...LOOK, view: 'cut', labels: 'wiring', sway: false });
    this.heart.ready.then(() => { if (this.on) this.set(this.x); });
    const r = this.$('#fxr'); r.oninput = () => { this.glide = null; this.set(T.min + (r.value / 1000) * (T.max - T.min)); };
    this.root.querySelector('.fx-stops').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; this.glide = T.stops[b.dataset.i][0]; if (still()) { this.set(this.glide); this.glide = null; } };
    this.set(this.x); this.rs = () => this.draw(); window.addEventListener('resize', this.rs); this.loop();
  }
  set(x) { if (!this.on) return;
    const T = this.T; this.x = x; this.s = shapeOf(this.tool, x); this.src = effectSource(this.s, 9);
    const r = this.$('#fxr'), v = Math.round((1000 * (x - T.min)) / (T.max - T.min)); if (+r.value !== v) r.value = v; r.style.setProperty('--at', `${v / 10}%`);
    let i = 0; T.stops.forEach((s, k) => { if (Math.abs(s[0] - x) < Math.abs(T.stops[i][0] - x) - 1e-9) i = k; });
    if (i !== this.i) { this.i = i; const s = T.stops[i]; r.setAttribute('aria-valuetext', s[1]); this.$('#fxh').textContent = s[2]; this.$('#fxp').textContent = s[3]; this.$('#fxd').innerHTML = s[4] ? `<b>${this.tool === 'k' || /bicarbonate/.test(s[4]) ? 'Treat' : 'Know'}</b> ${s[4]}` : ''; this.root.querySelectorAll('.fx-stops button').forEach((b, k) => b.classList.toggle('on', k === i)); }
    const s = this.s, n = this.normal, num = (id, now, was, unit = '') => { const e = this.$(`#fx${id}`), off = now == null || Math.abs(now - was) >= (id === 'Rate' ? 2 : 8); e.className = off ? 'off' : ''; e.innerHTML = now == null ? '<span class="none">can’t measure</span>' : `${now}<small>${unit}</small>`; };
    num('Rate', Math.round(60 / s.rr), Math.round(60 / n.rr), '/min'); num('PR', s.pr ? ms(s.pr) : null, ms(n.pr), ' ms'); num('QRS', ms(s.dur), ms(n.dur), ' ms'); num('QT', s.qt ? ms(s.qt) : null, ms(n.qt), ' ms'); num('QTc', s.qt ? Math.round(fridericia(ms(s.qt), 60 / s.rr)) : null, Math.round(fridericia(ms(n.qt), 60 / n.rr)), ' ms');
    if (this.$('#fxPR .none')) this.$('#fxPR').innerHTML = '<span class="none">no P wave</span>';
    setHash(`#/effects${this.ch === 'drugs' ? `/drugs/${this.tool}` : ''}${Math.abs(x - T.start) > 0.02 ? `?at=${+x.toFixed(2)}` : ''}`);
    if (this.heart.meta || this.heart.loops) this.heart.setSource(this.src); this.draw();
  }
  time() { return this.src.q0 + this.phase * this.s.rr; }
  draw() { if (!this.src) return; this.beat(); this.strip(); if (this.heart.src) this.heart.update(this.time()); }
  beat() { // the beat now over the normal beat, both lined up on the start of the QRS
    const { ctx: c, w, h } = fitCanvas(this.$('#fxbeat')), L = this.T.leads, a = -0.36, b = 0.70, half = w / 2, s = this.s, n = this.normal, by = 0.56, gain = this.T.gain;
    const u = (this.phase * s.rr + 0.36) % s.rr - 0.36, k = Math.round(1 + (this.phase * s.rr - u) / s.rr);
    L.forEach((lead, i) => {
      const bx = { x: i * half, y: 0, w: half, h }, px = half / (b - a), X = (t) => i * half + (t - a) * px, q0 = this.base.q0 + this.base.rr, q1 = this.src.q0 + s.rr, sv = this.base.leads[lead], now = this.src.leads[lead];
      drawTrace(c, bx, sv, FS, q0 + a, q0 + b, { base: by, gain, lineWidth: 3.2, color: 'rgba(92, 112, 150, .42)' });
      drawTrace(c, bx, now, FS, q1 + a, q1 + b, { base: by, gain, lineWidth: 2.3, grid: false });
      c.font = '600 14px Inter, system-ui, sans-serif'; c.textAlign = 'left'; c.fillStyle = 'rgba(255, 250, 243, .92)'; c.fillRect(i * half + 8, 8, c.measureText(`Lead ${lead}`).width + 10, 22); c.fillStyle = PAPER.label; c.fillText(`Lead ${lead}`, i * half + 13, 24);
      const mv = (px / 25) * 10 * gain, y = h * by - (now[Math.round((q1 + u) * FS)] || 0) * mv; if (k > 0) { c.fillStyle = 'rgba(232, 150, 20, .3)'; c.beginPath(); c.arc(X(u), y, 9, 0, 7); c.fill(); c.fillStyle = '#d97f00'; c.beginPath(); c.arc(X(u), y, 4.5, 0, 7); c.fill(); }
      if (i) { c.strokeStyle = 'rgba(80, 50, 50, .25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(half + 0.5, 0); c.lineTo(half + 0.5, h); c.stroke(); return; }
      // the intervals, under lead II
      const row = h - 16, bar = (t0, t1, y0, name, hot) => { const col = hot ? PAPER.mark : '#4b5f86', xa = X(t0), xb = X(t1); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(xa, y0 - 5); c.lineTo(xa, y0 + 5); c.moveTo(xb, y0 - 5); c.lineTo(xb, y0 + 5); c.moveTo(xa, y0); c.lineTo(xb, y0); c.stroke(); c.font = '600 13px Inter, system-ui, sans-serif'; c.textAlign = 'center'; const m = (xa + xb) / 2, tw = c.measureText(name).width; c.fillStyle = 'rgba(255, 250, 243, .92)'; c.fillRect(m - tw / 2 - 3, y0 - 22, tw + 6, 16); c.fillStyle = col; c.fillText(name, m, y0 - 9); };
      if (s.pr) bar(-s.pr, 0, row, 'PR', Math.abs(s.pr - n.pr) > 0.008); bar(0, s.dur, row, 'QRS', Math.abs(s.dur - n.dur) > 0.008); if (s.qt) bar(0, s.qt, row - 28, 'QT', Math.abs(s.qt - n.qt) > 0.008);
      if (s.u) { c.fillStyle = PAPER.mark; c.font = '700 15px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.fillText('U', X(s.u), h * by - 0.02 * mv - (now[Math.round((q1 + s.u) * FS)] || 0) * mv - 12); }
    });
  }
  strip() {
    const { ctx: c, w, h } = fitCanvas(this.$('#fxstrip')), arr = this.src.leads.II, span = Math.min(8, w / 118), px = w / span, t0 = this.src.q0 - 0.30, gain = Math.min(0.8, this.T.gain * 1.15), base = 0.66;
    drawTrace(c, { x: 0, y: 0, w, h }, arr, FS, t0, t0 + span, { base, gain, lineWidth: 2 });
    c.textAlign = 'left'; c.font = '600 13px Inter, system-ui, sans-serif'; c.fillStyle = 'rgba(255, 250, 243, .92)'; c.fillRect(6, 6, 52, 19); c.fillStyle = PAPER.label; c.fillText('Lead II', 10, 20);
    if (this.tool === 'qt' && this.x > 0.1) { const q = this.src.q0 + this.s.rr, m = q + this.s.rr / 2, x = (m - t0) * px; c.strokeStyle = '#0b57b8'; c.setLineDash([5, 4]); c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, 24); c.lineTo(x, h); c.stroke(); c.setLineDash([]); c.fillStyle = '#0b57b8'; c.textAlign = 'center'; c.fillText('Halfway', x, 18); }
    const t = this.time() + (this.lap || 0) * this.s.rr, u = ((t - t0) % span + span) % span, y = h * base - (arr[Math.round((t0 + u) * FS)] || 0) * (px / 2.5) * gain; if (u < span) { c.fillStyle = 'rgba(232, 150, 20, .3)'; c.beginPath(); c.arc(u * px, y, 9, 0, 7); c.fill(); c.fillStyle = '#d97f00'; c.beginPath(); c.arc(u * px, y, 4.5, 0, 7); c.fill(); }
  }
  loop() {
    let was = performance.now(); const f = (now) => { if (!this.on) return; const gap = (now - was) / 1000, dt = Math.min(0.06, gap); was = now;
      if (!document.hidden) {
        if (this.glide != null) { const d = this.glide - this.x, step = Math.min(0.4, gap) * (this.T.max - this.T.min) * 0.45; this.set(Math.abs(d) <= step ? this.glide : this.x + Math.sign(d) * step); if (this.x === this.glide) this.glide = null; }
        if (this.playing) { this.phase += (dt * 0.4) / this.s.rr; while (this.phase >= 1) { this.phase--; this.lap = ((this.lap || 0) + 1) % Math.max(1, Math.floor(7 / this.s.rr)); } this.draw(); } else if (this.heart.goal || Math.abs(this.heart.vy) > 0.0004) this.heart.update(this.heart.at);
      }
      requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }

  // ---- QTc
  calculator() {
    const q = hashQuery(), n = (k, d, lo, hi) => { const v = parseFloat(q.get(k)); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : d; };
    this.v = { qt: n('qt', 400, 200, 700), hr: n('hr', 72, 30, 180) }; this.sex = q.get('sex') === 'f' ? 'f' : 'm';
    const field = (id, name, unit, lo, hi) => `<div class="fx-field"><label for="${id}">${name}</label><span class="fx-box"><input type="number" id="${id}" inputmode="numeric" min="${lo}" max="${hi}" value="${this.v[id]}"><i>${unit}</i></span><input type="range" data-for="${id}" min="${lo}" max="${hi}" value="${this.v[id]}" aria-label="${name}"><small id="${id}n"></small></div>`;
    this.root.innerHTML = `<div class="fx-calc"><div class="re-say">${field('qt', 'QT interval', 'ms', 200, 700)}${field('hr', 'Heart rate', '/min', 30, 180)}
          <div class="fx-field"><span class="fx-l">Limit for</span><div class="seg" role="group" aria-label="Limit for"><button data-sex="m">Men, 450 ms</button><button data-sex="f">Women, 460 ms</button></div></div></div>
        <div class="re-say fx-out" aria-live="polite"><p class="fx-which" id="qwhich"></p><p class="fx-big"><b id="qbig"></b><span id="qword"></span></p><p id="qsay"></p>
          <div class="fx-scale" aria-hidden="true"><div class="z s"></div><div class="z o"></div><div class="z l"></div><div class="z r"></div><i id="qdot"></i><em style="left:${(60 / 350) * 100}%">360</em><em id="qlim"></em><em style="left:${(200 / 350) * 100}%">500</em></div>
          <table class="fx-two"><tbody><tr id="qb"><th scope="row">Bazett</th><td>QT ÷ √RR</td><td class="v"></td></tr><tr id="qf"><th scope="row">Fridericia</th><td>QT ÷ ∛RR</td><td class="v"></td></tr></tbody></table></div></div>
      <div class="re-strip fx-q"><canvas id="qstrip" role="img" aria-label="Your QT and rate drawn in lead II, with the halfway point between two beats marked"></canvas></div>
      <div class="fx-notes"><div class="re-need"><h3>Measure it right</h3><ul><li>Start of the QRS to the end of the T, in lead II or V5.</li><li>Leave out a U wave.</li><li>One small box is 40 ms.</li><li>The halfway rule is a quick look at normal rates. At fast rates, do the math.</li></ul></div><div class="re-need"><h3>The limits</h3><ul>${LIMITS.map(([a, b]) => `<li><b>${a}</b> ${b}</li>`).join('')}</ul></div><div class="re-need"><h3>If it is long</h3><ul><li>Stop QT-prolonging drugs.</li><li>Correct K⁺ and Mg²⁺.</li><li><a href="#/effects/drugs/qt">See what these drugs do</a> or <a href="#/learn/tdp">watch torsades</a>.</li></ul></div></div>`;
    this.root.addEventListener('input', (e) => { const id = e.target.dataset.for || e.target.id; if (!(id in this.v)) return; const v = parseFloat(e.target.value), lo = +e.target.min, hi = +e.target.max; if (!Number.isFinite(v) || v < lo || v > hi) return; this.v[id] = Math.round(v); this.calc(e.target); });
    this.root.addEventListener('change', (e) => { if (e.target.id in this.v) { const v = parseFloat(e.target.value); if (Number.isFinite(v)) this.v[e.target.id] = Math.max(+e.target.min, Math.min(+e.target.max, Math.round(v))); this.calc(); } });
    this.root.addEventListener('click', (e) => { const b = e.target.closest('[data-sex]'); if (b) { this.sex = b.dataset.sex; this.calc(); } });
    this.calc(); this.rs = () => this.qdraw(); window.addEventListener('resize', this.rs);
  }
  calc(from) { if (!this.on) return; // a number box that was still active reports once more as the page closes
    const { qt, hr } = this.v, w = which(hr), B = Math.round(bazett(qt, hr)), F = Math.round(fridericia(qt, hr)), val = w === 'f' ? F : B, bad = qt >= 60000 / hr - 40, j = bad ? { k: 'none', word: 'Check your numbers', say: `At ${hr} a minute there are only ${Math.round(60000 / hr)} ms from one beat to the next, so a QT of ${qt} ms does not fit.` } : judge(val, this.sex);
    for (const id of ['qt', 'hr']) for (const e of this.root.querySelectorAll(`#${id}, [data-for="${id}"]`)) if (e !== from && +e.value !== this.v[id]) e.value = this.v[id];
    this.$('#qtn').textContent = `${+(qt / 40).toFixed(1)} small boxes`; this.$('#hrn').textContent = `RR ${Math.round(60000 / hr)} ms`;
    this.root.querySelectorAll('[data-sex]').forEach((b) => { const on = b.dataset.sex === this.sex; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    this.$('#qwhich').textContent = w === 'f' ? `QTc, Fridericia (better at ${hr < 60 ? 'slow' : 'fast'} rates)` : 'QTc, Bazett (fine at 60 to 100 a minute)';
    this.$('#qbig').innerHTML = bad ? '—' : `${val}<small> ms</small>`; const o = this.root.querySelector('.fx-out'); o.dataset.k = j.k; this.$('#qword').textContent = j.word; this.$('#qsay').textContent = j.say;
    const at = (v) => `${Math.max(0, Math.min(100, ((v - 300) / 350) * 100))}%`, lim = limit(this.sex); this.$('#qdot').style.left = at(val); this.$('#qdot').hidden = bad; this.$('#qlim').style.left = at(lim); this.$('#qlim').textContent = lim; const z = o.querySelector('.fx-scale'); z.style.setProperty('--a', at(360)); z.style.setProperty('--b', at(lim)); z.style.setProperty('--c', at(500));
    this.$('#qb .v').textContent = bad ? '—' : `${B} ms`; this.$('#qf .v').textContent = bad ? '—' : `${F} ms`; this.$('#qb').classList.toggle('on', w === 'b'); this.$('#qf').classList.toggle('on', w === 'f'); this.bad = bad; this.long = j.k === 'long' || j.k === 'risk';
    setHash(`#/effects/qtc?qt=${qt}&hr=${hr}${this.sex === 'f' ? '&sex=f' : ''}`); this.qdraw();
  }
  qdraw() {
    const { ctx: c, w, h } = fitCanvas(this.$('#qstrip')), rr = 60 / this.v.hr, qt = this.v.qt / 1000, s = shapeOf('qt', 0), r = Math.cbrt(Math.min(qt, rr) / 0.4), sr = 0.034 * r; // the same T wave, moved so that it ends where the QT says
    const src = effectSource({ ...s, rr, pr: Math.min(0.16, rr * 0.34), end: qt, qt, tWave: { ...s.tWave, t: qt - 2.45 * sr, sl: 0.0609 * r, sr } }, 9), px = Math.max(150, Math.min(330, w / 4)), span = w / px, q = src.q0 + Math.ceil((0.25 + 1e-6) / rr) * rr, t0 = q - 0.28, X = (t) => (t - t0) * px, base = 0.6, gain = 200 / px * 0.62;
    drawTrace(c, { x: 0, y: 0, w, h }, src.leads.II, FS, t0, t0 + span, { base, gain, lineWidth: 2.2 }); if (this.bad) return;
    c.font = '600 14px Inter, system-ui, sans-serif'; c.textAlign = 'center'; const tag = (t, x, y, col) => { const tw = c.measureText(t).width; c.fillStyle = 'rgba(255, 250, 243, .94)'; c.fillRect(x - tw / 2 - 5, y - 14, tw + 10, 19); c.fillStyle = col; c.fillText(t, x, y); };
    const m = X(q + rr / 2); c.setLineDash([6, 5]); c.strokeStyle = '#0b57b8'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(m, 26); c.lineTo(m, h - 34); c.stroke(); c.setLineDash([]); tag('Halfway to the next beat', Math.max(90, m), 20, '#0b57b8');
    const bar = (a, b, y, t, col) => { c.strokeStyle = col; c.lineWidth = 2.4; c.beginPath(); c.moveTo(X(a), y - 7); c.lineTo(X(a), y + 7); c.moveTo(X(b), y - 7); c.lineTo(X(b), y + 7); c.moveTo(X(a), y); c.lineTo(X(b), y); c.stroke(); tag(t, (X(a) + X(b)) / 2, y + 5, col); };
    bar(q, q + qt, h - 44, `QT ${this.v.qt}`, this.long ? PAPER.mark : '#4b5f86'); bar(q, q + rr, h - 16, `RR ${Math.round(rr * 1000)}`, '#4b5f86');
  }
  stop() { this.on = false; window.removeEventListener('resize', this.rs); this.heart?.destroy(); }
}
