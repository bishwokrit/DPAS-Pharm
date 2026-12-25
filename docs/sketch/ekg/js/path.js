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
    drills: [['#/calipers', 'Caliper practice'], ['#/axis', 'Leads & axis']],
    quiz: ['nsr', 'sinus_brady', 'sinus_tach', 'sinus_arrhythmia'] },
  { id: 'atrial', name: 'Atrial & junctional', sub: 'Early beats, pauses, AF, flutter, junctional rhythms',
    goal: 'Spot a PAC and a pause, recognize AF and flutter at normal rates, and know a junctional rhythm by its P waves.',
    explainers: ['pac', 'pause', 'wap', 'mat', 'afib', 'flutter', 'junct', 'ajr'],
    quiz: ['pac', 'sinus_arrest', 'wap', 'mat', 'afib', 'aflutter_41', 'aflutter_var', 'junctional', 'accel_junctional'] },
  { id: 'blocks', name: 'Heart blocks', sub: 'First-degree to complete heart block',
    goal: 'Use the PR interval and the P:QRS relationship to sort first-degree, Wenckebach, Mobitz II, 2:1, high-grade and complete block.',
    explainers: ['avb1', 'mobitz1', 'mobitz2', 'avb21', 'avbhigh', 'avb3'],
    quiz: ['avb1', 'mobitz1', 'mobitz2', 'avb_21', 'avb_high', 'avb3'] },
  { id: 'narrow', name: 'Narrow-complex tachycardia', sub: 'Sinus tach, SVT, AF with RVR, flutter 2:1, MAT',
    goal: 'At a rate over 100 with a narrow QRS, decide regular or irregular, then find the atrial activity.',
    explainers: ['tachy', 'svt', 'afrvr', 'flutter21', 'mat'],
    quiz: ['sinus_tach', 'svt', 'afib_rvr', 'aflutter_21', 'mat'] },
  { id: 'wide', name: 'Wide-complex & ventricular', sub: 'PVC patterns, VT, torsades, escape rhythms',
    goal: 'Name PVC patterns, call a wide regular tachycardia VT until proven otherwise, and tell idioventricular, AIVR and VT apart by rate.',
    explainers: ['pvc', 'bigem', 'trigem', 'couplet', 'multipvc', 'nsvt', 'vt', 'tdp', 'idio', 'aivr'],
    quiz: ['pvc', 'bigeminy', 'trigeminy', 'couplet', 'multifocal_pvc', 'nsvt', 'vt', 'torsades', 'idioventricular', 'aivr'] },
  { id: 'preex', name: 'Pre-excitation (WPW)', sub: 'Short PR, delta waves, AVRT and pre-excited AF',
    goal: 'Spot a short PR with a delta wave, follow the AVRT circuit both ways, and recognize pre-excited AF as the one AF you must not slow with AV-nodal blockers.',
    explainers: ['wpw', 'avrt', 'antiavrt', 'afwpw'],
    quiz: ['wpw', 'nsr', 'avrt_ortho', 'svt', 'avrt_anti', 'vt', 'af_wpw', 'afib_rvr'] },
  { id: 'arrest', name: 'Arrest rhythms', sub: 'VF, pulseless VT, asystole, P-wave asystole',
    goal: 'Recognize the shockable and non-shockable arrest rhythms instantly, including fine VF.',
    explainers: ['vf', 'finevf', 'tdp', 'asys', 'pasys'],
    quiz: ['vf_coarse', 'vf_fine', 'vt', 'torsades', 'asystole', 'p_asystole'] },
  { id: 'pacing', name: 'Pacemakers', sub: 'Paced rhythms and pacemaker failure',
    goal: 'Find the spikes, say which chamber is paced, and recognize failure to capture and failure to sense.',
    explainers: ['paced', 'dualpace', 'nocapture', 'undersense'],
    quiz: ['paced_v', 'paced_av', 'pace_fail_capture', 'pace_fail_sense'] },
  { id: 'twelve', name: '12-lead', sub: 'Axis, bundle branch blocks, hypertrophy, STEMI',
    goal: 'Read a 12-lead in a fixed order, name the conduction pattern, and localize a STEMI by territory.',
    explainers: [],
    drills: [['#/axis', 'Axis practice'], ['#/twelve', 'Step-by-step 12-lead read'], ['#/twelve/stemi', 'STEMI territories & mimics']],
    quiz: ['lbbb', 'rbbb', 'lafb', 'bifascicular', 'lvh', 'stemi_inferior', 'stemi_anterior', 'stemi_anterolateral', 'early_repol'] },
  { id: 'special', name: 'Special cases', sub: 'Electrolytes, long QT, pre-excitation',
    goal: 'Recognize hyper- and hypokalemia, a long QT, and a WPW pattern on a resting ECG.',
    explainers: ['hyperk', 'hypok', 'longqt'],
    quiz: ['hyperk', 'hypok', 'long_qt', 'wpw', 'nsr'] },
];

