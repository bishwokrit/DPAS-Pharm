// Live rhythm strip on ECG paper, drawn on a <canvas>.
// A pen writes the trace left to right; the previous pass stays on the sheet in faded ink until the
// pen reaches it. The sheet starts with a 1 mV calibration pulse,
// 25 mm/s, 10 mm/mV at gain x1, heart rate from the real R–R intervals, lead selection,
// freeze + calipers, slow motion, and a 12-lead view.
import { monitorHR, measure } from './measure.js';
import { headerMeasurements } from './sources.js';
import { PAPER } from './trace.js';

const UI = 'Inter, system-ui, sans-serif';

const SPEED = 25; // mm per second
// wave colors shared with the P / PR / QRS / ST / T chips
export const MARK = { P: '#4a7a06', PR: '#46627f', QRS: '#c2183a', ST: '#0f7a4a', T: '#1a5fc4' };
const P_DUR = 0.10; // drawn width of a P wave (s)

// Where the P waves, QRS complexes and T waves are, in recording time. Simulated strips use the
// simulator's own events (exact); real recordings use the blind measurement code.
export function waveMarks(src) {
  if (src._marks) return src._marks;
  let list = [];
  if (src.kind === 'sim') {
    for (const e of src.events) {
      if (e.kind === 'QRS') list.push({ p: e.from && e.from.kind === 'P' && !e.from.hidden && e.from.type !== 'flutter' ? e.from.t : null, on: e.t, off: e.t + e.dur, tEnd: e.t + e.qt });
      else if (e.kind === 'P' && !e.conducted && !e.hidden && e.type !== 'flutter') list.push({ p: e.t, blocked: true });
    }
  } else {
    // a P onset is only trusted when it sits a plausible PR interval (80-400 ms) before the QRS
    for (const q of measure(src.leads, src.fs).qrs) list.push({ p: q.pOn != null && q.on - q.pOn >= 0.08 && q.on - q.pOn <= 0.4 ? q.pOn : null, on: q.on, off: q.off, tEnd: q.tEnd ?? (q.qt ? q.on + q.qt : null) });
  }
  return (src._marks = list);
}

export class Monitor {
  constructor(canvas, { onFreeze, onTick } = {}) {
    this.c = canvas; this.ctx = canvas.getContext('2d');
    this.src = null; this.t = 0; this.speed = 1; this.gain = 1; this.grid = true;
    this.lead1 = 'II'; this.lead2 = 'V1'; this.frozen = false; this.mode = 'sweep';
    this.marks = false; // P / QRS / T overlay (off by default, so strips can be read unaided)
    this.calipers = []; this.onFreeze = onFreeze; this.onTick = onTick;
    this.beep = false; this.audio = null; this.lastBeat = -1;
    this.last = null; this.running = false;
    this.resize();
    new ResizeObserver(() => { this.resize(); if (this.frozen || !this.running) this.draw(); }).observe(canvas);
    canvas.addEventListener('pointerdown', (e) => this.caliperDown(e));
    canvas.addEventListener('pointermove', (e) => this.caliperMove(e));
    window.addEventListener('pointerup', () => { this.drag = null; });
  }

  resize() {
    const r = this.c.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    this.w = Math.max(300, r.width); this.h = Math.max(200, r.height);
    this.c.width = Math.round(this.w * dpr); this.c.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // pixel size of one millimeter: show ~6 s of trace across the wave area
    this.gut = this.w > 640 ? 40 : 30; // margin that holds the calibration pulses
    this.waveW = this.w - this.panelW() - this.gut;
    this.mm = Math.max(2.4, Math.min(8, this.waveW / (6 * SPEED)));
  }
  panelW() { return this.w > 640 ? 150 : 96; }

