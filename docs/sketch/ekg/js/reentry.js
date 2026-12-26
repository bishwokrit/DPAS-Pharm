// "Re-entry" lesson: why some fast rhythms run in a loop, and how each loop is stopped. The map, the 3D heart and the ECG are all
// drawn from one simulation (js/reentry-model.js), so they always show the same instant.
import { scene, last, need } from './reentry-model.js';
import { Heart3D, LOOK } from './heart3d.js';
import { drawTrace, fitCanvas, PAPER } from './trace.js';
import { FS } from './engine.js';
import { setHash } from './share.js';
import { reducedMotion as still } from './prefs.js';

const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), rgb = (c, a = 1) => `rgba(${c.map(Math.round)},${a})`;
const READY = [74, 124, 196], GOLD = [255, 212, 104], RED = [214, 62, 82], W = 640, H = 430;

// ---- where each path runs on the map (place 0 to 1 -> x, y)
const line = (a, b, wob = 0) => (x) => { const n = Math.hypot(b[0] - a[0], b[1] - a[1]), o = wob * Math.sin(x * Math.PI * 7) * Math.sin(Math.PI * x) ** 0.5; return [a[0] + (b[0] - a[0]) * x - ((b[1] - a[1]) / n) * o, a[1] + (b[1] - a[1]) * x + ((b[0] - a[0]) / n) * o]; };
const bow = (a, b, h) => (x) => [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x - h * Math.sin(Math.PI * x)];
const limb = (dx, wob = 0) => (x) => { const a = Math.PI * x; return [320 + dx * Math.sin(a) ** 0.8 + wob * Math.sin(x * 38) * Math.sin(a), 212 - Math.cos(a) * 112]; };
const round = (cx, cy, R, a0, a1, wob = 0) => (x) => { const a = ((a0 + (a1 - a0) * x) * Math.PI) / 180, r = R + wob * Math.sin(x * Math.PI * 7) * Math.sin(Math.PI * x) ** 0.5; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
const RING = { sa: line([150, 66], [150, 122]), atria: bow([150, 122], [490, 122], 26), node: line([150, 122], [150, 308], 8), vent: bow([150, 308], [490, 308], -34), way: line([490, 122], [490, 308]) };
const box = (c, x, y, w, h, r, fill, stroke) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.stroke(); } };
const hatch = (c, path, col) => { c.save(); path(); c.clip(); c.strokeStyle = col; c.lineWidth = 1.5; c.beginPath(); for (let x = -H; x < W; x += 11) { c.moveTo(x, H); c.lineTo(x + H, 0); } c.stroke(); c.restore(); };
const ringBack = (c, T) => {
  box(c, 14, 62, 612, 108, 26, 'rgba(56, 122, 214, .13)', 'rgba(120, 180, 255, .2)'); box(c, 14, 244, 612, 132, 26, 'rgba(214, 70, 92, .11)', 'rgba(255, 140, 150, .2)'); hatch(c, () => { c.beginPath(); c.rect(28, 178, 584, 58); }, 'rgba(160, 180, 210, .10)');
  T('Atria', 320, 146, 16, 1); T('Ventricles', 320, 292, 16, 1); T('The ring between them does not conduct', 320, 212, 13); T('AV node', 126, 198, 16, 1, 'right'); T('slow', 126, 218, 13, 0, 'right'); T('Extra', 512, 190, 16, 1, 'left'); T('pathway', 512, 209, 16, 1, 'left'); T('no delay', 512, 228, 13, 0, 'left'); T('SA node', 170, 82, 13, 0, 'left');
};
export const MAP = {
  avnrt: { title: 'Inside the AV node', geo: { in: line([320, 30], [320, 100]), fast: limb(120), slow: limb(-140, 8), out: line([320, 324], [320, 404]) },
    back(c, T) { box(c, 22, 72, 596, 282, 120, 'rgba(120, 160, 220, .07)', 'rgba(140, 185, 245, .16)'); T('Slow lane', 100, 204, 18, 1); T('creeps along,', 100, 226, 13); T('recovers quickly', 100, 243, 13); T('Fast lane', 530, 204, 18, 1); T('races along,', 530, 226, 13); T('recovers slowly', 530, 243, 13); T('From the atria', 342, 44, 13, 0, 'left'); T('To the ventricles', 342, 394, 13, 0, 'left'); } },
  avrt: { title: 'The heart as two rooms with two doors', geo: RING, back: ringBack },
  anti: { title: 'The same two doors, the other way round', geo: RING, back: ringBack },
  flutter: { title: 'The ring around the tricuspid valve', geo: { sa: line([300, 28], [300, 82]), ring: round(300, 206, 124, 55, -235), isth: round(300, 206, 124, 125, 55, 6), node: (x) => { const p = [[371, 308], [430, 352], [500, 366], [590, 366]], k = Math.min(2, Math.floor(x * 3)), f = x * 3 - k; return [p[k][0] + (p[k + 1][0] - p[k][0]) * f, p[k][1] + (p[k + 1][1] - p[k][1]) * f]; } },
    back(c, T) { box(c, 60, 58, 420, 318, 130, 'rgba(56, 122, 214, .12)', 'rgba(120, 180, 255, .2)'); c.beginPath(); c.arc(300, 206, 84, 0, 7); c.fillStyle = 'rgba(4, 12, 28, .75)'; c.fill(); c.strokeStyle = 'rgba(214, 224, 240, .4)'; c.lineWidth = 2; c.setLineDash([5, 5]); c.stroke(); c.setLineDash([]); T('Tricuspid', 300, 204, 16, 1); T('valve', 300, 224, 16, 1); T('SA node', 318, 38, 13, 0, 'left'); T('Outer wall', 154, 200, 15, 1, 'right'); T('down', 154, 219, 13, 0, 'right'); T('Septum', 446, 200, 15, 1, 'left'); T('up', 446, 219, 13, 0, 'left'); T('Isthmus: slow', 270, 364, 15, 1); T('AV node', 470, 340, 15, 1, 'left'); T('to the ventricles', 560, 394, 13, 0, 'center'); } },
  vt: { title: 'A scar in the ventricle wall', geo: { in: line([320, 26], [320, 94]), out: (x) => { const a = Math.PI * x; return [320 + 176 * Math.cos(a), 232 - 138 * Math.sin(a) ** 0.72]; }, chan: line([144, 232], [496, 232], 7), exit: line([496, 232], [600, 232]) },
    back(c, T) { box(c, 30, 60, 580, 326, 60, 'rgba(214, 70, 92, .10)', 'rgba(255, 140, 150, .16)'); const blob = () => { c.beginPath(); c.roundRect(178, 128, 284, 88, 44); c.roundRect(166, 248, 308, 104, 50); }; blob(); c.fillStyle = 'rgba(150, 160, 178, .26)'; c.fill(); hatch(c, blob, 'rgba(200, 210, 225, .16)'); T('Scar', 320, 166, 17, 1); T('does not conduct', 320, 187, 13); T('Living strand: slow', 320, 290, 15, 1); T('a thin path through the scar', 320, 310, 13); T('Healthy muscle: fast', 468, 104, 14, 1, 'left'); T('Out to the', 604, 262, 13, 0, 'right'); T('ventricles', 604, 279, 13, 0, 'right'); T('Normal beat', 338, 40, 13, 0, 'left'); } },
};

