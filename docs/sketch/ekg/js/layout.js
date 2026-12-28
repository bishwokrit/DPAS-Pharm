// What the viewer sees first. Default is a clean learning path; everything else sits one tap away under All tools, and any
// tool can be pinned to the menu bar. Choices are saved in this browser only.
import * as store from './store.js';

export const TOOLS = [
  { id: 'path', href: '#/path', name: 'Path', d: 'Ten units in order, from the P wave to the 12-lead', g: 'Learn' },
  { id: 'beat', href: '#/beat', name: 'Follow the beat', d: 'One beat in slow motion: heart, strip and six steps', g: 'Learn' },
  { id: 'learn', href: '#/learn', name: 'Explainers', d: 'One idea in 20 seconds, on the strip and the heart', g: 'Learn' },
  { id: 'reentry', href: '#/reentry', name: 'Re-entry', d: 'Watch a loop start, run and stop, one step at a time', g: 'Learn' },
  { id: 'effects', href: '#/effects', name: 'Potassium & drugs', d: 'Drag a slider and watch the strip and the heart change', g: 'Learn' },
  { id: 'axis', href: '#/axis', name: 'Leads & axis', d: 'Where electrodes go and what each lead sees', g: 'Learn' },
  { id: 'artifacts', href: '#/artifacts', name: 'Artifact', d: 'Is it the heart, or the wires?', g: 'Learn' },
  { id: 'practice', href: '#/practice', name: 'Practice', d: 'One ECG after another, four choices each', g: 'Practice' },
  { id: 'daily', href: '#/daily', name: 'Daily 10', d: 'Ten questions that bring back what you missed', g: 'Practice' },
  { id: 'today', href: '#/today', name: 'Question of the day', d: 'One strip a day, the same for everyone', g: 'Practice' },
  { id: 'rapid', href: '#/rapid', name: 'Rapid fire', d: 'Quick recognition against the clock', g: 'Practice' },
  { id: 'cases', href: '#/cases', name: 'Cases', d: 'Run the patient: rhythm, vitals, next move', g: 'Practice' },
  { id: 'twelve', href: '#/twelve', name: '12-lead', d: 'Read a real 12-lead one step at a time', g: '12-lead' },
  { id: 'stemi', href: '#/twelve/stemi', name: 'STEMI map', d: 'Territories and mimics', g: '12-lead' },
  { id: 'calipers', href: '#/calipers', name: 'Caliper drill', d: 'Measure PR, QRS and QT until it is quick', g: '12-lead' },
  { id: 'qtc', href: '#/effects/qtc', name: 'QTc calculator', d: 'Type a QT and a rate, see if it is too long', g: '12-lead' },
  { id: 'explore', href: '#/explore', name: 'Simulator', d: 'Every rhythm live, beside the 3D heart', g: '12-lead' },
  { id: 'cram', href: '#/sheets/cram', name: 'Cram sheet', d: 'The whole course on one scroll', g: 'Keep' },
  { id: 'pocket', href: '#/sheets/pocket', name: 'Pocket sheet', d: 'One printed page for your first day', g: 'Keep' },
  { id: 'sheets', href: '#/sheets', name: 'Cheat sheets', d: 'Printable tables and flows', g: 'Keep' },
  { id: 'progress', href: '#/progress', name: 'Progress', d: 'Accuracy, mix-ups and reviews', g: 'Keep' },
];
export const SECTIONS = [['road', 'Learning path'], ['qotd', 'Question of the day'], ['numbers', 'My numbers'], ['skills', 'Practice tools'], ['keep', 'Sheets to keep']];
export const PRESETS = {
  path: { name: 'Clean path', d: 'What is next, and nothing else', first: 'path', pins: ['path', 'beat', 'practice', 'twelve', 'explore'], home: ['road', 'qotd'] },
  practice: { name: 'Practice first', d: 'Straight to questions', first: 'practice', pins: ['practice', 'daily', 'cases', 'twelve', 'progress'], home: ['numbers', 'qotd', 'skills'] },
  all: { name: 'Everything', d: 'Every tool in view', first: 'path', pins: ['path', 'beat', 'learn', 'axis', 'practice', 'twelve', 'explore', 'cases', 'sheets', 'progress'], home: ['road', 'qotd', 'numbers', 'skills', 'keep'] },
};
const MAX_PINS = 10, WAS = { path: 'path,practice,twelve,explore', all: 'path,learn,axis,practice,twelve,explore,cases,sheets,progress' }; // menus saved before "Follow the beat" existed, never edited: they get it too
export function layout() { const s = store.get().settings.layout, p = PRESETS[s?.preset] || PRESETS.path; return { preset: s?.preset || 'path', first: p.first, pins: s?.pins && s.pins.join() !== WAS[s.preset] ? s.pins : p.pins, home: s?.home || p.home }; }
const same = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
export const isPreset = () => { const l = layout(), p = PRESETS[l.preset]; return same(l.pins, p.pins) && same(l.home, p.home); };
function save(x) { const l = layout(); store.setSetting('layout', { preset: l.preset, pins: l.pins, home: l.home, ...x }); }

