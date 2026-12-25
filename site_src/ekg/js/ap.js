// Action-potential panel: an SA-node cell and a ventricular muscle cell, drawn on the same time
// axis as lead II, driven by the same event timeline as the strip, heart model and ladder.
// The shapes are textbook schematics (not recordings), timed to the real events:
//  * SA node: phase 4 slow depolarization (funny current) reaching threshold when the next atrial
//    beat fires, phase 0 slow Ca2+ upstroke, phase 3 K+ repolarization. Any atrial beat (sinus or
//    premature) resets it, which is why a PAC is usually followed by a non-compensatory pause.
//  * Ventricular cell: phase 0 at QRS onset, phase 1 notch, phase 2 plateau (ST segment), phase 3
//    ending with the T wave (end of the QT), phase 4 resting at about -90 mV.

const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

export function ventV(dt, qt) {
  if (dt < 0) return -88;
  if (dt < 0.004) return -88 + 113 * smooth(dt / 0.004);            // phase 0: fast Na+
  if (dt < 0.03) return 25 - 20 * smooth((dt - 0.004) / 0.026);       // phase 1: transient K+ out
  const p3 = Math.max(0.12, qt - 0.13);                              // plateau ends
  if (dt < p3) return 5 - 15 * ((dt - 0.03) / (p3 - 0.03));           // phase 2: Ca2+ in vs K+ out
  if (dt < qt) return -10 - 78 * smooth((dt - p3) / (qt - p3));       // phase 3: K+ out
  return -88;                                                         // phase 4
}
export function ventPhase(dt, qt) {
  if (dt == null || dt < 0 || dt >= qt) return 4;
  if (dt < 0.004) return 0; if (dt < 0.03) return 1;
  return dt < Math.max(0.12, qt - 0.13) ? 2 : 3;
}
const VENT_TXT = {
  0: 'Phase 0: Na⁺ channels open, rapid upstroke. On the ECG: the QRS.',
  1: 'Phase 1: brief K⁺ outflow, a small notch. On the ECG: the J point.',
  2: 'Phase 2: plateau, Ca²⁺ in balances K⁺ out; the cell cannot be re-excited. On the ECG: the flat ST segment.',
  3: 'Phase 3: K⁺ out, repolarization. On the ECG: the T wave. The end of phase 3 is the end of the QT.',
  4: 'Phase 4: resting at about −90 mV, waiting for the next wave. On the ECG: the baseline (TP segment).',
};
const SA_TXT = {
  0: 'SA node phase 0: L-type Ca²⁺ channels give a slow upstroke (no fast Na⁺ here).',
  3: 'SA node phase 3: K⁺ out brings it back to about −60 mV.',
  4: 'SA node phase 4: the "funny" current (Na⁺ in through HCN channels) slowly depolarizes the cell to threshold. The slope sets the heart rate.',
};

