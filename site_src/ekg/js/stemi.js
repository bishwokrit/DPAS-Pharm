// STEMI territories and mimics: which leads look at which wall, which artery usually feeds it,
// the reciprocal leads, the threshold criteria, and a "where is it?" drill on real PTB-XL ECGs.
// Criteria follow the Fourth Universal Definition of Myocardial Infarction (2018).
// Artery-to-segment mapping is the AHA 17-segment standard (Cerqueira et al., Circulation 2002);
// real coronary anatomy varies, so the artery is "usually", never "always".
import { realIndex, realSource } from './sources.js';
import { REAL_CATS } from './content.js';
import { fitCanvas, draw12 } from './trace.js';
import { STEPS, ageText } from './twelve.js';
import * as store from './store.js';

const GRID = [['I', 'aVR', 'V1', 'V4'], ['II', 'aVL', 'V2', 'V5'], ['III', 'aVF', 'V3', 'V6']];
const EXTRA = ['V4R', 'V7', 'V8', 'V9'];

export const TERRITORIES = [
  { id: 'inferior', name: 'Inferior', up: ['II', 'III', 'aVF'], down: ['I', 'aVL'], seg: [3, 4, 9, 10, 15], artery: 'RCA (about 80%) or circumflex',
    points: ['ST elevation in III greater than in II, plus ST depression in I and aVL, favours the RCA.', 'The AV node is usually supplied by the RCA: watch for bradycardia and AV block (often transient).', 'Always check for right ventricular involvement (V4R) and posterior extension (ST depression V1–V3).'] },
  { id: 'septal', name: 'Septal', up: ['V1', 'V2'], down: [], seg: [2, 8, 14], artery: 'LAD (septal branches)',
    points: ['Rarely isolated: usually part of an anterior (anteroseptal) infarct.', 'New RBBB with anterior ST elevation suggests a proximal LAD occlusion.'] },
  { id: 'anterior', name: 'Anterior', up: ['V1', 'V2', 'V3', 'V4'], down: ['II', 'III', 'aVF'], seg: [1, 2, 7, 8, 13, 14, 17], artery: 'LAD',
    points: ['The largest territory: highest risk of pump failure, cardiogenic shock and VF.', 'Proximal LAD clues: ST elevation also in I and aVL (and aVR), with inferior ST depression.', 'Reciprocal inferior depression is not always present.'] },
  { id: 'lateral', name: 'Lateral', up: ['I', 'aVL', 'V5', 'V6'], down: ['II', 'III', 'aVF'], seg: [5, 6, 11, 12, 16], artery: 'Circumflex, or a diagonal branch of the LAD',
    points: ['Often subtle: the ST elevation in I and aVL can be small; inferior ST depression may be the clue.', 'Circumflex occlusions can be nearly silent on the 12-lead.', '"South African flag" sign: ST elevation in I, aVL and V2 with depression in III points to the first diagonal.'] },
  { id: 'posterior', name: 'Posterior', up: ['V7', 'V8', 'V9'], down: ['V1', 'V2', 'V3'], seg: [4, 5, 10, 11], artery: 'Circumflex or RCA (posterior descending branch)',
    points: ['No standard lead faces the back, so look at the mirror image in V1–V3: horizontal ST depression, tall broad R waves and upright T waves.', 'Confirm with posterior leads V7–V9: ST elevation ≥0.5 mm (≥1 mm in men under 40).', 'Posterior STEMI is a STEMI-equivalent: it needs the same urgent reperfusion.'] },
  { id: 'rv', name: 'Right ventricle', up: ['V4R', 'V1'], down: [], seg: [], artery: 'Proximal RCA',
    points: ['Right-sided lead V4R: ST elevation ≥0.5 mm (≥1 mm in men under 30).', 'Clues on the standard ECG: inferior STEMI with III > II and ST elevation in V1.', 'Hypotension with clear lungs and a raised JVP: the RV is preload-dependent. Give fluids; avoid nitrates and diuretics.'] },
];
const CRITERIA = `New ST elevation at the J point in <b>two contiguous leads</b>:
  <ul><li><b>≥1 mm</b> (0.1 mV) in all leads other than V2–V3</li>
  <li><b>V2–V3:</b> ≥2 mm in men ≥40, ≥2.5 mm in men under 40, ≥1.5 mm in women</li>
  <li><b>V7–V9:</b> ≥0.5 mm (≥1 mm in men under 40) · <b>V3R/V4R:</b> ≥0.5 mm (≥1 mm in men under 30)</li></ul>
  Reciprocal ST depression makes a real STEMI more likely. LBBB, paced rhythm and LVH change the rules (see the mimics below).`;
