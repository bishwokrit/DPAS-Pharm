// Two extra views of the same heart, driven by the same event list as the four-chamber model:
//  - short axis: a slice across both ventricles at mid level, seen from the apex (as on echo).
//    Shows the order of activation through the wall: septum first (left to right), endocardium
//    before epicardium, and repolarization in the opposite order (epicardium first), which is
//    why the normal T wave points the same way as the QRS.
//  - outside: the front (sternocostal) surface with the coronary arteries, so a wavefront can be
//    followed across the real surface anatomy.
// Activation times are schematic but follow published activation maps in order and rough size.
import { C, applyPalette } from './heart.js';
import { OUTSIDE, SHORT } from './geometry.js';

const W = 660, H = 600;
const RGB = (h) => [0, 1, 2].map((i) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16));
const mix = (a, b, f) => a.map((x, i) => x + (b[i] - x) * f);
const deg = (d) => (d * Math.PI) / 180;
const angDist = (a, b) => { const d = Math.abs(((a - b) % 360 + 540) % 360 - 180); return d; };

// conduction pattern of a QRS
function patternOf(q) {
  if (!q) return null;
  const m = q.morph;
  if (m === 'lbbb') return 'lbbb';
  if (m === 'rbbb' || m === 'rbbb_lafb') return 'rbbb';
  if (m === 'pvc_rv') return 'rvo';
  if (m === 'pvc_lv' || m === 'vt') return 'lvlat';
  if (m === 'wpw') return 'wpw';
  if (m === 'wpw_full') return 'ap';
  if (m === 'pvc_apex' || m === 'idio') return 'apex';
  if (m === 'paced') return 'rvapex';
  return 'normal';
}

// State of a cell from its activation time ta and recovery time tr (both relative to QRS onset),
// age = t - QRS onset. Returns [r, g, b, tint 0..1, glow 0..1]: the tint recolors the hologram and
// keeps its shading; the glow is light added on top. Resting muscle is left as it is (null).
function cellState(age, ta, tr) {
  if (age < ta || age >= tr + 0.08) return null;
  if (age < ta + 0.012) return [...RGB(C.front), 1, 0.85];
  if (age < tr - 0.06) return [...RGB(C.done), 1, 0.34];
  if (age < tr) return [...mix(RGB(C.done), RGB(C.repol), Math.min(1, (age - (tr - 0.06)) / 0.04)), 1, 0.34];
  const f = 1 - (age - tr) / 0.08;
  return [...RGB(C.repol), f, 0.34 * f];
}