// ---- the map: every path is colored by how long ago the impulse passed. Gold: now. Red: recovering. Blue: ready
export function drawMap(cv, m, t, { mini = false } = {}) {
  const { ctx: c, w, h } = fitCanvas(cv), k = Math.min(w / W, h / H), M = MAP[m.id], small = Math.max(1, (mini ? 0 : 11.5) / (13 * k)); c.clearRect(0, 0, w, h); c.save(); c.translate((w - W * k) / 2, (h - H * k) / 2); c.scale(k, k); c.lineCap = 'round'; c.lineJoin = 'round';
  const text = (s, x, y, size, bold, al = 'center', col = bold ? '#f4f8ff' : '#b4c8e8', halo = 0) => { if (mini) return; c.font = `${bold ? 700 : 500} ${size * small}px Inter, system-ui, sans-serif`; c.textAlign = al; if (halo) { c.strokeStyle = 'rgba(5, 14, 32, .94)'; c.lineWidth = 7; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); };
  M.back(c, text);
  const seg = (p, q, col, wd, glow) => { c.strokeStyle = col; c.lineWidth = wd; c.shadowColor = glow ? 'rgba(255, 190, 70, .9)' : 'transparent'; c.shadowBlur = glow ? 22 * k * 2 : 0; c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); c.shadowBlur = 0; };
  const names = Object.keys(M.geo), n = (p) => (m.loop.includes(p) ? 84 : 26), wd = (p) => (m.loop.includes(p) ? 17 : 11) * (mini ? 1.6 : 1), whole = (p, col, w_) => { const g = M.geo[p]; c.strokeStyle = col; c.lineWidth = w_; c.beginPath(); for (let i = 0; i <= n(p); i++) c[i ? 'lineTo' : 'moveTo'](...g(i / n(p))); c.stroke(); };
  for (const p of names) whole(p, 'rgba(3, 10, 24, .85)', wd(p) + 6);
  const hot = [];
  for (const p of names) { const g = M.geo[p], N = n(p); for (let i = 0; i < N; i++) { const x = (i + 0.5) / N, age = t - last(m.S.act[p], x, t), erp = need(m.S, p, x, t), gl = Math.exp(-age / 0.016), r = age < erp ? cl((erp - age) / 0.05) : 0; seg(g(i / N), g((i + 1) / N), rgb(mix(mix(READY, RED, r), GOLD, gl)), wd(p)); if (gl > 0.3) hot.push([g(i / N), g((i + 1) / N), gl, wd(p)]); } }
  for (const [a, b, gl, d] of hot) seg(a, b, rgb([255, 238, 184], gl), d * 0.62, true);
  // stop bars and "open again": the two ideas that make or break the loop
  for (const s of mini ? [] : m.stops) { const a = cl((t - s.t0) / 0.006 + 0.2) * cl((s.t1 - t) / 0.012); if (t < s.t0 || a <= 0) continue; const [x, y] = M.geo[s.p](s.x), [x2, y2] = M.geo[s.p](Math.min(1, s.x + 0.02)), [x1, y1] = M.geo[s.p](Math.max(0, s.x - 0.02)), d = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / d * 21, ny = (x2 - x1) / d * 21; c.globalAlpha = a; seg([x - nx, y - ny], [x + nx, y + ny], '#fff', 11); seg([x - nx, y - ny], [x + nx, y + ny], '#ff3f55', 7); const [lx, ly, al] = SAY[`${m.id}:${s.p}:${s.why}`]; text(s.say, lx, ly, 16, 1, al, '#ff9aa6', 1); c.globalAlpha = 1; }
  const o = mini ? null : m.ready; if (o && t > o.t0 && t < o.t1) { const [lx, ly, al] = SAY[`${m.id}:ready`]; c.globalAlpha = cl((t - o.t0) / 0.01) * cl((o.t1 - t) / 0.01); text(o.say, lx, ly, 16, 1, al, '#9cc8ff', 1); c.globalAlpha = 1; }
  if (m.shockAt && t >= m.shockAt && t < m.shockAt + 0.3) { const a = Math.exp(-(t - m.shockAt) / 0.05); c.globalAlpha = a * 0.14; c.fillStyle = '#ffe9b0'; c.fillRect(-W, -H, W * 3, H * 3); c.globalAlpha = 1; text('Shock: everything that was ready fires at once', 320, 366, 16, 1, 'center', '#ffe08a', 1); }
  c.restore();
}
const SAY = { 'avnrt:fast:erp': [352, 122, 'left'], 'avnrt:slow:drug': [212, 216, 'left'], 'avnrt:ready': [412, 262, 'right'], 'avrt:way:erp': [462, 172, 'right'], 'avrt:node:drug': [178, 236, 'left'], 'avrt:ready': [462, 236, 'right'], 'flutter:isth:erp': [404, 300, 'left'], 'flutter:node:drug': [470, 318, 'left'], 'flutter:isth:line': [300, 300, 'center'], 'flutter:ready': [300, 302, 'center'], 'vt:chan:erp': [470, 266, 'right'], 'vt:ready': [172, 262, 'left'] };