export const unitById = (id) => UNITS.find((u) => u.id === id);

export function unitState(i) {
  const u = UNITS[i], s = store.get(), rec = s.path?.[u.id];
  const seen = u.explainers.filter((x) => s.seen?.[x]).length;
  const passed = !!rec?.passed;
  const open = i === 0 || !!s.path?.[UNITS[i - 1].id]?.passed || passed;
  return { seen, total: u.explainers.length, passed, open, best: rec?.best ?? null, tries: rec?.tries ?? 0 };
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

export class PathPage {
  constructor(main) {
    const xs = Object.fromEntries(EXPLAINERS.map((x) => [x.id, x]));
    const nx = nextUnit();
    main.innerHTML = `
      <section class="path-page">
        <div class="page-head">
          <p class="eyebrow">Learning path</p>
          <h1>From the P wave to the 12-lead, in order</h1>
          <p class="lead">Each unit: watch its explainers, practice, then take a 10-question check on fresh strips (real recordings mixed in). ${PASS} of ${N_CHECK} opens the next unit. Already confident? Take any check to test out of it.</p>
          ${nx ? `<p><a class="btn primary" href="#/path/${nx.u.id}">Continue: ${esc(nx.u.name)}</a></p>` : '<p><b>All units passed.</b> Keep it fresh with the Daily 10.</p>'}
        </div>
        <ol class="path-list">
          ${UNITS.map((u, i) => {
            const st = unitState(i);
            const status = st.passed ? '<span class="pill ok">Passed</span>' : st.open ? '<span class="pill">Open</span>' : '<span class="pill lock">Locked</span>';
            const pct = st.total ? Math.round(100 * st.seen / st.total) : (st.passed ? 100 : 0);
            return `<li class="panel path-unit ${st.passed ? 'done' : st.open ? 'open' : 'locked'}" id="u-${u.id}">
              <div class="pu-head"><span class="pu-n">${i + 1}</span><div><h2>${esc(u.name)}</h2><p class="muted">${esc(u.sub)}</p></div><span class="sp"></span>${status}</div>
              <p>${esc(u.goal)}</p>
              ${u.explainers.length ? `<p class="small muted">Explainers watched: ${st.seen} of ${st.total}</p><div class="pu-bar"><i style="width:${pct}%"></i></div>
              <div class="pu-chips">${u.explainers.map((x) => `<a class="chip${store.get().seen?.[x] ? ' on' : ''}" href="#/learn/${x}">${store.get().seen?.[x] ? '✓ ' : ''}${esc(xs[x]?.title || x)}</a>`).join('')}</div>` : ''}
              ${u.drills ? `<div class="pu-chips">${u.drills.map(([h, l]) => `<a class="chip" href="${h}">${esc(l)} ›</a>`).join('')}</div>` : ''}
              <div class="pu-foot"><span class="small muted">${st.best != null ? `Best check: ${Math.round(st.best * 100)}% · ${st.tries} tr${st.tries === 1 ? 'y' : 'ies'}` : `Rhythms in the check: ${u.quiz.map(nameOf).join(', ')}`}</span><span class="sp"></span>
              <a class="btn ${st.open && !st.passed ? 'primary' : ''}" href="#/path/${u.id}/check">${st.passed ? 'Retake the check' : st.open ? 'Take the check' : 'Test out'}</a></div>
            </li>`;
          }).join('')}
        </ol>
      </section>`;
  }
}
