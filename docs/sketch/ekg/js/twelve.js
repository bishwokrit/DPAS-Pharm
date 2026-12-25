// Systematic 12-lead trainer on real PTB-XL ECGs: rate -> rhythm -> axis -> PR -> QRS -> QTc ->
// hypertrophy -> ST segments, graded one step at a time.
// Every answer key comes from the record's labels: the GE 12SL measurements (PTB-XL+), the
// cardiologist's SCP statements (PTB-XL) and the teaching category the record was chosen for.
// Where a value sits on a boundary, either neighbouring answer is accepted and the feedback says so.
import { realIndex, realSource } from './sources.js';
import { REAL_CATS, TWELVE_FEATURES } from './content.js';
import { fitCanvas, draw12 } from './trace.js';
import { axisCat, CAT_NAME } from './axis.js';
import * as store from './store.js';

export const ageText = (m) => (m.age >= 90 ? 'over 89' : m.age != null ? `${m.age}` : '');
const sexText = (m) => ({ M: 'man', F: 'woman' }[m.sex] || '');
const sign = (a) => `${a > 0 ? '+' : ''}${Math.round(a)}°`;
const near = (x, edges, tol) => edges.some((e) => Math.abs(x - e) <= tol);
const has = (m, code, min = 0) => m.scp && code in m.scp && (m.scp[code] >= min || m.scp[code] === 0);

// ---- answer keys --------------------------------------------------------------------------
function rhythmKey(m) {
  const s = m.scp || {};
  if ('AFIB' in s) return 'af';
  if ('AFLT' in s) return 'flutter';
  if ('PACE' in s) return 'paced';
  if ('3AVB' in s) return 'chb';
  if ('PSVT' in s || 'SVTAC' in s) return 'svt';
  if ('PVC' in s || 'BIGU' in s) return 'sinus_pvc';
  return 'sinus';
}
const RHYTHM = {
  sinus: 'Sinus rhythm', sinus_pvc: 'Sinus rhythm with PVCs', af: 'Atrial fibrillation', flutter: 'Atrial flutter',
  paced: 'Ventricular paced rhythm', chb: 'Complete (third-degree) AV block', svt: 'Supraventricular tachycardia (SVT)',
};
const RHYTHM_WHY = {
  sinus: 'A P wave before every QRS, upright in II and inverted in aVR, with a constant PR: the sinus node is in charge.',
  sinus_pvc: 'Sinus P waves drive most beats, but some QRS complexes come early, are wide and bizarre and have no P wave before them: premature ventricular complexes.',
  af: 'Irregularly irregular R–R intervals and no organized P waves (just a wavy or flat baseline): atrial fibrillation.',
  flutter: 'Regular "sawtooth" flutter waves, best seen in II, III, aVF and V1, at about 300/min, with the ventricles following at a ratio (2:1, 4:1...).',
  paced: 'A pacing spike before each wide QRS (LBBB-like from the RV apex). The spikes can be tiny on a filtered 12-lead, so look closely.',
  chb: 'P waves march through at their own rate and the QRS complexes at a slower, regular escape rate: no relationship between them (AV dissociation).',
  svt: 'Regular, narrow and fast (usually 150–220) with no visible P waves before the QRS: a re-entry rhythm such as AVNRT.',
};