// ---- the ECG, on paper. The part still to come is printed faintly, and the step you are on is tinted
function drawStrip(cv, m, t, step) {
  const { ctx: c, w, h } = fitCanvas(cv), [t0, t1] = m.view, need = Math.max(w / (t1 - t0), 118), span = w / need, a = Math.max(t0, Math.min(t1 - span, t - span * 0.62)), X = (x) => (x - a) * need, gain = m.gain || 0.8, base = m.base || 0.6, arr = m.src.leads.II, bx = { x: 0, y: 0, w, h };
  drawTrace(c, bx, arr, FS, a, a + span, { pxPerSec: need, base, gain, lineWidth: 1.6, color: 'rgba(21, 23, 28, .16)' });
  c.fillStyle = 'rgba(11, 87, 184, .06)'; c.fillRect(X(step.seg[0].a), 0, X(step.at.at(-1)[1]) - X(step.seg[0].a), h);
  drawTrace(c, bx, arr, FS, a, Math.max(a + 0.02, t), { pxPerSec: need, base, gain, lineWidth: 2.2, grid: false });
  c.textAlign = 'center'; let edge = -9; c.font = '600 13px Inter, system-ui, sans-serif';
  for (const [x, s, hot] of m.marks) { if (t < x - 0.02) continue; const tw = c.measureText(s).width, px = Math.max(tw / 2 + 8, Math.min(w - tw / 2 - 8, X(x))), low = px - tw / 2 < edge + 10; if (X(x) < -tw || X(x) > w + tw) continue; c.fillStyle = 'rgba(255, 250, 243, .92)'; c.fillRect(px - tw / 2 - 5, h - (low ? 42 : 23), tw + 10, 19); c.fillStyle = hot ? '#b3261e' : '#4b3f3c'; c.fillText(s, px, h - (low ? 28 : 9)); if (!low) edge = px + tw / 2; }
  c.textAlign = 'left'; c.fillStyle = 'rgba(255, 250, 243, .92)'; c.fillRect(6, 6, 52, 19); c.fillStyle = PAPER.label; c.fillText('Lead II', 10, 20);
  if (m.shockAt && t >= m.shockAt) { const x = X(m.shockAt); c.strokeStyle = '#b3261e'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 8); c.lineTo(x, h - 28); c.stroke(); }
  const y = h * base - (arr[Math.round(t * FS)] || 0) * (need / 2.5) * gain; c.fillStyle = 'rgba(232, 150, 20, .3)'; c.beginPath(); c.arc(X(t), y, 9, 0, 7); c.fill(); c.fillStyle = '#d97f00'; c.beginPath(); c.arc(X(t), y, 4.5, 0, 7); c.fill();
  return (px) => a + px / need;
}

