// "Leads & axis" page: where the electrodes go, what each lead looks at, how the heart vector
// becomes a deflection (the lead "sees" the vector's shadow on its own line), and axis practice.
// Every trace on this page comes from the same engine as the simulator, so the arrow on the
// wheel and the waves on the strips are two views of one heart vector.
import { Timeline, render, FS, LEAD_VEC } from './engine.js';
import { realIndex, realSource } from './sources.js';
import { REAL_CATS } from './content.js';
import { fitCanvas, drawTrace } from './trace.js';
import * as store from './store.js';
import { el, loadTorso, buildTorso, STEPS } from './electrodes.js';

let arrowId = 0; // each drawing gets its own arrowhead

const d2r = Math.PI / 180;
const LIMB = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF'];
const PREC = ['V1', 'V2', 'V3', 'V4', 'V5', 'V6'];
const ANGLE = { I: 0, II: 60, III: 120, aVR: -150, aVL: -30, aVF: 90 };
const HANGLE = { V1: 120, V2: 95, V3: 72, V4: 48, V5: 25, V6: 5 }; // horizontal plane, 0 = patient's left, 90 = anterior

// What each lead looks at. Coronary territories are the usual pattern, not a rule.
export const LEAD_INFO = {
  I:   { wall: 'High lateral', pos: 'LA (+) vs RA (−)', text: 'Bipolar lead from the right arm to the left arm, looking at the heart from the patient\'s left (0°). Sees the high lateral wall with aVL (usually the circumflex or a diagonal branch of the LAD).' },
  II:  { wall: 'Inferior', pos: 'LL (+) vs RA (−)', text: 'Right arm to left leg (+60°). It lies close to the normal direction of both atrial and ventricular activation, which is why P waves are easiest to see here and why it is the usual rhythm strip. Inferior wall with III and aVF (usually the RCA, sometimes the circumflex).' },
  III: { wall: 'Inferior', pos: 'LL (+) vs LA (−)', text: 'Left arm to left leg (+120°). Inferior wall. A small Q or T inversion in III alone can be normal and may change with breathing.' },
  aVR: { wall: 'Cavity (right shoulder)', pos: 'RA (+) vs average of LA + LL', text: 'Augmented lead looking from the right shoulder (−150°) into the cavity, so every wave is normally negative here. ST elevation in aVR with widespread ST depression suggests diffuse subendocardial ischemia (left main, three-vessel disease or severe demand). A positive P and QRS in aVR with negative ones in I: think limb-lead reversal or dextrocardia.' },
  aVL: { wall: 'High lateral', pos: 'LA (+) vs average of RA + LL', text: 'Looks from the left shoulder (−30°). High lateral wall with I. ST depression in aVL can be the earliest reciprocal sign of an inferior MI.' },
  aVF: { wall: 'Inferior', pos: 'LL (+) vs average of RA + LA', text: 'Looks straight up from the feet (+90°). Inferior wall with II and III. Together with lead I it gives the quadrant of the axis.' },
  V1:  { wall: 'Septal / right ventricle', pos: '4th intercostal space, right sternal border', text: 'Sits over the right ventricle and septum. Normally a small r then a deep S (septum depolarizes left→right, toward V1, then the big LV mass pulls away). The best lead for bundle branch blocks (rSR′ in RBBB, deep QS/rS in LBBB) and for P waves of flutter and AF.' },
  V2:  { wall: 'Septal', pos: '4th intercostal space, left sternal border', text: 'Septal lead with V1. Tall R with ST depression in V1–V3 can be a posterior MI seen in the mirror; check posterior leads V7–V9.' },
  V3:  { wall: 'Anterior', pos: 'Halfway between V2 and V4', text: 'Anterior wall (LAD). Usually the transition zone, where R and S are about equal, sits around V3–V4.' },
  V4:  { wall: 'Anterior / apex', pos: '5th intercostal space, mid-clavicular line', text: 'Anterior wall near the apex (LAD). Placed by counting rib spaces, not by nipple position, especially in women: put it under the breast.' },
  V5:  { wall: 'Low lateral', pos: 'Anterior axillary line, same level as V4', text: 'Low lateral wall with V6 (LAD diagonals or circumflex). Tall R waves here plus deep S in V1 are the voltage criteria for LVH.' },
  V6:  { wall: 'Low lateral', pos: 'Mid-axillary line, same level as V4', text: 'Looks from the patient\'s left side, nearly along lead I in the horizontal plane. Normally a small septal q then a tall R.' },
};

// how the machine builds the lead (Einthoven's triangle, Goldberger's augmented leads, Wilson's central terminal)
const HOW = (L) => (L[0] === 'V' ? `Compares ${L} with one reference point: RA, LA and LL averaged. That average stands for the center of the heart.`
  : L[0] === 'a' ? 'Compares one limb with the average of the other two, so the lead runs from the middle of the opposite side, through the heart, to its corner.'
    : 'Compares two limbs. The arms and left leg act as wires, so the lead runs along one side of a triangle around the heart.');

