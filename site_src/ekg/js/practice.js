// Endless practice: one ECG, one question, four choices, straight on to the next. The sheet carries the same block of numbers
// a hospital machine prints, except the one being asked for. Misses come back after a few questions, then on later days.
import { realIndex, realSource, simSource, byId, RHYTHMS } from './sources.js';
import { REAL_CATS } from './content.js';
import { qIdentify, qScenario, qMeasure, feedback, nameOf } from './game.js';
import { SCENARIOS } from './content.js';
import { axisCat, CAT_NAME } from './axis.js';
import { Monitor } from './monitor.js';
import { Heart3D } from './heart3d.js';
import { heartBar, saved } from './heart-ui.js';
import { mountCompare } from './compare.js';
import { attachCalipers, caliperButton, monitorScale } from './caliper-tool.js';
import { printoutHTML, headerSwitch, wireHeader, levelOf, readOn } from './printout.js';
import { qEffect } from './effects-quiz.js';
import * as store from './store.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const group = (...g) => RHYTHMS.filter((r) => g.includes(r.group)).map((r) => r.id);
const FAST = ['sinus_tach', 'afib_rvr', 'aflutter_21', 'svt', 'avrt_ortho', 'avrt_anti', 'af_wpw', 'mat', 'nsvt', 'vt', 'torsades', 'vf_coarse'];

export const FOCUS = [
  { id: 'mix', name: 'Everything', d: 'Rhythms, 12-leads, axis, intervals and next steps' }, { id: 'rhythm', name: 'Rhythms', d: 'Every rhythm in the set' }, { id: 'twelve', name: 'Real 12-leads', d: 'Bundle branch blocks, STEMI, LVH, WPW' },
  { id: 'blocks', name: 'Heart blocks', d: 'First degree to complete' }, { id: 'fast', name: 'Fast rhythms', d: 'Narrow or wide, regular or not' }, { id: 'axis', name: 'Axis', d: 'Read it from I, II and aVF' }, { id: 'interval', name: 'Rate & intervals', d: 'Measure it yourself: rate, PR, QRS' },
  { id: 'next', name: 'Next step', d: 'What would you do?' }, { id: 'effects', name: 'Potassium, drugs & QTc', d: 'Name what bent the strip, treat it, work out a QTc' }, { id: 'weak', name: 'My weak spots', d: 'What you miss most' },
];

async function qAxis() {
  const idx = await realIndex(), near = (a) => [-30, 90, 180, -180, -90].some((e) => Math.abs(((a + 540) % 360) - 180 - e) < 12);
  const by = {}; for (const r of idx.records) if (r.leadset === '12' && !/^paced|^pace/.test(r.category) && r.measured?.axis != null && !near(r.measured.axis)) (by[axisCat(r.measured.axis)] ||= []).push(r);
  const cat = pick(Object.keys(by)), src = await realSource(pick(by[cat]).id), a = ((src.meta.measured.axis + 540) % 360) - 180; src.key = src.category;
  const why = { normal: a >= 0 ? 'Lead I and aVF are both mostly upright.' : 'Lead I is upright and aVF is slightly down, but lead II is still upright, so the axis is normal.', lad: 'Lead I is upright and aVF is down. Lead II is down too, which confirms a true left axis.', rad: 'Lead I is down and aVF is up.', extreme: 'Lead I and aVF are both down.' }[cat];
  return { type: 'axis', item: `ax:${cat}`, src, answer: cat, twelve: true, hide: ['axis'], prompt: 'What is the QRS axis?', options: Object.entries(CAT_NAME).map(([k, l]) => ({ key: k, label: l })),
    html: (ok, picked) => `<p>${ok ? '<b>Yes.</b>' : `The answer was <b>${esc(CAT_NAME[cat])}</b>, not ${esc(CAT_NAME[picked])}.`} Measured axis <b>${a > 0 ? '+' : ''}${String(Math.round(a)).replace('-', '−')}°</b>. ${why}</p>` };
}