  setSource(src, { keepTime = false } = {}) {
    this.src = src; if (!keepTime) this.t = 0;
    this.calipers = []; this.lastBeat = -1;
    if (!src.leadNames.includes(this.lead1)) this.lead1 = src.leadNames.includes('II') ? 'II' : src.leadNames[0];
    if (!src.leadNames.includes(this.lead2)) this.lead2 = src.leadNames.includes('V1') ? 'V1' : src.leadNames[1] || src.leadNames[0];
    this.draw();
  }
  start() { if (this.running) return; this.running = true; this.last = null; requestAnimationFrame((ts) => this.frame(ts)); }
  stop() { this.running = false; }
  seek(local) { // jump so that the recording is at time `local` (seconds), staying in the current loop
    if (!this.src) return; const L = this.src.loop || this.src.duration;
    this.t = Math.floor(this.t / L) * L + (local - (this.src.loopStart || 0)); this.lastBeat = -1; this.calipers = []; this.draw();
  }
  freeze(on = !this.frozen) { this.frozen = on; this.calipers = []; this.onFreeze?.(on); this.draw(); }

  frame(ts) {
    if (!this.running) return;
    if (this.last != null && !this.frozen) this.t += Math.min(0.1, (ts - this.last) / 1000) * this.speed;
    this.last = ts;
    this.checkBeep();
    this.draw();
    this.onTick?.(this.localTime(), this);
    requestAnimationFrame((t) => this.frame(t));
  }

  localTime(t = this.t) { // monitor time -> time within the recording
    if (!this.src) return 0; const L = this.src.loop || this.src.duration;
    return (this.src.loopStart || 0) + (((t % L) + L) % L);
  }
  sample(lead, t, raw = false) { // value in mV at time t (the recording loops unless raw)
    const s = this.src, arr = s.leads[lead]; if (!arr) return 0;
    const i = Math.floor((raw ? t : this.localTime(t)) * s.fs);
    return arr[Math.min(arr.length - 1, Math.max(0, i))];
  }
  beatTimesAround(t) {
    const s = this.src, L = s.loop || s.duration, k = Math.floor(t / L), out = [];
    const S = s.loopStart || 0;
    for (const kk of [k - 1, k]) for (const b of s.beats) out.push(b - S + kk * L);
    return out;
  }
  hr() {
    if (!this.src) return null;
    if (this.src.continuous?.some((c) => c.type === 'vf')) return null;
    return monitorHR(this.beatTimesAround(this.t), this.t);
  }
  checkBeep() {
    if (!this.src) return;
    const bt = this.beatTimesAround(this.t).filter((b) => b <= this.t).pop();
    if (bt != null && bt !== this.lastBeat) {
      if (this.lastBeat !== -1 && this.t - bt < 0.15) { this.flash = performance.now(); if (this.beep && this.speed === 1) this.tone(); }
      this.lastBeat = bt;
    }
  }
  tone() {
    try {
      this.audio ||= new AudioContext();
      const o = this.audio.createOscillator(), g = this.audio.createGain();
      o.frequency.value = 980; g.gain.value = 0.05; o.connect(g).connect(this.audio.destination);
      o.start(); o.stop(this.audio.currentTime + 0.06);
    } catch (e) { /* no audio */ }
  }

  // ---------------- drawing ----------------
  draw() {
    const ctx = this.ctx;
    ctx.fillStyle = PAPER.bg; ctx.fillRect(0, 0, this.w, this.h);
    if (!this.src) return;
    if (this.mode === 'twelve') return this.draw12();
    this.mm = Math.max(2.4, Math.min(8, this.waveW / (6 * SPEED)));
    const G = this.gut, chH = (this.h - 46) / 2;
    this.chans = [{ lead: this.lead1, y0: 26, h: chH }, { lead: this.lead2, y0: 26 + chH, h: chH }];
    if (this.grid) this.drawGrid(0, 26, this.waveW + G, this.h - 46);
    for (const ch of this.chans) this.calPulse(ch);
    ctx.save(); ctx.translate(G, 0); // from here x = 0 is the start of the writing area
    for (const ch of this.chans) this.drawSweep(ch);
    this.drawPanel();
    ctx.restore();
    this.drawTopBar();
    if (this.frozen) { ctx.save(); ctx.translate(G, 0); this.drawCalipers(); ctx.restore(); }
  }