const MORPHS = [
  ['normal', 'Normal conduction'], ['rbbb', 'Right bundle branch block'], ['lbbb', 'Left bundle branch block'],
  ['rbbb_lafb', 'RBBB + left anterior fascicular block'], ['paced', 'RV apical pacing'],
  ['pvc_rv', 'PVC from the RV outflow tract'], ['pvc_lv', 'PVC from the left ventricle'],
];

const norm180 = (a) => { a = ((a + 180) % 360 + 360) % 360 - 180; return a === -180 ? 180 : a; };
export function axisCat(a) {
  a = norm180(a);
  if (a >= -30 && a <= 90) return 'normal';
  if (a < -30 && a >= -90) return 'lad';
  if (a > 90) return 'rad';
  return 'extreme';
}
export const CAT_NAME = { normal: 'Normal axis (−30° to +90°)', lad: 'Left axis deviation (−30° to −90°)', rad: 'Right axis deviation (+90° to +180°)', extreme: 'Extreme axis (−90° to ±180°)' };
const CAT_SHORT = { normal: 'Normal', lad: 'Left axis deviation', rad: 'Right axis deviation', extreme: 'Extreme ("northwest")' };
const CAUSES = {
  normal: 'Normal. Between 0° and −30° is still normal (sometimes called "physiologic left").',
  lad: 'Common causes: left anterior fascicular block (the most common), inferior MI, RV apical pacing, LBBB (some), WPW with certain pathways, hyperkalemia. LVH alone usually shifts it only a little.',
  rad: 'Common causes: right ventricular hypertrophy or acute right heart strain (e.g. large PE), lateral MI, left posterior fascicular block (a diagnosis of exclusion). Can be normal in children and young, slim adults. Also think of limb-lead reversal and dextrocardia.',
  extreme: 'Think: ventricular rhythm (VT), severe hyperkalemia, paced rhythm, or limb-lead reversal. Recheck the electrodes before believing it.',
};
const borderline = (a) => [-30, 90, -90, 180, -180].some((b) => Math.abs(norm180(a - b)) < 10);

// ---- one synthetic beat with a chosen morphology and (optionally) a chosen mean QRS axis ----
function qrsAxis(leads, t, dur) {
  let si = 0, sf = 0;
  for (let i = Math.floor(t * FS); i < Math.ceil((t + dur) * FS); i++) { si += leads.I[i]; sf += leads.aVF[i]; }
  return Math.atan2(sf, si) / d2r; // in this engine aVF is exactly the inferior (y) component
}
const baseCache = {};
export function makeBeat(morph, targetAxis = null, gain = 1) {
  const build = (rot) => {
    const tl = new Timeline(1.3, 5, { axis: 0, gain });
    const p = tl.P(0.12);
    const q = tl.QRS(0.28, { from: p, morph, rr: 0.9, info: { rot } });
    if (morph.startsWith('pvc')) { tl.events = tl.events.filter((e) => e.kind !== 'P'); q.from = null; }
    return { leads: render(tl), q, p: morph.startsWith('pvc') ? null : p };
  };
  let rot = 0;
  if (targetAxis != null) {
    if (baseCache[morph] == null) { const b = build(0); baseCache[morph] = qrsAxis(b.leads, b.q.t, b.q.dur); }
    rot = targetAxis - baseCache[morph];
  }
  const b = build(rot);
  // the heart vector, recovered from the leads (exact for this engine): x from I, y from aVF,
  // z (anterior) from V2 using its lead vector
  const n = b.leads.I.length, vx = new Float32Array(n), vy = new Float32Array(n), vz = new Float32Array(n);
  const v2 = LEAD_VEC.V2;
  for (let i = 0; i < n; i++) { vx[i] = b.leads.I[i]; vy[i] = b.leads.aVF[i]; vz[i] = (b.leads.V2[i] - v2[0] * vx[i] - v2[1] * vy[i]) / v2[2]; }
  b.vec = { x: vx, y: vy, z: vz };
  b.axis = qrsAxis(b.leads, b.q.t, b.q.dur);
  b.t0 = 0.04; b.t1 = Math.min(1.28, b.q.t + b.q.qt + 0.08);
  return b;
}