class Base {
  constructor(host, pic, box) {
    applyPalette();
    this.host = host;
    this.cv = document.createElement('canvas'); this.cv.className = 'hv-canvas'; this.cv.setAttribute('role', 'img');
    host.appendChild(this.cv);
    this.ctx = this.cv.getContext('2d');
    this.pic = new Image(); this.pic.src = `assets/${pic}.webp`; this.box = box;
    this.ready = new Promise((ok) => { this.pic.onload = () => { if (this.src && this.at != null) this.update(this.at); ok(); }; this.pic.onerror = ok; }); // baked by tools/heart/render_heart.py
    const layer = () => { const c = document.createElement('canvas'); return c.getContext('2d'); };
    this.tint = layer(); this.glow = layer();
    this.resize();
  }
  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = this.host.clientWidth || W;
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(w * dpr * H / W);
    this.cv.style.width = '100%'; this.cv.style.aspectRatio = `${W} / ${H}`;
    this.ctx.setTransform(this.cv.width / W, 0, 0, this.cv.height / H, 0, 0);
  }
  setSource(src) {
    this.src = src;
    this.qrs = src.events.filter((e) => e.kind === 'QRS');
    this.ps = src.events.filter((e) => e.kind === 'P' && e.type !== 'flutter');
    this.cont = src.continuous || [];
    this.cache = new Map();
  }
  last(list, t) { let lo = 0, hi = list.length - 1, ans = null; while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m].t <= t) { ans = list[m]; lo = m + 1; } else hi = m - 1; } return ans; }
  contAt(t) { return this.cont.find((c) => t >= c.t0 && t < c.t1); }
  // activation map for a QRS, scaled so the last cell activates near the end of the QRS
  mapFor(q) {
    const key = `${patternOf(q)}|${q.dur.toFixed(3)}|${q.qt.toFixed(3)}`;
    if (!this.cache.has(key)) {
      const raw = this.cells.map((c) => this.actTime(patternOf(q), c));
      const mx = Math.max(...raw), k = (q.dur * 0.92) / mx;
      const ta = raw.map((x) => x * k);
      this.cache.set(key, { ta, tr: this.cells.map((c, i) => this.recTime(c, ta[i], q)) });
    }
    return this.cache.get(key);
  }
  label(txt, x, y, align = 'left') {
    const g = this.ctx; g.font = '600 13px Inter, system-ui, sans-serif'; g.textAlign = align; g.fillStyle = 'rgba(210,235,255,0.92)';
    g.shadowColor = 'rgba(0,0,0,0.8)'; g.shadowBlur = 4; g.fillText(txt, x, y); g.shadowBlur = 0; g.textAlign = 'left';
  }
  chaosState(x, y, t, rate) { // fibrillation: several moving wavelets
    const v = Math.sin(x * 0.045 + t * rate * 6.3) + Math.sin(y * 0.05 - t * rate * 5.1 + 1.7) + Math.sin((x + y) * 0.03 + t * rate * 7.7 + 0.6);
    return v > 1.6 ? [...RGB(C.front), 1, 0.85] : v > 0.4 ? [...RGB(C.done), 1, 0.34] : v > -0.6 ? [...mix(RGB(C.done), RGB(C.repol), 0.6), 1, 0.34] : null;
  }
  picture() { const [x0, y0, x1, y1] = this.box; if (this.pic.complete && this.pic.naturalWidth) this.ctx.drawImage(this.pic, x0, y0, x1 - x0, y1 - y0); }
  // Paint the electrical state over the hologram inside `clip`. fill(tintCtx, glowCtx) draws the
  // cells on two small layers (`res` layer pixels per unit); enlarging them smooths the cell edges.
  electric(clip, res, fill, within) {
    const g = this.ctx, w = Math.ceil(W * res), h = Math.ceil(H * res);
    for (const l of [this.tint, this.glow]) { if (l.canvas.width !== w) { l.canvas.width = w; l.canvas.height = h; } l.setTransform(1, 0, 0, 1, 0, 0); l.clearRect(0, 0, w, h); l.setTransform(res, 0, 0, res, 0, 0); }
    fill(this.tint, this.glow);
    g.save(); if (within) g.clip(within, 'evenodd'); g.clip(clip); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.globalCompositeOperation = 'color'; g.drawImage(this.tint.canvas, 0, 0, w / res, h / res);
    g.globalCompositeOperation = 'screen'; g.drawImage(this.glow.canvas, 0, 0, w / res, h / res);
    g.restore();
  }
}
const css = (s, k) => `rgba(${s[0] | 0},${s[1] | 0},${s[2] | 0},${s[k].toFixed(3)})`;

// ---------------------------------------------------------------------------------------------
export class ShortAxis extends Base {
  constructor(host) {
    super(host, 'heart-short', SHORT.box);
    this.cv.setAttribute('aria-label', 'Short-axis slice through both ventricles showing the order of activation through the wall');
    this.cx = SHORT.cx; this.cy = SHORT.cy;
    this.cells = [];
    const NL = 4, NA = 72, { r0, r1, RA0, RA1 } = SHORT;
    for (let a = 0; a < NA; a++) for (let l = 0; l < NL; l++) {
      const th0 = (a / NA) * 360, th1 = ((a + 1) / NA) * 360, ri = r0 + ((r1 - r0) * l) / NL, ro = r0 + ((r1 - r0) * (l + 1)) / NL;
      const th = (th0 + th1) / 2;
      this.cells.push({ ch: 'lv', th, layer: l / (NL - 1), septal: angDist(th, 180) < 52, p: this.sector(th0, th1, ri, ro) });
    }
    // RV free wall: a thin crescent wrapping the septum on the patient's right (screen left),
    // joining the LV at the anterior and inferior septal junctions
    const NR = 40, rin = (th) => 160 + 62 * Math.sin(Math.PI * (th - RA0) / (RA1 - RA0)), WALL = 16;
    const pt = (th, r) => [this.cx + r * Math.cos(deg(th)), this.cy - r * Math.sin(deg(th))];
    const wall = (th) => WALL * (0.3 + 0.7 * Math.sqrt(Math.sin(Math.PI * (th - RA0) / (RA1 - RA0))));
    const quad = (a0, a1, f0, f1) => { const p = new Path2D(); const q = [pt(a0, rin(a0) + wall(a0) * f0), pt(a1 + 0.3, rin(a1) + wall(a1) * f0), pt(a1 + 0.3, rin(a1) + wall(a1) * f1), pt(a0, rin(a0) + wall(a0) * f1)]; p.moveTo(...q[0]); for (const v of q.slice(1)) p.lineTo(...v); p.closePath(); return p; };
    for (let a = 0; a < NR; a++) for (let l = 0; l < 2; l++) {
      const th0 = RA0 + ((RA1 - RA0) * a) / NR, th1 = RA0 + ((RA1 - RA0) * (a + 1)) / NR;
      this.cells.push({ ch: 'rv', th: (th0 + th1) / 2, layer: l, p: quad(th0, th1, l / 2, (l + 1) / 2) });
    }
    this.walls = new Path2D(); for (const c of this.cells) this.walls.addPath(c.p);
  }
  arcBand(p, a0, a1, ri, ro, dx = 0, dy = 0) {
    const cx = this.cx + dx, cy = this.cy + dy;
    p.arc(cx, cy, ro, -deg(a0), -deg(a1), true); p.arc(cx, cy, ri, -deg(a1), -deg(a0), false); p.closePath();
  }
  sector(a0, a1, ri, ro, dx = 0, dy = 0) { const p = new Path2D(); this.arcBand(p, a0, a1 + 0.4, ri, ro, dx, dy); return p; }