  // 1 mV square pulse, 5 mm wide, at the current gain
  calPulse(ch) {
    const ctx = this.ctx, mm = this.mm, y = Math.round(ch.y0 + ch.h * 0.55), u = Math.min(mm, (this.gut - 8) / 7), top = y - 10 * mm * this.gain;
    ctx.save(); ctx.beginPath(); ctx.rect(0, ch.y0, this.gut, ch.h); ctx.clip(); ctx.strokeStyle = PAPER.ink; ctx.lineWidth = 1.4; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(4, y); ctx.lineTo(4 + u, y); ctx.lineTo(4 + u, top); ctx.lineTo(4 + 6 * u, top); ctx.lineTo(4 + 6 * u, y); ctx.lineTo(4 + 7 * u, y); ctx.stroke(); ctx.restore();
  }
  drawGrid(x0, y0, w, h) {
    const ctx = this.ctx, mm = this.mm;
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
    for (let i = 0, x = x0; x <= x0 + w; i++, x += mm) {
      if (mm < 3 && i % 5) continue;
      ctx.strokeStyle = i % 5 ? PAPER.minor : PAPER.major;
      ctx.beginPath(); ctx.moveTo(x + 0.5, y0); ctx.lineTo(x + 0.5, y0 + h); ctx.stroke();
    }
    for (let i = 0, y = y0; y <= y0 + h; i++, y += mm) {
      if (mm < 3 && i % 5) continue;
      ctx.strokeStyle = i % 5 ? PAPER.minor : PAPER.major;
      ctx.beginPath(); ctx.moveTo(x0, y + 0.5); ctx.lineTo(x0 + w, y + 0.5); ctx.stroke();
    }
    ctx.restore();
  }