let changed = () => {};
export function drawNav() {
  const h = location.hash || '#/home', l = layout(), nav = document.querySelector('nav.main-nav');
  const best = TOOLS.filter((t) => h === t.href || h.startsWith(`${t.href}/`) || h.startsWith(`${t.href}?`)).sort((a, b) => b.href.length - a.href.length)[0], shown = l.pins.includes(best?.id);
  const link = (href, name, on) => `<a href="${href}"${on ? ' class="active" aria-current="page"' : ''}>${name.replace('&', '&amp;')}</a>`;
  nav.innerHTML = link('#/home', 'Home', h.startsWith('#/home')) + TOOLS.filter((t) => l.pins.includes(t.id)).map((t) => link(t.href, t.name, t === best)).join('') + `<button id="alltools" class="${best && !shown ? 'active' : ''}" aria-haspopup="dialog">All tools</button>`;
  document.querySelectorAll('nav.tabbar a').forEach((a) => a.classList.toggle('active', h.startsWith(a.getAttribute('href'))));
}
const dlg = () => document.getElementById('toolsheet');
function paint() {
  const l = layout(), d = dlg(), groups = [...new Set(TOOLS.map((t) => t.g))], full = l.pins.length >= MAX_PINS;
  d.innerHTML = `<div class="ts-head"><h2>All tools</h2><button class="icon-btn" data-x aria-label="Close">✕</button></div>
    <div class="ts-grid">${groups.map((g) => `<div><h3>${g}</h3>${TOOLS.filter((t) => t.g === g).map((t) => { const on = l.pins.includes(t.id); return `<div class="ts-row"><a href="${t.href}"><b>${t.name.replace('&', '&amp;')}</b><span>${t.d}</span></a><button class="ts-pin${on ? ' on' : ''}" data-pin="${t.id}" aria-pressed="${on}" ${!on && full ? 'disabled' : ''} aria-label="${on ? 'Unpin' : 'Pin'} ${t.name}" title="${on ? 'In your menu bar' : full ? `Up to ${MAX_PINS} pins` : 'Pin to the menu bar'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6l-1 6 4 4v2h-5v6l-1 1-1-1v-6H6v-2l4-4z"/></svg></button></div>`; }).join('')}</div>`).join('')}</div>
    <div class="ts-mine"><h3>Make it yours</h3><div class="ts-presets" role="group" aria-label="Layout">${Object.entries(PRESETS).map(([k, p]) => `<button data-preset="${k}" class="${l.preset === k ? 'on' : ''}" aria-pressed="${l.preset === k}"><b>${p.name}</b><span>${p.d}</span></button>`).join('')}</div>
      <div class="ts-home"><span>On my home page</span>${SECTIONS.map(([k, n]) => `<label><input type="checkbox" data-home="${k}" ${l.home.includes(k) ? 'checked' : ''}>${n}</label>`).join('')}${isPreset() ? '' : '<button class="chip" data-undo>Undo my changes</button>'}</div>
      <p class="small"><a href="#/about/display">Colors, motion and accessibility</a></p></div>`;
}
export function openTools(e) { const d = dlg(); paint(); if (!d.open) d.showModal(); if (e?.mine) d.querySelector('.ts-presets button.on')?.focus(); }
export function initLayout(onChange) {
  changed = onChange; const d = dlg();
  document.addEventListener('click', (e) => { if (e.target.closest('#alltools, [data-tools]')) { e.preventDefault(); openTools({ mine: !!e.target.closest('[data-tools]') }); } });
  d.addEventListener('click', (e) => {
    if (e.target === d || e.target.closest('[data-x]') || e.target.closest('a')) return d.close(); const b = e.target.closest('button'); if (!b) return; const l = layout(), at = b.dataset.pin ? `[data-pin="${b.dataset.pin}"]` : b.dataset.preset ? `[data-preset="${b.dataset.preset}"]` : '[data-x]';
    if (b.dataset.pin) save({ pins: l.pins.includes(b.dataset.pin) ? l.pins.filter((x) => x !== b.dataset.pin) : [...l.pins, b.dataset.pin] });
    else if (b.dataset.preset) store.setSetting('layout', { preset: b.dataset.preset }); else if ('undo' in b.dataset) store.setSetting('layout', { preset: l.preset }); else return;
    paint(); d.querySelector(at)?.focus(); drawNav(); changed();
  });
  d.addEventListener('change', (e) => { const k = e.target.dataset.home; if (!k) return; const l = layout(); save({ home: SECTIONS.map(([x]) => x).filter((x) => (x === k ? e.target.checked : l.home.includes(x))) }); paint(); d.querySelector(`[data-home="${k}"]`)?.focus(); changed(); });
}
