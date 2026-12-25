// Anatomical conduction model (four-chamber cut-away hologram), ladder diagram and narration.
// Everything is driven by the SAME event list that drew the ECG, so the heart, the ladder and
// the trace can never disagree. Original drawing.

import { FOUR } from './geometry.js';

const NS = 'http://www.w3.org/2000/svg';
// state colors: resting muscle, depolarizing wavefront, depolarized, repolarizing, block
export const C = { rest1: '#2f8fc4', rest2: '#4fb3e0', front: '#fff3c4', done: '#ff9a3d', repol: '#a877ff', block: '#ff4d5e', cond: '#ffd84a', line: 'rgba(160,220,255,0.55)' };
// Color-blind-safe set (Okabe-Ito based): the front turns white, depolarized muscle orange,
// repolarization reddish purple and block vermillion, so no two states differ by red-green alone. Blocks also carry an X.
const C_STD = { ...C }, C_SAFE = { ...C, front: '#ffffff', done: '#e69f00', repol: '#cc79a7', block: '#d55e00', cond: '#f0e442' };
export function applyPalette() { Object.assign(C, document.documentElement.dataset.cb === '1' ? C_SAFE : C_STD); }
const reduced = () => document.documentElement.dataset.motion === 'reduce';

// ---- geometry ------------------------------------------------------------------------
// Drawn upright in a "canonical" frame (base on top, apex below), then the whole heart is
// tilted 20° so the apex points down and to the patient's left, as in a four-chamber view.
const TILT = -20, CX = 330, CY = 340, K = 0.88, DX = 22, DY = 8; // tilt, then shrink a little and nudge right to clear the labels
const rot = ([x, y]) => { const a = (TILT * Math.PI) / 180, dx = x - CX, dy = y - CY; return [CX + DX + K * (dx * Math.cos(a) - dy * Math.sin(a)), CY + DY + K * (dx * Math.sin(a) + dy * Math.cos(a))]; };

const { A_OUT, V_OUT, RA_CAV, LA_CAV, RV_CAV, LV_CAV } = FOUR; // outlines (shared with the picture renderer)

const PT = {
  SA: [212, 124], AV: [306, 262], LVsept: [340, 330], RVsept: [310, 345], LVapex: [376, 552], RVapex: [290, 500],
  LVlat: [500, 405], RVout: [196, 302], AP: [494, 304], ect1: [182, 205], ect2: [478, 168], ect3: [292, 246], ect4: [402, 248], retro: [306, 262],
};
const P_ORIGIN = { sinus: 'SA', ect1: 'ect1', ect2: 'ect2', ect3: 'ect3', ect4: 'ect4', retro: 'retro', flat: 'SA' };
const V_ORIGINS = {
  normal: [['LVsept', 0], ['RVsept', 0.012], ['LVapex', 0.018], ['RVapex', 0.02]],
  rbbb: [['LVsept', 0], ['LVapex', 0.018]],
  rbbb_lafb: [['LVsept', 0], ['LVapex', 0.01]],
  lbbb: [['RVsept', 0], ['RVapex', 0.015]],
  pvc_rv: [['RVout', 0]], pvc_lv: [['LVlat', 0]], pvc_apex: [['LVapex', 0]], vt: [['LVlat', 0]],
  idio: [['LVapex', 0]], paced: [['RVapex', 0]],
  wpw: [['AP', 0], ['LVsept', 0.03], ['RVsept', 0.042], ['LVapex', 0.048]], wpw_full: [['AP', 0]],
};
// orthodromic circuit: down the AV node and bundles, across the LV, up the accessory pathway, back over the atria
const AVRT_LOOP = 'M306,262 L320,296 C330,320 338,334 360,350 C420,370 470,380 490,340 C496,322 496,312 494,302 C490,272 482,252 470,238 C430,226 360,236 306,262 Z';

const el = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
};
const mix = (a, b, f) => { // blend two #rrggbb colors
  const p = (h, i) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * f).toString(16).padStart(2, '0')).join('');
};
let uid = 0;