const MIMICS = [
  ['Early repolarization', 'Concave ST elevation (mostly V2–V5), often a notched J point, tall T waves in proportion to the QRS, no reciprocal depression, no Q waves; young and healthy.', 'early_repol'],
  ['Acute pericarditis', 'Widespread concave ST elevation across territories, PR depression (PR elevation in aVR), no reciprocal depression except aVR and V1, no Q waves; pleuritic, positional chest pain, sometimes a rub.', null],
  ['Left bundle branch block / RV pacing', 'ST elevation in V1–V3 is expected ("appropriate discordance"). Look for concordant ST elevation ≥1 mm or concordant ST depression in V1–V3 (Sgarbossa), or excessive discordance (modified Sgarbossa: ST/S ratio ≤ −0.25).', 'lbbb'],
  ['Left ventricular hypertrophy', 'ST elevation in V1–V3 with deep S waves, and lateral "strain" depression. Elevation is in proportion to the huge voltages.', 'lvh'],
  ['Brugada pattern', 'Coved ST elevation ≥2 mm in V1–V2 descending into an inverted T, with an RBBB-like look, confined to V1–V2.', null],
  ['LV aneurysm (old infarct)', 'Persistent ST elevation with deep Q waves weeks after an infarct; T waves small relative to the QRS.', null],
  ['Hyperkalemia', 'Peaked T waves; at higher levels wide QRS, and V1–V2 ST elevation ("pseudo-STEMI" or Brugada-like) can appear.', null],
  ['Takotsubo cardiomyopathy', 'Anterior ST elevation that cannot be told apart from LAD occlusion on the ECG: angiography decides.', null],
];

// AHA 17-segment bullseye: anterior at the top, septum on the left, lateral on the right.
function bullseye(svg) {
  const C = 120, NS = 'http://www.w3.org/2000/svg';
  const mk = (t, a) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); svg.appendChild(e); return e; };
  const pt = (r, deg) => [C + r * Math.cos(deg * Math.PI / 180), C + r * Math.sin(deg * Math.PI / 180)];
  const sector = (r0, r1, a0, a1) => { const [x0, y0] = pt(r1, a0), [x1, y1] = pt(r1, a1), [x2, y2] = pt(r0, a1), [x3, y3] = pt(r0, a0); return `M${x0} ${y0}A${r1} ${r1} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 0 0 ${x3} ${y3}Z`; };
  svg.setAttribute('viewBox', '-26 0 292 240');
  const segs = {};
  // screen angles: -90 = top. Basal and mid rings: segment 1 (anterior) centered at the top, then
  // 2 anteroseptal (upper left), 3 inferoseptal, 4 inferior, 5 inferolateral, 6 anterolateral.
  const ring = (first, r0, r1) => { for (let k = 0; k < 6; k++) { const c = -90 - 60 * k; segs[first + k] = mk('path', { d: sector(r0, r1, c - 30, c + 30), class: 'seg' }); } };
  ring(1, 76, 108); ring(7, 46, 76);
  [[13, -90], [14, 180], [15, 90], [16, 0]].forEach(([n, c]) => { segs[n] = mk('path', { d: sector(20, 46, c - 45, c + 45), class: 'seg' }); });
  segs[17] = mk('circle', { cx: C, cy: C, r: 20, class: 'seg' });
  for (const [n, p] of Object.entries(segs)) {
    p.dataset.n = n;
    const lab = n == 17 ? [C, C] : (() => { const k = +n; if (k <= 12) { const c = -90 - 60 * ((k - 1) % 6); return pt(k <= 6 ? 92 : 61, c); } return pt(33, { 13: -90, 14: 180, 15: 90, 16: 0 }[k]); })();
    mk('text', { x: lab[0], y: lab[1] + 3.5, class: 'seg-n' }).textContent = n;
  }
  for (const [t, x, y] of [['Anterior', C, 8], ['Inferior', C, 238], ['Septal', -24, C + 3], ['Lateral', 264, C + 3]]) mk('text', { x, y, class: 'seg-dir', 'text-anchor': x < 0 ? 'start' : x > 240 ? 'end' : 'middle' }).textContent = t;
  return segs;
}
const ARTERY = { 1: 'lad', 2: 'lad', 7: 'lad', 8: 'lad', 13: 'lad', 14: 'lad', 17: 'lad', 3: 'rca', 4: 'rca', 9: 'rca', 10: 'rca', 15: 'rca', 5: 'lcx', 6: 'lcx', 11: 'lcx', 12: 'lcx', 16: 'lcx' };

