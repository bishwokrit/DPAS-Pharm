// App shell: hash router, theme switch, and the Home and Simulator pages
// (Progress and About are further down; the Daily 10 lives in game.js).
import { simSource, realSource, realIndex, RHYTHMS, byId } from './sources.js';
import { Monitor } from './monitor.js';
import { Heart, Ladder, C, applyPalette } from './heart.js';
import * as prefs from './prefs.js';
import { ShortAxis, Outside } from './heartviews.js';
import { SegmentBar, beatAt, segments, jumpTarget } from './strip.js';
import { DailyGame, itemName, nameOf, realKey, qShared } from './game.js';
import { hashQuery, setHash, copyLink } from './share.js';
import { drawTrace, fitCanvas } from './trace.js';
import { LearnPage } from './learn.js';
import { APPanel } from './ap.js';
import { AxisPage } from './axis.js';
import { TwelvePage } from './twelve.js';
import { StemiPage } from './stemi.js';
import { CaliperPage } from './calipers.js';
import { RapidPage } from './rapid.js';
import { CasePage } from './cases.js';
import { SheetsPage } from './sheets.js';
import { ArtifactPage } from './artifacts.js';
import { PathPage, unitById, checkOptions, nextUnit } from './path.js';
import { REAL_CATS, LITFL, TWELVE_FEATURES, ACTIONS } from './content.js';
import * as store from './store.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const main = $('#main');
let current = null; // page object with stop()
const game = new DailyGame(main);

// ---- theme (dark by default, remembered in this browser) ----
const themeBtn = $('#theme');
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('ekg-theme', t); } catch (e) { /* private mode */ }
  themeBtn.textContent = t === 'light' ? '\u263e' : '\u2600';
  themeBtn.title = t === 'light' ? 'Switch to dark mode' : 'Switch to light mode';
}
setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
themeBtn.onclick = () => setTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light');

// phone: the bottom tab bar's "More" opens every page as a sheet
{
  const sheet = $('#moresheet'), more = $('#morebtn');
  more.onclick = () => {
    sheet.innerHTML = `<div class="ms-grip"></div>${[...document.querySelectorAll('nav.main-nav a')].map((a) => `<a href="${a.getAttribute('href')}">${a.innerHTML}</a>`).join('')}<a href="#/rapid">Rapid fire</a><a href="#/artifacts">Artifact</a><a href="#/sheets">Cheat sheets</a><a href="#/about/display">Display &amp; accessibility</a><button class="ms-theme" id="mstheme">${document.documentElement.dataset.theme === 'light' ? 'Dark mode' : 'Light mode'}</button><form method="dialog"><button class="btn">Close</button></form>`;
    sheet.querySelectorAll('a').forEach((a) => { a.onclick = () => sheet.close(); });
    $('#mstheme').onclick = () => { themeBtn.click(); sheet.close(); };
    sheet.showModal();
  };
  sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
}