  drawSweep(ch) {
    const ctx = this.ctx, pxs = this.mm * SPEED, W = this.waveW, winS = W / pxs;
    const yMid = ch.y0 + ch.h * 0.55, k = this.mm * 10 * this.gain; // px per mV
    const cyc = Math.floor(this.t / winS), head = (this.t - cyc * winS) * pxs, gap = 14;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, ch.y0, W, ch.h); ctx.clip();
    ctx.strokeStyle = PAPER.ink; ctx.lineWidth = 1.7; ctx.lineJoin = 'round';
    const seg = (xa, xb, tOff) => {
      ctx.beginPath(); let first = true;
      for (let x = xa; x <= xb; x += 1) {
        const tt = tOff + x / pxs;
        if (tt < 0) { first = true; continue; }
        // take the extreme sample inside this pixel so narrow spikes are not lost
        const y = yMid - this.pixelValue(ch.lead, tt, 1 / pxs) * k;
        if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };
    seg(0, Math.floor(head), cyc * winS);
    if (head + gap < W) { ctx.globalAlpha = this.frozen ? 1 : 0.42; seg(Math.ceil(head + gap), W, (cyc - 1) * winS); ctx.globalAlpha = 1; }
    if (!this.frozen && this.t > 0) { // the pen
      const y = yMid - this.sample(ch.lead, this.t) * k;
      ctx.fillStyle = 'rgba(179,38,30,0.16)'; ctx.beginPath(); ctx.arc(head, y, 7, 0, 7); ctx.fill(); ctx.fillStyle = PAPER.mark; ctx.beginPath(); ctx.arc(head, y, 2.6, 0, 7); ctx.fill();
    }
    ctx.restore();
    if (this.marks) {
      this.drawMarks(ch, 0, Math.floor(head), cyc * winS, pxs);
      if (head + gap < W) this.drawMarks(ch, Math.ceil(head + gap), W, (cyc - 1) * winS, pxs);
    }
    // lead label + calibration-ish scale
    ctx.font = `700 14px ${UI}`; const tag = `${ch.lead}${this.gain === 1 ? '' : `  ×${this.gain}`}`;
    ctx.fillStyle = 'rgba(255,250,243,0.86)'; ctx.fillRect(4, ch.y0 + 3, ctx.measureText(tag).width + 8, 18); ctx.fillStyle = PAPER.ink; ctx.fillText(tag, 8, ch.y0 + 17);
  }
  // shaded P, QRS and T with interval readouts, between pixels xa..xb whose monitor time is tOff + x/pxs
  drawMarks(ch, xa, xb, tOff, pxs) {
    if (xb <= xa) return;
    const ctx = this.ctx, s = this.src, L = s.loop || s.duration, S = s.loopStart || 0, top = ch === this.chans[0];
    const t0 = tOff + xa / pxs, t1 = tOff + xb / pxs;
    const X = (local, k) => (local - S + k * L - tOff) * pxs; // local time in loop copy k -> x
    ctx.save(); ctx.beginPath(); ctx.rect(xa, ch.y0, xb - xa, ch.h); ctx.clip();
    const band = (a, b, col, k) => { const x0 = X(a, k), x1 = X(b, k); if (x1 < xa || x0 > xb) return; ctx.fillStyle = col + '26'; ctx.fillRect(x0, ch.y0 + 2, x1 - x0, ch.h - 4); ctx.fillStyle = col; ctx.fillRect(x0, ch.y0 + 2, x1 - x0, 3); };
    const tag = (txt, x, y, col) => { ctx.font = `700 11px ${UI}`; ctx.fillStyle = col; ctx.fillText(txt, x, y); };
    for (const m of waveMarks(s)) {
      const ref = m.on ?? m.p; if (ref == null || ref < S - 1 || ref >= S + L) continue;
      for (let k = Math.ceil((t0 - (ref - S) - 1) / L); k <= Math.floor((t1 - (ref - S) + 1) / L); k++) {
        if (m.p != null) band(m.p, m.p + P_DUR, MARK.P, k);
        if (m.on != null) band(m.on, m.off, MARK.QRS, k);
        if (m.tEnd != null) band(m.tEnd - 0.16, m.tEnd, MARK.T, k);
        if (!top) continue;
        const yb = ch.y0 + ch.h - 6;
        const r1 = ch.y0 + 30, r2 = ch.y0 + 42;
        if (m.blocked) { tag('P', X(m.p, k) + 2, r1, MARK.P); continue; } // a P wave with no QRS after it
        if (m.p != null) { tag('P', X(m.p, k) + 2, r1, MARK.P); const pr = Math.round((m.on - m.p) * 1000); if (X(m.on, k) - X(m.p, k) > 34) tag(`PR${pr}`, X(m.p, k) + 1, yb, MARK.PR); }
        if (m.on != null) { tag('QRS', X(m.on, k), r1, MARK.QRS); tag(`${Math.round((m.off - m.on) * 1000)}`, X(m.on, k), r2, MARK.QRS); }
        if (m.tEnd != null) { tag('T', X(m.tEnd - 0.16, k) + 2, r1, MARK.T); const qt = Math.round((m.tEnd - m.on) * 1000); if (X(m.tEnd, k) - X(m.on, k) > 56) tag(`QT${qt}`, X(m.tEnd, k) - 44, yb, MARK.T); }
      }
    }
    ctx.restore();
  }
  pixelValue(lead, t, dt, raw = false) {
    const fs = this.src.fs; const n = Math.max(1, Math.round(dt * fs));
    let best = 0, bi = -1;
    for (let j = 0; j < n; j++) { const v = this.sample(lead, t + j / fs, raw); if (bi < 0 || Math.abs(v) > Math.abs(best)) { best = v; bi = j; } }
    return best;
  }