  actTime(pat, c) {
    // angles: 0 = lateral LV wall (screen right), 90 = anterior (top), 180 = septum (screen left), 270 = inferior
    if (pat === 'wpw') return Math.min(this.actTime('normal', c) + 0.035, this.actTime('lvlat', c)); // pathway starts the lateral wall early, then normal conduction fuses in
    if (pat === 'ap') pat = 'lvlat';
    const fromSept = angDist(c.th, 180) / 180; // 0 at septum, 1 at lateral wall
    if (c.ch === 'lv') {
      const depth = c.layer; // 0 = LV endocardium ... 1 = epicardium (or the RV side of the septum)
      switch (pat) {
        case 'normal': return c.septal ? Math.min(0.004 + depth * 0.03, 0.02 + (1 - depth) * 0.02) : 0.012 + fromSept * 0.018 + depth * 0.02;
        case 'rbbb': return c.septal ? 0.004 + depth * 0.03 : 0.012 + fromSept * 0.018 + depth * 0.02;
        case 'lbbb': case 'rvapex': return c.septal ? 0.02 + (1 - depth) * 0.04 : 0.06 + fromSept * 0.07 + depth * 0.012;
        case 'rvo': return c.septal ? 0.03 + (1 - depth) * 0.04 : 0.07 + (angDist(c.th, 180) / 180) * 0.08 + depth * 0.012;
        case 'lvlat': return angDist(c.th, 0) / 180 * 0.11 + (1 - depth) * 0.02;
        case 'apex': return 0.03 + fromSept * 0.01 + depth * 0.02 + 0.01 * Math.sin(deg(c.th) * 2);
        default: return 0.05;
      }
    }
    const along = Math.abs(c.th - 180) / 64; // RV free wall: 0 near the middle, 1 at the septal junctions
    switch (pat) {
      case 'normal': return 0.016 + (1 - along) * 0.01 + c.layer * 0.006;
      case 'rbbb': return 0.055 + (1 - along) * 0.05 + c.layer * 0.006;
      case 'lbbb': return 0.012 + c.layer * 0.006;
      case 'rvapex': return 0.006 + c.layer * 0.006 + along * 0.01;
      case 'rvo': return along * 0.02 + c.layer * 0.008;
      case 'lvlat': return 0.12 + (1 - along) * 0.03;
      case 'apex': return 0.045 + c.layer * 0.008;
      default: return 0.05;
    }
  }
  recTime(c, ta, q) {
    // epicardium has the shortest action potential, so recovery runs epi -> endo (opposite to
    // activation) and the T wave is concordant with the QRS
    const epi = c.ch === 'lv' ? (c.septal ? 0.5 : c.layer) : 1;
    return q.qt - 0.015 - 0.05 * epi + 0.15 * ta;
  }

