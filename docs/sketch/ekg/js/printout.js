// The block of text a 12-lead machine prints above the tracing: who, when, the measurements, and its own (unconfirmed) read.
// Numbers come from headerMeasurements(). Every patient is John or Jane Doe; real recordings add only the age and sex in the database.
import * as store from './store.js';
import { headerMeasurements, byId } from './sources.js';
import { REAL_CATS } from './content.js';
import { axisCat } from './axis.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NAME = { Male: 'John Doe', Female: 'Jane Doe' }; // the placeholder names hospitals use: nobody on this page is a real, named patient
const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

// One switch for every strip on the site: the block above the paper is on or off. The machine's own read is a second, smaller switch.
export const headerOn = () => { const s = store.get().settings; return s.header ?? s.printout !== 'off'; };
export const readOn = (page) => { const s = store.get().settings; return page === 'sim' ? s.simRead ?? true : s.read ?? s.printout === 'full'; };
export const levelOf = (page) => (headerOn() ? (readOn(page) ? 'full' : 'numbers') : 'off');
export const headerSwitch = (id) => `<button class="btn sw" id="${id}" type="button" role="switch" aria-label="Patient header" title="Show or hide the ID, name and measurements above the strip"><i aria-hidden="true"></i>Header</button>`;
export function wireHeader(btn, redraw) { const paint = () => btn.setAttribute('aria-checked', headerOn()); btn.onclick = () => { store.setSetting('header', !headerOn()); paint(); redraw(); }; paint(); }
const CRITICAL = /^(vt|vf_|torsades|asystole|p_asystole|avb3|avb_high|mobitz2|af_wpw|vtach|vfib|stemi|hyperk|fx_hyperk|pace_fail)/;
const NORMAL = new Set(['nsr', 'normal', 'sinus_arrhythmia', 'early_repol']);

export function patientOf(src) {
  if (src.anon) return { id: '–', name: 'John or Jane Doe', age: null, sex: null, when: 'See the story' }; // the question describes the patient
  if (src.kind === 'real') { const m = src.meta, sex = { M: 'Male', F: 'Female' }[m.sex] || null; return { id: String(m.id || src.id).toUpperCase(), name: NAME[sex] || 'John or Jane Doe', age: m.age == null ? null : m.age >= 89 ? '89+' : Math.round(m.age), sex, when: 'Research recording' }; }
  const h = hash(`${src.id}:${src.seed}`), d = new Date(), sex = (h >>> 3) & 1 ? 'Female' : 'Male';
  return { id: String(100000 + (h % 899999)), name: NAME[sex], age: 24 + ((h >>> 9) % 62), sex,
    when: `${d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}  ${String(6 + (h % 16)).padStart(2, '0')}:${String((h >>> 7) % 60).padStart(2, '0')}` };
}
// The machine's read: the rhythm or diagnosis, then what the measured numbers alone would add
export function readOf(src, m, sex) {
  const key = src.key || (src.kind === 'real' ? src.category : src.id), name = byId[src.kind === 'sim' ? src.id : key]?.name || REAL_CATS[key]?.name || src.name, lines = [name.replace(/ \(controlled\)/, '')];
  const add = (t, unless) => { if (!unless.test(name)) lines.push(t); };
  if (m.pr > 200) add('First-degree AV block', /AV block|degree/i); if (m.axis != null) { const c = axisCat(m.axis); if (c === 'lad') add('Left axis deviation', /LAFB|fascicular/); if (c === 'rad') add('Right axis deviation', /^$/); if (c === 'extreme') add('Extreme axis', /^$/); }
  if (m.qtc >= (sex === 'Female' ? 460 : 450) && !(m.qrs >= 120)) add('Prolonged QT', /QT/);
  const k = src.kind === 'real' ? src.category : src.id, crit = CRITICAL.test(k); lines.push(crit ? 'Critical result: call it now' : NORMAL.has(k) && lines.length === 1 ? 'Normal ECG' : 'Abnormal ECG');
  return { lines, crit };
}

// No organized QRS (fibrillation, torsades, asystole): a machine has nothing to measure
export function numbersOf(src) {
  if (src._head) return src._head; const chaos = (src.continuous || []).some((c) => c.type === 'vf' || c.type === 'tdp') || /asystole/.test(src.id) || /vfib|asystole/.test(src.category || '');
  const t0 = src.kind === 'real' ? 0 : src.loopStart || 0; return (src._head = chaos ? { hr: null, pr: null, qrs: null, qt: null, qtc: null, axis: null } : headerMeasurements(src, t0, t0 + 10));
}

// level: off | numbers | full. hide: measurements a question is asking for ('hr','pr','qrs','qt','axis'); they print as a dash.
export function printoutHTML(src, { level = 'full', hide = [] } = {}) {
  if (level === 'off' || !src) return '';
  const p = patientOf(src), m = numbersOf(src), n = (k, v, u) => `<dd${hide.includes(k) ? ' class="ask"' : ''}>${hide.includes(k) ? '?' : v == null ? '–' : `${v}${u ? ` <small>${u}</small>` : ''}`}</dd>`;
  const r = level === 'full' && !hide.length ? readOf(src, m, p.sex) : null;
  return `<div class="po" aria-label="Machine printout"><dl class="po-id"><dt>ID</dt><dd>${esc(p.id)}</dd><dt>Name</dt><dd>${esc(p.name)}</dd><dt>Age, sex</dt><dd>${[p.age == null ? null : `${p.age} yr`, p.sex].filter(Boolean).join(', ') || '–'}</dd><dt>Taken</dt><dd>${esc(p.when)}</dd></dl>
    <dl class="po-n"><dt>Vent. rate</dt>${n('hr', m.hr, 'bpm')}<dt>PR interval</dt>${n('pr', m.pr, 'ms')}<dt>QRS duration</dt>${n('qrs', m.qrs, 'ms')}<dt>QT / QTc</dt>${n('qt', m.qt == null ? null : `${m.qt} / ${m.qtc ?? '–'}`, 'ms')}<dt>QRS axis</dt>${n('axis', m.axis == null ? null : `${m.axis}°`.replace('-', '−'), '')}</dl>
    <div class="po-r">${r ? `<ul>${r.lines.map((l, i) => `<li${r.crit && i === r.lines.length - 1 ? ' class="crit"' : ''}>${esc(l)}</li>`).join('')}</ul><p>Suspected by the machine. Unconfirmed: over-read it yourself.</p>` : `<p class="po-wait">${hide.length ? 'Interpretation withheld' : 'Interpretation: yours to make'}</p>`}</div></div>`;
}