export class PracticePage {
  constructor(main, focus) {
    this.main = main; this.n = 0; this.right = 0; this.run = 0; this.back = []; this.recent = []; this.focus = FOCUS.some((f) => f.id === focus) ? focus : store.get().settings.practice || 'mix';
    main.innerHTML = `
      <section class="prac">
        <div class="prac-top"><h1>Practice</h1><p class="prac-stats" id="pstats" aria-live="polite"></p></div>
        <div class="prac-focus" role="group" aria-label="What to practice">${FOCUS.map((f) => `<button class="chip" data-f="${f.id}" title="${esc(f.d)}">${esc(f.name)}</button>`).join('')}</div>
        <div class="prac-grid">
          <div class="sheet-paper"><div id="phead"></div><canvas class="monitor" id="pmon"></canvas>
            <div class="paper-bar"><span class="seg" id="pview"><button data-v="sweep">Live strip</button><button data-v="twelve">12-lead</button></span><label id="pleadl">Lead <select id="plead"></select></label><button class="btn" id="pfreeze">Freeze</button><button class="btn" id="pcal">Calipers</button><span class="sp"></span><label title="Off: the machine's read appears after you answer"><input type="checkbox" id="pread"> Suspected read first</label>${headerSwitch('phdr')}</div>
          </div>
          <div class="prac-q panel"><h2 id="pq"></h2><div class="opts one" id="popts"></div><div class="feedback" id="pfb" aria-live="polite" hidden></div><div class="prac-next" id="pafter" hidden><button class="btn primary big" id="pnext">Next ECG</button><button class="btn" id="pheart">See it on the heart</button></div><p class="muted small prac-keys" id="pkeys">Keys 1 to 4 answer. Enter moves on.</p></div>
        </div>
        <div id="pmore"></div>
      </section>`;
    this.$ = (s) => main.querySelector(s);
    const m = this.mon = new Monitor(this.$('#pmon'), { onTick: (t) => this.heart?.update(t), onFreeze: (on) => { this.$('#pfreeze').textContent = on ? 'Play' : 'Freeze'; if (!on && m.mode === 'sweep') this.cal.close(); } }); m.noHead = true;
    this.cal = attachCalipers(m.c, monitorScale(m), { onOpen: () => { if (m.mode === 'sweep' && !m.frozen) m.freeze(true); set(true); }, onClose: () => set(false) }); const set = caliperButton(this.$('#pcal'), this.cal);
    this.$('.prac-focus').onclick = (e) => { const b = e.target.closest('[data-f]'); if (b) this.setFocus(b.dataset.f); };
    this.$('#pview').onclick = (e) => { const b = e.target.closest('[data-v]'); if (b && !b.disabled) this.view(b.dataset.v); };
    this.$('#pfreeze').onclick = () => m.freeze(); this.$('#plead').onchange = (e) => { m.lead1 = e.target.value; m.draw(); };
    wireHeader(this.$('#phdr'), () => this.head()); this.$('#pread').checked = readOn('prac'); this.$('#pread').onchange = (e) => { store.setSetting('read', e.target.checked); this.head(); };
    this.$('#pnext').onclick = () => this.next(); this.$('#pheart').onclick = () => this.showHeart();
    m.start(); this.setFocus(this.focus);
  }
  setFocus(f) { this.focus = f; store.setSetting('practice', f); this.main.querySelectorAll('[data-f]').forEach((b) => { b.classList.toggle('on', b.dataset.f === f); b.setAttribute('aria-pressed', String(b.dataset.f === f)); }); history.replaceState(null, '', `#/practice${f === 'mix' ? '' : `/${f}`}`); this.next(); }

