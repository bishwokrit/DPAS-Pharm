// Teaching-strip helpers: which beat is playing, where its P / PR / QRS / ST / T segments are,
// and a segment bar that lights the part of the beat being drawn right now.
// All times come from the same event list that drew the trace.

export const SEG_COLORS = { P: '#c6f36b', PR: '#8fb4d9', QRS: '#ff7a8a', ST: '#5ee0a0', T: '#6fb4ff', BLOCK: '#ff4d5e' };

// The beat "in play" at time t: the last QRS at or before t (or the next one if its P has already started).
export function beatAt(src, t) {
  const qrs = src.events.filter((e) => e.kind === 'QRS');
  let i = -1; for (let k = 0; k < qrs.length; k++) if (qrs[k].t <= t) i = k; else break;
  const next = qrs[i + 1];
  const pOf = (q) => src.events.filter((e) => e.kind === 'P' && e.conducted && e.qrs === q && e.type !== 'flutter')[0]
    || (q?.pr ? src.events.find((e) => e.kind === 'P' && e.type !== 'flutter' && e.conducted && Math.abs(q.t - q.pr - e.t) < 0.005) : null);
  if (next) { const p = pOf(next); if (p && t >= p.t) return { q: next, p }; }
  // a P wave that did not conduct (AV block, or one landing in the refractory period)
  const lastP = src.events.filter((e) => e.kind === 'P' && e.type !== 'flutter' && e.t <= t).pop();
  if (lastP && !lastP.conducted && lastP.type !== 'retro' && (!qrs[i] || lastP.t > qrs[i].t) && t - lastP.t < 0.7) return { q: null, p: lastP, blocked: true };
  const q = qrs[i] || next; return q ? { q, p: pOf(q) } : null;
}

export function segments(b) {
  if (!b) return [];
  const { q, p } = b, out = [];
  if (b.blocked) return [{ k: 'P', a: p.t, b: p.t + 0.1 }, { k: 'BLOCK', a: p.t + 0.1, b: p.t + 0.5 }];
  const qt = q.qt || 0.38, dur = q.dur || 0.09, tOn = q.t + Math.max(dur, qt - 0.17);
  if (p) { const pEnd = Math.min(p.t + 0.1, q.t - 0.01); out.push({ k: 'P', a: p.t, b: pEnd }); if (q.t - pEnd > 0.01) out.push({ k: 'PR', a: pEnd, b: q.t }); }
  out.push({ k: 'QRS', a: q.t, b: q.t + dur });
  if (tOn > q.t + dur + 0.01) out.push({ k: 'ST', a: q.t + dur, b: tOn });
  out.push({ k: 'T', a: tOn, b: q.t + qt });
  return out;
}

// Where to jump for each segment button (the middle of it, so the heart shows that phase).
export function jumpTarget(segs, k) { const s = segs.find((x) => x.k === k); return s ? s.a + (s.b - s.a) * (k === 'QRS' ? 0.4 : 0.5) : null; }

export class SegmentBar {
  constructor(canvas) { this.c = canvas; this.ctx = canvas.getContext('2d'); }
  draw(src, t) {
    const c = this.c, r = c.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    const w = Math.max(200, r.width), h = Math.max(40, r.height);
    if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const ctx = this.ctx; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const light = document.documentElement.dataset.theme === 'light';
    ctx.fillStyle = light ? '#f2f6fc' : '#08111f'; ctx.fillRect(0, 0, w, h);
    const chaos = (src.continuous || []).find((x) => t >= x.t0 && t < x.t1 && (x.type === 'vf' || x.type === 'tdp'));
    const b = chaos ? null : beatAt(src, t), segs = segments(b);
    ctx.font = '600 12px system-ui'; ctx.textAlign = 'center';
    if (!segs.length) { ctx.fillStyle = light ? '#5a6b84' : '#8299b8'; ctx.fillText(chaos ? 'No organized P, QRS or T: the ventricles are fibrillating.' : 'No beat in view.', w / 2, h / 2 + 4); this.segs = []; return; }
    const a0 = segs[0].a - 0.05, a1 = segs[segs.length - 1].b + 0.05, X = (tt) => 10 + ((tt - a0) / (a1 - a0)) * (w - 20);
    const y = 10, hh = h - 34;
    for (const s of segs) {
      const on = t >= s.a && t < s.b, col = SEG_COLORS[s.k];
      const x = X(s.a), ww = Math.max(4, X(s.b) - X(s.a) - 3);
      ctx.globalAlpha = on ? 1 : 0.35; ctx.fillStyle = col;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, ww, hh, 7) : ctx.rect(x, y, ww, hh); ctx.fill();
      if (on) { ctx.shadowColor = col; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowBlur = 0; }
      ctx.globalAlpha = 1; ctx.fillStyle = '#071019'; if (ww > 22) ctx.fillText(s.k === 'BLOCK' ? 'Blocked: no QRS follows' : s.k, x + ww / 2, y + hh / 2 + 4);
      ctx.fillStyle = light ? '#5a6b84' : '#8299b8'; ctx.font = '11px ui-monospace, Menlo, monospace';
      if (ww > 34 && s.k !== 'BLOCK') ctx.fillText(`${Math.round((s.b - s.a) * 1000)} ms`, x + ww / 2, h - 8);
      ctx.font = '600 12px system-ui';
    }
    // playhead
    const px = Math.max(4, Math.min(w - 4, X(t)));
    ctx.strokeStyle = light ? '#0284c7' : '#3ee8ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, 2); ctx.lineTo(px, h - 22); ctx.stroke();
    ctx.textAlign = 'left'; this.segs = segs;
  }
}