  drawPanel() { // margin beside the strip: heart rate, and vital signs when a case supplies them
    const ctx = this.ctx, x0 = this.waveW, w = this.panelW(), top = 26, big = w > 120, L = x0 + 16, bottom = this.h - 20;
    ctx.fillStyle = '#fffdf9'; ctx.fillRect(x0, top, w, bottom - top);
    ctx.strokeStyle = PAPER.major; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0 + 0.5, top); ctx.lineTo(x0 + 0.5, bottom); ctx.stroke();
    const hr = this.hr(), on = this.flash && performance.now() - this.flash < 180;
    ctx.fillStyle = PAPER.note; ctx.font = `600 12px ${UI}`; ctx.fillText('Heart rate', L, top + 24);
    ctx.fillStyle = on ? '#c2183a' : 'rgba(194,24,58,0.22)'; ctx.font = '14px system-ui'; ctx.fillText('\u2665', x0 + w - 26, top + 24);
    ctx.fillStyle = PAPER.ink; ctx.font = `700 ${big ? 50 : 34}px ${UI}`; ctx.fillText(hr == null ? '–' : String(hr), L - 2, top + (big ? 74 : 60));
    ctx.fillStyle = PAPER.note; ctx.font = `500 11px ${UI}`; ctx.fillText('per minute', L, top + (big ? 92 : 76));
    const v = this.vitals; if (!v || this.h <= 250) return; // set by a case: {spo2, bp, etco2}
    const tiles = [['SpO\u2082', '%', v.spo2], ['Blood pressure', 'mmHg', v.bp], ['EtCO\u2082', 'mmHg', v.etco2]].filter((x) => x[2] != null).map(([n, u, x]) => [n, u, /^[-/]+$/.test(String(x)) ? '–' : x]);
    let y = top + (big ? 108 : 90); const step = Math.min(58, (bottom - y) / Math.max(1, tiles.length));
    for (const [n, u, val] of tiles) {
      ctx.strokeStyle = 'rgba(212,62,66,0.22)'; ctx.beginPath(); ctx.moveTo(L, y + 0.5); ctx.lineTo(x0 + w - 12, y + 0.5); ctx.stroke();
      ctx.fillStyle = PAPER.note; ctx.font = `600 ${big ? 11 : 10}px ${UI}`; ctx.fillText(n, L, y + 17);
      ctx.fillStyle = PAPER.ink; ctx.font = `700 ${big ? 21 : String(val).length > 4 ? 14 : 16}px ${UI}`; ctx.fillText(String(val), L, y + 39);
      const tw = ctx.measureText(String(val)).width; if (big) { ctx.fillStyle = PAPER.note; ctx.font = `500 10px ${UI}`; ctx.fillText(u, L + tw + 5, y + 39); }
      y += step;
    }
  }
  drawTopBar() { // the printed line above and below the strip
    const ctx = this.ctx, w = this.w, G = this.gut;
    ctx.font = `600 12px ${UI}`; ctx.fillStyle = PAPER.label; const kind = this.src.kind === 'real' ? 'Real recording' : 'Simulated'; ctx.fillText(kind, 8, 17);
    const x1 = 8 + ctx.measureText(kind).width + 14;
    if (this.frozen) { ctx.fillStyle = PAPER.mark; ctx.fillText('Frozen \u00b7 click two points for calipers', x1, 17); }
    else if (this.speed !== 1) { ctx.fillStyle = PAPER.mark; ctx.fillText(`Slow motion \u00d7${this.speed}`, x1, 17); }
    ctx.fillStyle = PAPER.note; ctx.font = `500 11px ${UI}`; ctx.textAlign = 'right'; ctx.fillText(`${SPEED} mm/s \u00b7 ${10 * this.gain} mm/mV`, w - 10, 17); ctx.textAlign = 'left';
    if (!(this.marks && this.mode === 'sweep')) return;
    ctx.fillText(this.src.kind === 'real' ? 'Marks: automatic measurement, approximate' : 'Marks: simulator timing', 8, this.h - 6);
    const now = this.localTime(), b = waveMarks(this.src).filter((m) => m.on != null && m.tEnd != null && m.tEnd <= now).pop(); // intervals of the last complete beat, big enough to read
    if (b) {
      const ms = (x) => Math.round(x * 1000), parts = [b.p != null ? ['PR', ms(b.on - b.p), MARK.PR] : null, ['QRS', ms(b.off - b.on), MARK.QRS], ['QT', ms(b.tEnd - b.on), MARK.T]].filter(Boolean);
      ctx.font = `700 13px ${UI}`; let x = G + this.waveW - 8;
      for (const [k, v, col] of parts.reverse()) { const t = `${k} ${v}`; x -= ctx.measureText(t).width; ctx.fillStyle = col; ctx.fillText(t, x, this.h - 5); x -= 14; }
      ctx.fillStyle = PAPER.note; ctx.font = `500 11px ${UI}`; const lab = 'Last beat (ms):'; x -= ctx.measureText(lab).width - 6; ctx.fillText(lab, x, this.h - 5);
    }
  }

  // ---------------- calipers (on a frozen screen) ----------------
  xToTime(x) {
    const pxs = this.mm * SPEED, winS = this.waveW / pxs, cyc = Math.floor(this.t / winS), head = (this.t - cyc * winS) * pxs;
    return x <= head ? cyc * winS + x / pxs : (cyc - 1) * winS + x / pxs;
  }
  caliperDown(e) {
    if (!this.frozen || this.mode !== 'sweep') return;
    const r = this.c.getBoundingClientRect(), x = e.clientX - r.left - this.gut;
    if (x < 0 || x > this.waveW) return;
    const hit = this.calipers.findIndex((c) => Math.abs(c - x) < 8);
    if (hit >= 0) { this.drag = hit; return; }
    if (this.calipers.length >= 2) this.calipers = [];
    this.calipers.push(x); this.drag = this.calipers.length - 1; this.draw();
  }
  caliperMove(e) {
    if (this.drag == null || !this.frozen) return;
    const r = this.c.getBoundingClientRect();
    this.calipers[this.drag] = Math.max(0, Math.min(this.waveW, e.clientX - r.left - this.gut)); this.draw();
  }
  drawCalipers() {
    const ctx = this.ctx;
    ctx.strokeStyle = PAPER.caliper; ctx.lineWidth = 1.4; ctx.setLineDash([5, 3]);
    for (const x of this.calipers) { ctx.beginPath(); ctx.moveTo(x + 0.5, 26); ctx.lineTo(x + 0.5, this.h - 20); ctx.stroke(); }
    ctx.setLineDash([]);
    if (this.calipers.length === 2) {
      const [a, b] = [...this.calipers].sort((p, q) => p - q);
      const ms = Math.round(Math.abs(this.xToTime(b) - this.xToTime(a)) * 1000);
      const txt = `${ms} ms  ·  ${(ms / 40).toFixed(1)} small boxes  ·  ${ms > 0 ? Math.round(60000 / ms) : '–'} /min`;
      ctx.font = `600 12px ${UI}`; const tw = ctx.measureText(txt).width;
      const x = Math.min(this.waveW - tw - 12, (a + b) / 2 - tw / 2);
      ctx.fillStyle = PAPER.caliper; ctx.fillRect(x - 8, this.h - 46, tw + 16, 22);
      ctx.fillStyle = '#fff'; ctx.fillText(txt, x, this.h - 31);
    }
  }

  // ---------------- 12-lead view ----------------
  draw12() {
    const ctx = this.ctx, s = this.src;
    const head = 40, rows = 4, W = this.w, H = this.h - head;
    // fit 10 s across the width
    this.mm = Math.min(8, W / (10 * SPEED + 6));
    this.drawGrid(0, head, W, H);
    const t0 = s.kind === 'real' ? 0 : Math.max(0, Math.min(s.duration - 10, Math.floor(this.localTime())));
    const span = Math.min(10, s.duration - t0);
    const m = this.m12 && this.m12.key === `${s.id}:${s.seed}:${t0}` ? this.m12 : (this.m12 = { key: `${s.id}:${s.seed}:${t0}`, ...headerMeasurements(s, t0, t0 + 10) });
    ctx.fillStyle = PAPER.ink; ctx.font = `600 13px ${UI}`;
    const f = (v, u = 'ms') => (v == null ? '—' : `${Math.round(v)}${u}`);
    ctx.fillText(`HR ${f(m.hr, '')}   PR ${f(m.pr)}   QRS ${f(m.qrs)}   QT/QTc ${f(m.qt, '')}/${f(m.qtc)}   Axis ${m.axis == null ? '—' : m.axis + '°'}`, 10, 18);
    ctx.fillStyle = PAPER.note; ctx.font = `500 11px ${UI}`;
    ctx.fillText(`Measurements by ${m.by}. 25 mm/s · 10 mm/mV`, 10, 33);
    const layout = [['I', 'aVR', 'V1', 'V4'], ['II', 'aVL', 'V2', 'V5'], ['III', 'aVF', 'V3', 'V6']];
    const rowH = H / rows, colW = (W - 6 * this.mm) / 4, x0 = 6 * this.mm, pxs = this.mm * SPEED, k = this.mm * 10 * this.gain;
    ctx.strokeStyle = PAPER.ink; ctx.lineWidth = 1.3; ctx.lineJoin = 'round';
    const trace = (lead, xa, w, ta, y) => {
      ctx.beginPath();
      for (let x = 0; x <= w; x++) {
        const tt = ta + x / pxs; if (tt >= span) break;
        const v = this.pixelValue(lead, t0 + tt, 1 / pxs, true);
        const yy = y - v * k; x ? ctx.lineTo(xa + x, yy) : ctx.moveTo(xa + x, yy);
      }
      ctx.stroke();
    };
    const cal = (y) => { // 1 mV calibration pulse
      const c = this.mm; ctx.beginPath(); ctx.moveTo(c, y); ctx.lineTo(2 * c, y); ctx.lineTo(2 * c, y - 10 * c * this.gain); ctx.lineTo(4 * c, y - 10 * c * this.gain); ctx.lineTo(4 * c, y); ctx.lineTo(5 * c, y); ctx.stroke();
    };
    layout.forEach((row, ri) => {
      const y = head + rowH * (ri + 0.6); cal(y);
      row.forEach((lead, ci) => { trace(lead, x0 + ci * colW, colW - 2, ci * 2.5, y); });
    });
    const yR = head + rowH * 3.6; cal(yR); trace('II', x0, W - x0 - 2, 0, yR);
    ctx.fillStyle = PAPER.ink; ctx.font = `700 12px ${UI}`;
    layout.forEach((row, ri) => row.forEach((lead, ci) => ctx.fillText(lead, x0 + ci * colW + 4, head + rowH * ri + 14)));
    ctx.fillText('II (rhythm strip)', x0 + 4, head + rowH * 3 + 14);
    // column separators
    ctx.strokeStyle = PAPER.ink; ctx.lineWidth = 1;
    for (let ci = 1; ci < 4; ci++) for (let ri = 0; ri < 3; ri++) {
      const x = x0 + ci * colW, y = head + rowH * (ri + 0.6);
      ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x, y + 6); ctx.stroke();
    }
  }
}

