// Structured learning path: units in a sensible order, each with its explainers, extra drills
// and a 10-question check. Passing a check (8 of 10) opens the next unit; a locked unit can
// still be "tested out of" by passing its check, so experienced readers are never held back.
import { EXPLAINERS } from './learn.js';
import { qIdentify, nameOf } from './game.js';
import * as store from './store.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const PASS = 8, N_CHECK = 10;

export const UNITS = [
  { id: 'basics', name: 'Basics', sub: 'Waves, intervals and sinus rhythms',
    goal: 'Name every wave, measure PR, QRS and QT, and tell normal sinus rhythm from sinus brady, sinus tach and sinus arrhythmia.',
    explainers: ['p', 'pr', 'qrs', 'stt', 'brady', 'tachy', 'sarrhythmia'],
    drills: [['#/beat', 'Follow the beat, step by step'], ['#/axis', 'Where the electrodes go'], ['#/calipers', 'Measure with calipers'], ['#/artifacts/loose', 'Heart or wires: a loose electrode']],
    quiz: ['nsr', 'sinus_brady', 'sinus_tach', 'sinus_arrhythmia'] },
  { id: 'atrial', name: 'Atrial & junctional', sub: 'Early beats, pauses, AF, flutter, junctional rhythms',
    goal: 'Spot a PAC and a pause, recognize AF and flutter at normal rates, and know a junctional rhythm by its P waves.',
    explainers: ['pac', 'pause', 'wap', 'mat', 'afib', 'flutter', 'junct', 'ajr'],
    drills: [['#/reentry/flutter', 'Watch the flutter loop, step by step'], ['#/artifacts/tremor', 'Look-alike: muscle tremor'], ['#/artifacts/parkinson', 'Look-alike: rhythmic tremor']],
    quiz: ['pac', 'sinus_arrest', 'wap', 'mat', 'afib', 'aflutter_41', 'aflutter_var', 'junctional', 'accel_junctional'] },
  { id: 'blocks', name: 'Heart blocks', sub: 'First-degree to complete heart block',
    goal: 'Use the PR interval and the P:QRS relationship to sort first-degree, Wenckebach, Mobitz II, 2:1, high-grade and complete block.',
    explainers: ['avb1', 'mobitz1', 'mobitz2', 'avb21', 'avbhigh', 'avb3'],
    drills: [['#/beat/mobitz1', 'Follow a Wenckebach beat'], ['#/beat/mobitz2', 'Follow a Mobitz II beat'], ['#/beat/avb3', 'Follow complete block']],
    quiz: ['avb1', 'mobitz1', 'mobitz2', 'avb_21', 'avb_high', 'avb3'] },
  { id: 'narrow', name: 'Narrow-complex tachycardia', sub: 'Sinus tach, SVT, AF with RVR, flutter 2:1, MAT',
    goal: 'At a rate over 100 with a narrow QRS, decide regular or irregular, then find the atrial activity.',
    explainers: ['tachy', 'svt', 'afrvr', 'flutter21', 'mat'],
    drills: [['#/reentry', 'How a loop starts and how to stop it'], ['#/reentry/compare', 'Compare the four loops']],
    quiz: ['sinus_tach', 'svt', 'afib_rvr', 'aflutter_21', 'mat'] },
  { id: 'wide', name: 'Wide-complex & ventricular', sub: 'PVC patterns, VT, torsades, escape rhythms',
    goal: 'Name PVC patterns, call a wide regular tachycardia VT until proven otherwise, and tell idioventricular, AIVR and VT apart by rate.',
    explainers: ['pvc', 'bigem', 'trigem', 'couplet', 'multipvc', 'nsvt', 'vt', 'tdp', 'idio', 'aivr'],
    drills: [['#/reentry/vt', 'Watch the VT loop around a scar']],
    quiz: ['pvc', 'bigeminy', 'trigeminy', 'couplet', 'multifocal_pvc', 'nsvt', 'vt', 'torsades', 'idioventricular', 'aivr'] },
  { id: 'preex', name: 'Pre-excitation (WPW)', sub: 'Short PR, delta waves, AVRT and pre-excited AF',
    goal: 'Spot a short PR with a delta wave, follow the AVRT circuit both ways, and recognize pre-excited AF as the one AF you must not slow with AV-nodal blockers.',
    explainers: ['wpw', 'avrt', 'antiavrt', 'afwpw'],
    drills: [['#/beat/wpw', 'Follow the beat through the shortcut'], ['#/reentry/avrt', 'Watch the WPW loop, step by step']],
    quiz: ['wpw', 'nsr', 'avrt_ortho', 'svt', 'avrt_anti', 'vt', 'af_wpw', 'afib_rvr'] },
  { id: 'arrest', name: 'Arrest rhythms', sub: 'VF, pulseless VT, asystole, P-wave asystole',
    goal: 'Recognize the shockable and non-shockable arrest rhythms instantly, including fine VF.',
    explainers: ['vf', 'finevf', 'tdp', 'asys', 'pasys'],
    drills: [['#/artifacts/motion', 'Look-alike: motion that mimics VT'], ['#/artifacts/cpr', 'Look-alike: CPR compressions']],
    quiz: ['vf_coarse', 'vf_fine', 'vt', 'torsades', 'asystole', 'p_asystole'] },
  { id: 'pacing', name: 'Pacemakers', sub: 'Paced rhythms and pacemaker failure',
    goal: 'Find the spikes, say which chamber is paced, and recognize failure to capture and failure to sense.',
    explainers: ['paced', 'dualpace', 'nocapture', 'undersense'],
    drills: [['#/artifacts/spikes', 'Look-alike: spikes from another device']],
    quiz: ['paced_v', 'paced_av', 'pace_fail_capture', 'pace_fail_sense'] },
  { id: 'twelve', name: '12-lead', sub: 'Axis, bundle branch blocks, hypertrophy, STEMI',
    goal: 'Read a 12-lead in a fixed order, name the conduction pattern, and localize a STEMI by territory.',
    explainers: [],
    drills: [['#/axis', 'Axis practice'], ['#/twelve', 'Step-by-step 12-lead read'], ['#/twelve/stemi', 'STEMI territories & mimics']],
    quiz: ['lbbb', 'rbbb', 'lafb', 'bifascicular', 'lvh', 'stemi_inferior', 'stemi_anterior', 'stemi_anterolateral', 'early_repol'] },
  { id: 'special', name: 'Special cases', sub: 'Electrolytes, long QT, pre-excitation',
    goal: 'Recognize hyper- and hypokalemia, a long QT, and a WPW pattern on a resting ECG.',
    explainers: ['hyperk', 'hypok', 'longqt'],
    drills: [['#/effects', 'Drag potassium up and down'], ['#/effects/drugs', 'What four drugs do to the strip'], ['#/effects/qtc', 'Is this QT too long?'], ['#/practice/effects', 'Practice: name it, treat it']],
    quiz: ['hyperk', 'hypok', 'long_qt', 'wpw', 'nsr'] },
];