export class APPanel {
  constructor(canvas, textEl) { this.c = canvas; this.txt = textEl; this.src = null; }
  setSource(src) {
    this.src = src;
    const cont = (src.continuous || []).map((c) => c.type);
    this.saNote = cont.includes('af') ? 'Atria fibrillating: no organized SA-node beats reach the ECG.' : cont.includes('flutter') ? 'Atrial flutter: a re-entry circuit overrides the SA node.' : cont.includes('vf') ? '' : null;
    this.hasSinus = src.events.some((e) => e.kind === 'P' && e.type === 'sinus');
  }
  // t: unrolled monitor time (same as the ladder uses)
  draw(t, winS = 3) {
    const c = this.c, r = c.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(200, r.width), h = Math.max(150, r.height);
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const K = document.documentElement.dataset.theme === 'light' ? { bg: '#f5f7fa', grid: 'rgba(20,50,100,0.12)', txt: '#56657c', sa: '#a35a00', v: '#0b62a8', ecg: '#15171c', cur: 'rgba(179,38,30,0.75)' } : { bg: '#0b1526', grid: 'rgba(120,170,255,0.14)', txt: '#8aa3c2', sa: '#ffcf6b', v: '#5cc8ff', ecg: '#e8edf5', cur: 'rgba(255,224,102,0.8)' };
    ctx.fillStyle = K.bg; ctx.fillRect(0, 0, w, h);
    const src = this.src; if (!src) return;
    const S0 = src.loopStart || 0, dur = src.loop || src.duration, lab = 44;
    const t0 = t - winS * 0.85, X = (tt) => lab + ((tt - t0) / winS) * (w - lab - 6);
    // events unrolled over the loop
    const k = Math.floor(t / dur), Q = [], A = [];
    for (const kk of [k - 1, k, k + 1]) for (const e of src.events) {
      const tt = e.t - S0 + kk * dur;
      if (tt < t0 - 2.5 || tt > t + 2.5) continue;
      if (e.kind === 'QRS') Q.push({ tt, qt: e.qt || 0.38, dur: e.dur || 0.09 });
      else if (e.kind === 'P' && !e.hidden && !e.paced) A.push({ tt: tt - (e.type === 'sinus' ? 0.02 : 0), sinus: e.type === 'sinus' });
    }
    Q.sort((a, b) => a.tt - b.tt); A.sort((a, b) => a.tt - b.tt);
    const rowSA = [8, h * 0.36], rowV = [h * 0.4, h * 0.76], rowE = [h * 0.79, h - 4];
    const Y = (row, v, lo, hi) => row[1] - ((v - lo) / (hi - lo)) * (row[1] - row[0]);
    // grid and labels
    ctx.font = '600 10px system-ui'; ctx.textBaseline = 'middle';
    const guide = (row, v, lo, hi) => { const y = Y(row, v, lo, hi); ctx.strokeStyle = K.grid; ctx.beginPath(); ctx.moveTo(lab, y); ctx.lineTo(w, y); ctx.stroke(); ctx.fillStyle = K.txt; ctx.fillText(`${v}`, 6, y); };
    [-40, -60].forEach((v) => guide(rowSA, v, -70, 20)); [20, -90].forEach((v) => guide(rowV, v, -95, 30));
    ctx.fillStyle = K.sa; ctx.fillText('SA node', lab + 4, rowSA[0] + 6);
    ctx.fillStyle = K.v; ctx.fillText('Ventricular cell', lab + 4, rowV[0] + 6);
    ctx.fillStyle = K.ecg; ctx.fillText('ECG II', lab + 4, rowE[0] + 6);
    ctx.fillStyle = K.txt; ctx.fillText('mV', 22, rowSA[0] + 2);
    // QRS onset guides
    ctx.setLineDash([3, 4]); ctx.strokeStyle = K.grid;
    for (const q of Q) { const x = X(q.tt); if (x > lab && x < w) { ctx.beginPath(); ctx.moveTo(x, rowSA[0]); ctx.lineTo(x, h); ctx.stroke(); } }
    ctx.setLineDash([]);
    // SA node trace
    const saV = (x) => {
      let f0 = null, f1 = null;
      for (const a of A) { if (a.tt <= x) f0 = a; else { f1 = a; break; } }
      if (!f0) return -55;
      const dt = x - f0.tt;
      if (dt < 0.05) return -40 + 50 * smooth(dt / 0.05);
      if (dt < 0.17) return 10 - 70 * smooth((dt - 0.05) / 0.12);
      const start = f0.tt + 0.17;
      if (f1 && f1.sinus && f1.tt - start < 2.2) return -60 + 20 * ((x - start) / Math.max(0.05, f1.tt - start));
      return Math.min(-42, -60 + 20 * ((x - start) / 0.75)); // an ectopic beat (or nothing) interrupts the ramp
    };
    const plot = (row, fn, lo, hi, color, alpha = 1) => {
      ctx.strokeStyle = color; ctx.globalAlpha = alpha; ctx.lineWidth = 2; ctx.beginPath();
      for (let px = lab; px <= w; px += 1) { const x = t0 + ((px - lab) / (w - lab - 6)) * winS; if (x > t) break; const y = Y(row, fn(x), lo, hi); if (px === lab) ctx.moveTo(px, y); else ctx.lineTo(px, y); }
      ctx.stroke(); ctx.globalAlpha = 1;
    };
    const saActive = this.hasSinus || A.length;
    if (this.saNote != null || !saActive) {
      ctx.fillStyle = K.txt; ctx.fillText(this.saNote || 'No atrial activity driven by the SA node in this rhythm.', lab + 70, (rowSA[0] + rowSA[1]) / 2);
    } else plot(rowSA, saV, -70, 20, K.sa);
    // ventricular trace
    const vV = (x) => { let q = null; for (const qq of Q) { if (qq.tt <= x) q = qq; else break; } return q ? ventV(x - q.tt, q.qt) : -88; };
    plot(rowV, vV, -95, 30, K.v);
    // ECG lead II under it
    const L = src.leads.II || src.leads.MLII || Object.values(src.leads)[0], fs = src.fs;
    ctx.strokeStyle = K.ecg; ctx.lineWidth = 1.4; ctx.beginPath();
    const mid = (rowE[0] + rowE[1]) / 2 + 6, sc = (rowE[1] - rowE[0]) * 0.45;
    for (let px = lab; px <= w; px += 1) {
      const x = t0 + ((px - lab) / (w - lab - 6)) * winS; if (x > t) break;
      const loc = S0 + (((x % dur) + dur) % dur), v = L[Math.min(L.length - 1, Math.max(0, Math.round(loc * fs)))] || 0;
      const y = mid - v * sc; if (px === lab) ctx.moveTo(px, y); else ctx.lineTo(px, y);
    }
    ctx.stroke();
    // cursor
    const cx = X(t); ctx.strokeStyle = K.cur; ctx.beginPath(); ctx.moveTo(cx, 4); ctx.lineTo(cx, h - 2); ctx.stroke();
    // phase text
    let q = null; for (const qq of Q) { if (qq.tt <= t) q = qq; else break; }
    const vp = ventPhase(q ? t - q.tt : null, q?.qt || 0.4);
    let saTxt = '';
    if (this.saNote == null && saActive) { let f0 = null; for (const a of A) if (a.tt <= t) f0 = a; const dt = f0 ? t - f0.tt : 9; saTxt = SA_TXT[dt < 0.05 ? 0 : dt < 0.17 ? 3 : 4]; }
    const html = `<span class="ap-v">${VENT_TXT[vp]}</span>${saTxt ? `<span class="ap-s">${saTxt}</span>` : ''}`;
    if (this.txt && html !== this.lastTxt) { this.txt.innerHTML = html; this.lastTxt = html; }
  }
}