// ---- frontal (hexaxial) and horizontal wheels ----
const R = 112, C = 150;
const toXY = (deg, r = R) => [C + r * Math.cos(deg * d2r), C + r * Math.sin(deg * d2r)];
function arcPath(a0, a1, r) {
  const [x0, y0] = toXY(a0, r), [x1, y1] = toXY(a1, r);
  return `M${C} ${C} L${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}Z`;
}
const FIT = 0.62; // mm on the scan to units on the wheel
function backdrop(svg, plane, T) {
  if (plane === 'frontal') { // the scanned chest, centred on the heart
    const [x, y, w, h] = T.chest.box, k = 0.86, id = `wc${++arrowId}`; el('circle', { cx: C, cy: C, r: R }, el('clipPath', { id }, el('defs', {}, svg)));
    el('image', { class: 'wh-chest', href: 'assets/chest.webp', x: C + (x - 24) * k, y: C + (y + 1237) * k, width: w * k, height: h * k, 'clip-path': `url(#${id})` }, svg); return;
  }
  const s = T.slice, g = el('g', { transform: `translate(${C - s.ctr[0] * FIT} ${C - s.ctr[1] * FIT}) scale(${FIT})` }, svg);
  for (const k of ['skin', 'lung', 'heart', 'blood', 'aorta', 'cart', 'bone']) el('path', { class: `sl-${k}`, d: s[k], 'fill-rule': 'evenodd' }, g);
}
function buildWheel(svg, plane, T) {
  const cut = plane !== 'frontal' && T, ends = {};
  svg.setAttribute('viewBox', T ? (cut ? '-4 4 316 244' : '-22 0 344 300') : '0 0 300 300');
  const w = {}; if (T) backdrop(svg, plane, T);
  if (cut) for (const [k, [x, y]] of Object.entries(T.sites)) { const dx = (x - T.slice.ctr[0]) * FIT, dy = (-y - T.slice.ctr[1]) * FIT; ends[k] = [C + dx, C + dy]; }
  if (plane === 'frontal') {
    el('path', { class: 'sec sec-normal', d: arcPath(-30, 90, R) }, svg);
    el('path', { class: 'sec sec-lad', d: arcPath(-90, -30, R) }, svg);
    el('path', { class: 'sec sec-rad', d: arcPath(90, 180, R) }, svg);
    el('path', { class: 'sec sec-ext', d: arcPath(-180, -90, R) }, svg);
  }
  if (!cut) el('circle', { class: 'wheel-ring', cx: C, cy: C, r: R }, svg);
  if (!cut) for (let a = 0; a < 360; a += 30) { const [x0, y0] = toXY(a, R - 4), [x1, y1] = toXY(a, R + 4); el('line', { class: 'wheel-tick', x1: x0, y1: y0, x2: x1, y2: y1 }, svg); }
  w.axes = {};
  const set = plane === 'frontal' ? ANGLE : HANGLE;
  for (const [L, a] of Object.entries(set)) {
    const g = el('g', { class: 'lead-axis', 'data-l': L }, svg);
    const [x1, y1] = ends[L] || toXY(a, R), [x0, y0] = plane === 'frontal' ? toXY(a + 180, R) : [C, C];
    el('line', { x1: x0, y1: y0, x2: x1, y2: y1 }, g);
    const out = Math.hypot(x1 - C, y1 - C), side = ends[L] ? 0 : Math.cos(a * d2r), [tx, ty] = ends[L] ? [C + (x1 - C) * (1 + 13 / out), C + (y1 - C) * (1 + 13 / out)] : toXY(a, R + 10);
    el('text', { x: tx, y: ty + (ends[L] ? 4 : 4 + 8 * Math.sin(a * d2r) * (Math.abs(side) < 0.9)), 'text-anchor': side > 0.3 ? 'start' : side < -0.3 ? 'end' : 'middle' }, g).textContent = plane === 'frontal' ? `${L} ${a > 0 ? '+' : ''}${a}°` : L;
    el('circle', { cx: x1, cy: y1, r: 3.2 }, g);
    w.axes[L] = g;
  }
  w.loop = el('path', { class: 'vloop' }, svg);
  w.trail = el('path', { class: 'vtrail' }, svg);
  w.mean = el('line', { class: 'vmean', x1: C, y1: C, x2: C, y2: C }, svg);
  w.meanTxt = el('text', { class: 'vmean-t' }, svg);
  w.proj = el('line', { class: 'vproj', x1: C, y1: C, x2: C, y2: C }, svg);
  w.drop = el('line', { class: 'vdrop', x1: C, y1: C, x2: C, y2: C }, svg);
  w.arrow = el('line', { class: 'varrow', x1: C, y1: C, x2: C, y2: C, 'marker-end': `url(#ah-${plane}${++arrowId})` }, svg);
  const defs = el('defs', {}, svg);
  const m = el('marker', { id: `ah-${plane}${arrowId}`, viewBox: '0 0 10 10', refX: 7, refY: 5, markerWidth: 5, markerHeight: 5, orient: 'auto-start-reverse' }, defs);
  el('path', { d: 'M0 0L10 5L0 10z', class: 'varrow-head' }, m);
  w.guess = el('line', { class: 'vguess', x1: C, y1: C, x2: C, y2: C }, svg);
  w.truth = el('line', { class: 'vtruth', x1: C, y1: C, x2: C, y2: C }, svg);
  el('circle', { class: 'wheel-c', cx: C, cy: C, r: 3 }, svg);
  return w;
}