// Draw a static strip (used for small "tap the rhythm" tiles and review images)
export function drawStatic(canvas, src, { lead = 'II', t0 = 0, secs = 6, gain = 1, color = PAPER.ink, grid = true } = {}) {
  const r = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  const w = Math.max(200, r.width), h = Math.max(80, r.height);
  canvas.width = w * dpr; canvas.height = h * dpr;
  const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = PAPER.bg; ctx.fillRect(0, 0, w, h);
  const mm = w / (secs * SPEED), pxs = mm * SPEED, k = mm * 10 * gain, base = h * 0.6;
  if (grid) { // small boxes only where they are far enough apart to see
    const rule = (i, a, b, c, d) => { if (i % 5 && mm < 2.4) return; ctx.strokeStyle = i % 5 ? PAPER.minor : PAPER.major; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); };
    for (let i = 0; i * mm <= w; i++) { const x = Math.round(i * mm) + 0.5; rule(i, x, 0, x, h); }
    for (let i = -Math.floor(base / mm); base + i * mm <= h; i++) { const y = Math.round(base + i * mm) + 0.5; rule(i, 0, y, w, y); }
  }
  const arr = src.leads[lead] || Object.values(src.leads)[0];
  ctx.strokeStyle = color; ctx.lineWidth = 1.4; ctx.lineJoin = 'round'; ctx.beginPath();
  for (let x = 0; x <= w; x++) {
    const a = Math.floor((t0 + x / pxs) * src.fs), b = Math.max(a + 1, Math.floor((t0 + (x + 1) / pxs) * src.fs));
    let v = 0; for (let i = a; i < b && i < arr.length; i++) if (Math.abs(arr[i]) > Math.abs(v)) v = arr[i];
    const y = base - v * k; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.stroke();
}