export const STEPS = [
  { id: 'rate', name: 'Rate', q: 'What is the ventricular rate?',
    opts: () => [['brady', 'Under 60 (bradycardia)'], ['normal', '60–100'], ['tachy', 'Over 100 (tachycardia)']],
    key(m) { const hr = m.measured.hr; const k = hr < 60 ? 'brady' : hr > 100 ? 'tachy' : 'normal';
      const ok = [k]; if (near(hr, [60, 100], 3)) ok.push(hr < 80 ? (k === 'brady' ? 'normal' : 'brady') : (k === 'tachy' ? 'normal' : 'tachy'));
      return { k, ok }; },
    why(m, s) { const n = s.beats.filter((t) => t < 10).length;
      return `The 12SL program measured <b>${m.measured.hr}/min</b>. Quick check: there are ${n} QRS complexes on the 10-second rhythm strip, and ${n} × 6 = ${n * 6}/min. (Or, if regular: 300 ÷ the number of big boxes between two R waves.)`; } },
  { id: 'rhythm', name: 'Rhythm', q: 'What is the rhythm?',
    opts(m) { const k = rhythmKey(m); const pool = Object.keys(RHYTHM).filter((x) => x !== k).sort(() => Math.random() - 0.5).slice(0, 3); return [k, ...pool].sort(() => Math.random() - 0.5).map((x) => [x, RHYTHM[x]]); },
    key(m) { const k = rhythmKey(m); return { k, ok: [k] }; },
    why(m) { const k = rhythmKey(m); let t = RHYTHM_WHY[k]; if (has(m, 'PAC')) t += ' The cardiologist also noted premature atrial complexes (PACs).'; if (has(m, 'SBRAD')) t += ' At under 60/min this is sinus bradycardia.'; if (has(m, 'STACH')) t += ' Over 100/min: sinus tachycardia.'; return t; } },
  { id: 'axis', name: 'Axis', q: 'What is the QRS axis? (Lead I, aVF, then II if needed.)',
    opts: () => [['normal', 'Normal'], ['lad', 'Left axis deviation'], ['rad', 'Right axis deviation'], ['extreme', 'Extreme axis']],
    key(m) { const a = m.measured.axis, k = axisCat(a), ok = [k]; if (near(((a + 540) % 360) - 180, [-30, 90, -90, 180, -180], 10)) ok.push(axisCat(a + 10), axisCat(a - 10)); return { k, ok }; },
    why(m) { const a = ((m.measured.axis + 540) % 360) - 180, k = axisCat(a);
      const extra = { lad: has(m, 'LAFB') ? ' The cardiologist coded left anterior fascicular block, the commonest cause.' : (has(m, 'IMI') || has(m, 'ILMI')) ? ' An inferior infarct can do this by removing the inferior forces.' : has(m, 'CLBBB') ? ' LBBB often comes with some left axis shift.' : has(m, 'PACE') ? ' RV apical pacing spreads upward from the apex, giving a superior (left) axis.' : '',
        extreme: has(m, 'PACE') ? ' Pacing from the RV apex can push the axis this far.' : '', rad: '', normal: '' }[k];
      return `Measured axis <b>${sign(a)}</b>: ${CAT_NAME[k]}.${extra}`; } },
  { id: 'pr', name: 'PR', q: 'What about the PR interval?',
    opts: () => [['short', 'Short (under 120 ms)'], ['normal', 'Normal (120–200 ms)'], ['long', 'Long (over 200 ms)'], ['none', 'No consistent PR (no P waves, or P and QRS not linked)']],
    key(m) { const pr = m.measured.pr; if (pr == null || ['af', 'flutter', 'paced', 'chb', 'svt'].includes(rhythmKey(m))) return { k: 'none', ok: ['none'] };
      const k = pr < 120 ? 'short' : pr > 200 ? 'long' : 'normal', ok = [k]; if (near(pr, [120], 10)) ok.push(k === 'short' ? 'normal' : 'short'); if (near(pr, [200], 10)) ok.push(k === 'long' ? 'normal' : 'long'); return { k, ok }; },
    why(m) { const pr = m.measured.pr, rk = rhythmKey(m);
      if (pr == null || ['af', 'flutter', 'paced', 'chb', 'svt'].includes(rk)) return { af: 'No P waves in AF, so there is no PR interval.', flutter: 'Flutter waves are not P waves, and the conduction ratio decides which one "conducts", so a PR is not reported.', paced: 'The ventricles are paced; there is no conducted PR to measure.', chb: 'P waves and QRS complexes are dissociated, so the "PR" changes every beat: that is the point.', svt: 'No visible P waves before the QRS (in AVNRT the P is hidden in or just after the QRS).' }[rk] || 'No PR was reported.';
      let t = `Measured PR <b>${pr} ms</b> (normal 120–200).`;
      if (pr > 200) t += ' Over 200 ms with every P conducted = first-degree AV block.';
      if (has(m, 'WPW')) t += ' With a slurred QRS upstroke (delta wave) and a wide QRS this is pre-excitation (WPW): the accessory pathway bypasses the AV node delay.';
      else if (pr < 120) t += ' A short PR: think pre-excitation (look for a delta wave) or a low atrial/junctional rhythm.';
      return t; } },
  { id: 'qrs', name: 'QRS', q: 'How wide is the QRS?',
    opts: () => [['narrow', 'Narrow (under 110 ms)'], ['mid', '110–119 ms (incomplete block / non-specific delay)'], ['wide', 'Wide (120 ms or more)']],
    key(m) { const q = m.measured.qrs, k = q < 110 ? 'narrow' : q < 120 ? 'mid' : 'wide', ok = [k]; if (near(q, [110], 6)) ok.push(k === 'narrow' ? 'mid' : 'narrow'); if (near(q, [120], 6)) ok.push(k === 'wide' ? 'mid' : 'wide'); return { k, ok }; },
    why(m) { const q = m.measured.qrs; let t = `Measured QRS <b>${q} ms</b>.`;
      if (q >= 120) t += has(m, 'CLBBB') ? ' Wide with a broad, notched R in I, aVL, V5–V6 and a deep S in V1: left bundle branch block.' : has(m, 'CRBBB') ? ' Wide with rSR′ in V1 and a broad, slurred S in I and V6: right bundle branch block.' : has(m, 'PACE') ? ' Paced from the RV, so the ventricles depolarize cell-to-cell: wide.' : has(m, 'WPW') ? ' Wide because the delta wave (early activation through the accessory pathway) is part of the QRS.' : has(m, '3AVB') ? ' A wide escape rhythm: the escape focus is below the His bundle (or there is a bundle branch block).' : ' Wide: look at V1 and V6 to decide RBBB-like or LBBB-like.';
      return t; } },
  { id: 'qtc', name: 'QTc', q: 'Is the QTc prolonged?',
    opts: () => [['normal', 'Normal'], ['long', 'Prolonged'], ['very', 'Markedly prolonged (over 500 ms)']],
    key(m) { const q = m.measured.qtc, lim = m.sex === 'F' ? 460 : 450; const k = q > 500 ? 'very' : q >= lim ? 'long' : 'normal', ok = [k];
      if (near(q, [lim], 10)) ok.push(k === 'normal' ? 'long' : 'normal'); if (near(q, [500], 10)) ok.push(k === 'very' ? 'long' : 'very'); return { k, ok }; },
    why(m) { const q = m.measured.qtc, lim = m.sex === 'F' ? 460 : 450;
      let t = `QTc reported by the 12SL program: <b>${q} ms</b> (QT ${m.measured.qt} ms at ${m.measured.hr}/min). Prolonged is ≥${lim} ms for a ${m.sex === 'F' ? 'woman' : 'man'}; over 500 ms carries a real risk of torsades.`;
      if (m.measured.qrs >= 120) t += ' Caution: with a wide QRS, part of the QT is slow depolarization, so the QTc overstates the repolarization problem (use JT interval or a correction).';
      if (m.measured.hr > 100 || m.measured.hr < 55) t += ' At this heart rate, rate corrections become less reliable (Bazett over-corrects at fast rates).';
      return t; } },
  { id: 'lvh', name: 'Hypertrophy', q: 'Is there left ventricular hypertrophy?',
    opts: () => [['no', 'No LVH'], ['yes', 'LVH'], ['na', 'Voltage criteria not valid here (LBBB, paced, WPW)']],
    key(m) {
      const invalid = has(m, 'CLBBB') || has(m, 'PACE') || has(m, 'WPW');
      const lvh = m.scp?.LVH ?? null, v = volt(m);
      if (invalid) return { k: 'na', ok: lvh != null && lvh >= 50 ? ['na', 'yes'] : ['na'] };
      if (lvh != null && lvh >= 50) return { k: 'yes', ok: ['yes'] };
      if (lvh != null || v.met) return { k: lvh != null ? 'yes' : 'no', ok: ['yes', 'no'] }; // possible LVH / voltage only
      return { k: 'no', ok: ['no'] }; },
    why(m) { const v = volt(m), lvh = m.scp?.LVH;
      let t = `Sokolow–Lyon: S in V1 + R in V5 or V6 = <b>${v.sok.toFixed(1)} mV</b> (LVH ≥ 3.5 mV). Cornell: R in aVL + S in V3 = <b>${v.corn.toFixed(1)} mV</b> (LVH > ${m.sex === 'F' ? '2.0' : '2.8'} mV for a ${m.sex === 'F' ? 'woman' : 'man'}). Amplitudes from the 12SL program.`;
      if (has(m, 'CLBBB') || has(m, 'PACE') || has(m, 'WPW')) t += ' But with LBBB, pacing or pre-excitation the QRS voltages are abnormal for other reasons, so the usual criteria do not apply.';
      else if (lvh >= 50) t += ' The cardiologist coded LVH. Supporting signs: a "strain" pattern (down-sloping ST depression with T inversion in V5–V6, I, aVL) and left atrial enlargement.';
      else if (lvh != null) t += ` The cardiologist coded LVH as only possible (${lvh}% likely), so either answer is accepted.`;
      else if (v.met) t += ' Voltage criteria are met, but the cardiologist did not code LVH: voltage alone is non-specific, especially in young or thin people. Either answer is accepted.';
      else t += ' Neither criterion is met and the cardiologist did not code LVH.';
      return t; } },
  { id: 'st', name: 'ST segments', q: 'Is there a STEMI pattern?',
    opts: () => [['none', 'No STEMI pattern'], ['inferior', 'Inferior (II, III, aVF)'], ['anterior', 'Anterior (V1–V4)'], ['lateral', 'Lateral (I, aVL, V5–V6)']],
    key(m) { if (m.category === 'stemi_inferior') return { k: 'inferior', ok: ['inferior'] };
      if (m.category === 'stemi_anterior') return { k: 'anterior', ok: ['anterior', ...(has(m, 'ILMI') || has(m, 'IMI') ? ['inferior'] : []), ...(has(m, 'ALMI') ? ['lateral'] : [])] };
      if (m.category === 'stemi_anterolateral') return { k: 'anterior', ok: ['anterior', 'lateral'] };
      if (m.category === 'stemi_inferolateral') return { k: 'inferior', ok: ['inferior', 'lateral'] };
      return { k: 'none', ok: ['none'] }; },
    why(m) { const up = Object.entries(m.st || {}).filter(([, v]) => v >= 0.1).map(([l, v]) => `${l} +${v.toFixed(2)}`), dn = Object.entries(m.st || {}).filter(([, v]) => v <= -0.1).map(([l, v]) => `${l} ${v.toFixed(2)}`);
      let t = `ST level by lead (12SL, mV): elevated ${up.length ? up.join(', ') : 'none ≥ 0.1'}; depressed ${dn.length ? dn.join(', ') : 'none ≤ −0.1'}.`;
      if (m.category === 'stemi_inferior') t += ' ST elevation in contiguous inferior leads with reciprocal depression in aVL (and often I): inferior STEMI, usually the RCA. Check V4R for RV involvement before giving nitrates.';
      else if (m.category === 'stemi_anterior') t += ' ST elevation across V1–V4: anterior STEMI, the LAD.' + (has(m, 'ILMI') || has(m, 'IMI') ? ' Inferior involvement as well suggests a "wraparound" LAD that supplies the apex and inferior wall.' : '');
      else if (m.category === 'stemi_anterolateral') t += ' ST elevation across the anterior leads AND the lateral leads (I, aVL, V5–V6) with reciprocal depression in III: a large anterolateral infarct, usually the proximal LAD. Both "anterior" and "lateral" are accepted.';
      else if (m.category === 'stemi_inferolateral') t += ' ST elevation in the inferior leads plus V5–V6: inferolateral (a dominant RCA or the circumflex). Q waves and T inversion show it is already evolving. Both "inferior" and "lateral" are accepted.';
      else if (m.category === 'early_repol') t += ' The ST elevation here is mild and concave, with tall T waves, no reciprocal depression and no Q waves, in a young person: early repolarization, a normal variant (the cardiologist\'s verdict). When in doubt clinically: serial ECGs and troponin.';
      else if (has(m, 'CLBBB') || has(m, 'PACE')) t += ' With LBBB or pacing, ST elevation opposite to the main QRS direction is expected ("appropriate discordance"). Use the Sgarbossa criteria to look for an infarct.';
      else t += ' Neither the cardiologist nor the 12SL program called an acute STEMI here.' + (has(m, 'ISC_') || has(m, 'ISCAL') || has(m, 'STD_') || has(m, 'NST_') ? ' The cardiologist did note ST/T changes (ischemic or non-specific), which matter clinically but are not a STEMI pattern.' : '');
      return t; } },
];
function volt(m) {
  const a = m.amp || {}, R = (l) => Math.abs(a[l]?.[0] || 0), S = (l) => Math.abs(a[l]?.[1] || 0);
  const sok = S('V1') + Math.max(R('V5'), R('V6')), corn = R('aVL') + S('V3');
  return { sok, corn, met: sok >= 3.5 || corn > (m.sex === 'F' ? 2.0 : 2.8) };
}