  update(t) {
    if (!this.src) return; this.at = t;
    const g = this.ctx;
    g.clearRect(0, 0, W, H);
    const Q = this.last(this.qrs, t), cont = this.contAt(t);
    const chaos = cont && (cont.type === 'vf' || cont.type === 'tdp');
    const age = Q ? t - Q.t : 9, map = Q && !chaos ? this.mapFor(Q) : null;
    // gentle wall thickening in systole
    const sys = document.documentElement.dataset.motion !== 'reduce' && Q && !chaos && age > 0.03 && age < Q.qt + 0.05 ? Math.sin(Math.PI * (age - 0.03) / (Q.qt + 0.02)) : 0;
    g.save(); g.translate(this.cx, this.cy); g.scale(1 - 0.03 * sys, 1 - 0.03 * sys); g.translate(-this.cx, -this.cy);
    this.picture();
    this.electric(this.walls, 0.3, (tint, glow) => this.cells.forEach((c, i) => {
      let s = null;
      if (chaos) s = this.chaosState(Math.cos(deg(c.th)) * 120, Math.sin(deg(c.th)) * 120 + c.layer * 30, t, cont.type === 'tdp' ? 0.7 : 1);
      else if (map) s = cellState(age, map.ta[i], map.tr[i]);
      if (!s) return;
      for (const [l, k] of [[tint, 3], [glow, 4]]) { l.fillStyle = l.strokeStyle = css(s, k); l.lineWidth = 2; l.fill(c.p); l.stroke(c.p); } // the stroke closes the seams between cells
    }));
    g.restore();
    this.label('LV', this.cx - 10, this.cy + 5);
    this.label('RV', this.cx - 200, this.cy + 5);
    this.label('Septum', this.cx - 125, this.cy - 120, 'right');
    this.label('Lateral wall', this.cx + 168, this.cy + 4);
    this.label('Anterior', this.cx, this.cy - 170, 'center');
    this.label('Inferior', this.cx, this.cy + 182, 'center');
    this.label('Slice across both ventricles, seen from the apex', 18, H - 18);
    if (chaos) this.label(cont.type === 'vf' ? 'No organized wavefront: fibrillation' : 'Twisting re-entry: torsades', 18, 28);
    else if (Q && age < Q.qt + 0.1) {
      const phase = age < Q.dur ? 'Depolarization: QRS' : age < Q.qt - 0.12 ? 'Plateau: ST segment' : 'Repolarization, epicardium first: T wave';
      this.label(phase, 18, 28);
    } else this.label('Ventricles at rest', 18, 28);
  }
}

// ---------------------------------------------------------------------------------------------
// Front (sternocostal) surface. Patient's right is on the viewer's left.
export class Outside extends Base {
  constructor(host) {
    super(host, 'heart-outside', OUTSIDE.box);
    this.cv.setAttribute('aria-label', 'Front surface of the heart with coronary arteries, showing the activation wavefront');
    this.paths = Object.fromEntries(Object.entries(OUTSIDE.paths).map(([k, d]) => [k, new Path2D(d)]));
    this.atria = new Path2D(); for (const k of ['RA', 'RAU', 'LAU']) this.atria.addPath(this.paths[k]);
    this.offV = new Path2D(); this.offV.rect(0, 0, W, H); this.offV.addPath(this.paths.V); // everything but the ventricles, which lie in front of the atria
    // sample both surfaces into small cells
    const off = document.createElement('canvas').getContext('2d');
    this.cells = []; this.acells = [];
    const S = 7;
    for (let y = 7 * S; y < 570; y += S) for (let x = 12 * S; x < 570; x += S) {
      const cx = x + S / 2, cy = y + S / 2;
      const near = (p) => [-S, 0, S].some((dx) => [-S, 0, S].some((dy) => off.isPointInPath(p, cx + dx, cy + dy)));
      if (near(this.paths.V)) this.cells.push({ x, y, cx, cy, s: S, lv: this.isLV(cx, cy) });
      if (near(this.paths.RA) || near(this.paths.RAU) || near(this.paths.LAU)) this.acells.push({ x, y, cx, cy, s: S, la: cx > 450 });
    }
  }
  isLV(x, y) { return x > 404 + (300 - y) * 0.03; } // the LAD runs in the groove between RV (your left) and LV (your right)
  actTime(pat, c) {
    const d = (p) => Math.hypot(c.cx - p[0], c.cy - p[1]);
    const FAST = 1 / 9000, SLOW = 1 / 2600; // s per px: Purkinje-assisted vs cell-to-cell spread
    const lad = (y) => 404 + (300 - y) * 0.03; // x of the interventricular groove at height y
    const toGroove = Math.abs(c.cx - lad(c.cy));
    if (pat === 'wpw') return Math.min(this.actTime('normal', c) + 0.035, d([526, 236]) * SLOW);
    if (pat === 'ap') return d([526, 236]) * SLOW; // left lateral pathway at the base
    switch (pat) {
      case 'normal': // epicardial breakthrough on the anterior RV first, base last
        return Math.min(0.018 + d([300, 330]) * FAST * 2.4, 0.024 + d([430, 470]) * FAST * 2.2, 0.03 + d([470, 330]) * FAST * 2.6);
      case 'rbbb': return c.lv ? Math.min(0.024 + d([430, 470]) * FAST * 2.2, 0.03 + d([470, 330]) * FAST * 2.6) : 0.05 + toGroove * SLOW;
      case 'lbbb': return c.lv ? 0.05 + toGroove * SLOW * 1.1 : Math.min(0.012 + d([300, 340]) * FAST * 2.4, 0.02 + d([330, 470]) * FAST * 2.4);
      case 'rvapex': return d([360, 520]) * SLOW;
      case 'rvo': return d([330, 222]) * SLOW;
      case 'lvlat': return d([540, 360]) * SLOW;
      case 'apex': return d([395, 545]) * SLOW;
      default: return 0.05;
    }
  }
  recTime(c, ta, q) { return q.qt - 0.06 - 0.3 * ta + 0.03 * Math.max(0, Math.min(1, (c.cy - 250) / 300)); }
  atrialTime(c, src) { // from the SA node at the SVC-RA junction; Bachmann's bundle to the LA
    return c.la ? 0.035 + Math.hypot(c.cx - 470, c.cy - 210) / 6000 : Math.hypot(c.cx - 200, c.cy - 190) / 3200;
  }