const CH = [['avnrt', 'The idea', 'AVNRT'], ['avrt', 'WPW loop', 'AVRT'], ['flutter', 'Atrial flutter', ''], ['vt', 'VT around a scar', ''], ['compare', 'Compare and check', '']];
const NEEDS = [['Two paths', 'joined at both ends'], ['One path closed', 'for a moment'], ['A slow stretch', 'so the way ahead can recover']];
// where the 3D heart looks for each loop: the point in the middle, how close, and how far it is turned
const LOOKAT = { avnrt: { p: [-0.115, 0.034, -0.004], zoom: 3.3 }, avrt: { p: [0.0, 0.10, -0.06], zoom: 1.55 }, anti: { p: [0.0, 0.10, -0.06], zoom: 1.55 }, flutter: { p: [-0.23, 0.03, -0.01], zoom: 1.9 }, vt: { p: [0.19, 0.0, -0.17], zoom: 2.0 } };
const WHERE = { avnrt: 'The loop, beside the septum', avrt: 'The loop crosses the valve ring twice', anti: 'The loop crosses the valve ring twice', flutter: 'The loop, in the right atrium', vt: 'The loop, in the left ventricle wall' };
const ROWS = [
  ['Where the loop is', 'Beside the AV node', 'AV node plus an extra pathway', 'Around the tricuspid valve', 'Around a scar in the ventricle'],
  ['Usual rate', '150 to 220', '150 to 240', 'Atria about 300, ventricles often 150', '150 to 250'],
  ['QRS', 'Narrow', 'Narrow (wide if it runs backwards)', 'Narrow', 'Wide, every beat the same'],
  ['P waves', 'Hidden in or just after the QRS', 'After the QRS, over 70 ms', 'Sawtooth in II, III and aVF', 'On their own, marching through'],
  ['Is the AV node in the loop?', 'Yes', 'Yes', 'No', 'No'],
  ['Block the AV node', 'The loop stops', 'The loop stops', 'QRS slow down, the loop goes on', 'Nothing changes'],
  ['What stops it', 'Vagal maneuvers, adenosine', 'Vagal maneuvers, adenosine', 'Cardioversion, ablation of the isthmus', 'Shock if unstable, antiarrhythmic if stable'],
];
const QUIZ = [
  ['A regular narrow tachycardia at 180. You give adenosine and it stops at once. What does that tell you?', ['The AV node was part of the loop', 'The loop was in the ventricle', 'It was atrial flutter'], 0, 'Adenosine blocks the AV node. Only a loop that runs through the node, AVNRT or AVRT, dies when the node is blocked.'],
  ['Regular and narrow at 150. After adenosine the QRS drop out and a sawtooth keeps going. Why?', ['The dose was too small', 'The loop is in the right atrium, not the AV node', 'The SA node took over'], 1, 'Flutter circles the tricuspid valve. Blocking the AV node only hides the QRS, so you can see the flutter waves.'],
  ['Why does an early beat start a loop when a normal beat does not?', ['It is stronger', 'It comes from the ventricle', 'It finds one path still recovering, so it goes one way only'], 2, 'A normal beat takes both paths, meets itself and cancels. An early beat is turned away by the closed path and can come back up it later.'],
  ['In AVRT the P wave sits further from the QRS than in AVNRT. Why?', ['The loop is bigger, so the trip back to the atria takes longer', 'The SA node is slower', 'The P comes from the ventricles'], 0, 'The impulse has to cross the ventricles and climb the extra pathway before the atria fire: more than 70 ms after the QRS starts.'],
];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SRC = [['Re-entry', 'https://cvphysiology.com/Arrhythmias/A008c'], ['AVNRT', 'https://www.ncbi.nlm.nih.gov/books/NBK507699/'], ['AVRT', 'https://litfl.com/atrioventricular-re-entry-tachycardia-avrt/'], ['Flutter', 'https://www.ncbi.nlm.nih.gov/books/NBK540985/'], ['Flutter circuit', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5522718'], ['VT sites', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7679832']];