function leadMap(up = [], down = [], values = null) {
  const cell = (L) => {
    const v = values?.[L];
    const cls = up.includes(L) ? 'up' : down.includes(L) ? 'down' : '';
    return `<div class="lm ${cls}"><b>${L}</b>${v != null ? `<span>${v > 0 ? '+' : ''}${(v * 10).toFixed(1)} mm</span>` : cls === 'up' ? '<span>\u2191 ST</span>' : cls === 'down' ? '<span>\u2193 ST</span>' : ''}</div>`;
  };
  return `<div class="leadmap">${GRID.map((row) => row.map(cell).join('')).join('')}</div>
    ${values ? '' : `<div class="leadmap extra">${EXTRA.map(cell).join('')}</div>`}`;
}

export class StemiPage {
  constructor(main) {
    this.main = main;
    main.innerHTML = `
      <section class="stemi-page">
        <div class="subtabs"><a class="chip" href="#/twelve">Step-by-step read</a><a class="chip on" href="#/twelve/stemi">STEMI territories &amp; mimics</a></div>
        <div class="page-head">
          <p class="eyebrow">STEMI territories</p>
          <h1>Which wall, which artery, which leads</h1>
          <p class="lead">Leads that face the injured wall show ST elevation; leads looking from the opposite side show the mirror image (reciprocal ST depression). Pick a territory to see its leads, its usual artery and what to watch for.</p>
        </div>
        <div class="lchips terr" id="terr">${TERRITORIES.map((t) => `<button class="chip" data-t="${t.id}">${t.name}</button>`).join('')}</div>
        <div class="stemi-grid">
          <div class="panel"><div class="panel-h"><h2 class="h3">Leads</h2><span class="sp"></span><span class="small"><span class="key up"></span>ST elevation <span class="key down"></span>reciprocal depression</span></div><div id="lmap"></div></div>
          <div class="panel"><div class="panel-h"><h2 class="h3">LV · AHA 17 segments</h2></div><svg class="bull" id="bull" role="img" aria-label="Bullseye map of the left ventricle"></svg>
            <div class="small muted art-key"><span class="key lad"></span>LAD <span class="key rca"></span>RCA <span class="key lcx"></span>Circumflex (typical supply; anatomy varies)</div></div>
          <div class="panel"><div class="panel-h"><h2 class="h3" id="tname"></h2></div><p><b>Usual culprit:</b> <span id="tart"></span></p><ul id="tpts"></ul></div>
        </div>
        <div class="panel"><div class="panel-h"><h2>STEMI criteria (Fourth Universal Definition of MI)</h2></div><div class="crit">${CRITERIA}</div></div>
        <div class="panel drill" id="drill">
          <div class="panel-h"><h2>Where is it? Real ECGs</h2><span class="sp"></span><span class="small muted" id="dscore"></span></div>
          <div class="ecg-paper"><canvas id="decg"></canvas><p class="small muted" id="dmeta"></p></div>
          <p class="prompt">Is there a STEMI pattern, and if so, which territory?</p>
          <div class="opts" id="dopts"></div>
          <div class="drill-after" id="dafter" hidden>
            <div class="feedback" id="dfb" aria-live="polite"></div>
            <div><p class="small muted">This ECG's ST levels (12SL, J point area):</p><div id="dmap"></div></div>
          </div>
          <div class="after"><span class="sp"></span><button class="btn primary" id="dnext" hidden>Next ECG ›</button></div>
        </div>
        <div class="panel"><div class="panel-h"><h2>STEMI mimics</h2></div>
          <div class="mimics">${MIMICS.map(([n, t, cat]) => `<div class="mimic"><b>${n}</b><p>${t}</p>${cat ? `<span class="tag">Real example in the drill</span>` : ''}</div>`).join('')}</div>
          <p class="small muted">When the ECG is uncertain, repeat it every 15–30 minutes, compare with old ECGs, and treat the patient, not the paper. Sources: Fourth Universal Definition of MI (Thygesen et al., 2018); AHA 17-segment model (Cerqueira et al., 2002); Sgarbossa (1996) and Smith (2012) criteria; LITFL ECG Library (linked in About).</p></div>
      </section>`;
    this.$ = (s) => main.querySelector(s);
    this.segs = bullseye(this.$('#bull'));
    this.$('#terr').onclick = (e) => { const b = e.target.closest('[data-t]'); if (b) this.pick(b.dataset.t); };
    this.pick('inferior');
    this.$('#dnext').onclick = () => this.next();
    this.onResize = () => this.draw(); window.addEventListener('resize', this.onResize);
    this.n = 0; this.right = 0;
    this.next();
  }
  stop() { this.dead = true; window.removeEventListener('resize', this.onResize); }
  pick(id) {
    const t = TERRITORIES.find((x) => x.id === id);
    this.$('#terr').querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c.dataset.t === id));
    this.$('#lmap').innerHTML = leadMap(t.up, t.down);
    for (const [n, p] of Object.entries(this.segs)) { p.setAttribute('class', `seg ${ARTERY[n]}${t.seg.includes(+n) ? ' on' : ''}`); }
    this.$('#tname').textContent = t.name;
    this.$('#tart').textContent = t.artery;
    this.$('#tpts').innerHTML = t.points.map((p) => `<li>${p}</li>`).join('');
  }
  async next() {
    const idx = await realIndex();
    const cats = ['stemi_inferior', 'stemi_anterior', 'stemi_anterolateral', 'stemi_inferolateral', 'early_repol', 'lbbb', 'lvh', 'normal'];
    const recs = idx.records.filter((r) => cats.includes(r.category) && r.scp);
    // half the time a STEMI, half a mimic or normal
    const want = Math.random() < 0.55 ? recs.filter((r) => r.category.startsWith('stemi')) : recs.filter((r) => !r.category.startsWith('stemi'));
    const pool = want.filter((r) => r.id !== this.meta?.id);
    this.meta = pool[Math.floor(Math.random() * pool.length)];
    this.src = await realSource(this.meta.id);
    if (this.dead) return;
    this.done = false; this.t0 = performance.now();
    this.draw();
    this.$('#dmeta').textContent = `PTB-XL ${this.meta.record.replace('PTB-XL ', '')} · ${ageText(this.meta)}${this.meta.sex ? ` ${this.meta.sex}` : ''} · 25 mm/s, 10 mm/mV`;
    const st = STEPS.find((s) => s.id === 'st');
    this.opts = st.opts(this.meta);
    this.$('#dopts').innerHTML = this.opts.map(([k, l], i) => `<button class="opt" data-k="${k}"><span class="kbd">${['1', '2', 'Space', '4'][i]}</span>${l}</button>`).join('');
    this.$('#dopts').querySelectorAll('.opt').forEach((b) => b.onclick = () => this.answer(b.dataset.k));
    this.$('#dafter').hidden = true; this.$('#dnext').hidden = true;
  }
  draw() { if (!this.src) return; const cv = this.$('#decg'); const w = cv.getBoundingClientRect().width; cv.style.height = `${Math.round((w - 8) / 10.2 * 4)}px`; const { ctx, w: W } = fitCanvas(cv); draw12(ctx, W, this.src.leads, this.src.fs); }
  answer(k) {
    if (this.done) return; this.done = true;
    const st = STEPS.find((s) => s.id === 'st'), m = this.meta, key = st.key(m), ok = key.ok.includes(k);
    this.n++; if (ok) this.right++;
    store.record({ qtype: 'stemi', item: `tw:st`, correct: ok, picked: k, answer: key.k, ms: Math.round(performance.now() - this.t0), source: 'real', rec: m.id });
    this.$('#dopts').querySelectorAll('.opt').forEach((b) => { b.disabled = true; if (key.ok.includes(b.dataset.k)) b.classList.add('right'); else if (b.dataset.k === k) b.classList.add('wrong'); });
    const name = REAL_CATS[m.category]?.name || m.category;
    this.$('#dfb').className = `feedback${ok ? ' ok' : ''}`;
    this.$('#dfb').innerHTML = `<p><b>${ok ? 'Correct.' : 'Not quite.'}</b> This ECG: <b>${name}</b>.</p>${m.note ? `<p>${m.note}</p>` : ''}<p>${st.why(m)}</p>`;
    const up = Object.entries(m.st).filter(([, v]) => v >= 0.1).map(([l]) => l), down = Object.entries(m.st).filter(([, v]) => v <= -0.1).map(([l]) => l);
    this.$('#dmap').innerHTML = leadMap(up, down, m.st);
    this.$('#dafter').hidden = false; this.$('#dnext').hidden = false;
    this.$('#dscore').textContent = `${this.right} / ${this.n} this visit`;
  }
  key(e) {
    if (e.target.matches('input, select, textarea')) return;
    const k = { 1: 0, 2: 1, ' ': 2, 3: 2, 4: 3 }[e.key];
    if (!this.done && k != null && this.opts?.[k]) { e.preventDefault(); this.answer(this.opts[k][0]); }
    else if (this.done && (k != null || e.key === 'Enter' || e.key === 'n' || e.key === 'ArrowRight')) { e.preventDefault(); this.next(); }
  }
}