export class Heart {
  constructor(host, { labels = true } = {}) {
    applyPalette();
    this.host = host; this.src = null; const id = `h${++uid}`; this.id = id;
    const svg = this.svg = el('svg', { viewBox: '-6 0 700 600', class: 'heart-svg', role: 'img', 'aria-label': 'Animated four-chamber heart showing the conduction system' });
    const defs = el('defs', {}, svg);
    // where the activation shows: full strength on the cut wall, softer on the far wall of each chamber
    const veil = (name, out, cavs) => { const m = el('mask', { id: `${id}${name}`, maskUnits: 'userSpaceOnUse', x: 90, y: 80, width: 500, height: 540 }, defs); el('path', { d: out, fill: '#fff' }, m); for (const d of cavs) el('path', { d, fill: '#6a6a6a' }, m); };
    veil('A', A_OUT, [RA_CAV, LA_CAV]); veil('V', V_OUT, [RV_CAV, LV_CAV]);
    const glow = el('filter', { id: `${id}glow`, x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
    el('feGaussianBlur', { stdDeviation: '3', result: 'b' }, glow);
    const fm = el('feMerge', {}, glow); el('feMergeNode', { in: 'b' }, fm); el('feMergeNode', { in: 'SourceGraphic' }, fm);
    const grad = (tag, gid, attrs, stops) => { const g = el(tag, { id: `${id}${gid}`, ...attrs }, defs); for (const [o, c, op = 1] of stops) el('stop', { offset: o, 'stop-color': c, 'stop-opacity': op }, g); };
    grad('radialGradient', 'halo', { cx: '50%', cy: '50%', r: '50%' }, [['0%', '#38bdf8', 0.22], ['70%', '#2563eb', 0.06], ['100%', '#2563eb', 0]]);

    // holographic backdrop: halo + HUD rings with ticks
    const hud = el('g', { class: 'hud' }, svg);
    el('circle', { cx: 330, cy: 320, r: 290, fill: `url(#${id}halo)` }, hud);
    el('circle', { cx: 330, cy: 320, r: 268, class: 'hud-ring' }, hud);
    el('circle', { cx: 330, cy: 320, r: 252, class: 'hud-ring dash' }, hud);
    for (let k = 0; k < 72; k++) { const a = (k * 5 * Math.PI) / 180, r1 = 268, r2 = k % 6 ? 262 : 254; el('line', { x1: 330 + r1 * Math.cos(a), y1: 320 + r1 * Math.sin(a), x2: 330 + r2 * Math.cos(a), y2: 320 + r2 * Math.sin(a), class: 'hud-tick' }, hud); }
    this.sweep = el('path', { d: 'M330,320 L330,52 A268,268 0 0,1 420,67 Z', class: 'hud-sweep' }, hud);

    const tilt = el('g', { transform: `translate(${CX + DX} ${CY + DY}) scale(${K}) rotate(${TILT}) translate(${-CX} ${-CY})` }, svg);
    // the anatomy: a holographic picture baked by tools/heart/render_heart.py from the same outlines
    const [bx0, by0, bx1, by1] = FOUR.box;
    el('image', { href: 'assets/heart-four.webp', x: bx0, y: by0, width: bx1 - bx0, height: by1 - by0, class: 'heart-pic' }, tilt);
    const g = this.g = el('g', {}, tilt); // the live electrical layers above it
    // activation layers: they recolor the muscle and keep its light and grain
    this.gA = el('g', { mask: `url(#${id}A)`, style: 'mix-blend-mode:color', opacity: 0.95 }, g);
    this.gV = el('g', { mask: `url(#${id}V)`, style: 'mix-blend-mode:color', opacity: 0.95 }, g);
    const circ = (parent) => el('circle', { r: 0, fill: C.done, 'fill-opacity': 0, stroke: 'none', 'stroke-width': 16, 'stroke-opacity': 0 }, parent);
    this.aCircles = [0, 1, 2].map(() => circ(this.gA));
    this.vCircles = [0, 1, 2, 3].map(() => circ(this.gV));
    // the depolarizing wavefront: a bright band of light laid over the tinted muscle
    const fb = el('filter', { id: `${id}fblur`, x: '-10%', y: '-10%', width: '120%', height: '120%' }, defs); el('feGaussianBlur', { stdDeviation: 3 }, fb);
    this.fA = el('g', { mask: `url(#${id}A)`, style: 'mix-blend-mode:screen' }, g);
    this.fV = el('g', { mask: `url(#${id}V)`, style: 'mix-blend-mode:screen' }, g);
    this.fA = el('g', { filter: `url(#${id}fblur)` }, this.fA); this.fV = el('g', { filter: `url(#${id}fblur)` }, this.fV);
    const fr = (parent) => el('circle', { r: 0, fill: 'none', stroke: '#ffd98a', 'stroke-width': 13, 'stroke-opacity': 0 }, parent);
    // one union front: a soft disc behind each ring hides the rings that run over muscle already activated, and adds glow
    this.pairs = [...this.aCircles.map((c) => [c, fr(this.fA)]), ...this.vCircles.map((c) => [c, fr(this.fV)])];
    this.discs = [[this.aCircles, this.fA], [this.vCircles, this.fV]].flatMap(([cs, host]) => cs.map((c) => [c, el('circle', { r: 0, fill: '#000', 'fill-opacity': 0 }, host)]));
    this.blobsA = Array.from({ length: 9 }, () => el('circle', { r: 0, fill: 'none', stroke: '#ffd98a', 'stroke-width': 7, 'stroke-opacity': 0.9 }, this.fA)); // fibrillation wavelets
    this.blobsV = Array.from({ length: 11 }, () => el('circle', { r: 0, fill: 'none', stroke: '#ffd98a', 'stroke-width': 10, 'stroke-opacity': 0.9 }, this.fV));
    // conduction system (anatomically placed)
    const P = (d, w = 2.6) => el('path', { d, fill: 'none', stroke: C.cond, 'stroke-opacity': 0.6, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    this.cs = {
      bach: P('M216,122 C262,108 312,132 331,152 C352,126 402,108 446,120', 1.8),
      intern: P('M214,128 C236,168 276,214 304,258', 1.8),
      his: P('M306,262 L320,296', 3.8),
      rbb: P('M320,298 C308,340 298,390 301,430 C281,440 256,446 238,452', 2.2),
      lbbA: P('M322,298 C330,310 336,322 338,334 C378,342 424,364 450,398', 2.2),
      lbbP: P('M338,334 C346,400 366,452 394,488', 2.2),
      purk: P('M236,452 L210,430 M236,452 L222,478 M301,430 L292,466 L304,494 M450,398 L478,362 M450,398 L474,430 M394,488 L416,512 M394,488 L374,522 M394,488 L436,486 M338,334 L346,300 M236,452 L194,388', 1.1),
    };
    // accessory pathway (left lateral Kent bundle), shown only for pre-excitation rhythms
    this.apG = el('g', { opacity: 0 }, g);
    this.ap = el('path', { d: 'M476,236 C486,258 492,280 494,304', fill: 'none', stroke: '#ff9de2', 'stroke-width': 3.4, 'stroke-linecap': 'round', 'stroke-dasharray': '2 5' }, this.apG);
    this.sa = el('circle', { cx: PT.SA[0], cy: PT.SA[1], r: 6, fill: C.cond, stroke: '#fff', 'stroke-width': 1.2 }, g);
    this.av = el('circle', { cx: PT.AV[0], cy: PT.AV[1], r: 7, fill: C.cond, stroke: '#fff', 'stroke-width': 1.5 }, g);

    // re-entry loop + ectopic focus + block marks + pacemaker leads
    this.loop = el('path', { d: '', fill: 'none', stroke: C.front, 'stroke-width': 2, 'stroke-dasharray': '5 5', opacity: 0 }, g);
    this.loopDot = el('circle', { r: 7, fill: '#fff', stroke: C.front, 'stroke-width': 3, opacity: 0, filter: `url(#${id}glow)` }, g);
    this.focus = el('circle', { r: 10, fill: '#fff', stroke: C.front, 'stroke-width': 3, opacity: 0, filter: `url(#${id}glow)` }, g);
    this.pacer = el('g', { opacity: 0 }, g);
    el('path', { d: 'M200,0 L204,120 C215,180 250,220 262,280 C270,350 274,430 288,494', fill: 'none', stroke: '#d8e2ee', 'stroke-width': 3.5 }, this.pacer);
    this.pacerA = el('path', { d: 'M214,0 L216,110 C204,130 192,142 186,154', fill: 'none', stroke: '#d8e2ee', 'stroke-width': 3.5, opacity: 0 }, this.pacer);
    this.spikeV = el('circle', { cx: 289, cy: 496, r: 11, fill: '#fff', opacity: 0, filter: `url(#${id}glow)` }, this.pacer);
    this.spikeA = el('circle', { cx: 186, cy: 156, r: 10, fill: '#fff', opacity: 0, filter: `url(#${id}glow)` }, this.pacer);
    // block marks are drawn upright, outside the tilt
    this.marks = el('g', {}, svg);

    // chamber names (upright)
    for (const [s, x, y] of [['RA', 240, 205], ['LA', 412, 205], ['RV', 244, 385], ['LV', 414, 440]]) { const [X, Y] = rot([x, y]); const e = el('text', { x: X, y: Y, 'text-anchor': 'middle', class: 'hch' }, svg); e.textContent = s; }
    // leader-line labels
    this.labelG = el('g', { class: 'hlabels' }, svg);
    if (labels) {
      const L = [ // [text, side, label y, canonical target]
        ['Superior vena cava', 'l', 40, [208, 60]], ['SA node', 'l', 110, PT.SA], ['Right atrium', 'l', 175, [200, 190]], ['AV node', 'l', 245, PT.AV],
        ['Bundle of His', 'l', 300, [314, 284]], ['Tricuspid valve', 'l', 345, [206, 312]], ['Right bundle', 'l', 400, [303, 380]],
        ['Moderator band', 'l', 455, [266, 444]], ['Purkinje fibers', 'l', 510, [222, 478]], ['Right ventricle', 'l', 560, [180, 400]],
        ['Aorta', 'r', 32, [345, 44]], ['Pulmonary artery', 'r', 78, [440, 100]], ['Bachmann\u2019s bundle', 'r', 124, [400, 120]],
        ['Pulmonary veins', 'r', 170, [530, 160]], ['Left atrium', 'r', 214, [470, 200]], ['Mitral valve', 'r', 262, [448, 306]],
        ['Left bundle', 'r', 310, [332, 318]], ['Anterior fascicle', 'r', 360, [432, 380]], ['Posterior fascicle', 'r', 412, [376, 470]],
        ['Purkinje fibers', 'r', 466, [432, 486]], ['Left ventricle', 'r', 520, [478, 440]],
      ];
      for (const [s, side, ly, tgt] of L) {
        const [tx, ty] = rot(tgt), lx = side === 'l' ? 128 : 552, ex = side === 'l' ? lx + 6 : lx - 6;
        el('path', { d: `M${ex},${ly - 4} L${(ex + tx) / 2},${ly - 4} L${tx},${ty}`, class: 'hlead' }, this.labelG);
        el('circle', { cx: tx, cy: ty, r: 2.6, class: 'hdot' }, this.labelG);
        const e = el('text', { x: lx, y: ly, 'text-anchor': side === 'l' ? 'end' : 'start', class: 'hlabel' }, this.labelG); e.textContent = s;
      }
    }
    host.innerHTML = ''; host.appendChild(svg);
  }

  setLabels(on) { this.labelG.style.display = on ? '' : 'none'; }

  setSource(src) {
    this.src = src;
    this.qrs = src.events.filter((e) => e.kind === 'QRS');
    this.ps = src.events.filter((e) => e.kind === 'P' && e.type !== 'flutter');
    this.spikes = src.events.filter((e) => e.kind === 'spike');
    this.pacer.setAttribute('opacity', src.heart === 'paced' || this.spikes.length ? 1 : 0);
    this.pacerA.setAttribute('opacity', this.spikes.some((s) => s.chamber === 'A') ? 1 : 0);
    this.cont = src.continuous || [];
    // Mobitz II blocks below the AV node (His-Purkinje); other blocks are drawn at the AV node
    this.infraBlock = src.id === 'mobitz2' || src.category === 'mobitz2';
    this.preex = this.qrs.some((q) => q.morph === 'wpw' || q.morph === 'wpw_full') || src.heart === 'avrt_o';
    this.apG.setAttribute('opacity', this.preex ? 1 : 0);
    this.drawStaticMarks();
  }

  drawStaticMarks() {
    this.marks.innerHTML = '';
    const X = (x0, y0, label) => {
      const [x, y] = rot([x0, y0]);
      const g = el('g', { transform: `translate(${x},${y})` }, this.marks);
      el('circle', { r: 11, fill: '#12091a', stroke: C.block, 'stroke-width': 2.5 }, g);
      el('path', { d: 'M-5,-5 L5,5 M5,-5 L-5,5', stroke: C.block, 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
      const t = el('text', { x: 16, y: 4, class: 'hblock' }, g); t.textContent = label;
    };
    const morphs = new Set(this.qrs.filter((q) => q.origin !== 'ventricular').map((q) => q.morph));
    if (morphs.has('rbbb') || morphs.has('rbbb_lafb')) X(301, 395, 'Right bundle blocked');
    if (morphs.has('rbbb_lafb')) X(400, 360, 'Anterior fascicle blocked');
    if (morphs.has('lbbb')) X(330, 314, 'Left bundle blocked');
  }

  last(list, t) { // last event with .t <= t (binary search)
    let lo = 0, hi = list.length - 1, ans = null;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m].t <= t) { ans = list[m]; lo = m + 1; } else hi = m - 1; }
    return ans;
  }
  contAt(t) { return this.cont.find((c) => t >= c.t0 && t < c.t1); }

  update(t) {
    if (!this.src) return;
    const P = this.last(this.ps, t), Q = this.last(this.qrs, t), cont = this.contAt(t);
    const mode = this.src.heart;
    const light = (p, on, col = '#fff6c2') => { p.setAttribute('stroke', on ? col : C.cond); p.setAttribute('stroke-opacity', on ? 1 : 0.5); p.setAttribute('filter', on ? `url(#${this.id}glow)` : ''); };
    const glowId = `url(#${this.id}glow)`;

    // ---- atria ----
    const atrialChaos = cont && cont.type === 'af';
    this.blobsA.forEach((b, i) => {
      if (!atrialChaos) { b.setAttribute('r', 0); return; }
      const ph = Math.floor(t * 9 + i * 1.7);
      b.setAttribute('cx', 160 + ((ph * 73 + i * 41) % 340)); b.setAttribute('cy', 115 + ((ph * 37 + i * 29) % 150)); b.setAttribute('r', 9 + ((ph * 13) % 12));
    });
    const flutter = cont && cont.type === 'flutter';
    let aAct = null;
    if (!atrialChaos && !flutter && P && t - P.t < 0.6) aAct = { origin: PT[P_ORIGIN[P.type] || 'SA'], age: t - P.t, dur: 0.10 };
    this.aCircles.forEach((c, i) => {
      if (!aAct || i > 0) { c.setAttribute('fill-opacity', 0); c.setAttribute('stroke-opacity', 0); return; }
      const f = Math.min(1, aAct.age / aAct.dur);
      c.setAttribute('cx', aAct.origin[0]); c.setAttribute('cy', aAct.origin[1]); c.setAttribute('r', 16 + f * 380);
      c.setAttribute('stroke-opacity', f < 1 ? 0.95 : 0);
      // atrial repolarization is hidden in the QRS on the ECG: ~0.25-0.4 s after the P
      const rec = Math.max(0, Math.min(1, (aAct.age - 0.25) / 0.15));
      c.setAttribute('fill', rec > 0 ? mix(C.done, C.repol, rec) : C.done);
      c.setAttribute('fill-opacity', 0.85 * (1 - rec));
    });
    const saFire = P && P.type === 'sinus' && t - P.t < 0.05 && !atrialChaos && !flutter;
    this.sa.setAttribute('fill', saFire ? '#fff' : C.cond); this.sa.setAttribute('filter', saFire ? glowId : ''); this.sa.setAttribute('r', saFire ? 10 : 7);
    light(this.cs.bach, aAct && aAct.age < 0.07);
    light(this.cs.intern, aAct && aAct.age < 0.06 && P.type === 'sinus');

    // ---- AV node / His-Purkinje ----
    const conducting = P && P.conducted && P.qrs && t >= P.t + 0.04 && t < P.qrs.t - 0.04;
    const fromFlutter = Q && Q.from && Q.from.type === 'flutter' && t >= Q.t - 0.12 && t < Q.t - 0.04;
    const blocked = P && !P.conducted && P.type !== 'retro' && t - P.t > 0.08 && t - P.t < 0.6 && !atrialChaos;
    const viaAF = atrialChaos && Q && Q.origin !== 'ventricular' && t >= Q.t - 0.10 && t < Q.t - 0.04;
    const avOn = conducting || fromFlutter || viaAF;
    const infra = blocked && this.infraBlock, avThrough = infra && t - P.t < 0.2;
    const avRed = blocked && !infra;
    this.av.setAttribute('fill', avRed ? C.block : avOn || avThrough ? '#fff' : C.cond);
    this.av.setAttribute('r', avRed || avOn || avThrough ? 10 : 7);
    this.av.setAttribute('filter', avOn || avRed || avThrough ? glowId : '');
    const qDown = Q ? t - Q.t : 9; const next = this.qrs.find((q) => q.t > t);
    const pre = next ? next.t - t : 9;
    const supra = (q) => q && q.origin !== 'ventricular' && q.morph !== 'paced' && q.morph !== 'idio' && q.morph !== 'wpw_full';
    light(this.cs.his, supra(next) && pre < 0.045 && pre > 0.012);
    if (infra && t - P.t >= 0.16) { this.cs.his.setAttribute('stroke', C.block); this.cs.his.setAttribute('stroke-opacity', 1); this.cs.his.setAttribute('filter', glowId); }
    const bund = (supra(next) && pre <= 0.025) || (supra(Q) && qDown < 0.02);
    const m = (supra(next) && pre <= 0.025) ? next.morph : Q?.morph;
    light(this.cs.rbb, bund && m !== 'rbbb' && m !== 'rbbb_lafb');
    light(this.cs.lbbA, bund && m !== 'lbbb' && m !== 'rbbb_lafb');
    light(this.cs.lbbP, bund && m !== 'lbbb');
    light(this.cs.purk, supra(Q) && qDown < 0.045);
    if (this.preex) { // the pathway lights when it conducts: forwards just before a pre-excited QRS, backwards after an orthodromic one
      const fwd = (next && (next.morph === 'wpw' || next.morph === 'wpw_full') && pre < 0.04) || (Q && (Q.morph === 'wpw' || Q.morph === 'wpw_full') && qDown < 0.03);
      const back = mode === 'avrt_o' && Q && qDown > 0.05 && qDown < 0.11;
      const on = fwd || back;
      this.ap.setAttribute('stroke', on ? '#fff6c2' : '#ff9de2'); this.ap.setAttribute('filter', on ? glowId : ''); this.ap.setAttribute('stroke-dasharray', on ? '' : '2 5');
    }

    // ---- ventricles ----
    const vChaos = cont && (cont.type === 'vf' || cont.type === 'tdp');
    this.blobsV.forEach((b, i) => {
      if (!vChaos) { b.setAttribute('r', 0); return; }
      const rate = cont.type === 'tdp' ? 6 : 10;
      const ph = Math.floor(t * rate + i * 2.3);
      b.setAttribute('cx', 180 + ((ph * 59 + i * 47) % 330)); b.setAttribute('cy', 290 + ((ph * 31 + i * 23) % 270)); b.setAttribute('r', 12 + ((ph * 7) % 16));
    });
    const origins = Q && !vChaos ? (V_ORIGINS[Q.morph] || V_ORIGINS.normal) : [];
    const dur = Q?.dur || 0.09, qt = Q?.qt || 0.38;
    this.vCircles.forEach((c, i) => {
      const o = origins[i];
      if (!o || qDown > qt + 0.15) { c.setAttribute('fill-opacity', 0); c.setAttribute('stroke-opacity', 0); return; }
      const age = qDown - o[1], f = Math.max(0, Math.min(1, age / Math.max(0.05, dur - o[1])));
      const pt = PT[o[0]];
      c.setAttribute('cx', pt[0]); c.setAttribute('cy', pt[1]); c.setAttribute('r', age < 0 ? 0 : 14 + f * 340);
      c.setAttribute('stroke-opacity', age >= 0 && f < 1 ? 0.95 : 0);
      // depolarized through the ST segment, recovering (violet) during the T wave
      const tStart = qt - 0.2; const rec = Math.max(0, Math.min(1, (qDown - tStart) / 0.2));
      c.setAttribute('fill', rec > 0 ? mix(C.done, C.repol, Math.min(1, rec * 1.6)) : C.done);
      c.setAttribute('fill-opacity', age < 0 ? 0 : 0.85 * (1 - rec));
    });
    const ect = Q && (Q.origin === 'ventricular' || Q.morph === 'idio') && qDown < 0.12 && !vChaos;
    if (ect) { const pt = PT[(V_ORIGINS[Q.morph] || V_ORIGINS.pvc_lv)[0][0]]; this.focus.setAttribute('cx', pt[0]); this.focus.setAttribute('cy', pt[1]); }
    this.focus.setAttribute('opacity', ect ? 1 : 0);

    // gentle ventricular contraction during systole (mechanical follows electrical)
    let s = 1;
    if (Q && !vChaos && qDown > 0.03 && qDown < qt + 0.05) s = 1 - 0.022 * Math.sin(Math.PI * (qDown - 0.03) / (qt + 0.02));
    if (this.beat && !reduced()) this.g.setAttribute('transform', `translate(330 420) scale(${s.toFixed(4)}) translate(-330 -420)`);
    for (const [c, f] of this.pairs) for (const k of ['cx', 'cy', 'r', 'stroke-opacity']) { const v = c.getAttribute(k); if (v !== null && f.getAttribute(k) !== v) f.setAttribute(k, v); }

    for (const [c, d] of this.discs) { if (c.getAttribute('cx') === null) continue; const on = +c.getAttribute('fill-opacity'); d.setAttribute('cx', c.getAttribute('cx')); d.setAttribute('cy', c.getAttribute('cy')); d.setAttribute('r', on ? Math.max(0, c.getAttribute('r') - 7) : 0); d.setAttribute('fill', mix('#000000', c.getAttribute('fill'), 0.34)); d.setAttribute('fill-opacity', Math.min(1, on / 0.85)); }

    if (!reduced()) this.sweep.setAttribute('transform', `rotate(${((performance.now() / 1000) * 36) % 360} 330 320)`);

    // ---- pacing spikes ----
    const S = this.last(this.spikes, t), sOn = S && t - S.t < 0.06;
    this.spikeV.setAttribute('opacity', sOn && S.chamber === 'V' ? 1 : 0);
    this.spikeA.setAttribute('opacity', sOn && S.chamber === 'A' ? 1 : 0);

    // ---- re-entry loops ----
    let loop = null;
    if (flutter) loop = { d: 'M192,212 C186,168 220,148 256,152 C292,160 302,202 292,236 C272,254 216,252 200,238 C194,230 192,222 192,212 Z', per: cont.params.cycle || 0.2 };
    else if (mode === 'avnrt' && Q) loop = { d: 'M292,256 C292,242 320,242 320,256 C320,270 292,270 292,256 Z', per: next && Q ? next.t - Q.t : 0.35 };
    else if ((mode === 'avrt_o' || mode === 'avrt_a') && Q) loop = { d: AVRT_LOOP, per: next ? next.t - Q.t : 0.3, rev: mode === 'avrt_a' };
    else if (mode === 'vt' && Q && Q.origin === 'ventricular' && !vChaos) loop = { d: 'M484,424 C484,404 508,404 508,424 C508,446 484,446 484,424 Z', per: next ? next.t - Q.t : 0.36 };
    this.loop.setAttribute('opacity', loop ? 0.9 : 0); this.loopDot.setAttribute('opacity', loop ? 1 : 0);
    if (loop) {
      if (this.loop.getAttribute('d') !== loop.d) this.loop.setAttribute('d', loop.d);
      const Lh = this.loop.getTotalLength(); let f = ((t / loop.per) % 1 + 1) % 1; if (loop.rev) f = 1 - f; const p = this.loop.getPointAtLength(f * Lh);
      this.loopDot.setAttribute('cx', p.x); this.loopDot.setAttribute('cy', p.y);
    }
  }

  narrate(t) {
    if (!this.src) return '';
    const cont = this.contAt(t), mode = this.src.heart;
    if (mode === 'asys' || (this.src.category === 'asystole')) return 'No electrical activity: no P waves, no QRS. Nothing to shock: CPR, epinephrine, find the cause.';
    if (cont?.type === 'vf') return 'Ventricular fibrillation: hundreds of tiny wavelets re-enter chaotically. No coordinated contraction, no output. Shockable.';
    if (cont?.type === 'tdp') return 'Torsades: a polymorphic VT whose axis twists around the baseline, born from a long QT.';
    const P = this.last(this.ps, t), Q = this.last(this.qrs, t), next = this.qrs.find((q) => q.t > t);
    const qDown = Q ? t - Q.t : 9;
    if (Q && qDown < Q.dur) {
      if (Q.morph === 'wpw') return 'Pre-excitation: the impulse reaches the ventricle early through the accessory pathway (the slurred delta wave), then normal conduction catches up and fuses with it.';
      if (Q.morph === 'wpw_full') return mode === 'avrt_a' ? 'Antidromic AVRT: down the accessory pathway, so the ventricles fill muscle to muscle (wide QRS), then back up through the AV node.' : 'Fully pre-excited beat: the whole ventricle is activated through the accessory pathway, so the QRS is very wide.';
      if (Q.morph === 'paced') return 'Pacemaker spike → the ventricles are activated from the lead tip in the RV apex, cell to cell: wide QRS.';
      if (Q.origin === 'ventricular') return mode === 'vt' ? 'VT: a re-entry circuit in the ventricle fires each beat. Activation spreads muscle to muscle, so the QRS is wide.' : 'Ectopic ventricular beat: it starts in the muscle, not the conduction system, so it spreads slowly → wide, bizarre QRS with an opposite T wave.';
      if (Q.morph === 'idio') return 'Ventricular escape: a ventricular cell takes over because nothing faster reached it → wide QRS, slow rate.';
      if (Q.morph === 'rbbb') return 'Right bundle blocked: the left ventricle activates first, the right ventricle late → wide QRS, rSR\' in V1.';
      if (Q.morph === 'rbbb_lafb') return 'Right bundle and left anterior fascicle blocked: only the posterior fascicle conducts → RBBB + left axis.';
      if (Q.morph === 'lbbb') return 'Left bundle blocked: the right ventricle activates first, the left late → wide QRS, broad S in V1.';
      return 'QRS: the His bundle, bundle branches and Purkinje fibers fire almost at once and both ventricles depolarize together.';
    }
    if (Q && qDown < Q.qt - 0.17) return 'ST segment: the ventricles are fully depolarized (plateau phase) — the flat line should sit on the baseline.';
    if (Q && qDown < Q.qt + 0.02) return 'T wave: the ventricles repolarize, starting from the outer wall (epicardium) — which is why the T points the same way as the QRS.';
    if (cont?.type === 'af' && this.preex) return 'Pre-excited AF: the accessory pathway has no AV-node-style brake, so fibrillation can drive the ventricles at 250+ a minute. Never give AV-nodal blockers.';
    if (cont?.type === 'af') return 'Atrial fibrillation: chaotic atrial wavelets bombard the AV node, which lets impulses through irregularly.';
    if (cont?.type === 'flutter') return 'Atrial flutter: one big re-entry loop circles the right atrium ~300 times a minute; the AV node passes only some (2:1, 4:1…).';
    if (P && P.retro && t - P.t < 0.11 && mode === 'avrt_o') return 'Retrograde P: the impulse has come back up the accessory pathway, so the atria fire after the QRS (RP over 70 ms).';
    if (P && t - P.t < 0.11) {
      if (P.type === 'sinus') return t - P.t < 0.035 ? 'The SA node fires.' : 'P wave: the impulse spreads across both atria (via Bachmann\'s bundle to the left atrium).';
      if (P.type === 'retro') return 'Retrograde P: the atria are activated from below (from the AV junction), so the P is inverted in II.';
      return 'Ectopic P: an atrial focus outside the SA node fires, so the P wave has a different shape.';
    }
    if (P && !P.conducted && P.type !== 'retro' && t - P.t < 0.6) {
      const prevQ = this.last(this.qrs, P.t);
      if (prevQ && prevQ.origin === 'ventricular' && P.t - prevQ.t < 0.5) return mode === 'vt' ? 'AV dissociation: the sinus node keeps firing on its own, but the ventricles are busy with VT, so these P waves cannot conduct.' : 'This sinus P arrives while the ventricles are still refractory from the ectopic beat, so it cannot conduct (that is why the pause after a PVC is compensatory).';
      if (this.infraBlock) return 'This P wave got through the AV node but was BLOCKED below it, in the His\u2013Purkinje system: no QRS follows it.';
      return 'This P wave was BLOCKED in the AV conduction system: no QRS follows it.';
    }
    if (P && P.conducted && P.qrs && t < P.qrs.t && P.qrs.morph === 'wpw') return 'Short PR: the accessory pathway skips the AV node\u2019s delay, so the ventricle starts early.';
    if (P && P.conducted && P.qrs && t < P.qrs.t) return 'PR segment: the impulse is held up in the AV node (giving the ventricles time to fill), then races down the His bundle.';
    if (mode === 'avrt_o' && Q) return 'Orthodromic AVRT: down the AV node, up the accessory pathway, round and round. The QRS is narrow and the P comes after it.';
    if (mode === 'avrt_a' && Q) return 'Antidromic AVRT: the circuit runs the other way, down the pathway and up the AV node, so every QRS is wide.';
    if (mode === 'avnrt' && Q) return 'AVNRT: a tiny re-entry circuit spins inside the AV node, firing the ventricles and atria together.';
    if (next && Q && next.t - Q.t > 1.6) return 'A long pause: no impulse is reaching the ventricles.';
    return 'Diastole: the heart is resting and filling, waiting for the next impulse.';
  }
}

// ---- ladder diagram (A / AV / V) ---------------------------------------------------------
function ladderPalette() {
  const light = document.documentElement.dataset.theme === 'light';
  return light
    ? { bg: '#f6f8fc', grid: '#cfd6e2', text: '#4a5468', atrial: '#2d6cdf', atrialAlt: '#7a68d0', block: '#d92d3a', vent: '#c97400', cond: '#14884a', spike: '#111', playhead: '#0a84ff' }
    : { bg: '#08111f', grid: '#1f3350', text: '#8fb4d9', atrial: '#ffe066', atrialAlt: '#b9a6ff', block: '#ff4d5e', vent: '#ffa94d', cond: '#5ee0a0', spike: '#ffffff', playhead: '#3ee8ff' };
}
export class Ladder {
  constructor(canvas) { this.c = canvas; this.ctx = canvas.getContext('2d'); this.src = null; }
  setSource(src) { this.src = src; }
  draw(t, winS = 4) {
    const c = this.c, r = c.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    const w = Math.max(200, r.width), h = Math.max(90, r.height);
    if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const ctx = this.ctx; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const K = ladderPalette(); ctx.fillStyle = K.bg; ctx.fillRect(0, 0, w, h);
    if (!this.src) return;
    const lab = 34, rows = [8, h / 3, (2 * h) / 3 - 4, h - 8];
    ctx.strokeStyle = K.grid; ctx.lineWidth = 1;
    for (const y of rows) { ctx.beginPath(); ctx.moveTo(lab, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.fillStyle = K.text; ctx.font = '600 11px system-ui';
    ctx.fillText('A', 12, (rows[0] + rows[1]) / 2 + 4); ctx.fillText('AV', 8, (rows[1] + rows[2]) / 2 + 4); ctx.fillText('V', 12, (rows[2] + rows[3]) / 2 + 4);
    const dur = this.src.loop || this.src.duration, t0 = t - winS * 0.85;
    const X = (tt) => lab + ((tt - t0) / winS) * (w - lab);
    const evs = []; // events near the window, unrolled over the loop
    const k = Math.floor(t / dur);
    const S0 = this.src.loopStart || 0;
    for (const kk of [k - 1, k]) for (const e of this.src.events) { const tt = e.t - S0 + kk * dur; if (tt > t0 - 1 && tt < t + 0.3) evs.push({ e, tt }); }
    ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (const c2 of this.src.continuous || []) {
      if (c2.type === 'af' || c2.type === 'flutter') {
        ctx.strokeStyle = K.atrialAlt;
        const step = c2.type === 'af' ? 0.07 : (c2.params.cycle || 0.2);
        for (let tt = Math.floor(t0 / step) * step; tt < t; tt += step) {
          const jit = c2.type === 'af' ? ((Math.sin(tt * 91.7) * 0.5 + 0.5) * 0.6) : 0;
          ctx.beginPath(); ctx.moveTo(X(tt), rows[0] + jit * 20); ctx.lineTo(X(tt + 0.04), rows[1] - (c2.type === 'af' ? 6 : 0)); ctx.stroke();
        }
      }
      if (c2.type === 'vf' || c2.type === 'tdp') {
        ctx.strokeStyle = K.block;
        for (let tt = Math.floor(t0 / 0.09) * 0.09; tt < t; tt += 0.09) { ctx.beginPath(); ctx.moveTo(X(tt), rows[2] + 4 + ((tt * 37) % 1) * 20); ctx.lineTo(X(tt + 0.05), rows[3] - ((tt * 53) % 1) * 20); ctx.stroke(); }
      }
    }
    for (const { e, tt } of evs) {
      if (tt > t) continue;
      if (e.kind === 'P' && e.type !== 'flutter') {
        ctx.strokeStyle = e.type === 'sinus' ? K.atrial : K.atrialAlt;
        if (e.type === 'retro') { ctx.beginPath(); ctx.moveTo(X(tt), rows[1]); ctx.lineTo(X(tt + 0.05), rows[0]); ctx.stroke(); }
        else { ctx.beginPath(); ctx.moveTo(X(tt), rows[0]); ctx.lineTo(X(tt + 0.05), rows[1]); ctx.stroke(); }
        if (e.conducted && e.qrs) {
          const tq = e.qrs.t + (tt - e.t);
          const tEnd = Math.min(t, tq);
          const f = (tEnd - (tt + 0.05)) / Math.max(0.01, tq - (tt + 0.05));
          if (f > 0) { ctx.beginPath(); ctx.moveTo(X(tt + 0.05), rows[1]); ctx.lineTo(X(tt + 0.05 + f * (tq - tt - 0.05)), rows[1] + f * (rows[2] - rows[1])); ctx.stroke(); }
        } else if (e.type !== 'retro') {
          const tEnd = Math.min(t, tt + 0.16); const f = (tEnd - tt - 0.05) / 0.11;
          if (f > 0) {
            ctx.strokeStyle = K.block; const xe = X(tt + 0.05 + f * 0.11), ye = rows[1] + f * (rows[2] - rows[1]) * 0.45;
            ctx.beginPath(); ctx.moveTo(X(tt + 0.05), rows[1]); ctx.lineTo(xe, ye); ctx.stroke();
            if (f >= 1) { ctx.beginPath(); ctx.moveTo(xe - 6, ye + 3); ctx.lineTo(xe + 6, ye - 3); ctx.stroke(); }
          }
        }
      }
      if (e.kind === 'QRS' && !e.from && e.origin !== 'ventricular' && e.morph !== 'paced' && e.morph !== 'idio' && (this.src.continuous || []).some((c) => c.type === 'af' || c.type === 'flutter')) {
        ctx.strokeStyle = K.atrialAlt; ctx.beginPath(); ctx.moveTo(X(tt - 0.12), rows[1]); ctx.lineTo(X(tt), rows[2]); ctx.stroke();
      }
      if (e.kind === 'QRS') {
        const vent = e.origin === 'ventricular' || e.morph === 'idio' || e.morph === 'paced';
        ctx.strokeStyle = vent ? K.vent : K.cond;
        if (vent) {
          const ym = (rows[2] + rows[3]) / 2; ctx.fillStyle = ctx.strokeStyle;
          ctx.beginPath(); ctx.arc(X(tt), ym, 3, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.moveTo(X(tt), ym); ctx.lineTo(X(tt + e.dur), rows[2]); ctx.moveTo(X(tt), ym); ctx.lineTo(X(tt + e.dur), rows[3]); ctx.stroke();
        } else { ctx.beginPath(); ctx.moveTo(X(tt), rows[2]); ctx.lineTo(X(tt + e.dur * 0.7), rows[3]); ctx.stroke(); }
      }
      if (e.kind === 'spike') {
        ctx.strokeStyle = K.spike; const y = e.chamber === 'A' ? rows[0] : rows[2];
        ctx.beginPath(); ctx.moveTo(X(tt), y - 6); ctx.lineTo(X(tt), y + 10); ctx.stroke();
      }
    }
    // playhead
    ctx.strokeStyle = K.playhead; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(t), 0); ctx.lineTo(X(t), h); ctx.stroke();
  }
}
