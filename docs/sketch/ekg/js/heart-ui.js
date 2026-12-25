// One toolbar for every 3D heart on the site. What you choose is remembered and shared by all of them.
import * as store from './store.js';
import { LOOK } from './heart3d.js';

export const saved = () => ({ ...LOOK, ...(store.get().settings.heart || {}) });
const VIEWS = [['cut', 'Cut open'], ['glass', 'Glass'], ['whole', 'Whole']];
const seg = (k, name, list) => `<b>${name}</b><div class="hv-seg" role="group" aria-label="${name}">${list.map(([v, l]) => `<button type="button" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;

export function heartBar(bar, heart, { extra = '' } = {}) {
  let o = saved(); bar.classList.add('h3-bar');
  bar.innerHTML = `<div class="hv-seg" role="group" aria-label="How to show the heart">${VIEWS.map(([v, l]) => `<button type="button" data-k="view" data-v="${v}">${l}</button>`).join('')}</div><button class="chip" type="button" data-more aria-expanded="false">Customize</button><span class="sp"></span>${extra}
    <div class="hv" hidden>${seg('labels', 'Labels', [['off', 'Off'], ['chambers', 'Chambers'], ['wiring', 'Conduction'], ['all', 'All']])}${seg('look', 'Colors', [['diagram', 'Diagram'], ['holo', 'Hologram'], ['natural', 'Natural']])}
      <label class="hv-row"><span>Front half</span><input type="range" min="0" max="100" step="5" data-glass aria-label="How strongly the front half shows"><small>Hidden</small><small>Clear</small></label>
      <b>Turn to</b><div class="hv-seg" role="group" aria-label="Turn to">${[['0', 'Front'], ['1.57', 'Left side'], ['3.14', 'Back'], ['-1.57', 'Right side']].map(([v, l]) => `<button type="button" data-face="${v}">${l}</button>`).join('')}</div>
      <div class="hv-ticks"><label class="hv-tick"><input type="checkbox" data-tick="vessels"> Great vessels</label><label class="hv-tick"><input type="checkbox" data-tick="coronary"> Coronary arteries</label></div>
      <button class="chip hv-reset" type="button" data-reset>Reset</button></div>`;
  const pop = bar.querySelector('.hv'), more = bar.querySelector('[data-more]'), glass = bar.querySelector('[data-glass]');
  const paint = () => { bar.querySelectorAll('[data-k]').forEach((b) => { const on = o[b.dataset.k] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); glass.value = Math.round(o.glass * 100); bar.querySelectorAll('[data-tick]').forEach((b) => { b.checked = o[b.dataset.tick]; }); pop.classList.toggle('whole', o.view === 'whole'); };
  const set = (c) => { o = { ...o, ...c }; store.setSetting('heart', o); heart.set(o); paint(); }, open = (on) => { pop.hidden = !on; more.setAttribute('aria-expanded', String(on)); more.classList.toggle('on', on); };
  bar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) set({ [b.dataset.k]: b.dataset.v }); else if (b.dataset.face) heart.face(+b.dataset.face); else if ('reset' in b.dataset) { set({ ...LOOK }); heart.face(0); } else if (b === more) open(pop.hidden); });
  glass.oninput = () => set({ glass: glass.value / 100 }); bar.querySelectorAll('[data-tick]').forEach((b) => { b.onchange = () => set({ [b.dataset.tick]: b.checked }); });
  bar.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pop.hidden) { e.stopPropagation(); open(false); more.focus(); } });
  const away = (e) => { if (!bar.isConnected) return document.removeEventListener('pointerdown', away); if (!pop.hidden && !bar.contains(e.target)) open(false); }; document.addEventListener('pointerdown', away);
  paint();
}
