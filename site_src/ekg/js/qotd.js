// Question of the day: one strip a day, the same for everyone on that date, answered once. The streak stays in this browser.
import { RHYTHMS } from './sources.js';
import { CONFUSERS } from './content.js';
import { drawStatic } from './monitor.js';
import { qShared, feedback, nameOf } from './game.js';
import * as store from './store.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mix = (n) => { let x = (n ^ 0x9e3779b9) >>> 0; x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0; x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0; return (x ^ (x >>> 16)) >>> 0; };
export function todays(day = store.today()) { // every rhythm once before any repeats
  const n = RHYTHMS.length, round = Math.floor(day / n), order = RHYTHMS.map((r, i) => [mix(round * 1000 + i), r.id]).sort((a, b) => a[0] - b[0]);
  return { id: order[day % n][1], seed: 1 + (mix(day) % 9000) };
}
export const qotdState = () => { const d = store.today(), s = store.get().settings.qotd || {}; return { ...s, done: s.day === d, streak: s.day >= d - 1 ? s.streak || 0 : 0 }; };

export async function mountQotd(box) {
  const { id, seed } = todays(), q = await qShared('sim', id, seed); if (!q || !box.isConnected) return;
  // the same four choices, in the same order, for everyone
  const by = (k) => mix(seed * 100 + [...k].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)), alts = (CONFUSERS[id] || []).filter((k) => k !== id).slice(0, 5).sort((a, b) => by(a) - by(b)).slice(0, 3);
  if (alts.length === 3) q.options = [id, ...alts].sort((a, b) => by(a + '!') - by(b + '!')).map((k) => ({ key: k, label: nameOf(k) }));
  const t0 = performance.now(), st = qotdState(), when = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  box.classList.add('qotd'); box.innerHTML = `<div class="qd-strip"><canvas aria-label="Today's rhythm strip, lead II"></canvas></div>
    <div class="qd-q"><p class="eyebrow">Question of the day · ${when}</p><h2>What is this rhythm?</h2><div class="opts one">${q.options.map((o) => `<button class="opt" data-k="${esc(o.key)}"><span>${esc(o.label)}</span></button>`).join('')}</div>
    <p class="muted small qd-foot"></p></div><div class="feedback qd-fb" aria-live="polite" hidden></div>`;
  const cv = box.querySelector('canvas'), draw = () => { if (!cv.isConnected) { removeEventListener('resize', draw); return; } drawStatic(cv, q.src, { secs: cv.clientWidth < 560 ? 5 : 8, t0: q.src.loopStart || 0.5 }); };
  requestAnimationFrame(draw); addEventListener('resize', draw);
  const foot = (s) => { box.querySelector('.qd-foot').textContent = s.done ? `${s.ok ? 'Right' : 'Missed'} today${s.streak > 1 ? ` · ${s.streak} days in a row` : ''}. A new strip tomorrow.` : s.streak ? `${s.streak} day${s.streak === 1 ? '' : 's'} in a row. One try.` : 'One try. A new strip every day.'; };
  const reveal = (k) => {
    box.querySelectorAll('.opt').forEach((b) => { b.disabled = true; if (b.dataset.k === q.answer) b.classList.add('right'); else if (b.dataset.k === k) b.classList.add('wrong'); });
    const fb = feedback(q, k), f = box.querySelector('.qd-fb'); f.innerHTML = `${fb.html}<div class="row"><a class="btn primary" target="_top" href="${location.pathname}#/explore?r=${id}&s=${seed}">Watch it on the heart</a><a class="btn" target="_top" href="${location.pathname}#/practice">More like this</a></div>`; f.querySelectorAll('details').forEach((d) => { d.open = true; }); f.classList.toggle('ok', fb.ok); f.hidden = false; return fb.ok;
  };
  if (st.done && q.options.some((o) => o.key === st.picked)) reveal(st.picked); else if (st.done) reveal(q.answer);
  foot(st);
  box.querySelectorAll('.opt').forEach((b) => { b.onclick = () => {
    if (qotdState().done) return; const k = b.dataset.k, ok = reveal(k), was = qotdState();
    store.record({ qtype: 'identify', item: `rx:${q.answer}`, correct: ok, picked: k, answer: q.answer, ms: Math.round(performance.now() - t0), source: 'sim' });
    store.setSetting('qotd', { day: store.today(), picked: k, ok, streak: was.streak + 1 }); foot(qotdState());
  }; });
}
export class TodayPage { constructor(main) { main.innerHTML = '<section class="panel" id="qotd"></section>'; mountQotd(main.querySelector('#qotd')); } key(e) { const n = { 1: 0, 2: 1, ' ': 2, 3: 2, 4: 3 }[e.key]; if (n != null) { const b = document.querySelectorAll('.qotd .opt')[n]; if (b && !b.disabled) { e.preventDefault(); b.click(); } } } }