export class ReentryPage {
  constructor(main, id = 'avnrt', sub) {
    this.main = main; this.ch = CH.some((c) => c[0] === id) ? id : 'avnrt'; this.back = this.ch === 'avrt' && sub === 'back';
    main.innerHTML = `<section class="re"><header class="re-head"><h1>${this.ch === 'compare' ? 'Four loops, side by side' : 'How a rhythm gets stuck in a loop'}</h1>
      <nav class="re-ch" aria-label="Loops">${CH.map(([k, n, d], i) => `<a href="#/reentry${i ? `/${k}` : ''}" ${k === this.ch ? 'class="on" aria-current="page"' : ''}><b>${n}</b>${d ? `<span>${d}</span>` : ''}</a>`).join('')}</nav></header><div class="re-body"></div></section>`;
    this.root = main.querySelector('.re-body'); this.on = true; if (location.hostname === 'localhost') window.__re = this; this.ch === 'compare' ? this.compare() : this.lesson();
  }
  $(q) { return this.root.querySelector(q); }
  lesson() {
    const id = this.back ? 'anti' : this.ch, i = CH.findIndex((c) => c[0] === this.ch);
    const way = `<div class="seg re-way" role="group" aria-label="Which way the loop runs"><button data-way="" class="${this.back ? '' : 'on'}" aria-pressed="${!this.back}">Down the AV node (common)</button><button data-way="back" class="${this.back ? 'on' : ''}" aria-pressed="${this.back}">Down the extra pathway (rare)</button></div>`;
    this.root.innerHTML = `
      <div class="re-tell"><div class="re-say"><div class="re-top"><ol class="re-steps"></ol><div class="re-ctl"><button class="btn" id="reprev" aria-label="Back" title="Back">‹</button><button class="btn re-play" id="replay"></button><button class="btn primary" id="renext">Next ›</button></div></div><div aria-live="polite"><h2 id="reh"></h2><p id="rep"></p></div></div>
        <div class="re-need"><h3>Every loop needs three things</h3><ol>${NEEDS.map(([a, b]) => `<li><i aria-hidden="true"></i><span><b>${a}</b> ${b}</span></li>`).join('')}</ol></div></div>
      <div class="re-stage"><div class="holo"><div class="holo-bar">${this.ch === 'avrt' ? way : `<span class="re-cap">${MAP[id].title}</span>`}</div><span class="re-key"><i class="k-g"></i>Impulse<i class="k-r"></i>Recovering<i class="k-b"></i>Ready</span><canvas class="re-map" id="remap" role="img" aria-label="Map of the loop. Gold is the impulse, red is tissue that is still recovering, blue is tissue that is ready to fire."></canvas></div>
        <div class="holo"><div class="holo-bar"><span class="re-cap">${WHERE[id]}</span><span class="sp"></span><button class="chip" id="rezoom" aria-pressed="false">Whole heart</button></div><div class="heart-host" id="reheart"></div></div></div>
      <div class="re-strip"><canvas id="restrip" role="img" aria-label="The ECG of the same moments, lead II"></canvas></div>
      <div class="re-ctl re-scrub"><input type="range" id="rescrub" min="0" max="1000" value="0" aria-label="Move through the lesson"><button class="chip" id="reslow" aria-pressed="false">Half speed</button></div>
      <p class="small muted re-src">The timings are teaching examples inside published ranges, not one patient’s measurements. Sources: ${SRC.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(' · ')}</p>`;
    this.v = 0; this.rate = 1; this.playing = false; this.heart = new Heart3D(this.$('#reheart'), { ...LOOK, view: 'cut', labels: 'wiring', sway: false, glass: 0.35 }); const h = this.heart; h.focus = LOOKAT[id]; h.host.addEventListener('dblclick', () => { h.focus = LOOKAT[id]; });
    this.heart.ready.then(() => { if (!this.on) return; this.m = scene(id, h.loops?.flutter.cs); if (h.loops) h.setSource(this.m.src);
      this.$('.re-steps').innerHTML = this.m.steps.map((s, k) => `<li><button data-s="${k}"><b>${k + 1}</b>${esc(s.name)}</button></li>`).join('');
      const want = +(new URLSearchParams(location.hash.split('?')[1] || '').get('step')) || 1; this.nx = CH[i + 1]; this.go(Math.min(want, this.m.steps.length) - 1, !still()); this.loop(); });
    this.root.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || !this.m) return;
      if (b.dataset.s) this.go(+b.dataset.s); else if ('way' in b.dataset) location.hash = `#/reentry/avrt${b.dataset.way ? '/back' : ''}`; else if (b.id === 'reprev') this.go(this.i - 1); else if (b.id === 'renext') this.next(); else if (b.id === 'replay') this.toggle();
      else if (b.id === 'reslow') { this.rate = this.rate === 1 ? 0.5 : 1; b.classList.toggle('on', this.rate < 1); b.setAttribute('aria-pressed', String(this.rate < 1)); }
      else if (b.id === 'rezoom') { const all = !!h.focus; h.focus = all ? null : LOOKAT[id]; b.classList.toggle('on', all); b.setAttribute('aria-pressed', String(all)); h.names(); this.draw(); } });
    this.$('#rescrub').oninput = (e) => { this.playing = false; this.v = (e.target.value / 1000) * this.m.total; this.tell(); this.draw(); };
    this.$('#restrip').onclick = (e) => { if (!this.at) return; const t = this.at(e.offsetX); let best = 0, d = 9; for (let k = 0; k <= 800; k++) { const v = (k / 800) * this.m.total, q = Math.abs(this.m.time(v) - t); if (q < d) { d = q; best = v; } } this.playing = false; this.v = best; this.tell(); this.draw(); };
  }
  go(k, play = true) { this.v = this.m.steps[Math.max(0, Math.min(this.m.steps.length - 1, k))].v0; this.i = -1; this.playing = play; this.tell(); this.draw(); }
  next() { if (this.i + 1 < this.m.steps.length) this.go(this.i + 1); else location.hash = `#/reentry/${this.nx[0]}`; }
  toggle() { const s = this.m.steps[this.i]; if (!this.playing && this.v >= s.v1 - 1e-3) this.v = s.v0; this.playing = !this.playing; this.tell(); }
  tell() { // the words change only when the step does
    const st = this.m.steps; let i = st.findIndex((s) => this.v < s.v1 - 2e-3); if (i < 0) i = st.length - 1; if (this.hold && this.i >= 0) i = this.i; const s = st[i], end = i === st.length - 1;
    if (i !== this.i) { this.i = i; this.$('#reh').textContent = s.h; this.$('#rep').textContent = s.p; this.$('.re-steps').querySelectorAll('button').forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('done', k < i); b.toggleAttribute('aria-current', k === i); }); this.root.querySelectorAll('.re-need li').forEach((l, k) => l.classList.toggle('met', k < s.ring)); this.$('#renext').textContent = end ? 'Next loop ›' : 'Next ›'; this.$('#reprev').disabled = i === 0; setHash(`#/reentry${this.ch === 'avnrt' ? '' : `/${this.ch}`}${this.back ? '/back' : ''}${i ? `?step=${i + 1}` : ''}`); }
    const over = this.v >= s.v1 - 2e-3, b = this.$('#replay'), w = this.playing ? '❚❚ Pause' : over ? '↻ Again' : '▶ Play'; if (b.textContent !== w) b.textContent = w; this.$('#renext').classList.toggle('pulse', over && !this.playing);
  }
  draw() { if (!this.m) return; const t = this.m.time(Math.min(this.v, this.m.total - 1e-6)); drawMap(this.$('#remap'), this.m, t); this.at = drawStrip(this.$('#restrip'), this.m, t, this.m.steps[Math.max(0, this.i)]); if (this.heart.src) this.heart.update(t); this.$('#rescrub').value = Math.round((this.v / this.m.total) * 1000); }
  loop() { let t0 = performance.now(); const f = (now) => { if (!this.on) return; const dt = Math.min(0.06, (now - t0) / 1000); t0 = now; if (this.playing && !document.hidden) { const s = this.m.steps[this.i]; this.v = Math.min(s.v1, this.v + dt * this.rate); this.hold = true; if (this.v >= s.v1) this.playing = false; this.draw(); this.tell(); this.hold = false; } else if (this.heart.goal || Math.abs(this.heart.vy) > 0.0004) this.heart.update(this.heart.at); requestAnimationFrame(f); }; requestAnimationFrame(f); this.rs = () => this.draw(); window.addEventListener('resize', this.rs); }
  key(e) { if (!this.m) return; if (e.key === ' ') { e.preventDefault(); this.toggle(); } else if (e.key === 'ArrowRight' || e.key === '4') this.next(); else if (e.key === 'ArrowLeft' || e.key === '1') this.go(this.i - 1); }
  // ---- the four loops side by side, then four questions
  compare() {
    const ids = CH.slice(0, 4).map((c) => c[0]), names = ['AVNRT', 'AVRT (WPW)', 'Atrial flutter', 'VT around a scar'];
    this.root.innerHTML = `<p class="lead re-lead">Same idea every time: one impulse keeps finding recovered tissue ahead of it. <b>Ask one question: is the AV node part of the loop?</b></p>
      <div class="re-cmp"><table><thead><tr><td></td>${ids.map((id, i) => `<th scope="col"><a href="#/reentry${i ? `/${id}` : ''}">${names[i]}</a><div class="holo"><canvas data-m="${id}" aria-hidden="true"></canvas></div><canvas class="re-mini" data-e="${id}" role="img" aria-label="${names[i]} on the ECG, lead II"></canvas></th>`).join('')}</tr></thead>
      <tbody>${ROWS.map((r, k) => `<tr class="${k === 4 ? 'big' : ''}"><th scope="row">${r[0]}</th>${r.slice(1).map((x, i) => `<td data-n="${names[i]}"${k === 4 ? ` class="${x === 'Yes' ? 'yes' : 'no'}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <h2 class="re-qh">Check yourself</h2><div class="re-quiz">${QUIZ.map(([q, o], k) => `<fieldset class="panel" data-q="${k}"><legend>${q}</legend>${o.map((x, j) => `<button class="opt" data-o="${j}">${x}</button>`).join('')}<p class="feedback" aria-live="polite" hidden></p></fieldset>`).join('')}</div>
      <p class="small muted re-src">Fibrillation is different: many disorganized waves at once instead of one tidy loop. Sources: ${SRC.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(' · ')}</p>`;
    const ms = ids.map((id) => scene(id)), run = (m) => { const r = m.steps.find((s) => s.ring === 3 && /loops|2:1/.test(s.name) && s.at.at(-1)[1] - s.at[0][0] > 1.1); return r.at.at(-1)[1] - 1.1; }, from = ms.map(run), strip = () => ms.forEach((m, i) => { const { ctx, w, h } = fitCanvas(this.$(`[data-e="${m.id}"]`)); drawTrace(ctx, { x: 0, y: 0, w, h }, m.src.leads.II, FS, from[i], from[i] + 1.6, { base: m.id === 'vt' ? 0.4 : 0.72, gain: m.id === 'vt' ? 0.42 : 0.55, lineWidth: 1.8 }); }), draw = (s) => ms.forEach((m, i) => drawMap(this.$(`[data-m="${m.id}"]`), m, from[i] - m.lap * (m.id === 'flutter' ? 0 : 2) + ((s * 0.16) % (m.lap * 2)), { mini: true }));
    strip(); draw(0.8); this.rs = () => { strip(); draw(0.8); }; window.addEventListener('resize', this.rs);
    if (!still()) { const f = (now) => { if (!this.on) return; if (!document.hidden) draw(now / 1000); requestAnimationFrame(f); }; requestAnimationFrame(f); }
    this.root.addEventListener('click', (e) => { const b = e.target.closest('[data-o]'); if (!b) return; const f = b.closest('[data-q]'), [, , a, why] = QUIZ[f.dataset.q], ok = +b.dataset.o === a, p = f.querySelector('.feedback'); f.querySelectorAll('.opt').forEach((x) => { x.disabled = true; x.classList.toggle('right', +x.dataset.o === a); x.classList.toggle('wrong', x === b && !ok); }); p.hidden = false; p.classList.toggle('ok', ok); p.innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${why}`; });
  }
  stop() { this.on = false; window.removeEventListener('resize', this.rs); this.heart?.destroy(); }
}