// ---------------------------------------------------------------- page
export class AxisPage {
  constructor(main) {
    this.main = main;
    main.innerHTML = `
      <section class="axis-page">
        <div class="page-head">
          <p class="eyebrow">Leads &amp; axis</p>
          <h1>How each lead sees the heart</h1>
          <p class="lead">Every lead is a camera looking at the same electrical arrow (the heart vector) from its own angle. A wave is upright when the arrow points toward the lead's positive pole, downward when it points away, and small or biphasic when it runs across the lead. Pick a lead, then watch the arrow's "shadow" on that lead's line become the wave.</p>
        </div>
        <div class="lead-stage">
          <div class="holo"><div class="holo-bar"><span class="title">Where the electrodes go</span><span class="sp"></span><button class="chip on" id="marks" aria-pressed="true">Landmarks</button></div><svg class="torso" id="torso" role="group" aria-label="Scanned chest with the ten electrodes. Pick a lead to see which ones it uses."></svg></div>
          <div class="panel lead-pick">
            <div class="lchips" id="leadchips">${[...LIMB, ...PREC].map((L) => `<button class="chip" data-l="${L}">${L}</button>`).join('')}</div>
            <div class="lead-info" id="leadinfo" aria-live="polite"></div>
            <details class="place"><summary>Place the chest leads in this order</summary><ol class="place-steps">${STEPS.map(([k, t]) => `<li data-s="${k}"><b>${k}</b><span>${t}</span></li>`).join('')}</ol></details>
            <p class="small muted place-note">Limb electrodes go on the inner wrists and just above the ankles. RL is only the ground: no lead is measured from it. Colors are the US cable colors. <a href="https://litfl.com/ecg-lead-positioning/" target="_blank" rel="noopener">More on LITFL</a></p>
          </div>
        </div>
        <div class="axis-views">
          <figure class="holo av"><div class="holo-bar"><span class="title">Limb leads: the view from the front</span><span class="sp"></span><span class="small" id="axread"></span></div><svg class="wheel" id="wf" role="img" aria-label="The six limb leads around the heart, with the heart vector"></svg><figcaption>Patient’s left is on your right</figcaption></figure>
          <figure class="holo av"><div class="holo-bar"><span class="title">Chest leads: a slice, seen from above</span></div><svg class="wheel" id="wh" role="img" aria-label="Slice of the chest at the fourth rib space with the six chest leads and the heart vector"></svg><figcaption>Front of the chest at the bottom</figcaption></figure>
        </div>
        <div class="axis-play">
          <div class="holo"><div class="holo-bar"><span class="title" id="biglbl" style="text-transform:none">Lead II</span><span class="sp"></span><span class="small muted" id="phase"></span></div><canvas class="axis-big" id="big"></canvas>
            <div class="mini12" id="mini12">${[...LIMB, ...PREC].map((L) => `<canvas data-l="${L}" title="Show lead ${L}"></canvas>`).join('')}</div></div>
          <div class="panel axis-ctl">
            <label class="small muted">Conduction</label>
            <select id="morph" aria-label="QRS shape">${MORPHS.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select>
            <label class="small muted" for="rot">Mean QRS axis <b id="rotv"></b></label>
            <input type="range" id="rot" min="-180" max="180" step="5" value="60">
            <div class="lchips" id="presets"><button class="chip" data-a="60">Normal +60°</button><button class="chip" data-a="-60">Left −60°</button><button class="chip" data-a="120">Right +120°</button><button class="chip" data-a="-140">Extreme −140°</button></div>
            <p class="small muted" id="rotnote">The axis slider turns a normal QRS loop. Pick a conduction problem to see the axis it really produces.</p>
            <label class="small muted">Speed</label>
            <div class="lchips" id="speeds"><button class="chip" data-s="0.1">0.1×</button><button class="chip on" data-s="0.25">0.25×</button><button class="chip" data-s="0.5">0.5×</button><button class="chip" data-s="1">1×</button><button class="chip" id="pause">Pause</button></div>
          </div>
        </div>
        <div class="panel method">
          <div class="panel-h"><h2>Finding the axis in 10 seconds</h2></div>
          <ol>
            <li><b>Lead I</b>: net positive (more above the line than below) means the arrow points to the patient's left.</li>
            <li><b>aVF</b>: net positive means it points down (inferior). I and aVF both positive = normal quadrant (0° to +90°).</li>
            <li><b>I positive but aVF negative?</b> Check <b>lead II</b>. II positive: still normal (0° to −30°). II negative: left axis deviation (beyond −30°).</li>
            <li><b>I negative, aVF positive</b> = right axis deviation. <b>Both negative</b> = extreme axis.</li>
            <li>For a number: find the most <b>isoelectric</b> limb lead (smallest or most equally biphasic). The axis is 90° from it, toward whichever lead at 90° is positive.</li>
          </ol>
        </div>
        <div class="panel practice" id="practice">
          <div class="panel-h"><h2>Axis practice</h2><span class="sp"></span>
            <div class="lchips"><button class="chip on" data-src="sim">Synthetic (any axis)</button><button class="chip" data-src="real">Real 12-leads</button></div>
            <div class="lchips"><button class="chip on" data-ans="quad">4 choices</button><button class="chip" data-ans="exact">Exact (click the wheel)</button></div>
          </div>
          <div class="prac-body">
            <div class="holo prac-strips"><canvas id="pc"></canvas></div>
            <div class="prac-side">
              <p class="prompt" id="pprompt"></p>
              <div class="opts" id="popts"></div>
              <div class="holo prac-wheel" id="pwheelbox" hidden><svg class="wheel" id="pw"></svg></div>
              <div class="feedback" id="pfb" aria-live="polite" hidden></div>
              <div class="after"><span class="muted small" id="pscore"></span><span class="sp"></span><button class="btn primary" id="pnext">Next ›</button></div>
            </div>
          </div>
          <p class="small muted" id="psrc"></p>
        </div>
      </section>`;
    this.$ = (s) => main.querySelector(s);
    // the page needs the scanned chest first; without it the wheels still work
    loadTorso().catch(() => null).then((T) => { if (!this.dead && main.contains(this.$('#torso'))) this.start(T); });
  }
  start(T) {
    this.$('.place').open = innerWidth > 1100;
    if (T) this.torso = buildTorso(this.$('#torso'), T); else { this.$('.lead-stage .holo').hidden = true; this.$('.place').hidden = true; }
    this.wf = buildWheel(this.$('#wf'), 'frontal', T);
    this.wh = buildWheel(this.$('#wh'), 'horizontal', T);
    this.$('#marks').onclick = (e) => { const on = e.target.classList.toggle('on'); e.target.setAttribute('aria-pressed', on); if (this.torso) this.torso.marks.style.display = on ? '' : 'none'; };
    this.$('#torso').onkeydown = (e) => { const g = e.target.closest('.elec'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); this.$('#torso').onclick(e); } };
    this.lead = 'II'; this.speed = 0.25; this.paused = false; this.morph = 'normal'; this.target = 60;
    this.$('#leadchips').onclick = (e) => { const b = e.target.closest('[data-l]'); if (b) this.pick(b.dataset.l); };
    this.$('#mini12').onclick = (e) => { const b = e.target.closest('[data-l]'); if (b) this.pick(b.dataset.l); };
    for (const svg of [this.$('#wf'), this.$('#wh')]) svg.onclick = (e) => { const g = e.target.closest('.lead-axis'); if (g) this.pick(g.dataset.l); };
    this.$('#torso').onclick = (e) => { const g = e.target.closest('.elec'); if (!g) return; const k = g.dataset.e; this.pick(k.startsWith('V') ? k : { RA: 'aVR', LA: 'aVL', LL: 'aVF', RL: 'II' }[k]); };
    this.$('#morph').onchange = (e) => { this.morph = e.target.value; this.rebuild(); };
    this.$('#rot').oninput = (e) => { this.target = +e.target.value; this.morph = 'normal'; this.$('#morph').value = 'normal'; this.rebuild(); };
    this.$('#presets').onclick = (e) => { const b = e.target.closest('[data-a]'); if (!b) return; this.target = +b.dataset.a; this.$('#rot').value = this.target; this.morph = 'normal'; this.$('#morph').value = 'normal'; this.rebuild(); };
    this.$('#speeds').onclick = (e) => {
      const b = e.target.closest('.chip'); if (!b) return;
      if (b.id === 'pause') { this.paused = !this.paused; b.classList.toggle('on', this.paused); b.textContent = this.paused ? 'Play' : 'Pause'; return; }
      this.speed = +b.dataset.s; this.$('#speeds').querySelectorAll('[data-s]').forEach((c) => c.classList.toggle('on', c === b));
    };
    this.rebuild(); this.pick('II');
    this.t = this.beat.t0; this.last = performance.now();
    const loop = (now) => { if (this.dead) return; this.frame(now); this.raf = requestAnimationFrame(loop); };
    this.raf = requestAnimationFrame(loop);
    this.onResize = () => this.drawStrips(true); window.addEventListener('resize', this.onResize);
    this.practice = new AxisPractice(this);
  }
  stop() { this.dead = true; cancelAnimationFrame(this.raf); if (this.onResize) window.removeEventListener('resize', this.onResize); }
  key(e) { this.practice?.key(e); }

  rebuild() {
    this.beat = makeBeat(this.morph, this.morph === 'normal' ? this.target : null);
    const a = Math.round(this.beat.axis);
    this.$('#rotv').textContent = `${a > 0 ? '+' : ''}${a}°`;
    this.$('#axread').textContent = `QRS axis ${a > 0 ? '+' : ''}${a}° · ${CAT_SHORT[axisCat(a)]}`;
    if (this.morph !== 'normal') this.$('#rot').value = a;
    // QRS loop on both wheels and the mean axis on the frontal wheel
    const q = this.beat.q, v = this.beat.vec;
    let mx0 = 0.6; for (let i = 0; i < v.x.length; i++) mx0 = Math.max(mx0, Math.hypot(v.x[i], v.y[i]), Math.hypot(v.x[i], v.z[i]));
    const k = this.k = Math.min(R / 1.5, (R - 10) / mx0);
    const pts = (fx, fy) => { let s = ''; for (let i = Math.floor(q.t * FS); i < Math.ceil((q.t + q.dur) * FS); i++) s += `${s ? 'L' : 'M'}${(C + fx[i] * k).toFixed(1)} ${(C + fy[i] * k).toFixed(1)}`; return s; };
    this.wf.loop.setAttribute('d', pts(v.x, v.y));
    this.wh.loop.setAttribute('d', pts(v.x, v.z));
    const [mx, my] = toXY(a, R - 6);
    this.wf.mean.setAttribute('x2', mx); this.wf.mean.setAttribute('y2', my);
    const [tx, ty] = toXY(a, R - 44);
    this.wf.meanTxt.setAttribute('x', tx); this.wf.meanTxt.setAttribute('y', ty);
    this.wf.meanTxt.textContent = 'mean';
    this.drawStrips(true);
  }
  pick(L) {
    this.lead = L;
    this.$('#leadchips').querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c.dataset.l === L));
    for (const w of [this.wf, this.wh]) for (const [k, g] of Object.entries(w.axes)) g.classList.toggle('on', k === L);
    const info = LEAD_INFO[L];
    this.$('#leadinfo').innerHTML = `<b>${L}</b> <span class="tag">${info.wall}</span> <span class="muted small">${info.pos}</span><p>${info.text}</p><p class="small muted lead-how">${HOW(L)}</p>`;
    this.$('#biglbl').textContent = `Lead ${L}`;
    this.torso?.show(L); this.$('.place-steps').querySelectorAll('li').forEach((li) => li.classList.toggle('on', li.dataset.s === L));
    this.drawStrips(true);
  }
  frame(now) {
    const dt = Math.min(0.1, (now - this.last) / 1000); this.last = now;
    const b = this.beat;
    if (!this.paused) { this.t += dt * this.speed; if (this.t > b.t1 + 0.35) this.t = b.t0; }
    const t = Math.min(this.t, b.t1);
    const i = Math.max(0, Math.min(b.vec.x.length - 1, Math.round(t * FS)));
    const v = b.vec, k = this.k;
    const tip = (w, x, y) => { w.arrow.setAttribute('x2', C + x * k); w.arrow.setAttribute('y2', C + y * k); };
    tip(this.wf, v.x[i], v.y[i]); tip(this.wh, v.x[i], v.z[i]);
    // QRS trail
    const q = b.q, qa = Math.floor(q.t * FS), qb = Math.min(i, Math.ceil((q.t + q.dur) * FS));
    const trail = (fx, fy) => { if (i < qa) return ''; let s = ''; for (let j = qa; j <= qb; j++) s += `${s ? 'L' : 'M'}${(C + fx[j] * k).toFixed(1)} ${(C + fy[j] * k).toFixed(1)}`; return s; };
    this.wf.trail.setAttribute('d', trail(v.x, v.y)); this.wh.trail.setAttribute('d', trail(v.x, v.z));
    // projection ("shadow") on the selected lead
    const L = this.lead, frontal = !L.startsWith('V');
    const w = frontal ? this.wf : this.wh, other = frontal ? this.wh : this.wf;
    other.proj.setAttribute('x2', C); other.proj.setAttribute('y2', C); other.drop.setAttribute('x2', C); other.drop.setAttribute('y2', C); other.drop.setAttribute('x1', C); other.drop.setAttribute('y1', C);
    const ang = (frontal ? ANGLE[L] : HANGLE[L]) * d2r, ux = Math.cos(ang), uy = Math.sin(ang);
    const vx = v.x[i], vy = frontal ? v.y[i] : v.z[i], p = vx * ux + vy * uy;
    w.proj.setAttribute('x2', C + p * ux * k); w.proj.setAttribute('y2', C + p * uy * k);
    w.proj.classList.toggle('neg', p < 0);
    w.drop.setAttribute('x1', C + vx * k); w.drop.setAttribute('y1', C + vy * k); w.drop.setAttribute('x2', C + p * ux * k); w.drop.setAttribute('y2', C + p * uy * k);
    // phase label
    const ph = b.p && t >= b.p.t && t < b.p.t + 0.11 ? 'P wave: atria depolarizing' : t >= q.t && t < q.t + q.dur ? 'QRS: ventricles depolarizing' : t >= q.t + q.dur && t < q.t + q.qt ? (t < q.t + q.qt - 0.17 ? 'ST segment: ventricles fully depolarized, little net vector' : 'T wave: ventricles repolarizing') : 'Baseline: no net vector';
    this.$('#phase').textContent = ph;
    this.drawCursor(t);
  }
  drawStrips() {
    const b = this.beat;
    const cv = this.$('#big');
    const { ctx, w, h } = fitCanvas(cv);
    this.bigBox = { x: 0, y: 0, w, h };
    const pxs = w / (b.t1 - b.t0);
    this.bigGain = Math.min(1, (h * 0.36) / (pxs / 25 * 10)); // shrink like a monitor's size setting so the beat fits
    drawTrace(ctx, this.bigBox, b.leads[this.lead], FS, b.t0, b.t1, { base: 0.55, lineWidth: 2.2, label: `${this.lead}   \u00d7${this.bigGain.toFixed(2)} size (beat stretched in time)`, gain: this.bigGain });
    this.bigImg = ctx.getImageData(0, 0, cv.width, cv.height);
    this.$('#mini12').querySelectorAll('canvas').forEach((m) => {
      const L = m.dataset.l; const f = fitCanvas(m);
      drawTrace(f.ctx, { x: 0, y: 0, w: f.w, h: f.h }, b.leads[L], FS, b.t0, b.t1, { base: 0.58, lineWidth: 1.2, label: L, gain: 0.45, color: L === this.lead ? '#0b57b8' : undefined });
      m.classList.toggle('on', L === this.lead);
    });
  }
  drawCursor(t) {
    const cv = this.$('#big'); if (!this.bigImg) return;
    const ctx = cv.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.putImageData(this.bigImg, 0, 0);
    const dpr = cv.width / this.bigBox.w; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const b = this.beat, x = (t - b.t0) / (b.t1 - b.t0) * this.bigBox.w;
    ctx.strokeStyle = 'rgba(179, 38, 30, 0.75)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.bigBox.h); ctx.stroke();
    const i = Math.round(t * FS), y = this.bigBox.h * 0.55 - b.leads[this.lead][i] * (this.bigBox.w / (b.t1 - b.t0) / 25) * 10 * this.bigGain;
    ctx.fillStyle = '#b3261e'; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill();
  }
}