  update(t) {
    if (!this.src) return; this.at = t;
    const g = this.ctx;
    g.clearRect(0, 0, W, H);
    const Q = this.last(this.qrs, t), P = this.last(this.ps, t), cont = this.contAt(t);
    const vChaos = cont && (cont.type === 'vf' || cont.type === 'tdp');
    const af = cont && cont.type === 'af', fl = cont && cont.type === 'flutter';
    this.picture();
    const pAge = P ? t - P.t : 9, age = Q ? t - Q.t : 9, map = Q && !vChaos ? this.mapFor(Q) : null, R = 1 / this.cells[0].s; // one layer pixel per cell
    const dot = (tint, glow, c, s) => { if (!s) return; tint.fillStyle = css(s, 3); tint.fillRect(c.x, c.y, c.s, c.s); glow.fillStyle = css(s, 4); glow.fillRect(c.x, c.y, c.s, c.s); };
    this.electric(this.atria, R, (tint, glow) => { for (const c of this.acells) {
      let s = null;
      if (af) s = this.chaosState(c.cx * 1.6, c.cy * 1.6, t, 1.6);
      else if (fl) { const per = cont.params.cycle || 0.2, ph = (((t / per) - Math.atan2(c.cy - 300, c.cx - 230) / (2 * Math.PI)) % 1 + 1) % 1; s = ph < 0.18 ? [...RGB(C.front), 1, 0.85] : ph < 0.6 ? [...RGB(C.done), 1, 0.34] : null; }
      else if (P && pAge < 0.6) { const ta = this.atrialTime(c, P); s = cellState(pAge, ta, ta + 0.2); }
      dot(tint, glow, c, s);
    } }, this.offV);
    this.electric(this.paths.V, R, (tint, glow) => this.cells.forEach((c, i) => dot(tint, glow, c, vChaos ? this.chaosState(c.cx, c.cy, t, cont.type === 'tdp' ? 0.7 : 1) : map ? cellState(age, map.ta[i], map.tr[i]) : null)));
    this.label('Aorta', 316, 110, 'right'); this.label('Pulmonary trunk', 490, 142); this.label('SVC', 176, 80, 'right');
    this.label('Right atrium', 112, 300, 'right'); this.label('Left atrial appendage', 600, 186, 'right');
    this.label('Right ventricle', 300, 360, 'center'); this.label('Left ventricle', 492, 440, 'center');
    this.label('RCA', 212, 430, 'right'); this.label('LAD', 412, 520); this.label('Circumflex', 512, 244); this.label('Diagonal', 498, 392);
    this.label('Front of the heart (patient’s right on your left)', 18, H - 18);
    let ph = 'At rest';
    if (vChaos) ph = cont.type === 'vf' ? 'Ventricular fibrillation: no organized wavefront' : 'Torsades: the wavefront twists around';
    else if (Q && age < Q.dur) ph = 'Ventricles depolarizing: QRS';
    else if (Q && age < Q.qt + 0.05) ph = age < Q.qt - 0.12 ? 'Ventricles depolarized: ST segment' : 'Ventricles repolarizing: T wave';
    else if (af) ph = 'Atrial fibrillation: chaotic atrial wavelets';
    else if (fl) ph = 'Atrial flutter: one big circuit around the right atrium';
    else if (P && pAge < 0.12) ph = 'Atria depolarizing: P wave';
    this.label(ph, 18, 28);
  }
}
