// "Follow the beat": the heart, the strip and six named steps, always at the same instant. Play it in slow motion, take it one step at a
// time, or drag along the strip. The timing and the words come from js/follow-model.js.
import { LESSONS, NAMES, ORDER, CHECK, lesson, build, been, itemAt, pace } from './follow-model.js';
import { ease } from './heart-beat.js';
import { Heart3D } from './heart3d.js';
import { heartBar, saved } from './heart-ui.js';
import { drawTrace, fitCanvas, PAPER } from './trace.js';
import { FS } from './engine.js';
import { reducedMotion as still } from './prefs.js';

const SPEEDS = [['0.5', 'Slower'], ['1', 'Slow'], ['real', 'Real time']], clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const railHTML = (names = NAMES, tag = 'button') => ORDER.map((k, i) => `<${tag} ${tag === 'button' ? 'type="button"' : ''} data-step="${k}"><i></i><span>${i + 1}. ${names[k]}</span></${tag}>`).join('');

export class FollowPage {
  constructor(main, id, step) {
    this.main = main; this.on = true; this.quiz = id === 'check'; this.def = lesson(this.quiz ? 'nsr' : id); this.rate = '1'; this.v = 0.05; this.until = null; this.i = -1;
    main.innerHTML = `<section class="re fb"><header class="re-head"><h1>Follow the beat</h1>
      <nav class="re-ch" aria-label="Rhythms">${LESSONS.map((l) => `<a href="#/beat${l === LESSONS[0] ? '' : `/${l.id}`}" ${!this.quiz && l === this.def ? 'class="on" aria-current="page"' : ''}><b>${l.name}</b></a>`).join('')}<a href="#/beat/check" ${this.quiz ? 'class="on" aria-current="page"' : ''}><b>Check yourself</b></a></nav></header>
      <div class="fb-stage"><div class="holo fb-heart"><div class="heart-host" id="fbheart"></div><div id="fbbar"></div><p class="fb-cover" id="fbhide" hidden>Heart covered. Read the strip.</p></div>
        <div class="fb-side"><div class="re-say fb-say" id="fbsay"></div><div class="re-strip fb-strip"><canvas id="fbstrip" role="img" aria-label="The ECG of the same moments, lead II"></canvas><p class="fb-cover" id="fbhides" hidden>Strip covered. Read the heart.</p></div></div></div>
      ${this.quiz ? '' : `<div class="beat-steps fb-rail" role="group" aria-label="The six steps of a beat"></div>
      <div class="re-ctl fb-ctl"><button class="btn" id="fbprev" aria-label="Previous step" title="Previous step">\u2039</button><button class="btn re-play" id="fbplay"></button><button class="btn primary" id="fbnext">Next step \u203a</button><span class="sp"></span><div class="seg" role="group" aria-label="Speed">${SPEEDS.map(([v, l]) => `<button type="button" data-v="${v}">${l}</button>`).join('')}</div></div>`}</section>`;
    this.$ = (q) => main.querySelector(q); if (location.hostname === 'localhost') window.__fb = this;
    this.heart = new Heart3D(this.$('#fbheart'), this.quiz ? { ...saved(), view: 'cut', labels: 'off', sway: false } : saved()); if (!this.quiz) heartBar(this.$('#fbbar'), this.heart);
    this.rs = () => this.draw(); window.addEventListener('resize', this.rs);
    this.heart.ready.then(() => { if (!this.on) return; if (this.quiz) this.check(); else this.lesson(step); this.loop(); });
  }
  open(def) { this.m = build(def, this.heart); this.heart.setSource(this.m.src); this.t = this.m.a; }
  // ---- the lesson
  lesson(step) {
    this.open(this.def); const m = this.m, rail = this.$('.fb-rail'); rail.innerHTML = railHTML(m.names); this.btns = [...rail.children];
    this.$('#fbsay').innerHTML = '<p class="fb-k" id="fbk"></p><h2 id="fbh"></h2><p id="fbp"></p><dl><div><dt>On the strip</dt><dd id="fbs"></dd></div><div><dt>Why it matters</dt><dd id="fbw"></dd></div></dl>';
    this.btns.forEach((b) => { b.onclick = () => { const all = m.items.map((x, i) => (x.k === b.dataset.step ? i : -1)).filter((i) => i >= 0); this.go(all.find((i) => i > this.i) ?? all[0]); }; b.disabled = !m.items.some((x) => x.k === b.dataset.step); }); // a second press goes to the same step of the next beat
    this.$('#fbplay').onclick = () => this.toggle(); this.$('#fbnext').onclick = () => this.go(this.i + 1); this.$('#fbprev').onclick = () => this.go(this.i - 1);
    this.main.querySelectorAll('.fb-ctl [data-v]').forEach((b) => { b.onclick = () => { this.rate = b.dataset.v; this.until = null; this.playing = true; this.sync(); }; });
    const cv = this.$('#fbstrip'), at = (e) => { this.playing = false; this.until = null; this.t = clamp(this.back(e.offsetX), m.a, m.z - 0.001); this.sync(); this.draw(); };
    cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); this.drag = true; at(e); }; cv.onpointermove = (e) => { if (this.drag) at(e); }; cv.onpointerup = cv.onpointercancel = () => { this.drag = false; };
    this.playing = !still(); if (step) this.go(step - 1); this.sync(); this.draw();
  }
  go(i) { const n = this.m.items.length; i = (i + n) % n; const x = this.m.items[i]; this.t = x.a + 1e-4; this.until = x.z - 1e-4; this.v = 0.02; if (still()) { this.t = x.a + (x.z - x.a) * 0.6; this.until = null; this.playing = false; } else this.playing = true; this.sync(); this.draw(); } // plays that one step, then waits
  toggle() { this.playing = !this.playing; this.until = null; this.sync(); }
  sync() {
    if (this.quiz) return; const w = this.playing ? '\u275a\u275a Pause' : '\u25b6 Play', b = this.$('#fbplay'); if (b.textContent !== w) b.textContent = w;
    this.$('#fbnext').classList.toggle('pulse', !!this.held && !this.playing); this.main.querySelectorAll('.fb-ctl [data-v]').forEach((x) => { const on = x.dataset.v === this.rate; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
  }
  tell() { // the words change only when the step does. In real time they rest: nobody can read that fast
    const m = this.m, i = itemAt(m, this.t), x = m.items[i], j = ORDER.indexOf(x.k), sa = m.items.filter((y) => y.k === 'sa'), nth = sa.findIndex((y) => y.beat === x.beat) + 1, went = been(m, i), share = clamp((this.t - x.a) / (x.z - x.a), 0, 1), fast = this.rate === 'real' && this.playing;
    this.btns.forEach((b, k) => { b.style.setProperty('--p', k === j ? share.toFixed(3) : +(k < j && went.has(ORDER[k]))); });
    if (i === this.i && fast === this.fast) return; this.i = i; this.fast = fast;
    this.btns.forEach((b, k) => { b.classList.toggle('on', k === j); b.classList.toggle('stop', k === j && x.stop); b.classList.toggle('skip', k < j && !went.has(ORDER[k])); b.setAttribute('aria-pressed', String(k === j)); });
    const put = (q, s) => { const e = this.$(q); if (e.textContent !== s) e.textContent = s; };
    if (fast) { put('#fbk', this.def.name); put('#fbh', 'This is real speed'); put('#fbp', this.def.lead); put('#fbs', 'Watch it a few times, then slow it down again.'); put('#fbw', `This whole stretch lasts ${(m.z - m.a).toFixed(1)} seconds in life.`); return; }
    put('#fbk', `${m.names[x.k]}${sa.length > 1 && nth ? ` \u00b7 P wave ${nth} of ${sa.length}` : ''} \u00b7 ${Math.round(x.len * 1000)} ms in life`); put('#fbh', x.h); put('#fbp', x.p); put('#fbs', x.strip); put('#fbw', x.why); this.$('#fbsay').classList.toggle('stop', x.stop);
  }
  // ---- the strip: what has happened is inked, what is coming is faint, the current step is tinted, and the dot is now
  strip() {
    const cv = this.$('#fbstrip'), { ctx: c, w, h } = fitCanvas(cv), m = this.m, a = m.a - 0.08, z = m.z + (m.def.run ? 0.05 : 0.12), px = w / (z - a), base = 0.6, arr = m.src.leads.II, bx = { x: 0, y: 0, w, h }, X = (t) => (t - a) * px;
    let top = 0.1; for (let k = Math.round(a * FS); k < z * FS; k++) top = Math.max(top, arr[k], -arr[k] * 1.35); const gain = clamp((h * 0.46) / (top * px / 2.5), 0.05, 1.4);
    this.back = (x) => a + x / px; const x = m.items[itemAt(m, this.t)], o = { pxPerSec: px, base, gain };
    drawTrace(c, bx, arr, FS, a, z, { ...o, lineWidth: 1.6, color: 'rgba(21, 23, 28, .22)' });
    c.fillStyle = x.stop ? 'rgba(200, 40, 40, .13)' : 'rgba(240, 160, 20, .2)'; c.fillRect(X(x.a), 0, Math.max(3, X(x.z) - X(x.a)), h);
    drawTrace(c, bx, arr, FS, a, Math.max(a + 0.02, this.t), { ...o, lineWidth: 2.4, grid: false });
    c.font = '600 13px Inter, system-ui, sans-serif'; c.textAlign = 'center'; let edge = -9;
    if (!this.quiz) for (const [t, s, hot] of m.marks) { if (this.t < t) continue; const tw = c.measureText(s).width, p = clamp(X(t), tw / 2 + 8, w - tw / 2 - 8); if (p - tw / 2 < edge + 6) continue; c.fillStyle = 'rgba(255, 250, 243, .94)'; c.fillRect(p - tw / 2 - 5, h - 25, tw + 10, 19); c.fillStyle = hot ? '#b3261e' : '#4b3f3c'; c.fillText(s, p, h - 11); edge = p + tw / 2; }
    c.textAlign = 'left'; c.fillStyle = 'rgba(255, 250, 243, .92)'; c.fillRect(6, 6, 52, 19); c.fillStyle = PAPER.label; c.fillText('Lead II', 10, 20);
    const y = h * base - (arr[Math.round(this.t * FS)] || 0) * (px / 2.5) * gain; c.fillStyle = 'rgba(232, 150, 20, .3)'; c.beginPath(); c.arc(X(this.t), y, 10, 0, 7); c.fill(); c.fillStyle = '#d97f00'; c.beginPath(); c.arc(X(this.t), y, 5, 0, 7); c.fill();
  }
  draw() { if (!this.m) return; this.strip(); this.heart.update(this.t); if (!this.quiz) this.tell(); }
  loop() {
    let t0 = performance.now(); const f = (now) => { if (!this.on) return; requestAnimationFrame(f); const dt = Math.min(0.06, (now - t0) / 1000); t0 = now; if (document.hidden) return;
      if (!this.playing) { if (this.heart.goal || Math.abs(this.heart.vy) > 0.0004) this.heart.update(this.heart.at); return; }
      const m = this.m; this.held = false; this.v = this.rate === 'real' ? 1 : ease(this.v, pace(m, this.t) * +this.rate, dt); this.t += dt * this.v;
      if (this.until != null && this.t >= this.until) { this.t = this.until; this.until = null; this.playing = false; this.held = true; } else if (this.t >= m.z) this.t = m.a + ((this.t - m.z) % (m.z - m.a));
      this.sync(); this.draw(); }; requestAnimationFrame(f);
  }
  key(e) {
    if (this.quiz) { const i = { 1: 0, 2: 1, 3: 2, 4: 3, ' ': 2 }[e.key], o = this.main.querySelectorAll('.fb-say .opt:not([disabled])'); if (o.length && i != null) { e.preventDefault(); o[i]?.click(); } else if (!o.length && /^(1|2|4| |Enter|ArrowRight)$/.test(e.key) && e.target.tagName !== 'BUTTON') { e.preventDefault(); this.$('#fbgo')?.click(); } return; }
    if (!this.m) return; if (e.key === ' ') { if (e.target.tagName === 'BUTTON') return; e.preventDefault(); this.toggle(); } else if (e.key === 'ArrowRight' || e.key === '4') this.go(this.i + 1); else if (e.key === 'ArrowLeft' || e.key === '1') this.go(this.i - 1);
  }
  // ---- check yourself: a frozen moment with either the heart or the strip covered; the answer uncovers it and plays the step
  check() { this.qs = [...CHECK].sort(() => Math.random() - 0.5).slice(0, 6); this.n = 0; this.right = 0; this.ask(); }
  ask() {
    const q = this.qs[this.n]; this.open(lesson(q.l)); const x = this.m.items.find((y) => y.k === q.k && (!q.stop || y.stop) && (!q.wide || y.wide)); this.x = x; this.t = x.a + (x.z - x.a) * (q.at ?? 0.55); this.playing = false; this.until = null;
    const opts = q.o.map((s, i) => [s, i === 0]).sort(() => Math.random() - 0.5), box = this.$('#fbsay'); this.$('#fbhide').hidden = q.hide !== 'heart'; this.$('#fbhides').hidden = q.hide !== 'strip';
    box.innerHTML = `<p class="fb-k">Question ${this.n + 1} of ${this.qs.length}</p><h2 tabindex="-1">${q.q}</h2><div class="fb-opts">${opts.map(([s], i) => `<button class="opt" data-i="${i}">${s}</button>`).join('')}</div><div aria-live="polite" id="fbans"></div>`;
    box.querySelectorAll('.opt').forEach((b, i) => { b.onclick = () => { const ok = opts[i][1]; if (ok) this.right++; box.querySelectorAll('.opt').forEach((y, j) => { y.disabled = true; y.classList.toggle('right', opts[j][1]); y.classList.toggle('wrong', y === b && !ok); });
      this.$('#fbans').innerHTML = `<p class="feedback${ok ? ' ok' : ''}"><b>${ok ? 'Right.' : 'Not quite.'}</b> ${q.why || `${x.p} On the strip: ${x.strip.charAt(0).toLowerCase()}${x.strip.slice(1)}`}</p><button class="btn primary" id="fbgo">${this.n + 1 < this.qs.length ? 'Next question \u203a' : 'See my score'}</button>`;
      this.$('#fbhide').hidden = this.$('#fbhides').hidden = true; if (!still()) { this.t = x.a; this.until = x.z - 1e-4; this.v = 0.02; this.playing = true; } this.draw();
      this.$('#fbgo').onclick = () => { this.n++; this.n < this.qs.length ? this.ask() : this.done(); }; }; });
    this.draw();
  }
  done() { const n = this.qs.length; this.open(lesson('nsr')); this.playing = !still(); this.draw(); this.$('#fbsay').innerHTML = `<p class="fb-k">Done</p><h2>${this.right} of ${n}</h2><p>${this.right === n ? 'You can follow a beat from the SA node to the T wave.' : this.right >= n - 2 ? 'Nearly there. Replay the ones you missed, then go again.' : 'Play the normal beat a few times, one step at a time, then come back.'}</p><div class="row"><button class="btn primary" id="fbgo">New questions</button><a class="btn" href="#/beat">Back to the lesson</a></div>`; this.$('#fbgo').onclick = () => this.check(); }
  stop() { this.on = false; window.removeEventListener('resize', this.rs); this.heart?.destroy(); }
}