  // rhythms you miss or have not met come up more often; the last few never repeat
  choose(keys) { const st = store.stats(), pool = keys.filter((k) => !this.recent.includes(k)), list = pool.length ? pool : keys, w = list.map((k) => { const s = st[`rx:${k}`]; return s ? 0.35 + 2 * (1 - s.acc) + 1 / (1 + s.n) : 1.2; }); let x = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < list.length; i++) { x -= w[i]; if (x <= 0) return list[i]; } return list[0]; }
  async build() {
    const due = this.back.findIndex((b) => b.at <= this.n && b.focus === this.focus); if (due >= 0) { const [b] = this.back.splice(due, 1), q = await b.make(); if (q) { q.again = true; q.make = b.make; return q; } }
    const idx = await realIndex(), twelve = [...new Set(idx.records.filter((r) => REAL_CATS[r.category]?.twelve).map((r) => r.category))], rhythms = RHYTHMS.map((r) => r.id);
    const id = (keys, real) => { const k = this.choose(keys); this.recent = [k, ...this.recent].slice(0, 5); return [() => qIdentify(k, real), k]; }, x = Math.random(); let make;
    const kind = { rhythm: 'rhythm', twelve: 'twelve', blocks: 'blocks', fast: 'fast', axis: 'axis', interval: 'interval', next: 'next', effects: 'effects', weak: 'weak' }[this.focus] || (x < 0.46 ? 'rhythm' : x < 0.62 ? 'twelve' : x < 0.74 ? 'next' : x < 0.82 ? 'axis' : x < 0.91 ? 'interval' : 'effects');
    if (kind === 'axis') make = qAxis; else if (kind === 'effects') make = async () => { let q; for (let i = 0; i < 12; i++) { q = qEffect(); if (!(this.fx ||= []).includes(q.item)) break; } this.fx = [q.item, ...this.fx].slice(0, 3); return q; }; else if (kind === 'interval') { const k = pick(['rate', 'pr', 'qrs']); make = () => qMeasure(k); }
    else if (kind === 'next') { const r = pick(SCENARIOS.flatMap((s) => s.r)); make = () => qScenario(r); } else if (kind === 'weak') { const st = Object.values(store.stats()).filter((s) => s.item.startsWith('rx:') && s.acc < 0.85).sort((a, b) => a.acc - b.acc).slice(0, 8).map((s) => s.item.slice(3)); make = id(st.length ? st : rhythms)[0]; this.noWeak = !st.length; }
    else make = id(kind === 'twelve' ? twelve : kind === 'blocks' ? group('AV block') : kind === 'fast' ? FAST : rhythms, kind === 'twelve' ? true : Math.random() < 0.35)[0];
    const q = await make(); if (q) q.make = make; return q;
  }
  async next() {
    const turn = (this.turn = (this.turn || 0) + 1); let q = null; for (let i = 0; i < 6 && !q; i++) q = await this.build(); if (turn !== this.turn || !this.main.isConnected || !q) return;
    this.q = q; this.done = false; this.t0 = performance.now(); this.heart?.destroy(); this.heart = null; this.$('#pmore').innerHTML = ''; this.cal.close();
    const m = this.mon, s = q.src; m.hideHR = q.type === 'measure' && q.kind === 'rate'; m.speed = 1; if (m.frozen) m.freeze(false); m.lead1 = s.leadNames.includes('II') ? 'II' : s.leadNames[0]; m.bare = this.level !== 'off'; m.setSource(s);
    this.$('#plead').innerHTML = s.leadNames.map((l) => `<option${l === m.lead1 ? ' selected' : ''}>${l}</option>`).join(''); this.$('#pview [data-v="twelve"]').disabled = !s.twelve; this.view(s.twelve && (q.twelve || q.type === 'twelve' || q.options.some((o) => ['lbbb', 'rbbb', 'lvh', 'lafb', 'bifascicular'].includes(o.key))) ? 'twelve' : 'sweep');
    q.hide = q.hide || (q.type === 'measure' ? [q.kind === 'rate' ? 'hr' : q.kind] : []); this.head();
    this.$('#pq').textContent = q.type === 'identify' && [q.answer, ...q.options.map((o) => o.key)].some((k) => !byId[k]) ? 'What does this ECG show?' : q.prompt; this.$('#popts').innerHTML = q.options.map((o, i) => `<button class="opt" data-k="${esc(o.key)}"><span class="kbd">${i + 1}</span><span>${esc(o.label)}</span></button>`).join(''); this.$('#popts').querySelectorAll('.opt').forEach((b) => { b.onclick = () => this.answer(b.dataset.k); });
    this.$('#pfb').hidden = true; this.$('#pafter').hidden = true; this.$('#pkeys').hidden = false; this.stats();
  }
  head() { const q = this.q; if (!q) return; const lv = levelOf('prac'); this.mon.bare = lv !== 'off'; this.mon.resize(); this.mon.draw(); requestAnimationFrame(() => this.cal.paint()); this.$('#phead').innerHTML = this.done ? printoutHTML(q.src, { level: lv === 'off' ? 'off' : 'full' }) : printoutHTML(q.src, { level: lv, hide: q.hide }); }
  view(v) { const m = this.mon; m.mode = v; this.main.querySelector('.sheet-paper').classList.toggle('tall', v === 'twelve'); this.main.querySelectorAll('#pview [data-v]').forEach((b) => b.classList.toggle('on', b.dataset.v === v)); this.$('#pleadl').hidden = this.$('#pfreeze').hidden = v === 'twelve'; m.resize(); m.draw(); this.cal.paint(); }
  stats() { const s = store.get(), d = store.today(), today = s.attempts.filter((a) => a.day === d).length; this.$('#pstats').innerHTML = `<span><b>${this.right}</b> of ${this.n} right</span><span><b>${this.run}</b> in a row</span><span><b>${today}</b> today</span>${this.q?.again ? '<span class="again">You missed this one earlier</span>' : ''}${this.focus === 'weak' && this.noWeak ? '<span class="again">No weak spots yet, so this is a mix</span>' : ''}`; }
  answer(k) {
    if (this.done || !this.q) return; this.done = true; const q = this.q, ms = Math.round(performance.now() - this.t0), fb = q.html ? { ok: k === q.answer, html: q.html(k === q.answer, k) } : feedback(q, k);
    store.record({ qtype: q.type, item: q.type === 'identify' || q.type === 'twelve' ? `rx:${q.answer}` : q.item, correct: fb.ok, picked: k, answer: q.answer, ms, source: q.src.kind, rec: q.src.id });
    this.n++; if (fb.ok) { this.right++; this.run++; } else { this.run = 0; this.back.push({ at: this.n + 3 + Math.floor(Math.random() * 3), make: q.make, focus: this.focus }); }
    if (this.n % 10 === 0) store.finishSession(this.right, this.n);
    this.$('#popts').querySelectorAll('.opt').forEach((b) => { b.disabled = true; if (b.dataset.k === q.answer) b.classList.add('right'); else if (b.dataset.k === k) b.classList.add('wrong'); });
    const f = this.$('#pfb'); f.innerHTML = fb.html; f.hidden = false; f.classList.toggle('ok', fb.ok); this.$('#pafter').hidden = false; this.$('#pkeys').hidden = true; this.$('#pheart').hidden = q.type === 'twelve' || q.type === 'axis'; this.head(); this.mon.hideHR = false; this.stats();
    if (!fb.ok && q.type === 'identify') { let shown = q.src, twin = false; if (shown.kind === 'real') { shown = byId[q.answer] ? simSource(q.answer, undefined, 20) : null; twin = true; }
      const box = document.createElement('div'); box.className = 'panel cmp'; this.$('#pmore').appendChild(box); if (!shown || !mountCompare(box, shown, nameOf(q.answer), k, nameOf(k), null, twin)) box.remove(); }
  }
  showHeart() { if (this.heart) return; const box = document.createElement('div'); box.className = 'holo prac-heart'; box.innerHTML = '<div class="heart-host"></div><div class="gbar"></div>'; this.$('#pmore').prepend(box); this.heart = new Heart3D(box.querySelector('.heart-host'), saved()); this.heart.setSource(this.q.src); heartBar(box.querySelector('.gbar'), this.heart); if (this.mon.mode === 'twelve') this.view('sweep'); this.mon.speed = 0.5; if (this.mon.frozen) this.mon.freeze(false); this.$('#pheart').hidden = true; box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  key(e) {
    const i = { 1: 0, 2: 1, 3: 2, ' ': 2, 4: 3 }[e.key]; if (e.target.closest?.('button') && (e.key === 'Enter' || e.key === ' ')) return;
    if (i != null && !this.done) { e.preventDefault(); const o = this.q?.options[i]; if (o) this.answer(o.key); } else if (this.done && (i != null || e.key === 'Enter' || e.key === 'ArrowRight')) { e.preventDefault(); this.next(); } else if (e.key === 'f' || e.key === 'F') this.mon.freeze(); else if (e.key === 'c' || e.key === 'C') this.cal.toggle();
  }
  stop() { this.turn = -1; this.mon.stop(); this.heart?.destroy(); }
}