export const unitById = (id) => UNITS.find((u) => u.id === id);

// everything in a unit, in the order to do it
export function stepsOf(u) {
  const st = store.get(), x = Object.fromEntries(EXPLAINERS.map((e) => [e.id, e]));
  return [...u.explainers.map((id) => ({ k: 'watch', name: x[id]?.title || id, href: `#/learn/${id}`, done: !!st.seen?.[id], note: '20 seconds' })),
    ...(u.drills || []).map(([href, name]) => ({ k: 'do', name, href, done: !!st.seen?.[`go:${href}`], note: name.startsWith('Look-alike') || href.includes('artifacts') ? 'Artifact' : 'Hands on' })),
    { k: 'check', name: `${N_CHECK}-question check`, href: `#/path/${u.id}/check`, done: !!st.path?.[u.id]?.passed, note: `${PASS} of ${N_CHECK} passes the unit` }];
}
export function unitState(i) {
  const u = UNITS[i], s = store.get(), rec = s.path?.[u.id], steps = stepsOf(u);
  const passed = !!rec?.passed, seen = steps.filter((x) => x.done).length;
  const open = i === 0 || !!s.path?.[UNITS[i - 1].id]?.passed || passed;
  return { steps, seen, total: steps.length, share: passed ? 1 : seen / steps.length, next: steps.find((x) => !x.done), passed, open, best: rec?.best ?? null, tries: rec?.tries ?? 0 };
}
export function nextUnit() {
  for (let i = 0; i < UNITS.length; i++) if (!unitState(i).passed) return { u: UNITS[i], i, st: unitState(i) };
  return null;
}

// 10 questions spread over the unit's rhythms (each at least once where possible)
export async function buildCheck(u) {
  const keys = []; while (keys.length < N_CHECK) keys.push(...[...u.quiz].sort(() => Math.random() - 0.5));
  const qs = [];
  for (const k of keys.slice(0, N_CHECK)) {
    const q = await qIdentify(k);
    if (q) { q.item = `rx:${k}`; qs.push(q); }
  }
  return qs;
}

export function checkOptions(u, back = '#/path') {
  const build = () => buildCheck(u);
  return {
    title: `${u.name} check`, back, build,
    onFinish: (score, n) => {
      const pass = score >= Math.ceil(n * PASS / N_CHECK);
      store.pathResult(u.id, score, n, pass);
      const i = UNITS.indexOf(u), nx = UNITS[i + 1];
      return pass
        ? `<p class="lead"><b>Passed.</b> ${nx ? `${esc(nx.name)} is open.` : 'That was the last unit: the whole path is complete.'}</p>`
        : `<p class="lead">${PASS} of ${N_CHECK} passes. Rewatch the explainers for the rhythms you missed, then try again; every check uses fresh strips.</p>`;
    },
  };
}