// ---------------------------------------------------------------- page
export class TwelvePage {
  constructor(main) {
    this.main = main;
    main.innerHTML = `
      <section class="twelve-page">
        <div class="subtabs"><a class="chip on" href="#/twelve">Step-by-step read</a><a class="chip" href="#/twelve/stemi">STEMI territories &amp; mimics</a></div>
        <div class="page-head">
          <p class="eyebrow">12-lead trainer</p>
          <h1>Read a real 12-lead, one step at a time</h1>
          <p class="lead">The same order every time: rate, rhythm, axis, intervals, hypertrophy, then the ST segments. Each step is graded on its own, so you see exactly where your read goes wrong. All ECGs are real (PTB-XL); answers come from the 12SL measurements and the cardiologist's labels.</p>
        </div>
        <div class="ecg-paper panel"><canvas id="ecg"></canvas><p class="small muted" id="ecgmeta"></p></div>
        <div class="tw-grid">
          <ol class="tw-steps panel" id="steps"></ol>
          <div class="panel tw-q">
            <p class="eyebrow" id="qstep"></p>
            <h2 id="qtext"></h2>
            <div class="opts" id="qopts"></div>
            <div class="feedback" id="qfb" aria-live="polite" hidden></div>
            <div class="after"><span class="muted small" id="qscore"></span><span class="sp"></span><button class="btn primary" id="qnext" hidden>Next step ›</button></div>
          </div>
        </div>
      </section>`;
    this.$ = (s) => main.querySelector(s);
    this.$('#qnext').onclick = () => this.advance();
    this.onResize = () => this.drawECG(); window.addEventListener('resize', this.onResize);
    this.newECG();
  }
  stop() { this.dead = true; window.removeEventListener('resize', this.onResize); }
  async newECG() {
    const idx = await realIndex();
    const recs = idx.records.filter((r) => r.leadset === '12' && r.scp && r.measured?.hr);
    const seen = new Set(store.get().attempts.filter((a) => a.qtype === 'twelve-step').slice(-120).map((a) => a.rec));
    const fresh = recs.filter((r) => !seen.has(r.id));
    const pool = fresh.length ? fresh : recs;
    this.meta = pool[Math.floor(Math.random() * pool.length)];
    this.src = await realSource(this.meta.id);
    if (this.dead) return;
    this.step = 0; this.results = [];
    this.$('#ecgmeta').textContent = `PTB-XL record ${this.meta.record.replace('PTB-XL ', '')} · ${[ageText(this.meta), sexText(this.meta)].filter(Boolean).join('-year-old ')} · 25 mm/s, 10 mm/mV · Wagner et al., PTB-XL (CC BY 4.0); measurements: GE 12SL via PTB-XL+.`;
    this.drawECG(); this.ask();
  }
  drawECG() {
    if (!this.src) return;
    const cv = this.$('#ecg'); const w = cv.getBoundingClientRect().width;
    cv.style.height = `${Math.round((w - 8) / 10.2 / 25 * 25 * 4)}px`;
    const { ctx, w: W } = fitCanvas(cv);
    draw12(ctx, W, this.src.leads, this.src.fs);
  }
  renderSteps() {
    this.$('#steps').innerHTML = STEPS.map((s, i) => {
      const r = this.results[i];
      const cls = r ? (r.ok ? 'ok' : 'bad') : i === this.step ? 'cur' : '';
      return `<li class="${cls}"><span class="n">${r ? (r.ok ? '\u2713' : '\u2717') : i + 1}</span>${s.name}</li>`;
    }).join('') + `<li class="${this.step >= STEPS.length ? 'cur' : ''}"><span class="n">\u2605</span>Full read</li>`;
  }
  ask() {
    this.renderSteps();
    const s = STEPS[this.step], m = this.meta;
    this.$('#qstep').textContent = `Step ${this.step + 1} of ${STEPS.length}: ${s.name}`;
    this.$('#qtext').textContent = s.q;
    this.opts = s.opts(m);
    this.$('#qopts').innerHTML = this.opts.map(([k, label], i) => `<button class="opt" data-k="${k}"><span class="kbd">${['1', '2', 'Space', '4'][i]}</span>${label}</button>`).join('');
    this.$('#qopts').querySelectorAll('.opt').forEach((b) => b.onclick = () => this.answer(b.dataset.k));
    this.$('#qfb').hidden = true; this.$('#qnext').hidden = true; this.done = false;
    this.t0 = performance.now();
  }
  answer(k) {
    if (this.done) return; this.done = true;
    const s = STEPS[this.step], m = this.meta, key = s.key(m), ok = key.ok.includes(k);
    this.results[this.step] = { ok, picked: k };
    store.record({ qtype: 'twelve-step', item: `tw:${s.id}`, correct: ok, picked: k, answer: key.k, ms: Math.round(performance.now() - this.t0), source: 'real', rec: m.id });
    this.$('#qopts').querySelectorAll('.opt').forEach((b) => { b.disabled = true; if (key.ok.includes(b.dataset.k)) b.classList.add('right'); else if (b.dataset.k === k) b.classList.add('wrong'); });
    const label = (x) => this.opts.find((o) => o[0] === x)?.[1] || x;
    this.$('#qfb').className = `feedback${ok ? ' ok' : ''}`;
    this.$('#qfb').innerHTML = `<p><b>${ok ? 'Correct.' : `Not quite: ${label(key.k)}.`}</b>${key.ok.length > 1 && !ok ? '' : key.ok.length > 1 ? ' (This one sits on a boundary, so either neighbouring answer counts.)' : ''}</p><p>${s.why(m, this.src)}</p>`;
    this.$('#qfb').hidden = false;
    this.$('#qnext').textContent = this.step + 1 < STEPS.length ? 'Next step ›' : 'See the full read ›';
    this.$('#qnext').hidden = false;
    this.renderSteps();
  }
  advance() {
    if (this.step >= STEPS.length) return this.newECG();
    this.step++;
    if (this.step < STEPS.length) return this.ask();
    this.summary();
  }
  summary() {
    this.renderSteps();
    const m = this.meta, right = this.results.filter((r) => r.ok).length;
    const cat = REAL_CATS[m.category]?.name || m.category;
    realIndex().then((ix) => {
      const d = ix.scp_desc || {};
      const labels = Object.entries(m.scp || {}).map(([c, v]) => `${d[c] || c}${v && v < 100 ? ` (${v}% likely)` : ''}`);
      const ms = m.measured, a = ((ms.axis + 540) % 360) - 180;
      this.$('#qstep').textContent = `Done: ${right} of ${STEPS.length} steps right`;
      this.$('#qtext').textContent = cat;
      this.$('#qopts').innerHTML = '';
      this.$('#qfb').className = 'feedback ok';
      this.$('#qfb').innerHTML = `<p><b>A complete read:</b> ${RHYTHM[rhythmKey(m)]} at ${ms.hr}/min. Axis ${sign(a)} (${axisCat(a) === 'normal' ? 'normal' : CAT_NAME[axisCat(a)].split(' (')[0].toLowerCase()}). PR ${ms.pr ?? '—'} ms, QRS ${ms.qrs} ms, QTc ${ms.qtc} ms.</p>
        ${m.note ? `<p>${m.note}</p>` : ''}
        ${TWELVE_FEATURES[m.category] ? `<p><b>What makes it ${cat.toLowerCase()}:</b></p><ul>${TWELVE_FEATURES[m.category].map((f) => `<li>${f}</li>`).join('')}</ul>` : ''}
        <p><b>Cardiologist's statements:</b> ${labels.join('; ')}.</p>
        <p class="small muted">Rhythm statements in PTB-XL carry no likelihood; diagnostic ones do (100% = certain).</p>`;
      this.$('#qfb').hidden = false;
      this.$('#qnext').textContent = 'Next ECG ›'; this.$('#qnext').hidden = false;
      this.$('#qscore').textContent = '';
    });
  }
  key(e) {
    if (e.target.matches('input, select, textarea')) return;
    const k = { 1: 0, 2: 1, ' ': 2, 3: 2, 4: 3 }[e.key];
    if (!this.done && k != null && this.opts?.[k] && this.step < STEPS.length) { e.preventDefault(); this.answer(this.opts[k][0]); }
    else if ((this.done || this.step >= STEPS.length) && (k != null || e.key === 'Enter' || e.key === 'n' || e.key === 'ArrowRight')) { e.preventDefault(); this.advance(); }
  }
}
