// Small helpers for drawing ECG traces on paper-style grids (used by the axis page and the
// 12-lead trainers). Scale is always true to paper: 25 mm/s and 10 mm/mV, so a big box is
// 0.2 s by 0.5 mV whatever the canvas size.

export function fitCanvas(cv) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const r = cv.getBoundingClientRect();
  const w = Math.max(10, Math.round(r.width)), h = Math.max(10, Math.round(r.height));
  if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

// Real ECG paper in both themes: cream sheet, 1 mm and 5 mm red grid, black ink.
export const PAPER = { bg: '#fffaf3', minor: 'rgba(226, 92, 92, 0.20)', major: 'rgba(212, 62, 66, 0.48)', ink: '#15171c', label: '#2b2f38', note: '#6d5f5c', mark: '#b3261e', caliper: '#0b57b8' };

// Draw lead samples arr (Float32Array at fs) from time t0 to t1 into the box (x, y, w, h).
// The baseline sits at `base` (0..1 of the box height). Returns the px-per-second scale.
export function drawTrace(ctx, box, arr, fs, t0, t1, o = {}) {
  const { x, y, w, h } = box;
  const pal = PAPER;
  const pxs = o.pxPerSec ?? w / (t1 - t0); // px per second
  const mm = pxs / 25;                     // px per mm
  if (o.grid !== false) {
    ctx.fillStyle = pal.bg; ctx.fillRect(x, y, w, h);
    ctx.lineWidth = 1;
    for (let k = 0, gx = x; gx <= x + w; gx += mm, k++) {
      ctx.strokeStyle = k % 5 ? pal.minor : pal.major;
      ctx.beginPath(); ctx.moveTo(Math.round(gx) + 0.5, y); ctx.lineTo(Math.round(gx) + 0.5, y + h); ctx.stroke();
    }
    for (let k = 0, gy = y + h * (o.base ?? 0.55); gy >= y; gy -= mm, k++) {
      ctx.strokeStyle = k % 5 ? pal.minor : pal.major;
      ctx.beginPath(); ctx.moveTo(x, Math.round(gy) + 0.5); ctx.lineTo(x + w, Math.round(gy) + 0.5); ctx.stroke();
    }
    for (let k = 1, gy = y + h * (o.base ?? 0.55) + mm; gy <= y + h; gy += mm, k++) {
      ctx.strokeStyle = k % 5 ? pal.minor : pal.major;
      ctx.beginPath(); ctx.moveTo(x, Math.round(gy) + 0.5); ctx.lineTo(x + w, Math.round(gy) + 0.5); ctx.stroke();
    }
  }
  const by = y + h * (o.base ?? 0.55), mv = mm * 10 * (o.gain ?? 1);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.strokeStyle = o.color || pal.ink; ctx.lineWidth = o.lineWidth ?? 1.5; ctx.lineJoin = 'round';
  ctx.beginPath();
  const a = Math.max(0, Math.floor(t0 * fs)), b = Math.min(arr.length - 1, Math.ceil(t1 * fs));
  for (let i = a; i <= b; i++) {
    const px = x + (i / fs - t0) * pxs, py = by - arr[i] * mv;
    if (i === a) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  if (o.label) { ctx.fillStyle = pal.label; ctx.font = '600 12px Inter, system-ui, sans-serif'; ctx.fillText(o.label, x + 6, y + 15); }
  ctx.restore();
  return pxs;
}

// Paper grid over a whole box: 1 mm minor, 5 mm major squares, at `mm` px per mm.
export function drawGrid(ctx, box, mm) {
  const pal = PAPER, { x, y, w, h } = box;
  ctx.fillStyle = pal.bg; ctx.fillRect(x, y, w, h);
  ctx.lineWidth = 1;
  for (let k = 0; x + k * mm <= x + w; k++) {
    const gx = Math.round(x + k * mm) + 0.5; ctx.strokeStyle = k % 5 ? pal.minor : pal.major;
    ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke();
  }
  for (let k = 0; y + k * mm <= y + h; k++) {
    const gy = Math.round(y + k * mm) + 0.5; ctx.strokeStyle = k % 5 ? pal.minor : pal.major;
    ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke();
  }
}

// Standard 12-lead layout: 3 rows x 4 columns of 2.5 s each, plus a 10 s lead II rhythm strip,
// with a 1 mV calibration pulse at the start of each row. Returns the layout geometry.
export function draw12(ctx, w, leads, fs, o = {}) {
  const pal = PAPER;
  const cal = 0.2;                           // calibration pulse width (s)
  const pxs = (w - 8) / (10 + cal);          // px per second
  const mm = pxs / 25, rowH = mm * 25;       // 25 mm per row
  const rows = [['I', 'aVR', 'V1', 'V4'], ['II', 'aVL', 'V2', 'V5'], ['III', 'aVF', 'V3', 'V6']];
  const h = rowH * 4;
  drawGrid(ctx, { x: 0, y: 0, w, h }, mm);
  const x0 = 4 + cal * pxs, t0 = o.t0 || 0;
  const line = (arr, row, a, b, xoff) => {
    const by = rowH * row + rowH * 0.6;
    ctx.beginPath();
    for (let i = Math.floor((t0 + a) * fs); i <= Math.min(arr.length - 1, Math.ceil((t0 + b) * fs)); i++) {
      const px = xoff + (i / fs - t0 - a) * pxs, py = by - arr[i] * mm * 10;
      if (i === Math.floor((t0 + a) * fs)) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  };
  ctx.strokeStyle = o.color || pal.ink; ctx.lineWidth = o.lineWidth ?? 1.1; ctx.lineJoin = 'round';
  ctx.font = '600 12px Inter, system-ui, sans-serif'; ctx.fillStyle = pal.label;
  for (let r = 0; r < 4; r++) { // calibration pulses
    const by = rowH * r + rowH * 0.6, cx = 4;
    ctx.beginPath(); ctx.moveTo(cx - 2, by); ctx.lineTo(cx, by); ctx.lineTo(cx, by - mm * 10); ctx.lineTo(cx + cal * pxs * 0.5, by - mm * 10); ctx.lineTo(cx + cal * pxs * 0.5, by); ctx.lineTo(cx + cal * pxs, by); ctx.stroke();
  }
  rows.forEach((row, r) => row.forEach((L, c) => {
    if (!leads[L]) return;
    const xoff = x0 + c * 2.5 * pxs;
    line(leads[L], r, c * 2.5, (c + 1) * 2.5, xoff);
    ctx.fillText(L, xoff + 4, rowH * r + 14);
    if (c) { ctx.beginPath(); ctx.moveTo(xoff, rowH * r + rowH * 0.6 - mm * 3); ctx.lineTo(xoff, rowH * r + rowH * 0.6 + mm * 3); ctx.stroke(); }
  }));
  if (leads.II) { line(leads.II, 3, 0, 10, x0); ctx.fillText('II', x0 + 4, rowH * 3 + 14); }
  return { h, pxs, mm, rowH, x0 };
}