// ---------------------------------------------------------------- practice
class AxisPractice {
  constructor(page) {
    this.page = page; this.$ = page.$;
    this.src = 'sim'; this.ans = 'quad'; this.n = 0; this.right = 0;
    this.wheel = buildWheel(this.$('#pw'), 'frontal');
    this.$('#pw').classList.add('pwheel');
    this.$('#practice').querySelectorAll('[data-src]').forEach((b) => b.onclick = () => { this.src = b.dataset.src; this.$('#practice').querySelectorAll('[data-src]').forEach((c) => c.classList.toggle('on', c === b)); this.next(); });
    this.$('#practice').querySelectorAll('[data-ans]').forEach((b) => b.onclick = () => { this.ans = b.dataset.ans; this.$('#practice').querySelectorAll('[data-ans]').forEach((c) => c.classList.toggle('on', c === b)); this.next(); });
    this.$('#pnext').onclick = () => this.next();
    this.$('#pw').addEventListener('click', (e) => this.wheelClick(e));
    this.next();
  }
  key(e) {
    if (e.target.matches('input, select, textarea')) return;
    const k = { 1: 0, 2: 1, ' ': 2, 3: 2, 4: 3 }[e.key];
    if (this.q && !this.q.done && this.ans === 'quad' && k != null) { e.preventDefault(); this.answer(['normal', 'lad', 'rad', 'extreme'][k]); }
    else if (this.q?.done && (k != null || e.key === 'Enter' || e.key === 'n' || e.key === 'ArrowRight')) { e.preventDefault(); this.next(); }
  }
  async next() {
    const token = (this.token = {});
    let q;
    if (this.src === 'real') {
      const idx = await realIndex();
      const recs = idx.records.filter((r) => r.leadset === '12' && r.measured?.axis != null);
      const meta = recs[Math.floor(Math.random() * recs.length)];
      const s = await realSource(meta.id);
      if (token !== this.token) return;
      const bt = s.beats.find((t) => t > 1.2) ?? 1.5;
      q = { kind: 'real', axis: norm180(meta.measured.axis), leads: s.leads, fs: s.fs, t0: bt - 0.5, t1: bt + 1.3, meta };
    } else {
      const cat = ['normal', 'lad', 'rad', 'extreme'][Math.floor(Math.random() * 4)];
      const rng = { normal: [-22, 82], lad: [-82, -38], rad: [98, 172], extreme: [-172, -98] }[cat];
      const a = Math.round(rng[0] + Math.random() * (rng[1] - rng[0]));
      const b = makeBeat('normal', a, 0.85 + Math.random() * 0.4);
      q = { kind: 'sim', axis: norm180(Math.round(b.axis)), leads: b.leads, fs: FS, t0: b.t0, t1: b.t1 };
    }
    q.cat = axisCat(q.axis); q.started = performance.now();
    this.q = q;
    this.draw();
    this.$('#pfb').hidden = true;
    this.$('#pnext').hidden = true;
    this.$('#psrc').textContent = q.kind === 'real' ? `Real recording: PTB-XL (CC BY 4.0). Axis measured by the GE 12SL algorithm (PTB-XL+). Real records here have no clear right axis deviation; use Synthetic mode to practice RAD.` : 'Synthetic: a normal QRS loop turned to a random axis by this site\'s heart-vector engine. Good for practicing the method; the real records show real disease.';
    for (const k of ['guess', 'truth']) { this.wheel[k].setAttribute('x2', C); this.wheel[k].setAttribute('y2', C); }
    if (this.ans === 'quad') {
      this.$('#pprompt').textContent = 'Which axis is this? Look at the limb leads.';
      this.$('#pwheelbox').hidden = true;
      this.$('#popts').innerHTML = ['normal', 'lad', 'rad', 'extreme'].map((c, i) => `<button class="opt" data-c="${c}"><span class="kbd">${i + 1}</span>${CAT_SHORT[c]}</button>`).join('');
      this.$('#popts').querySelectorAll('.opt').forEach((b) => b.onclick = () => this.answer(b.dataset.c));
    } else {
      this.$('#pprompt').textContent = 'Click the wheel where you think the mean QRS axis points.';
      this.$('#popts').innerHTML = '';
      this.$('#pwheelbox').hidden = false;
    }
  }
  draw() {
    const q = this.q, cv = this.$('#pc');
    const { ctx, w, h } = fitCanvas(cv);
    const cw = w / 3, ch = h / 2;
    LIMB.forEach((L, k) => {
      const box = { x: (k % 3) * cw, y: Math.floor(k / 3) * ch, w: cw - 2, h: ch - 2 };
      drawTrace(ctx, box, q.leads[L], q.fs, q.t0, q.t1, { base: 0.56, label: L, lineWidth: 1.6, gain: Math.min(1, ch / 200) });
    });
  }
  wheelClick(e) {
    if (!this.q || this.q.done || this.ans !== 'exact') return;
    const svg = this.$('#pw'), r = svg.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * 300 - C, y = (e.clientY - r.top) / r.height * 300 - C;
    const a = Math.round(Math.atan2(y, x) / d2r);
    this.answer(axisCat(a), a);
  }
  answer(cat, deg = null) {
    const q = this.q; if (q.done) return; q.done = true;
    const tol = q.kind === 'real' ? 25 : 20;
    let ok;
    if (deg != null) ok = Math.abs(norm180(deg - q.axis)) <= tol;
    else ok = cat === q.cat || (q.kind === 'real' && borderline(q.axis) && axisCat(q.axis + 10) === cat) || (q.kind === 'real' && borderline(q.axis) && axisCat(q.axis - 10) === cat);
    this.n++; if (ok) this.right++;
    store.record({ qtype: 'axis', item: `ax:${q.cat}`, correct: ok, picked: deg ?? cat, answer: q.axis, ms: Math.round(performance.now() - q.started), source: q.kind, rec: q.meta?.id });
    this.$('#popts').querySelectorAll('.opt').forEach((b) => { b.disabled = true; if (b.dataset.c === q.cat) b.classList.add('right'); else if (b.dataset.c === cat && !ok) b.classList.add('wrong'); });
    this.$('#pwheelbox').hidden = false;
    const put = (line, a) => { const [x, y] = toXY(a, R - 4); line.setAttribute('x2', x); line.setAttribute('y2', y); };
    put(this.wheel.truth, q.axis); if (deg != null) put(this.wheel.guess, deg);
    const A = q.axis, pos = (L) => Math.cos((A - ANGLE[L]) * d2r) > 0;
    const iso = LIMB.reduce((m, L) => Math.abs(Math.cos((A - ANGLE[L]) * d2r)) < Math.abs(Math.cos((A - ANGLE[m]) * d2r)) ? L : m, 'I');
    const sgn = (L) => (pos(L) ? 'net positive' : 'net negative');
    let why = `<p>Lead I is ${sgn('I')} (arrow toward the patient's ${pos('I') ? 'left' : 'right'}) and aVF is ${sgn('aVF')} (arrow pointing ${pos('aVF') ? 'down' : 'up'}).`;
    if (pos('I') && !pos('aVF')) why += ` That is the borderline quadrant, so lead II decides: II is ${sgn('II')}, so the axis is ${pos('II') ? 'between 0° and −30° (still normal)' : 'beyond −30° (left axis deviation)'}.`;
    why += `</p><p>The most isoelectric limb lead is <b>${iso}</b>, so the axis is about 90° away from it.</p>`;
    const sign = (a) => `${a > 0 ? '+' : ''}${Math.round(a)}°`;
    this.$('#pfb').className = `feedback${ok ? ' ok' : ''}`;
    this.$('#pfb').innerHTML = `<p><b>${ok ? 'Correct.' : 'Not quite.'}</b> The mean QRS axis is <b>${sign(A)}</b>: ${CAT_NAME[q.cat]}.${deg != null ? ` You picked ${sign(deg)} (within ±${tol}° counts).` : ''}${q.kind === 'real' && borderline(A) ? ' It sits on a boundary, so either neighboring answer is accepted.' : ''}</p>${why}
      ${q.kind === 'real' ? `<p>This record: <b>${REAL_CATS[q.meta.category]?.name || q.meta.category}</b>${q.meta.age ? `, ${q.meta.age >= 90 ? 'over 89' : q.meta.age}${q.meta.sex ? ` ${q.meta.sex}` : ''}` : ''}.</p>` : ''}
      <details><summary>${q.cat === 'normal' ? 'About the normal range' : `What causes ${CAT_SHORT[q.cat].toLowerCase()}?`}</summary><p>${CAUSES[q.cat]}</p></details>`;
    this.$('#pfb').hidden = false;
    this.$('#pnext').hidden = false;
    this.$('#pscore').textContent = `${this.right} / ${this.n} this visit`;
  }
}
