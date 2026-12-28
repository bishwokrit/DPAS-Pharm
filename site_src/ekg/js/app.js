// App shell: hash router, theme switch, and the Home and Simulator pages
// (Progress and About are further down; the Daily 10 lives in game.js).
import { simSource, realSource, realIndex, RHYTHMS, byId } from './sources.js';
import { Monitor } from './monitor.js';
import { Narrator, Ladder } from './heart.js';
import { Heart3D } from './heart3d.js';
import { STEPS, stepAt, beatSteps, paceAt, ease } from './heart-beat.js';
import { heartBar, saved } from './heart-ui.js';
import { AUDIT, HV, RHYTHM_SOURCES } from './heart-audit.js';
import { attachCalipers, caliperButton, monitorScale } from './caliper-tool.js';
import { printoutHTML, headerSwitch, wireHeader, levelOf, readOn } from './printout.js';
import { PracticePage } from './practice.js';
import * as prefs from './prefs.js';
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
import { ReentryPage } from './reentry.js';
import { EffectsPage } from './effects.js';
import { FollowPage, railHTML } from './follow.js';
import { fxName } from './effects-quiz.js';
import { PathPage, unitById, checkOptions, nextUnit, unitState, roadHTML, stepBar, inUnit } from './path.js';
import { TOOLS, layout, drawNav, initLayout, openTools } from './layout.js';
import { TodayPage, mountQotd } from './qotd.js';
import { REAL_CATS, LITFL, TWELVE_FEATURES, ACTIONS } from './content.js';
import * as store from './store.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const main = $('#main');
if (new URLSearchParams(location.search).has('embed')) document.documentElement.classList.add('embed'); // one page shown inside another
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
    sheet.innerHTML = `<div class="ms-grip"></div><a href="#/home">Home</a>${TOOLS.map((t) => `<a href="${t.href}">${esc(t.name)}</a>`).join('')}<a href="#/about/display">Display &amp; accessibility</a><button class="ms-theme" id="msmine">Make it yours</button><button class="ms-theme" id="mstheme">${document.documentElement.dataset.theme === 'light' ? 'Dark mode' : 'Light mode'}</button><form method="dialog"><button class="btn">Close</button></form>`;
    sheet.querySelectorAll('a').forEach((a) => { a.onclick = () => sheet.close(); });
    $('#mstheme').onclick = () => { themeBtn.click(); sheet.close(); };
    $('#msmine').onclick = () => { sheet.close(); openTools({ mine: true }); };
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
  ['Simulator', [['Space or F', 'Freeze / unfreeze'], ['← →', 'Step 20 ms while frozen'], ['C', 'Calipers'], ['1 · 4', 'Previous · next rhythm'], ['2', 'New variant of this rhythm'], ['M', 'Mark P waves, QRS and T waves']]],
  ['Follow the beat', [['Space', 'Pause / play'], ['← → or 1 · 4', 'Previous · next step']]],
  ['Explainers', [['Space', 'Pause / play'], ['← → or 1 · 4', 'Previous · next step'], ['2', 'Next explainer']]],
  ['Practice', [['1 · 2 · Space · 4', 'Answer'], ['Enter', 'Next ECG'], ['F · C', 'Freeze · calipers']]],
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
  store.markSeen(`go:${path}`); drawNav(); stepBar(h);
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
    else { current = new PathPage(main, uid); if (from === 'path' && u) { from = 'path'; return; } }
  }
  else if (h.startsWith('#/practice')) current = new PracticePage(main, path.split('/')[2]);
  else if (h.startsWith('#/today')) current = new TodayPage(main);
  else if (h.startsWith('#/rapid')) current = new RapidPage(main);
  else if (h.startsWith('#/artifacts')) current = new ArtifactPage(main, path.split('/')[2]);
  else if (h.startsWith('#/reentry')) current = new ReentryPage(main, path.split('/')[2], path.split('/')[3]);
  else if (h.startsWith('#/beat')) current = new FollowPage(main, path.split('/')[2], +hashQuery().get('step') || 0);
  else if (h.startsWith('#/effects')) current = new EffectsPage(main, path.split('/')[2], path.split('/')[3]);
  else if (h.startsWith('#/sheets')) current = new SheetsPage(main, path.split('/')[2]);
  else if (h.startsWith('#/cases')) current = new CasePage(main, path.split('/')[2]);
  else if (h.startsWith('#/calipers')) current = new CaliperPage(main, path.split('/')[2]);
  else if (h.startsWith('#/learn')) current = new LearnPage(main, path.split('/')[2]);
  else current = new HomePage();
  from = path.split('/')[1]; window.scrollTo(0, 0);
}
let from = ''; // moving between units keeps the scroll position
window.addEventListener('hashchange', route);
initLayout(() => { if (/^#\/home|^$/.test(location.hash)) route(); });

// offline support and "add to home screen" (not on localhost, where files change constantly)
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

// ---------------------------------------------------------------- Home
class HomePage {
  constructor() {
    const s = store.get(), due = store.dueItems().length, nx = nextUnit(), today = s.attempts.filter((a) => a.day === store.today()).length, L_ = layout();
    const go = (h, t, d, tag) => `<a class="go-card" href="${h}">${tag ? `<em>${tag}</em>` : ''}<strong>${t}</strong><span>${d}</span></a>`;
    const st = nx?.st, step = st?.next, begun = nx && (nx.i > 0 || st.seen > 0);
    const path = L_.first === 'path' && nx, SECT = {
      road: `<section class="section home-road"><div class="sec-h"><h2>Your path</h2><a href="#/path">See every step</a></div>${roadHTML()}</section>`,
      qotd: '<section class="section panel" id="qotd"></section>',
      numbers: `<section class="section"><div class="home-nums"><div><b>${today}</b>answered today</div><div><b>${s.streak.count}</b>day streak</div><a href="#/daily"><b>${due}</b>reviews due</a><div><b>${s.attempts.length ? `${Math.round(100 * s.attempts.filter((a) => a.correct).length / s.attempts.length)}%` : '\u2013'}</b>right overall</div><div><b id="nreal">\u2026</b>real recordings</div></div></section>`,
      skills: `<section class="section"><h2>Practice tools</h2><div class="go-grid">${go('#/practice', 'Practice', 'One ECG after another, four choices each, for as long as you like.')}${go('#/daily', 'Daily 10', 'Ten mixed questions that bring back what you missed.', due ? `${due} due` : '')}${go('#/twelve', '12-lead trainer', 'Read a real 12-lead one step at a time: rate, rhythm, axis, intervals, ST.')}${go('#/cases', 'Cases', 'Run the patient: rhythm, vitals and your next move.')}</div></section>`,
      keep: `<section class="section"><h2>Keep it on hand</h2><div class="go-grid two">${go('#/sheets/pocket', 'Pocket sheet', 'One printed page for your first day: numbers, rhythms, first moves.', 'Print')}${go('#/sheets/cram', 'Cram sheet', 'The whole course on one scroll, every rhythm with its strip.')}</div></section>`,
    };
    main.innerHTML = `
      <section class="home-hero">
        <div>
          <h1>Read the strip. <span class="ln">See the heart.</span></h1>
          ${path ? `<a class="upnext" href="${step?.href || `#/path/${nx.u.id}`}"><span class="un-k">${begun ? 'Pick up where you left off' : 'Start here'}</span><strong>${esc(step?.name || nx.u.name)}</strong><span class="un-s">Unit ${nx.i + 1}, ${esc(nx.u.name)} \u00b7 step ${st.steps.indexOf(step) + 1} of ${st.total}</span><span class="un-bar"><i style="width:${Math.round(st.share * 100)}%"></i></span><span class="btn primary big">${begun ? 'Continue' : 'Start'}</span></a>
          <p class="un-alt">Prefer questions? <a href="#/practice">Practice ECGs</a></p>`
          : `<p class="lead">${L_.first === 'path' ? 'You have passed every unit. Keep it fresh with a few ECGs a day.' : 'One ECG after another, with the numbers a real machine prints.'}</p><div class="row"><a class="btn primary big" href="#/practice">Practice ECGs</a><a class="btn big" href="${nx ? `#/path/${nx.u.id}` : '#/path'}">Learning path</a></div>`}
        </div>
        <div class="holo hero-heart"><div class="heart-host" id="hheart"></div><div class="beat"><div class="beat-top"><h2>Follow the beat</h2><a class="btn primary" href="#/beat">Open the lesson \u203a</a></div><div class="beat-steps" role="group" aria-label="Follow one beat">${railHTML()}</div><p class="beat-say" id="hsay"></p></div><div id="hbar"></div></div>
      </section>
      ${L_.home.map((k) => SECT[k] || '').join('')}
      <p class="home-foot muted small"><button class="btn" data-tools>Make this page yours</button><span>Real ECGs come from open research databases on PhysioNet (PTB-XL, MIT-BIH). Simulated strips are measured blind by separate code before they are used. <a href="#/about">Sources and licences</a></span></p>`;
    main.querySelector('.upnext')?.addEventListener('click', () => inUnit(nx.u.id)); if ($('#qotd')) mountQotd($('#qotd'));
    realIndex().then((idx) => { const n = $('#nreal'); if (n) n.textContent = idx.records.length; });
    this.src = simSource('nsr', 7);
    this.heart = new Heart3D($('#hheart'), saved()); this.heart.setSource(this.src); heartBar($('#hbar'), this.heart, { extra: '<button class="chip" id="hpause" aria-pressed="false">Pause</button>' });
    this.running = true; let paused = prefs.reducedMotion(), at = 1.0, last = null;
    const L = this.src.loop, S = this.src.loopStart, pb = $('#hpause');
    const syncP = () => { pb.textContent = paused ? 'Play' : 'Pause'; pb.setAttribute('aria-pressed', String(paused)); }; pb.onclick = () => { paused = !paused; syncP(); }; syncP();
    // one beat, over and over, slow where the eye needs time; a step can be picked to hold the heart there
    const btns = [...main.querySelectorAll('[data-step]')], say = $('#hsay'); let was = null, v = 0.05;
    const show = () => { const t = S + at, x = stepAt(this.heart, t), i = x ? STEPS.findIndex((q) => q.k === x.k) : -1; if (x) btns.forEach((b, j) => { b.style.setProperty('--p', j < i ? 1 : j === i ? x.share.toFixed(3) : 0); }); if (x && x.k !== was) { was = x.k; btns.forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-pressed', String(j === i)); }); say.textContent = STEPS[i].say; } };
    const tick = (ts) => { if (!this.running) return; const dt = last == null ? 0 : Math.min(0.1, (ts - last) / 1000); last = ts; if (!paused) { v = ease(v, paceAt(this.heart, S + at), dt); at = (at + dt * v) % L; } this.heart.update(S + at); show(); requestAnimationFrame(tick); };
    btns.forEach((b) => { b.onclick = () => { const e = beatSteps(this.heart, S + at)?.edges.find(([k]) => k === b.dataset.step); if (!e) return; at = e[1] + (e[2] - e[1]) * ({ sa: 0.9, atria: 0.62, av: 0.55, his: 0.75, vent: 0.35 }[e[0]] ?? 0.4) - S; paused = true; syncP(); this.heart.at = S + at; show(); }; });
    say.textContent = STEPS[0].say;
    requestAnimationFrame(tick);
  }
  stop() { this.running = false; this.heart?.destroy(); }
}

// ---------------------------------------------------------------- Simulator
const GAINS = [0.5, 1, 2, 4], SPEEDS = [1, 0.5, 0.25, 0.1];
class ExplorePage {
  constructor() {
    const sk = (id, t, v, x = '') => `<button class="sk" id="${id}"${x}>${t}<span>${v}</span></button>`;
    main.innerHTML = `
      <section class="sim-head">
        <h1>Simulator</h1>
        <div class="seg" id="kind"><button data-k="sim" class="on">Simulated</button><button data-k="real">Real ECGs</button></div>
        <select id="pick" aria-label="Rhythm"></select>
        <button class="btn" id="variant" title="Same rhythm, new patient">New patient</button>
      </section>
      <div class="sim-grid">
        <div class="sheet-paper device" id="device">
          <div id="shead"></div><canvas class="monitor" id="mon"></canvas>
          <div class="paper-bar">
            <button class="btn" id="play">Freeze</button><button class="btn" id="scal">Calipers</button>${headerSwitch('shdr')}${sk('skMarks', 'Mark waves', 'OFF', ' title="Mark the P waves, QRS complexes and T waves (M)"')}${sk('sk12', '12-lead', 'VIEW')}
            <div class="seg" id="speeds" role="group" aria-label="Speed">${SPEEDS.map((v) => `<button data-v="${v}" class="${v === 1 ? 'on' : ''}">${v === 1 ? '1\u00d7' : v + '\u00d7'}</button>`).join('')}</div>
            <span class="sp"></span>
            <details class="sim-more"><summary class="btn">More</summary><div class="sim-pop">
              ${sk('skL1', 'Top lead', '')}${sk('skL2', 'Bottom lead', '')}${sk('skSize', 'Size', '')}${sk('skGrid', 'Grid', '')}${sk('skTone', 'QRS tone', 'OFF')}
              <label><input type="checkbox" id="sread"> Suspected read in the header</label>
              <button class="btn" id="simlink" title="Copies a web address that reopens this exact strip">Share this strip</button></div></details>
          </div>
        </div>
        <div class="holo sim-heart"><div class="heart-host" id="heart"></div><div class="beat over" id="simbeat" hidden><div class="beat-steps" aria-hidden="true">${railHTML(undefined, 'span')}</div><p class="beat-say" id="simsay"></p></div><div id="hbar"></div></div>
      </div>
      <div class="panel info" id="info"></div>
      <details class="panel closer" id="stepper"><summary><b>Step through one beat</b><span>Pause on the P wave, PR, QRS, ST or T and read what the heart is doing</span></summary>
        <canvas class="segbar" id="segbar"></canvas>
        <div class="jump">${['P', 'PR', 'QRS', 'ST', 'T'].map((k) => `<button class="chip" data-seg="${k}">${k}</button>`).join('')}<input type="range" id="scrub" min="0" max="1000" value="0" aria-label="Position in the strip"><button class="btn" id="replay">Replay beat</button></div>
        <p class="narration" id="nar" aria-live="polite">Choose a part of the beat.</p>
      </details>
      <details class="panel closer" id="deeper"><summary><b>Ladder diagram and action potentials</b><span>For when you want the electrophysiology</span></summary>
        <h3>Ladder diagram</h3><p class="muted small">Top lane: atria. Middle: AV node and His bundle. Bottom: ventricles. A line that stops in the middle lane is a blocked beat: halfway down is the AV node, near the bottom is below it (His\u2013Purkinje).</p><canvas class="ladder" id="ladder"></canvas>
        <h3>Action potentials</h3><p class="muted small">Schematic shapes, timed to this strip.</p><canvas class="apc" id="apc"></canvas><p class="ap-txt" id="aptxt"></p>
      </details>`;
    this.kind = 'sim';
    this.mon = new Monitor($('#mon'), { onTick: (t, m) => this.tick(t, m), onFreeze: (on) => { if (!on && this.mon.mode === 'sweep') this.cal.close(); this.syncKeys(); } }); this.mon.noHead = true;
    this.cal = attachCalipers(this.mon.c, monitorScale(this.mon), { onOpen: () => { if (this.mon.mode === 'sweep' && !this.mon.frozen) this.mon.freeze(true); setCal(true); }, onClose: () => setCal(false) }); const setCal = caliperButton($('#scal'), this.cal);
    this.heart = new Heart3D($('#heart'), saved()); heartBar($('#hbar'), this.heart, { extra: '<button class="chip follow" type="button" id="hfollow" aria-pressed="false">Follow the beat</button>' }); this.nar = new Narrator(); this.ladder = new Ladder($('#ladder')); this.ap = new APPanel($('#apc'), $('#aptxt')); this.seg = new SegmentBar($('#segbar'));
    $('#hfollow').onclick = () => this.follow(!this.mon.follow);
    this.mon.grid = store.get().settings.grid;
    $('#kind').onclick = (e) => { const b = e.target.closest('button'); if (b) this.setKind(b.dataset.k); };
    $('#pick').onchange = () => this.load();
    $('#variant').onclick = () => this.load();
    const cycle = (list, v) => list[(list.indexOf(v) + 1) % list.length];
    $('#skL1').onclick = () => { this.mon.lead1 = cycle(this.src.leadNames, this.mon.lead1); this.syncKeys(); };
    $('#skL2').onclick = () => { this.mon.lead2 = cycle(this.src.leadNames, this.mon.lead2); this.syncKeys(); };
    $('#skSize').onclick = () => { this.mon.gain = cycle(GAINS, this.mon.gain); this.syncKeys(); };
    $('#sk12').onclick = () => this.toggle12();
    $('#skTone').onclick = () => { this.mon.beep = !this.mon.beep; this.syncKeys(); };
    $('#skGrid').onclick = () => { this.mon.grid = !this.mon.grid; store.setSetting('grid', this.mon.grid); this.syncKeys(); };
    $('#skMarks').onclick = () => { this.mon.marks = !this.mon.marks; store.setSetting('marks', this.mon.marks); this.syncKeys(); };
    this.mon.marks = !!store.get().settings.marks;
    wireHeader($('#shdr'), () => this.head()); $('#sread').checked = readOn('sim'); $('#sread').onchange = (e) => { store.setSetting('simRead', e.target.checked); this.head(); };
    $('#play').onclick = () => this.mon.freeze();
    $('#replay').onclick = () => { const b = beatAt(this.src, this.mon.localTime()); if (b) { this.setSpeed(0.25); this.mon.seek((b.p || b.q).t - 0.08); this.mon.freeze(false); } };
    $('#scrub').oninput = (e) => { if (!this.mon.frozen) this.mon.freeze(true); this.mon.seek((this.src.loopStart || 0) + (e.target.value / 1000) * (this.src.loop || this.src.duration)); this.tick(this.mon.localTime(), this.mon); this.say(); };
    $('#speeds').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; this.setSpeed(+b.dataset.v); };
    document.querySelectorAll('.jump .chip').forEach((c) => { c.onclick = () => this.jump(c.dataset.seg); });
    $('#stepper').ontoggle = $('#deeper').ontoggle = () => this.tick(this.mon.localTime(), this.mon);
    this.onDoc = (e) => { const d = $('.sim-more'); if (d?.open && !d.contains(e.target)) d.open = false; }; document.addEventListener('pointerdown', this.onDoc);
    const qp = hashQuery(); this.want = { r: qp.get('r'), s: +qp.get('s') || null, real: qp.get('real') };
    $('#simlink').onclick = (e) => copyLink(location.hash, e.currentTarget);
    this.setKind(this.want.real ? 'real' : 'sim');
    this.mon.start();
  }
  follow(on) { // slow motion that changes with the beat, with one line that says what is happening
    this.mon.follow = on; const b = $('#hfollow'), box = $('#simbeat'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); box.hidden = !on; this.v = 0.2; this.said = null;
    if (on) { if (this.mon.frozen) this.mon.freeze(false); document.querySelectorAll('#speeds button').forEach((x) => x.classList.remove('on')); } else this.setSpeed(1);
  }
  head() { const lv = levelOf('sim'); $('#shead').innerHTML = printoutHTML(this.src, { level: lv }); this.mon.bare = lv !== 'off'; this.mon.resize(); this.mon.draw(); this.cal.paint(); }
  say() { $('#nar').textContent = this.nar.narrate(this.mon.localTime()); } // only when the reader has stopped on a moment
  setSpeed(v) { if (this.mon.follow) { this.mon.follow = false; $('#hfollow').classList.remove('on'); $('#hfollow').setAttribute('aria-pressed', 'false'); $('#simbeat').hidden = true; } this.mon.speed = v; document.querySelectorAll('#speeds button').forEach((b) => b.classList.toggle('on', +b.dataset.v === v)); }
  jump(k) {
    const segs = segments(beatAt(this.src, this.mon.localTime()));
    let t = jumpTarget(segs, k);
    if (t == null) return;
    this.mon.seek(t); if (!this.mon.frozen) this.mon.freeze(true);
    this.tick(this.mon.localTime(), this.mon); this.say();
  }
  syncKeys() {
    const m = this.mon, set = (id, v, on) => { const b = $(id); b.querySelector('span').textContent = v; b.classList.toggle('on', !!on); };
    set('#skL1', m.lead1); set('#skL2', m.lead2); set('#skSize', `\u00d7${m.gain}`);
    set('#sk12', m.mode === 'twelve' ? 'ON' : 'VIEW', m.mode === 'twelve');
    set('#skTone', m.beep ? 'ON' : 'OFF', m.beep); set('#skGrid', m.grid ? 'ON' : 'OFF'); set('#skMarks', m.marks ? 'ON' : 'OFF', m.marks);
    $('#sk12').disabled = !this.src?.twelve;
    $('#play').textContent = m.frozen ? 'Play' : 'Freeze'; $('#play').classList.toggle('on', m.frozen);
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
      e.preventDefault(); this.mon.seek(this.mon.localTime() + (e.key === 'ArrowLeft' ? -0.02 : 0.02)); this.tick(this.mon.localTime(), this.mon); if ($('#stepper').open) this.say();
    } else if (e.key === 'c' || e.key === 'C') this.cal.toggle();
  }
  stop() { this.mon.stop(); this.heart?.destroy(); document.removeEventListener('pointerdown', this.onDoc); }
  toggle12() {
    if (!this.src.twelve) return;
    this.mon.mode = this.mon.mode === 'twelve' ? 'sweep' : 'twelve';
    this.syncKeys(); this.cal.paint();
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
    this.heart.setSource(this.src); this.nar.setSource(this.src); this.ladder.setSource(this.src); this.ap.setSource(this.src); this.cal.close(); this.head();
    $('#nar').textContent = 'Choose a part of the beat.'; this.syncKeys();
    this.info();
  }
  info() {
    const s = this.src;
    const key = s.kind === 'sim' ? s.id : (REAL_CATS[s.category]?.sim || s.category);
    const feats = s.kind === 'sim' ? s.def.features : (TWELVE_FEATURES[s.category] || byId[key]?.features || []);
    const lit = LITFL[s.kind === 'sim' ? s.id : s.category] || LITFL[key];
    let html = `<p class="eyebrow">${s.kind === 'sim' ? 'Simulated strip' : 'Real recording'}</p><h2>${esc(s.name)}</h2><div class="info-cols"><div><h3>What it looks like</h3><ul>${feats.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>`;
    if (s.kind === 'sim') {
      if (s.def.simulatedPattern) html += '<p class="muted small">Teaching pattern drawn by the simulator (no verified real recording of this in the free datasets used).</p>';
      html += `<p class="muted small">Variant #${s.seed}. Every simulated rhythm is checked by code that measures it blind; see About.</p>`;
    } else {
      const m = s.meta;
      html += `${m.note ? `<p>${esc(m.note)}</p>` : ''}<p class="credit">Real recording: ${esc(m.record)}${m.age ? `, ${m.age >= 89 ? '≥89' : Math.round(m.age)} y ${esc(m.sex || '')}` : ''}. Source: <a href="${s.source.url}" target="_blank" rel="noopener">${esc(s.source.name)}</a>, license ${esc(s.source.licence)}. Signals filtered for baseline wander and mains hum, resampled to 250 Hz; loops every 10 s. The heart animation for real recordings is driven by the detected beats, so atrial timing is approximate.</p>`;
    }
    if (lit) html += `<p class="more"><a href="${lit}" target="_blank" rel="noopener">Read more on LITFL ↗</a></p>`;
    html += '</div><div class="twin" id="twin" hidden></div></div>';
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
    if (this.src !== s || !box.isConnected) return; // the user moved on while loading
    const other = s.kind === 'sim' ? real : sim;
    box.hidden = false;
    box.innerHTML = `<h3>${s.kind === 'sim' ? 'Real twin' : 'Simulated twin'}</h3>
      <p class="muted small">Same paper speed (25 mm/s) and size (10 mm/mV): the simulated lead II above, a real recording of the same rhythm below. Look for what matches, and for what real life adds (noise, beat-to-beat variation, odd shapes).</p>
      <canvas class="twinc" id="twinc" aria-label="Simulated and real strips of the same rhythm"></canvas>
      <p class="credit">Real: ${esc(real.meta.record)} (license ${esc(real.source.licence)})${real.meta.note ? `. ${esc(real.meta.note)}` : ''}</p>
      <div class="row">${reals.length > 1 ? `<button class="btn" id="twnext">Another real example (${(pick % reals.length) + 1} of ${reals.length})</button>` : ''}
      <button class="btn primary" id="twplay">Play the ${s.kind === 'sim' ? 'real recording' : 'simulated version'} as a live strip</button></div>`;
    const cv = $('#twinc');
    const draw = () => {
      if (!cv?.isConnected) { window.removeEventListener('resize', draw); return; }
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
    this.heart.update(t);
    if (m.follow) { const now = performance.now(), dt = Math.min(0.1, (now - (this.tf || now)) / 1000); this.tf = now; m.speed = this.v = ease(this.v, paceAt(this.heart, t), dt); const x = stepAt(this.heart, t), said = x ? STEPS.find((q) => q.k === x.k).say : this.nar.narrate(t); if (said !== this.said) { this.said = said; $('#simsay').innerHTML = `${x ? `<b>${STEPS.find((q) => q.k === x.k).name}.</b> ` : ''}${esc(said)}`; }
      const j = x ? STEPS.findIndex((q) => q.k === x.k) : -1; document.querySelectorAll('#simbeat [data-step]').forEach((b, i) => { b.style.setProperty('--p', i < j ? 1 : i === j ? x.share.toFixed(3) : 0); b.classList.toggle('on', i === j); }); }
    if ($('#stepper').open) { this.seg.draw(this.src, t); if (!m.frozen) $('#scrub').value = Math.round(((t - (this.src.loopStart || 0)) / (this.src.loop || this.src.duration)) * 1000); }
    if ($('#deeper').open) { this.ladder.draw(m.t); this.ap.draw(m.t); }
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
  const typeName = { identify: 'Rhythm ID', twelve: '12-lead', scenario: 'Clinical scenarios', grid: 'Tap the rhythm', measure: 'Measuring', concept: 'Concepts', caliper: 'Caliper practice', artifact: 'Artifact or arrhythmia', rapid: 'Rapid fire', case: 'Case runs', 'twelve-step': '12-lead steps', stemi: 'STEMI territories', axis: 'Axis', effect: 'Potassium, drugs & QTc' };
  const lab = (a, k) => (['identify', 'twelve', 'grid', 'rapid'].includes(a.qtype) ? nameOf(k) : a.qtype === 'scenario' ? ACTIONS[k] || k : a.qtype === 'effect' ? fxName(k) : k);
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
      <div class="row data-row"><button class="btn" id="exp">Export progress</button><label class="btn">Import<input type="file" id="imp" accept="application/json" hidden></label><button class="btn danger" id="rst">Reset all progress</button></div>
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
        <div class="pref"><span><b>Motion</b><br><span class="muted small">Reduced motion keeps the heart still, and the home-page animation starts paused. The strip still sweeps, because that is the content.</span></span>
          <div class="seg" id="pf-motion" role="group" aria-label="Motion"><button data-m="auto">Follow device</button><button data-m="reduce">Reduced</button><button data-m="full">Full</button></div></div>
      </div>
      <p class="small muted">Everything works from the keyboard (press <b>?</b> for the list) and with screen readers: questions are buttons, strips have text descriptions of what they show after you answer.</p>
      <h2 class="h3">Use it offline, like an app</h2>
      <p>After the first visit the whole site, including every recording, is stored in your browser, so it works with no signal. To put it on your home screen: on iPhone, Safari's Share button → <i>Add to Home Screen</i>; on Android or a laptop, the browser's <i>Install</i> option. Your progress stays on that device only (use Export on the Progress page to move it).</p>
      <h2 class="h3">Two kinds of ECG</h2>
      <p><b>Real recordings</b> come from open research databases (below). Each one was chosen only where the expert label, an independent computer interpretation and the measured intervals all agree, and then reviewed by eye. The 12-lead examples (bundle branch blocks, WPW, LVH, STEMI) are all real.</p>
      <p><b>Simulated strips</b> are drawn by this app's rhythm engine for clean textbook rhythms (AV blocks with exact PR behavior, PVC patterns, VT, VF, pacing…). Every simulated rhythm is checked by separate measuring code that does not know the answer: it must find the right rate, regularity, QRS width, PR behavior, P-wave relationship and beat pattern on 60 random variants of each rhythm before the rhythm is allowed into the app. They were also inspected visually.</p>
      <p>Hyperkalemia and hypokalemia strips are simulated teaching patterns (no verified real examples were available in the free datasets used).</p>
      <h2 class="h3">Data sources and licenses</h2>
      <ul>${Object.values(idx.sources).map((s) => `<li><a href="${s.url}" target="_blank" rel="noopener">${esc(s.name)}</a> — ${esc(s.licence)}. ${esc(s.cite)}</li>`).join('')}</ul>
      <p class="muted small">Recordings were filtered (baseline wander and mains hum removed) and resampled to 250 Hz; otherwise unchanged. ${idx.records.length} recordings are included.</p>
      <h2 class="h3">The 3D heart</h2>
      <p>The heart's surface, vessels and valves come from <a href="https://lifesciencedb.jp/bp3d/" target="_blank" rel="noopener">BodyParts3D</a>, © The Database Center for Life Science, licensed under <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en" target="_blank" rel="noopener">CC Attribution-Share Alike 2.1 Japan</a>. The model was cut to the heart, smoothed, simplified and colored; the adapted model (assets/heart3d) and the chest pictures on the Leads page (assets/chest, assets/torso) are shared under the same license.</p>
      <p><b>Why it looks like this:</b> it sits between a scan and a diagram on purpose. The shapes come from the scan. The see-through front half and one color per chamber follow teaching research, where in single small studies <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11269326/" target="_blank" rel="noopener">color-coded 3D models beat photo-realistic ones</a> and <a href="https://nschwartz.yourweb.csuchico.edu/2006%20Butcher%20LearningWithDiagrams.pdf" target="_blank" rel="noopener">simpler heart diagrams were learned best</a>. Customize, under any heart, switches to plain hologram or natural colors.</p>
      <p><b>The cut:</b> a true coronal slice (one that splits front from back) misses the left atrium, because that chamber lies at the very back. So the slice is tilted <span id="htilt">35</span> degrees, about the least that opens all four chambers well.</p>
      <h3 class="h3" id="heart-check">How accurate is it?</h3>
      <p>The shape is one real adult man's heart from a whole-body MRI, sliced every 2 mm, with finer detail added by its makers through anatomical illustration. The conduction system is too small for a scan to show, so it is placed by its anatomical landmarks. The gold wave is then calculated through the thickness of the wall, starting where mapping studies of human hearts saw it start.</p>
      <div class="tbl"><table class="hc" id="hcheck"><thead><tr><th>Checked</th><th>This heart</th><th>Published</th><th>Source</th></tr></thead><tbody></tbody></table></div>
      <ul>
        <li><b>First to fire:</b> three spots on the left side: high on the front wall by the septum, mid-septum, and the back wall by the septum. The right ventricle follows 5 to 10 ms later at its anterior papillary muscle. The back of the left base fires last (<a href="https://dspace.library.uu.nl/handle/1874/206909" target="_blank" rel="noopener">Durrer 1970</a>, <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC1513523/" target="_blank" rel="noopener">review</a>).</li>
        <li><b>No wires between the two nodes:</b> many textbooks draw three internodal tracts. Under the microscope that is ordinary atrial muscle (<a href="https://pubmed.ncbi.nlm.nih.gov/33477750/" target="_blank" rel="noopener">Anderson</a>), so the wave crosses the atrial walls instead. The dotted trail marks the way it takes through that muscle; it is a route, not a cable.</li>
        <li><b>The squeeze:</b> the base drops about 13 mm toward the apex (<a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4045599/" target="_blank" rel="noopener">normal 13 to 15 mm</a>) and the apex twists about 7 degrees (<a href="https://www.researchgate.net/publication/11801686_Delineation_of_Normal_Human_Left_Ventricular_Twist_Throughout_Systole_by_Tagged_Cine_Magnetic_Resonance_Imaging" target="_blank" rel="noopener">tagged MRI</a>).</li>
      </ul>
      <h3 class="h3" id="rhythm-check">Does each rhythm run the right way?</h3>
      <p>Every simulated rhythm is checked two ways. The direction the gold wave crosses the scanned muscle must match the P and QRS on the strip, and the starting point, the path and any block must match the descriptions below. <a href="#/reentry">See the loops step by step</a>.</p>
      <div class="tbl"><table class="hc hc-r"><thead><tr><th>Rhythm</th><th>What the heart shows</th><th>Source</th></tr></thead><tbody>${RHYTHM_SOURCES.map((r) => `<tr><th scope="row">${r.name}</th><td>${r.path}</td><td>${r.src.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('<br>') || 'Teaching sketch'}</td></tr>`).join('')}</tbody></table></div>
      <p><b>What is simplified:</b> it is one heart, and people vary. The valves do not open and close, and the atrial appendages lack detail. The papillary muscles, the cords that tie the valves to them (chordae tendineae) and the moderator band are left out so the chambers and the wiring are easy to see; a real heart has all of them. The fine Purkinje branches are drawn as a pattern, not traced from tissue. Beats are stretched to fit the QRS width of the strip you are watching. In scar, drug effects and rare circuits, treat the picture as a teaching sketch.</p>
      <h2 class="h3">Clinical references</h2>
      <p>Teaching text was checked against current guidelines: the AHA Guidelines for CPR and Emergency Cardiovascular Care (adult ALS algorithms); the ACC/AHA/HRS guidelines on bradycardia and conduction delay (2018), SVT (2015), atrial fibrillation (2023) and ventricular arrhythmias (2017); the AHA/ACCF/HRS recommendations for ECG standardization and interpretation (2009); and the Fourth Universal Definition of Myocardial Infarction (2018). Thresholds used: PR 120–200 ms, QRS wide at ≥120 ms, QTc prolonged at ≥450 ms (men) / ≥460 ms (women) and high risk above 500 ms.</p>
      <h2 class="h3">Further reading</h2>
      <p>Links marked “Read more on LITFL” go to the free <a href="https://litfl.com/ecg-library/" target="_blank" rel="noopener">Life in the Fast Lane ECG Library</a>. LITFL's content is licensed CC BY-NC-SA 4.0 and is not copied into this app; the links simply take you there.</p>
      <h2 class="h3">Privacy</h2>
      <p>No accounts, no tracking. Your answers and progress stay in this browser's local storage.</p>
    </section>`;
  fetch('assets/heart3d.json').then((r) => r.json()).then(({ audit, cut }) => {
    $('#htilt').textContent = cut.tilt;
    $('#hcheck tbody').innerHTML = [...AUDIT.map((r) => ({ ...r, value: audit[r.key] })), HV].map((r) => `<tr><td>${r.what}</td><td><b>${r.unit === 'mm' ? (+r.value).toFixed(1) : Math.round(r.value)} ${r.unit}</b></td><td>${r.min} to ${r.max} ${r.unit}</td><td><a href="${r.src[1]}" target="_blank" rel="noopener">${r.src[0]}</a></td></tr>`).join('');
  }).catch(() => $('#hcheck').remove());
  const lt = $('#pf-light'), cb = $('#pf-cb'), mo = $('#pf-motion');
  lt.checked = document.documentElement.dataset.theme === 'light'; lt.onchange = () => themeBtn.click();
  cb.checked = prefs.colourSafe(); cb.onchange = () => prefs.setColourSafe(cb.checked);
  const syncM = () => mo.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.m === prefs.motionPref()));
  mo.onclick = (e) => { const b = e.target.closest('button'); if (b) { prefs.setMotion(b.dataset.m); syncM(); } }; syncM();
  if (location.hash.startsWith('#/about/display')) $('#display').scrollIntoView({ block: 'start' });
}

route();