const ring = (share, inner) => `<svg class="pr" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19.5"/><circle class="v" cx="22" cy="22" r="19.5" pathLength="100" stroke-dasharray="${Math.round(share * 100)} 100"/></svg><b>${inner}</b>`;
const face = (st, i) => (st.passed ? '\u2713' : i + 1);
// the whole path as one row of stops, for the home page
export function roadHTML() {
  const nx = nextUnit();
  return `<ol class="road">${UNITS.map((u, i) => { const st = unitState(i), cur = nx?.i === i; return `<li class="${st.passed ? 'done' : cur ? 'cur' : 'later'}"><a href="#/path/${u.id}"${cur ? ' aria-current="step"' : ''}><span class="stop">${ring(st.share, face(st, i))}</span><strong>${esc(u.name)}</strong></a></li>`; }).join('')}</ol>`;
}
const ICON = { watch: '<path d="M9 7l8 5-8 5z"/>', do: '<path d="M4 13h4l2-6 3 11 2.5-7H20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>', check: '<path d="M6 12.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>' };

// A strip under the header while a unit's step is open: where you are, and what comes next.
export function stepBar(hash) {
  let bar = document.getElementById('stepbar'), at = null; try { at = JSON.parse(sessionStorage.getItem('ekg-unit')); } catch (e) { /* private mode */ }
  const u = at && unitById(at.u), steps = u && stepsOf(u), i = steps ? steps.findIndex((x) => hash.split('?')[0] === x.href) : -1;
  if (i < 0) { bar?.remove(); return; }
  if (!bar) { bar = document.createElement('nav'); bar.id = 'stepbar'; bar.setAttribute('aria-label', 'Learning path step'); document.querySelector('header.top').after(bar); }
  const nx = steps[i + 1];
  bar.innerHTML = `<div><a href="#/path/${u.id}">\u2039 ${esc(u.name)}</a><span class="sb-dots" aria-hidden="true">${steps.map((x, j) => `<i class="${j === i ? 'cur' : x.done ? 'done' : ''}"></i>`).join('')}</span><span class="sb-n">Step ${i + 1} of ${steps.length}</span><span class="sp"></span>${nx ? `<a class="btn primary" href="${nx.href}">Next: ${esc(nx.name)} \u203a</a>` : ''}</div>`;
}
export const inUnit = (id) => { try { sessionStorage.setItem('ekg-unit', JSON.stringify({ u: id })); } catch (e) { /* private mode */ } };

export class PathPage {
  constructor(main, uid) {
    const nx = nextUnit(), sel = Math.max(0, unitById(uid) ? UNITS.indexOf(unitById(uid)) : nx ? nx.i : 0), done = UNITS.filter((_, i) => unitState(i).passed).length;
    main.innerHTML = `
      <section class="path-page">
        <div class="path-top"><div><h1>Learning path</h1><p class="muted">Ten units, from the P wave to the 12-lead. Watch, try it, then take a short check. Know it already? Take any check to skip ahead.</p></div><div class="path-count"><b>${done}</b> of ${UNITS.length} units passed</div></div>
        <div class="path-two">
          <ol class="path-road">${UNITS.map((u, i) => { const st = unitState(i); return `<li class="${st.passed ? 'done' : nx?.i === i ? 'cur' : 'later'}${i === sel ? ' sel' : ''}"><a href="#/path/${u.id}"${i === sel ? ' aria-current="true"' : ''}><span class="stop">${ring(st.share, face(st, i))}</span><span><strong>${esc(u.name)}</strong><small>${esc(u.sub)}</small></span></a></li>`; }).join('')}</ol>
          <div class="panel path-unit" id="unit"></div>
        </div>
      </section>`;
    const u = UNITS[sel], st = unitState(sel), box = main.querySelector('#unit'), n = st.next;
    box.innerHTML = `<div class="pu-top"><div><p class="eyebrow">Unit ${sel + 1}${st.passed ? ' \u00b7 Passed' : ''}</p><h2>${esc(u.name)}</h2><p>${esc(u.goal)}</p></div>
        ${n && !st.passed ? `<a class="btn primary big" href="${n.href}" data-step>${st.seen ? 'Continue' : 'Start'}</a>` : `<a class="btn big" href="#/path/${u.id}/check" data-step>Retake the check</a>`}</div>
      <ol class="pu-steps">${st.steps.map((x) => `<li class="${x.done ? 'done' : x === n ? 'next' : ''} ${x.k}"><a href="${x.href}" data-step><span class="pu-ic"><svg viewBox="0 0 24 24" aria-hidden="true">${x.done ? ICON.check : ICON[x.k]}</svg></span><strong>${esc(x.name)}</strong><small>${x.done && x.k !== 'check' ? 'Done' : x.k === 'check' && st.best != null ? `Best ${Math.round(st.best * 100)}%, ${st.tries} tr${st.tries === 1 ? 'y' : 'ies'}` : x.note}</small></a></li>`).join('')}</ol>
      <p class="small muted">In the check: ${[...new Set(u.quiz.map(nameOf))].map(esc).join(', ')}. Real recordings are mixed in.</p>`;
    box.querySelectorAll('[data-step]').forEach((a) => a.addEventListener('click', () => inUnit(u.id)));
    if (uid && innerWidth < 900) requestAnimationFrame(() => box.scrollIntoView({ block: 'start' }));
  }
}
