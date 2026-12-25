// Calipers for any strip on the site. attachCalipers(canvas, scale) lays two draggable lines over a canvas; scale() returns
// { pxs: pixels per second, x0, x1, y0, y1: the paper area }, so one tool fits every strip and every zoom.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function attachCalipers(cv, scale, { onOpen, onClose } = {}) {
  const wrap = document.createElement('div'); wrap.className = 'calwrap'; cv.before(wrap); wrap.appendChild(cv);
  const box = document.createElement('div'); box.className = 'cal-layer'; box.hidden = true;
  box.innerHTML = `<div class="cal-marks" aria-hidden="true"></div><div class="cal-span"></div>
    <div class="cal-line" role="slider" tabindex="0" aria-label="Left caliper"><i></i></div><div class="cal-line" role="slider" tabindex="0" aria-label="Right caliper"><i></i></div>
    <div class="cal-out"><b></b><span></span><button type="button" class="cal-march" aria-pressed="false" title="Repeat this distance along the strip">March out</button><button type="button" class="cal-x" aria-label="Close calipers">×</button></div>`;
  wrap.appendChild(box);
  const [A, B] = box.querySelectorAll('.cal-line'), span = box.querySelector('.cal-span'), out = box.querySelector('.cal-out'), marks = box.querySelector('.cal-marks'), march = box.querySelector('.cal-march');
  let t = [0.8, 1.6], on = false, marching = false, drag = null; // seconds from the left edge of the paper
  const S = () => { const s = scale(); return { y0: 0, y1: cv.clientHeight, x0: 0, x1: cv.clientWidth, ...s }; };
  const paint = () => {
    if (!on) return; const s = S(), W = (s.x1 - s.x0) / s.pxs; t = t.map((v) => clamp(v, 0, W)); const x = t.map((v) => s.x0 + v * s.pxs), [l, r] = [...x].sort((a, b) => a - b), ms = Math.round(Math.abs(t[1] - t[0]) * 1000);
    [A, B].forEach((e, i) => { e.style.left = `${x[i]}px`; e.style.top = `${s.y0}px`; e.style.height = `${s.y1 - s.y0}px`; e.setAttribute('aria-valuenow', Math.round(t[i] * 1000)); e.setAttribute('aria-valuemin', 0); e.setAttribute('aria-valuemax', Math.round(W * 1000)); e.setAttribute('aria-valuetext', `${ms} milliseconds apart`); });
    Object.assign(span.style, { left: `${l}px`, width: `${r - l}px`, top: `${s.y0}px`, height: `${s.y1 - s.y0}px` });
    out.querySelector('b').textContent = `${ms} ms`; out.querySelector('span').textContent = `${(ms / 40).toFixed(1)} small boxes${ms >= 200 ? ` · ${Math.round(60000 / ms)}/min` : ''}`;
    out.style.top = `${s.y1 - 46}px`; const w = out.offsetWidth; out.style.left = `${clamp((l + r) / 2 - w / 2, s.x0 + 4, Math.max(s.x0 + 4, s.x1 - w - 4))}px`;
    let m = ''; if (marching && ms > 60) for (let k = r + (r - l), n = 0; k < s.x1 && n < 60; k += r - l, n++) m += `<i style="left:${k}px"></i>`; if (marching && ms > 60) for (let k = l - (r - l), n = 0; k > s.x0 && n < 60; k -= r - l, n++) m += `<i style="left:${k}px"></i>`;
    marks.innerHTML = m; Object.assign(marks.style, { top: `${s.y0}px`, height: `${s.y1 - s.y0}px` });
  };
  const secs = (e) => { const s = S(); return (e.clientX - cv.getBoundingClientRect().left - s.x0) / s.pxs; };
  box.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.cal-out')) return; e.preventDefault(); const v = secs(e), i = Math.abs(v - t[0]) <= Math.abs(v - t[1]) ? 0 : 1; const both = e.target === span && Math.min(Math.abs(v - t[0]), Math.abs(v - t[1])) * S().pxs > 14;
    drag = both ? { both: v, from: [...t] } : { i }; if (!both) t[i] = v; [A, B][i].focus({ preventScroll: true }); box.setPointerCapture(e.pointerId); paint();
  });
  box.addEventListener('pointermove', (e) => { if (!drag) return; const v = secs(e); if (drag.both != null) t = drag.from.map((x) => x + v - drag.both); else t[drag.i] = v; paint(); });
  const up = () => { drag = null; }; box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  [A, B].forEach((el, i) => { el.onkeydown = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (e.key === 'Escape') { e.stopPropagation(); return api.close(); } if (!d) return; e.preventDefault(); e.stopPropagation(); t[i] += d * (e.shiftKey ? 0.04 : 0.004); paint(); }; });
  march.onclick = () => { marching = !marching; march.setAttribute('aria-pressed', String(marching)); march.classList.toggle('on', marching); paint(); };
  box.querySelector('.cal-x').onclick = () => api.close();
  new ResizeObserver(paint).observe(cv);
  const api = {
    get isOpen() { return on; },
    open() { if (on) return; on = true; box.hidden = false; onOpen?.(); paint(); requestAnimationFrame(paint); },
    close() { if (!on) return; on = false; box.hidden = true; onClose?.(); },
    toggle() { on ? api.close() : api.open(); }, paint,
  };
  return api;
}

// A button that shows its state, wired to a tool
export function caliperButton(btn, tool) { btn.setAttribute('aria-pressed', 'false'); btn.onclick = () => tool.toggle(); return (on) => { btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', String(on)); }; }
// The paper area of a live strip (js/monitor.js), in its sweep and 12-lead views
export const monitorScale = (m) => () => (m.mode === 'twelve' ? { pxs: m.mm * 25, x0: 6 * m.mm, x1: m.w, y0: m.noHead ? 22 : 40, y1: m.h } : { pxs: m.mm * 25, x0: m.gut, x1: m.gut + m.waveW, y0: 26, y1: m.h - 20 });