window.addEventListener('keydown', (e) => {
  if (e.target.matches('input, select, textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === '?') { e.preventDefault(); toggleKeys(); return; }
  if (e.key === 'Escape') { const d = document.getElementById('keyhelp'); if (d?.open) d.close(); return; }
  if (document.getElementById('keyhelp')?.open) return;
  if (!current && game.q) game.key(e);
  else if (current?.key) current.key(e);
});

// One list of every shortcut. The ring controller sends 1, 2, Space and 4: those four keys
// answer A-D on every question, and any of them moves on once a question is answered.
const KEYS = [
  ['Everywhere', [['?', 'Show or hide this list'], ['Tab / Shift+Tab', 'Move between buttons and links'], ['Enter', 'Press the focused button']]],
  ['Any question (Daily 10, path checks, 12-lead, STEMI, axis, rapid fire)', [['1 · 2 · Space · 4', 'Answer A · B · C · D (3 also answers C)'], ['After answering: 1, 2, Space, 4, Enter or →', 'Next question'], ['F', 'Freeze the monitor (Daily 10)']]],
  ['Simulator', [['Space or F', 'Freeze / unfreeze'], ['← →', 'Step 20 ms while frozen'], ['1 · 4', 'Previous · next rhythm'], ['2', 'New variant of this rhythm'], ['M', 'Mark P waves, QRS and T waves']]],
  ['Explainers', [['Space', 'Pause / play'], ['← → or 1 · 4', 'Previous · next step'], ['2', 'Next explainer']]],
  ['Calipers', [['Click or drag', 'Place a caliper'], ['← → (Shift: ×10) or 1 · 4', 'Move the active caliper 4 ms'], ['Space or Tab', 'Switch caliper'], ['Enter or 2', 'Check / next strip']]],
  ['Rapid fire', [['1 · 2 · Space · 4', 'Answer'], ['→ or swipe left', 'Skip'], ['Enter', 'Start / again']]],
];
function toggleKeys() {
  let d = document.getElementById('keyhelp');
  if (!d) {
    d = document.createElement('dialog'); d.id = 'keyhelp'; d.className = 'keyhelp';
    d.innerHTML = `<h2>Keyboard and ring controller</h2>${KEYS.map(([h, rows]) => `<h3>${esc(h)}</h3><table>${rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table>`).join('')}<form method="dialog"><button class="btn primary">Close (Esc)</button></form>`;
    document.body.appendChild(d);
  }
  if (d.open) d.close(); else d.showModal();
}

function route() {
  current?.stop?.(); game.monitor?.stop(); current = null; game.q = null;
  document.body.classList.remove('no-scroll');
  const h = location.hash || '#/home', path = h.split('?')[0];
  document.querySelectorAll('nav.main-nav a, nav.tabbar a').forEach((a) => a.classList.toggle('active', h.startsWith(a.getAttribute('href'))));
  if (path.startsWith('#/q/')) { const [, , kind, id, seed] = path.split('/'); game.startWith(async () => [await qShared(kind, id, seed)], { title: 'Shared question', back: '#/daily', backLabel: 'Daily 10', build: async () => [await qShared(kind, id, seed)], onFinish: () => '<p class="lead">A shared strip. The Daily 10 brings back the rhythms you miss.</p>' }); }
  else if (h.startsWith('#/daily')) game.home();
  else if (h.startsWith('#/progress')) progressPage();
  else if (h.startsWith('#/about')) aboutPage();
  else if (h.startsWith('#/explore')) current = new ExplorePage();
  else if (h.startsWith('#/twelve/stemi')) current = new StemiPage(main);
  else if (h.startsWith('#/twelve')) current = new TwelvePage(main);
  else if (h.startsWith('#/axis')) current = new AxisPage(main);
  else if (h.startsWith('#/path')) {
    const [, , uid, act] = path.split('/'), u = unitById(uid);
    if (u && act === 'check') game.startWith(() => checkOptions(u).build(), checkOptions(u, `#/path/${u.id}`));
    else { current = new PathPage(main); if (u) { setTimeout(() => document.getElementById(`u-${u.id}`)?.scrollIntoView({ block: 'start' }), 0); document.querySelectorAll('nav.main-nav a').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#/path')); return; } }
  }
  else if (h.startsWith('#/rapid')) current = new RapidPage(main);
  else if (h.startsWith('#/artifacts')) current = new ArtifactPage(main, path.split('/')[2]);
  else if (h.startsWith('#/sheets')) current = new SheetsPage(main, path.split('/')[2]);
  else if (h.startsWith('#/cases')) current = new CasePage(main, path.split('/')[2]);
  else if (h.startsWith('#/calipers')) current = new CaliperPage(main, path.split('/')[2]);
  else if (h.startsWith('#/learn')) current = new LearnPage(main, path.split('/')[2]);
  else current = new HomePage();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

// offline support and "add to home screen" (not on localhost, where files change constantly)
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

// legend in the current palette (standard or color-blind-safe)
const legend = () => { applyPalette(); return `<div class="legend">
  <span><i style="background:${C.rest1}"></i>Resting</span><span><i style="background:${C.front}"></i>Depolarizing front</span>
  <span><i style="background:${C.done}"></i>Depolarized</span><span><i style="background:${C.repol}"></i>Repolarizing</span>
  <span><i style="background:${C.cond};border-radius:50%"></i>Conduction system</span><span><i style="background:${C.block}"></i>Blocked</span></div>`; };

// ---------------------------------------------------------------- Home
class HomePage {
  constructor() {
    const s = store.get(), due = store.dueItems().length, nx = nextUnit();
    main.innerHTML = `
      <section class="home-hero">
        <div>
          <p class="eyebrow">ECG rhythm trainer</p>
          <h1>See every beat <span>from the inside out.</span></h1>
          <p class="lead">A live strip on real ECG paper, a holographic heart that fires its conduction system in step with the trace, and ten questions a day that bring back what you miss.</p>
          <div class="row"><a class="btn primary big" href="#/daily">Start today's Daily 10</a>${nx ? `<a class="btn big" href="#/path/${nx.u.id}">Path: unit ${nx.i + 1}, ${esc(nx.u.name)}</a>` : '<a class="btn big" href="#/path">Learning path ✓</a>'}<a class="btn big" href="#/explore">Simulator</a></div>
          <div class="hero-stats"><div><b>${RHYTHMS.length}</b>simulated rhythms</div><div><b id="nreal">…</b>real recordings</div><div><b>${s.streak.count}</b>day streak</div><div><a href="#/daily"><b>${due}</b>due today</a></div></div>
        </div>
        <div class="holo"><div class="holo-bar"><span class="title">Normal sinus rhythm · live</span><span class="sp"></span><button class="chip" id="hpause" aria-pressed="false">Pause</button><a class="chip" href="#/explore">Explore ›</a></div><div class="heart-host" id="hheart"></div><p class="narration" id="hnar"></p></div>
      </section>
      <section class="section">
        <p class="eyebrow">What's inside</p><h2>Four tools, one heart</h2>
        <p class="muted">Everything is driven by the same beat-by-beat timeline, so the strip, the heart and the ladder diagram can never disagree.</p>
        <div class="features">
          <div class="card feature"><div class="ic"><svg width="22" height="22" viewBox="0 0 32 32"><path d="M2 18h7l2-6 3 12 3-16 2 10h11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg></div><h3>Live strip</h3><p>ECG paper at 25 mm/s: heart rate from the real R–R intervals, two leads, gain, freeze and calipers, slow motion and a 12-lead view.</p><a href="#/explore">Open the strip ›</a></div>
          <div class="card feature"><div class="ic">\u2665</div><h3>Conduction model</h3><p>A labeled four-chamber heart. Watch the SA node fire, the AV node delay, the bundles light up, blocks appear and re-entry circuits spin.</p><a href="#/explore">Watch it beat ›</a></div>
          <div class="card feature"><div class="ic">\u2713</div><h3>Daily 10</h3><p>Ten mixed questions: rhythm ID, real 12-leads, clinical scenarios, measuring and concepts. No timer. Feedback asks you to reason it through.</p><a href="#/daily">Start ›</a></div>
          <div class="card feature"><div class="ic">\u21bb</div><h3>Mistake log</h3><p>Every miss is logged and comes back on a spaced schedule until it sticks. See strengths, weak spots and your most common mix-ups.</p><a href="#/progress">My progress ›</a></div>
        </div>
      </section>
      <section class="section">
        <p class="eyebrow">How to use it</p><h2>Ten minutes a day</h2>
        <div class="steps">
          <div class="card step"><h3>Do the Daily 10</h3><p>Yesterday's misses come first, then your weakest rhythms, then a mix. About ten minutes.</p></div>
          <div class="card step"><h3>Open the conduction</h3><p>After any answer, show the heart and ladder diagram at half speed to see <i>why</i> the strip looks the way it does.</p></div>
          <div class="card step"><h3>Compare real and simulated</h3><p>Real recordings show what the textbook pattern looks like on an actual patient, noise and all.</p></div>
        </div>
      </section>
      <section class="section">
        <p class="eyebrow">Built on real data</p><h2>Real ECGs, credited</h2>
        <p class="muted">12-leads and complex morphology come from open research databases on PhysioNet (PTB-XL, MIT-BIH). Clean textbook rhythms come from a simulator whose output is measured blind by separate code before it is allowed in. See <a href="#/about">About</a> for sources and licences.</p>
      </section>`;
    realIndex().then((idx) => { const n = $('#nreal'); if (n) n.textContent = idx.records.length; });
    this.src = simSource('nsr', 7);
    this.heart = new Heart($('#hheart')); this.heart.setSource(this.src);
    this.running = true; let t0 = performance.now(), paused = prefs.reducedMotion(), pausedAt = 1.0;
    const L = this.src.loop, S = this.src.loopStart;
    const pb = $('#hpause');
    const syncP = () => { pb.textContent = paused ? 'Play' : 'Pause'; pb.setAttribute('aria-pressed', String(paused)); };
    pb.onclick = () => { if (paused) t0 = performance.now() - (pausedAt / 0.6) * 1000; paused = !paused; syncP(); }; syncP();
    const tick = (ts) => {
      if (!this.running) return;
      if (paused) { this.heart.update(S + pausedAt); requestAnimationFrame(tick); return; }
      pausedAt = (((ts - t0) / 1000) * 0.6) % L;
      const t = S + pausedAt; // a little slower than real time
      this.heart.update(t);
      const n = this.heart.narrate(t); if (n !== this.lastN) { const e = $('#hnar'); if (e) e.textContent = n; this.lastN = n; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  stop() { this.running = false; }
}

// ---------------------------------------------------------------- Simulator
const GAINS = [0.5, 1, 2, 4], SPEEDS = [1, 0.5, 0.25, 0.1];
class ExplorePage {
  constructor() {
    main.innerHTML = `
      <section class="sim-head">
        <h1>Simulator</h1>
        <div class="seg" id="kind"><button data-k="sim" class="on">Simulated</button><button data-k="real">Real ECGs</button></div>
        <select id="pick" aria-label="Rhythm"></select>
        <button class="btn" id="variant" title="Same rhythm, new patient">New variant</button>
        <button class="btn" id="simlink" title="Copy a link to exactly this strip">Copy link</button>
      </section>
      <div class="sim-grid">
        <div class="sim-left">
          <div class="device" id="device">
            <canvas class="monitor" id="mon"></canvas>
            <div class="softkeys">
              <button class="sk" id="skL1">Lead<span></span></button>
              <button class="sk" id="skL2">Lead 2<span></span></button>
              <button class="sk" id="skSize">Size<span></span></button>
              <button class="sk" id="skFreeze">Freeze<span>OFF</span></button>
              <button class="sk" id="sk12">12-Lead<span>VIEW</span></button>
              <button class="sk" id="skTone">QRS tone<span>OFF</span></button>
              <button class="sk" id="skGrid">Grid<span></span></button>
              <button class="sk" id="skMarks" title="Mark the P waves, QRS complexes and T waves (M)">P·QRS·T<span>OFF</span></button>
            </div>
          </div>
          <div class="panel">
            <div class="panel-h"><h2>Teaching strip</h2><span class="sp"></span><span class="muted small">Space = play/pause · ← → step when paused</span></div>
            <canvas class="segbar" id="segbar"></canvas>
            <div class="transport">
              <button class="btn play" id="play" title="Play / pause">\u275a\u275a</button>
              <button class="btn" id="replay" title="Replay this beat">\u21ba Replay beat</button>
              <input type="range" id="scrub" min="0" max="1000" value="0" aria-label="Position in the strip">
              <div class="seg" id="speeds">${SPEEDS.map((v) => `<button data-v="${v}" class="${v === 1 ? 'on' : ''}">${v === 1 ? '1\u00d7' : v + '\u00d7'}</button>`).join('')}</div>
            </div>
            <div class="readout"><span id="since"></span><span id="pos"></span></div>
            <div class="jump"><span class="lbl">Jump to</span>${['P', 'PR', 'QRS', 'ST', 'T'].map((k) => `<button class="chip" data-seg="${k}">${k}</button>`).join('')}</div>
            <p class="narration" id="nar"></p>
            <div class="panel-h" style="margin-top:14px"><h3>Ladder diagram</h3><span class="sp"></span><span class="muted small">A = atria · AV = AV node/His · V = ventricles</span></div>
            <canvas class="ladder" id="ladder"></canvas>
            <div class="panel-h" style="margin-top:14px"><h3>Action potentials</h3><span class="sp"></span><span class="muted small">Schematic shapes, timed to this strip</span></div>
            <canvas class="apc" id="apc"></canvas>
            <p class="ap-txt" id="aptxt"></p>
          </div>
        </div>
        <div class="sim-right">
          <div class="holo">
            <div class="holo-bar"><span class="title">Conduction model</span><span class="sp"></span><span class="hv-tabs" id="hview" role="group" aria-label="Heart view"><button class="chip on" data-v="four">4-chamber</button><button class="chip" data-v="short">Short axis</button><button class="chip" data-v="outside">Outside</button></span><button class="chip on" id="labels">Labels</button></div>
            <div class="heart-host" id="heart"></div><div class="heart-host hv-host" id="heart2" hidden></div>
            ${legend()}
          </div>
          <div class="panel info" id="info" style="margin-top:16px"></div>
        </div>
      </div>`;
    this.kind = 'sim';
    this.mon = new Monitor($('#mon'), { onTick: (t, m) => this.tick(t, m), onFreeze: () => this.syncKeys() });
    this.heart = new Heart($('#heart')); this.ladder = new Ladder($('#ladder')); this.ap = new APPanel($('#apc'), $('#aptxt')); this.seg = new SegmentBar($('#segbar'));
    this.mon.grid = store.get().settings.grid;
    $('#kind').onclick = (e) => { const b = e.target.closest('button'); if (b) this.setKind(b.dataset.k); };
    $('#pick').onchange = () => this.load();
    $('#variant').onclick = () => this.load();
    const cycle = (list, v) => list[(list.indexOf(v) + 1) % list.length];
    $('#skL1').onclick = () => { this.mon.lead1 = cycle(this.src.leadNames, this.mon.lead1); this.syncKeys(); };
    $('#skL2').onclick = () => { this.mon.lead2 = cycle(this.src.leadNames, this.mon.lead2); this.syncKeys(); };
    $('#skSize').onclick = () => { this.mon.gain = cycle(GAINS, this.mon.gain); this.syncKeys(); };
    $('#skFreeze').onclick = () => this.mon.freeze();
    $('#sk12').onclick = () => this.toggle12();
    $('#skTone').onclick = () => { this.mon.beep = !this.mon.beep; this.syncKeys(); };
    $('#skGrid').onclick = () => { this.mon.grid = !this.mon.grid; store.setSetting('grid', this.mon.grid); this.syncKeys(); };
    $('#skMarks').onclick = () => { this.mon.marks = !this.mon.marks; store.setSetting('marks', this.mon.marks); this.syncKeys(); };
    this.mon.marks = !!store.get().settings.marks;
    $('#play').onclick = () => this.mon.freeze();
    $('#replay').onclick = () => { const b = beatAt(this.src, this.mon.localTime()); if (b) { this.mon.seek((b.p || b.q).t - 0.08); this.mon.freeze(false); } };
    $('#scrub').oninput = (e) => { if (!this.mon.frozen) this.mon.freeze(true); this.mon.seek((this.src.loopStart || 0) + (e.target.value / 1000) * (this.src.loop || this.src.duration)); this.tick(this.mon.localTime(), this.mon); };
    $('#speeds').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; this.setSpeed(+b.dataset.v); };
    document.querySelectorAll('.jump .chip').forEach((c) => { c.onclick = () => this.jump(c.dataset.seg); });
    $('#labels').onclick = (e) => { const on = !e.target.classList.contains('on'); e.target.classList.toggle('on', on); this.heart.setLabels(on); };
    $('#hview').onclick = (e) => { const b = e.target.closest('button'); if (b) this.setView(b.dataset.v); };
    const qp = hashQuery(); this.want = { r: qp.get('r'), s: +qp.get('s') || null, real: qp.get('real') };
    $('#simlink').onclick = (e) => copyLink(location.hash, e.currentTarget);
    this.setKind(this.want.real ? 'real' : 'sim');
    if (store.get().settings.heartView && store.get().settings.heartView !== 'four') this.setView(store.get().settings.heartView);
    this.onResize = () => this.view?.resize(); window.addEventListener('resize', this.onResize);
    this.mon.start();
  }
  // 4-chamber SVG model, or one of the canvas views (short-axis slice, outside surface)
  setView(v) {
    document.querySelectorAll('#hview button').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
    const h2 = $('#heart2'); h2.innerHTML = ''; this.view = null;
    $('#heart').hidden = v !== 'four'; h2.hidden = v === 'four'; $('#labels').hidden = v !== 'four';
    if (v !== 'four') { this.view = new (v === 'short' ? ShortAxis : Outside)(h2); if (this.src) this.view.setSource(this.src); }
    store.setSetting('heartView', v);
  }
  setSpeed(v) { this.mon.speed = v; document.querySelectorAll('#speeds button').forEach((b) => b.classList.toggle('on', +b.dataset.v === v)); }
  jump(k) {
    const segs = segments(beatAt(this.src, this.mon.localTime()));
    let t = jumpTarget(segs, k);
    if (t == null) return;
    this.mon.seek(t); if (!this.mon.frozen) this.mon.freeze(true);
    this.tick(this.mon.localTime(), this.mon);
  }
  syncKeys() {
    const m = this.mon, set = (id, v, on) => { const b = $(id); b.querySelector('span').textContent = v; b.classList.toggle('on', !!on); };
    set('#skL1', m.lead1); set('#skL2', m.lead2); set('#skSize', `\u00d7${m.gain}`);
    set('#skFreeze', m.frozen ? 'ON' : 'OFF', m.frozen); set('#sk12', m.mode === 'twelve' ? 'ON' : 'VIEW', m.mode === 'twelve');
    set('#skTone', m.beep ? 'ON' : 'OFF', m.beep); set('#skGrid', m.grid ? 'ON' : 'OFF'); set('#skMarks', m.marks ? 'ON' : 'OFF', m.marks);
    $('#sk12').disabled = !this.src?.twelve;
    $('#play').textContent = m.frozen ? '\u25b6' : '\u275a\u275a';
    $('#device').classList.toggle('tall', m.mode === 'twelve');
    m.draw();
  }
  key(e) {
    if (e.key === 'f' || e.key === 'F') this.mon.freeze();
    else if (e.key === ' ') { e.preventDefault(); this.mon.freeze(); }
    else if (e.key === '1' || e.key === '4') {
      const sel = $('#pick'), n = sel.options.length; if (!n) return;
      sel.selectedIndex = (sel.selectedIndex + (e.key === '4' ? 1 : n - 1)) % n; this.load();
    } else if (e.key === '2') $('#variant')?.click();
    else if (e.key === 'm' || e.key === 'M') $('#skMarks').click();
    else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && this.mon.frozen) {
      e.preventDefault(); this.mon.seek(this.mon.localTime() + (e.key === 'ArrowLeft' ? -0.02 : 0.02)); this.tick(this.mon.localTime(), this.mon);
    }
  }
  stop() { this.mon.stop(); window.removeEventListener("resize", this.onResize); }
  toggle12() {
    if (!this.src.twelve) return;
    this.mon.mode = this.mon.mode === 'twelve' ? 'sweep' : 'twelve';
    this.syncKeys();
  }
  async setKind(k) {
    this.kind = k;
    document.querySelectorAll('#kind button').forEach((b) => b.classList.toggle('on', b.dataset.k === k));
    const sel = $('#pick');
    if (k === 'sim') {
      const groups = [...new Set(RHYTHMS.map((r) => r.group))];
      sel.innerHTML = groups.map((g) => `<optgroup label="${g}">${RHYTHMS.filter((r) => r.group === g).map((r) => `<option value="${r.id}">${esc(r.name)}</option>`).join('')}</optgroup>`).join('');
      $('#variant').hidden = false;
    } else {
      const idx = await realIndex();
      const cats = [...new Set(idx.records.map((r) => r.category))];
      sel.innerHTML = cats.map((c) => `<optgroup label="${esc(REAL_CATS[c]?.name || c)}">${idx.records.filter((r) => r.category === c).map((r) => `<option value="${r.id}">${esc(REAL_CATS[c]?.name || c)} — ${esc(r.record.replace(/ \(PhysioNet\)/, ''))}</option>`).join('')}</optgroup>`).join('');
      $('#variant').hidden = true;
    }
    const w = this.want; // a deep link chooses the strip once
    if (w && k === 'sim' && w.r && [...sel.options].some((o) => o.value === w.r)) sel.value = w.r;
    if (w && k === 'real' && w.real && [...sel.options].some((o) => o.value === w.real)) sel.value = w.real;
    this.load();
  }
  async load() {
    const id = $('#pick').value, seed = this.want?.s && this.want.r === id ? this.want.s : undefined;
    this.want = null;
    this.src = this.kind === 'sim' ? simSource(id, seed) : await realSource(id);
    setHash(this.kind === 'sim' ? `#/explore?r=${id}&s=${this.src.seed}` : `#/explore?real=${id}`);
    this.mon.mode = 'sweep';
    this.mon.setSource(this.src);
    this.heart.setSource(this.src); this.ladder.setSource(this.src); this.ap.setSource(this.src); this.view?.setSource(this.src);
    this.syncKeys();
    this.info();
  }
  info() {
    const s = this.src;
    const key = s.kind === 'sim' ? s.id : (REAL_CATS[s.category]?.sim || s.category);
    const feats = s.kind === 'sim' ? s.def.features : (TWELVE_FEATURES[s.category] || byId[key]?.features || []);
    const lit = LITFL[s.kind === 'sim' ? s.id : s.category] || LITFL[key];
    let html = `<p class="eyebrow">${s.kind === 'sim' ? 'Simulated strip' : 'Real recording'}</p><h2>${esc(s.name)}</h2><h3>What it looks like</h3><ul>${feats.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>`;
    if (s.kind === 'sim') {
      if (s.def.simulatedPattern) html += '<p class="muted small">Teaching pattern drawn by the simulator (no verified real recording of this in the free datasets used).</p>';
      html += `<p class="muted small">Variant #${s.seed}. Every simulated rhythm is checked by code that measures it blind; see About.</p>`;
    } else {
      const m = s.meta;
      html += `${m.note ? `<p>${esc(m.note)}</p>` : ''}<p class="credit">Real recording: ${esc(m.record)}${m.age ? `, ${m.age >= 89 ? '≥89' : Math.round(m.age)} y ${esc(m.sex || '')}` : ''}. Source: <a href="${s.source.url}" target="_blank" rel="noopener">${esc(s.source.name)}</a>, licence ${esc(s.source.licence)}. Signals filtered for baseline wander and mains hum, resampled to 250 Hz; loops every 10 s. The heart animation for real recordings is driven by the detected beats, so atrial timing is approximate.</p>`;
    }
    html += '<div class="twin" id="twin" hidden></div>';
    if (lit) html += `<p class="more"><a href="${lit}" target="_blank" rel="noopener">Read more on LITFL ↗</a></p>`;
    $('#info').innerHTML = html;
    this.twin(s);
  }
  // "Real twin": the simulated strip and a real recording of the same rhythm, one above the
  // other at the same paper speed and size, so the simulator can be checked against reality.
  async twin(s, pick = 0) {
    const box = $('#twin'); if (!box) return;
    const idx = await realIndex();
    let sim, real, reals = [];
    if (s.kind === 'sim') {
      reals = idx.records.filter((r) => realKey(r) === s.id);
      if (!reals.length) return;
      sim = s; real = await realSource(reals[pick % reals.length].id);
    } else {
      const key = realKey(s.meta);
      if (!byId[key]) return;
      real = s; sim = simSource(key, 7, 20);
    }
    if (this.src !== s) return; // the user moved on while loading
    const other = s.kind === 'sim' ? real : sim;
    box.hidden = false;
    box.innerHTML = `<h3>${s.kind === 'sim' ? 'Real twin' : 'Simulated twin'}</h3>
      <p class="muted small">Same paper speed (25 mm/s) and size (10 mm/mV): the simulated lead II above, a real recording of the same rhythm below. Look for what matches, and for what real life adds (noise, beat-to-beat variation, odd shapes).</p>
      <canvas class="twinc" id="twinc" aria-label="Simulated and real strips of the same rhythm"></canvas>
      <p class="credit">Real: ${esc(real.meta.record)} (licence ${esc(real.source.licence)})${real.meta.note ? `. ${esc(real.meta.note)}` : ''}</p>
      <div class="row">${reals.length > 1 ? `<button class="btn" id="twnext">Another real example (${(pick % reals.length) + 1} of ${reals.length})</button>` : ''}
      <button class="btn primary" id="twplay">Play the ${s.kind === 'sim' ? 'real recording' : 'simulated version'} as a live strip</button></div>`;
    const cv = $('#twinc');
    const draw = () => {
      if (!cv.isConnected) { window.removeEventListener('resize', draw); return; }
      let { w } = fitCanvas(cv);
      cv.style.height = `${Math.round(w * 0.5)}px`;
      const f = fitCanvas(cv); w = f.w;
      const ctx = f.ctx;
      const hh = (f.h - 6) / 2, secs = 6;
      const simLead = sim.leads.II, s0 = sim.loopStart || 0;
      const rName = real.leads.II ? 'II' : real.leads.MLII ? 'MLII' : real.leadNames[0];
      // keep each trace inside its box: put the baseline where the window's peaks fit
      const base = (arr, fs, t0) => {
        let lo = 0, hi = 0;
        for (let i = Math.floor(t0 * fs), e = Math.min(arr.length, Math.ceil((t0 + secs) * fs)); i < e; i++) { lo = Math.min(lo, arr[i]); hi = Math.max(hi, arr[i]); }
        const mv = (w / secs / 25) * 10, pad = 18;
        const b = (pad + hi * mv + (hh - 2 * pad - (hi - lo) * mv) / 2) / hh;
        return Math.min(0.85, Math.max(0.15, b));
      };
      drawTrace(ctx, { x: 0, y: 0, w, h: hh }, simLead, sim.fs, s0, s0 + secs, { label: 'Simulated · II', base: base(simLead, sim.fs, s0) });
      drawTrace(ctx, { x: 0, y: hh + 6, w, h: hh }, real.leads[rName], real.fs, 0, secs, { label: `Real · ${rName}`, base: base(real.leads[rName], real.fs, 0) });
    };
    draw();
    window.addEventListener('resize', draw);
    const nx = $('#twnext'); if (nx) nx.onclick = () => this.twin(s, pick + 1);
    $('#twplay').onclick = async () => {
      await this.setKind(other.kind);
      $('#pick').value = other.id;
      this.load();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
  }
  tick(t, m) {
    if (!this.src || m.src !== this.src) return;
    this.heart.update(t); this.view?.update(t); this.ladder.draw(m.t); this.ap.draw(m.t); this.seg.draw(this.src, t);
    const n = this.heart.narrate(t); if (n !== this.lastN) { $('#nar').textContent = n; this.lastN = n; }
    // readouts
    const b = beatAt(this.src, t); let since = '';
    if (b?.p && b.p.type === 'sinus' && t >= b.p.t) since = `<b>${Math.round((t - b.p.t) * 1000)} ms</b> after the SA node fired`;
    else if (b?.p && t >= b.p.t) since = `<b>${Math.round((t - b.p.t) * 1000)} ms</b> after the P wave began`;
    else if (b?.q && t >= b.q.t) since = `<b>${Math.round((t - b.q.t) * 1000)} ms</b> after the QRS began`;
    if (since !== this.lastSince) { $('#since').innerHTML = since; this.lastSince = since; }
    const L = this.src.loop || this.src.duration, rel = t - (this.src.loopStart || 0);
    $('#pos').textContent = `${rel.toFixed(2)} s of ${L.toFixed(1)} s strip`;
    if (!m.frozen) $('#scrub').value = Math.round((rel / L) * 1000);
  }
}

// ---------------------------------------------------------------- Progress / audit
function progressPage() {
  const s = store.get(), st = Object.values(store.stats());
  const total = s.attempts.length, right = s.attempts.filter((a) => a.correct).length;
  const rx = st.filter((x) => x.item.startsWith('rx:'));
  const strengths = rx.filter((x) => x.n >= 3 && x.acc >= 0.85).sort((a, b) => b.acc - a.acc);
  const weak = st.filter((x) => x.n >= 2 && x.acc < 0.7).sort((a, b) => a.acc - b.acc);
  const confusions = [];
  for (const x of rx) for (const [p, c] of Object.entries(x.confusions)) confusions.push({ item: x.item, picked: p, c });
  confusions.sort((a, b) => b.c - a.c);
  const unseen = RHYTHMS.filter((r) => !st.find((x) => x.item === `rx:${r.id}`));
  const focus = weak[0] ? itemName(weak[0].item) : unseen[0] ? nameOf(unseen[0].id) : null;
  const pct = (x) => `${Math.round(x * 100)}%`, sec = (ms) => `${(ms / 1000).toFixed(1)} s`;
  const byType = {}; for (const a of s.attempts) { const b = byType[a.qtype] ||= { n: 0, r: 0 }; b.n++; if (a.correct) b.r++; }
  const typeName = { identify: 'Rhythm ID', twelve: '12-lead', scenario: 'Clinical scenarios', grid: 'Tap the rhythm', measure: 'Measuring', concept: 'Concepts', caliper: 'Caliper practice', artifact: 'Artifact or arrhythmia', rapid: 'Rapid fire', case: 'Case runs', 'twelve-step': '12-lead steps', stemi: 'STEMI territories', axis: 'Axis' };
  const lab = (a, k) => (['identify', 'twelve', 'grid', 'rapid'].includes(a.qtype) ? nameOf(k) : a.qtype === 'scenario' ? ACTIONS[k] || k : k);
  const misses = s.attempts.filter((a) => !a.correct).slice(-40).reverse();
  main.innerHTML = `
    <section class="card">
      <h1>My progress</h1>
      <div class="stats-row">
        <div class="stat"><span class="num">${total ? pct(right / total) : '—'}</span><span>overall accuracy</span></div>
        <div class="stat"><span class="num">${total}</span><span>questions answered</span></div>
        <div class="stat"><span class="num">${s.streak.count}</span><span>day streak (best ${s.streak.best})</span></div>
        <div class="stat"><span class="num">${store.dueItems().length}</span><span>reviews due today</span></div>
      </div>
      <div class="review-plan">
        <div><b>Reviews over the next 7 days</b><div class="forecast" aria-label="Reviews due per day for the next 7 days">${(() => { const f = store.forecast(7), mx = Math.max(1, ...f); return f.map((n, i) => `<div class="fc"><i style="height:${Math.round(4 + 56 * n / mx)}px"></i><b>${n}</b><span>${i === 0 ? 'Today' : new Date(Date.now() + i * 864e5).toLocaleDateString(undefined, { weekday: 'short' })}</span></div>`).join(''); })()}</div>
          <p class="small muted">Spaced repetition: a miss comes back tomorrow; each right answer sends it further out (quick answers further still). Today includes overdue reviews.</p></div>
        <label class="small">Daily review limit <select id="cap">${[10, 20, 40, 0].map((v) => `<option value="${v}" ${(s.settings.reviewCap ?? 20) === v ? 'selected' : ''}>${v || 'No limit'}</option>`).join('')}</select></label>
      </div>
      ${focus ? `<p class="focus">Suggested focus: <b>${esc(focus)}</b>. ${weak[0] ? 'It has your lowest accuracy so far.' : 'You have not seen it yet.'}</p>` : ''}
      ${!total ? '<p class="muted">No answers yet. Do a Daily 10 and this page fills in.</p>' : ''}
    </section>
    ${total ? `
    <section class="card two">
      <div><h2 class="h3">Strengths</h2>${strengths.length ? `<ul>${strengths.slice(0, 8).map((x) => `<li>${esc(itemName(x.item))} <span class="muted">${pct(x.acc)} of ${x.n}</span></li>`).join('')}</ul>` : '<p class="muted">Answer each rhythm 3+ times to see strengths.</p>'}</div>
      <div><h2 class="h3">Needs work</h2>${weak.length ? `<ul>${weak.slice(0, 8).map((x) => `<li>${esc(itemName(x.item))} <span class="muted">${pct(x.acc)} of ${x.n}</span></li>`).join('')}</ul>` : '<p class="muted">Nothing below 70% yet.</p>'}</div>
    </section>
    <section class="card">
      <h2 class="h3">Mix-ups you make most</h2>
      ${confusions.length ? `<ul>${confusions.slice(0, 8).map((c) => `<li>You called <b>${esc(itemName(c.item))}</b> “${esc(nameOf(c.picked))}” ${c.c}×</li>`).join('')}</ul>` : '<p class="muted">None yet.</p>'}
      <h2 class="h3">By question type</h2>
      <table class="tbl"><tr><th>Type</th><th>Answered</th><th>Accuracy</th></tr>${Object.entries(byType).map(([k, v]) => `<tr><td>${typeName[k] || k}</td><td>${v.n}</td><td>${pct(v.r / v.n)}</td></tr>`).join('')}</table>
    </section>
    <section class="card">
      <h2 class="h3">Every item</h2>
      <table class="tbl sortable"><tr><th>Item</th><th>Tries</th><th>Accuracy</th><th>Avg time</th><th>Next review</th></tr>
      ${st.sort((a, b) => a.acc - b.acc).map((x) => { const r = s.srs[x.item]; return `<tr><td>${esc(itemName(x.item))}</td><td>${x.n}</td><td>${pct(x.acc)}</td><td>${sec(x.avgMs)}</td><td>${r ? store.dayLabel(r.due) : '—'}</td></tr>`; }).join('')}</table>
    </section>
    <section class="card">
      <h2 class="h3">Mistake log</h2>
      <table class="tbl"><tr><th>Date</th><th>Correct answer</th><th>You picked</th></tr>
      ${misses.map((a) => `<tr><td>${store.dayLabel(a.day)}</td><td>${esc(lab(a, a.answer))}${a.qtype === 'scenario' ? ` <span class="muted">(${esc(itemName(a.item))})</span>` : ''}</td><td>${esc(lab(a, a.picked))}</td></tr>`).join('')}</table>
    </section>` : ''}
    <section class="card">
      <h2 class="h3">Your data</h2>
      <p class="muted">Progress is stored only in this browser. Export it to move to another device or as a backup.</p>
      <div class="row"><button class="btn" id="exp">Export progress</button><label class="btn">Import<input type="file" id="imp" accept="application/json" hidden></label><button class="btn danger" id="rst">Reset all progress</button></div>
    </section>`;
  $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([store.exportJSON()], { type: 'application/json' })); a.download = `ekg-progress-${store.dayLabel(store.today())}.json`; a.click(); };
  $('#imp').onchange = async (e) => { try { store.importJSON(await e.target.files[0].text()); progressPage(); } catch (err) { alert(err.message); } };
  $('#cap').onchange = (e) => { store.setSetting('reviewCap', +e.target.value); progressPage(); };
  $('#rst').onclick = () => { if (confirm('Delete all progress in this browser?')) { store.reset(); progressPage(); } };
}

// ---------------------------------------------------------------- About / credits
async function aboutPage() {
  const idx = await realIndex();
  main.innerHTML = `
    <section class="card prose">
      <h1>About</h1>
      <p>A free study tool for learning ECG rhythms and 12-leads to a clinician's standard. It is <b>not</b> a medical device and not a substitute for current guidelines, local protocols or supervision.</p>
      <h2 class="h3" id="display">Display and accessibility</h2>
      <div class="prefs">
        <label class="pref"><input type="checkbox" id="pf-light"> <span><b>Light theme</b><br><span class="muted small">Strips stay on ECG paper and the heart stays dark in both themes.</span></span></label>
        <label class="pref"><input type="checkbox" id="pf-cb"> <span><b>Color-blind-safe colors</b><br><span class="muted small">Right and wrong answers turn blue and orange; on the heart the wavefront turns white and repolarization orange. Answers are always marked with ✓ and ✗ as well.</span></span></label>
        <div class="pref"><span><b>Motion</b><br><span class="muted small">Reduced motion stops the heart's pulsing and spinning ring, and the home-page animation starts paused. The strip still sweeps, because that is the content.</span></span>
          <div class="seg" id="pf-motion" role="group" aria-label="Motion"><button data-m="auto">Follow device</button><button data-m="reduce">Reduced</button><button data-m="full">Full</button></div></div>
      </div>
      <p class="small muted">Everything works from the keyboard (press <b>?</b> for the list) and with screen readers: questions are buttons, strips have text descriptions of what they show after you answer.</p>
      <h2 class="h3">Use it offline, like an app</h2>
      <p>After the first visit the whole site, including every recording, is stored in your browser, so it works with no signal. To put it on your home screen: on iPhone, Safari's Share button → <i>Add to Home Screen</i>; on Android or a laptop, the browser's <i>Install</i> option. Your progress stays on that device only (use Export on the Progress page to move it).</p>
      <h2 class="h3">Two kinds of ECG</h2>
      <p><b>Real recordings</b> come from open research databases (below). Each one was chosen only where the expert label, an independent computer interpretation and the measured intervals all agree, and then reviewed by eye. The 12-lead examples (bundle branch blocks, WPW, LVH, STEMI) are all real.</p>
      <p><b>Simulated strips</b> are drawn by this app's rhythm engine for clean textbook rhythms (AV blocks with exact PR behavior, PVC patterns, VT, VF, pacing…). Every simulated rhythm is checked by separate measuring code that does not know the answer: it must find the right rate, regularity, QRS width, PR behavior, P-wave relationship and beat pattern on 60 random variants of each rhythm before the rhythm is allowed into the app. They were also inspected visually.</p>
      <p>Hyperkalemia and hypokalemia strips are simulated teaching patterns (no verified real examples were available in the free datasets used).</p>
      <h2 class="h3">Data sources and licences</h2>
      <ul>${Object.values(idx.sources).map((s) => `<li><a href="${s.url}" target="_blank" rel="noopener">${esc(s.name)}</a> — ${esc(s.licence)}. ${esc(s.cite)}</li>`).join('')}</ul>
      <p class="muted small">Recordings were filtered (baseline wander and mains hum removed) and resampled to 250 Hz; otherwise unchanged. ${idx.records.length} recordings are included.</p>
      <h2 class="h3">Clinical references</h2>
      <p>Teaching text was checked against current guidelines: the AHA Guidelines for CPR and Emergency Cardiovascular Care (adult ALS algorithms); the ACC/AHA/HRS guidelines on bradycardia and conduction delay (2018), SVT (2015), atrial fibrillation (2023) and ventricular arrhythmias (2017); the AHA/ACCF/HRS recommendations for ECG standardization and interpretation (2009); and the Fourth Universal Definition of Myocardial Infarction (2018). Thresholds used: PR 120–200 ms, QRS wide at ≥120 ms, QTc prolonged at ≥450 ms (men) / ≥460 ms (women) and high risk above 500 ms.</p>
      <h2 class="h3">Further reading</h2>
      <p>Links marked “Read more on LITFL” go to the free <a href="https://litfl.com/ecg-library/" target="_blank" rel="noopener">Life in the Fast Lane ECG Library</a>. LITFL's content is licensed CC BY-NC-SA 4.0 and is not copied into this app; the links simply take you there.</p>
      <h2 class="h3">Privacy</h2>
      <p>No accounts, no tracking. Your answers and progress stay in this browser's local storage.</p>
    </section>`;
  const lt = $('#pf-light'), cb = $('#pf-cb'), mo = $('#pf-motion');
  lt.checked = document.documentElement.dataset.theme === 'light'; lt.onchange = () => themeBtn.click();
  cb.checked = prefs.colourSafe(); cb.onchange = () => prefs.setColourSafe(cb.checked);
  const syncM = () => mo.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.m === prefs.motionPref()));
  mo.onclick = (e) => { const b = e.target.closest('button'); if (b) { prefs.setMotion(b.dataset.m); syncM(); } }; syncM();
  if (location.hash.startsWith('#/about/display')) $('#display').scrollIntoView({ block: 'start' });
}

route();
