// ACLS-style case runs: the monitor shows the patient's rhythm and vitals, you pick the next
// action, and the case responds. Doses and energies follow the AHA adult algorithms (2025
// guidelines). Study aid only: follow local protocols.
import { simSource } from './sources.js';
import { Monitor } from './monitor.js';
import * as store from './store.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const B = 'best', OK = 'ok', X = 'bad';

// Each node: rhythm, vitals, what you see, the question, and choices {t, g(rade), why, next}.
// End nodes have end: 'good' | 'bad'.
export const CASES = [
  {
    id: 'brady', title: 'Dizzy and gray', tag: 'Bradycardia',
    intro: '74-year-old found sitting on the bathroom floor, dizzy and nauseated. Pale, clammy.',
    start: 'a', nodes: {
      a: { rhythm: 'avb3', v: { bp: '78/44', spo2: 95, rr: 20 }, see: 'Confused to time. Monitor applied, IV in place, oxygen on.',
        ask: 'The rhythm is complete heart block with signs of poor perfusion. First drug?',
        choices: [
          { t: 'Atropine 1 mg IV', g: B, next: 'b', why: 'Symptomatic bradycardia (hypotension, altered mental status): atropine 1 mg IV is first, repeated every 3–5 min to 3 mg, while you set up pacing. In complete block below the AV node it often fails, so do not let it delay pacing.' },
          { t: 'Adenosine 6 mg rapid IV push', g: X, next: 'a2', why: 'Adenosine blocks the AV node further. It is for regular narrow-complex tachycardia, never for bradycardia.' },
          { t: 'Observe and repeat the BP in 15 minutes', g: X, next: 'a2', why: 'Hypotension and confusion are signs of shock: this patient needs treatment now.' },
          { t: 'Amiodarone 150 mg IV', g: X, next: 'a2', why: 'Amiodarone slows conduction and can make heart block worse.' },
        ] },
      a2: { rhythm: 'avb3', v: { bp: '70/40', spo2: 94, rr: 22 }, see: 'Now more drowsy. BP falling.',
        ask: 'Try again: what now?',
        choices: [
          { t: 'Atropine 1 mg IV and prepare transcutaneous pacing', g: OK, next: 'b', why: 'Right: atropine first, pacing ready. Time was lost.' },
          { t: 'Transcutaneous pacing now', g: OK, next: 'c', why: 'Reasonable: in high-degree block with shock you may go straight to pacing.' },
        ] },
      b: { rhythm: 'avb3', v: { bp: '76/42', spo2: 95, rr: 20 }, see: 'Two doses of atropine given (2 mg). No change in rate.',
        ask: 'Atropine has not worked. Next?',
        choices: [
          { t: 'Transcutaneous pacing (or dopamine / epinephrine infusion) and call for expert help', g: B, next: 'c', why: 'Atropine-resistant symptomatic bradycardia: transcutaneous pacing, or an infusion of dopamine 5–20 mcg/kg/min or epinephrine 2–10 mcg/min, and arrange transvenous pacing.' },
          { t: 'A third and fourth dose of atropine', g: X, next: 'b', why: 'The maximum total is 3 mg, and infranodal block rarely responds. Move on to pacing or an infusion.' },
          { t: 'Synchronized cardioversion', g: X, next: 'b', why: 'Cardioversion treats tachyarrhythmias. It does nothing for a slow rhythm.' },
        ] },
      c: { rhythm: 'paced_v', v: { bp: '104/62', spo2: 97, rr: 18 }, see: 'Pacer at 70/min, output raised until every spike is followed by a wide QRS. A femoral pulse matches the paced rate.',
        ask: 'How do you know the pacer has captured?',
        choices: [
          { t: 'A wide QRS after every spike AND a palpable pulse at the paced rate', g: B, next: 'end', why: 'Electrical capture (a QRS after each spike) and mechanical capture (a pulse at that rate, best felt at the femoral artery because pacing makes the muscles jump) are both needed. Then give analgesia/sedation and arrange transvenous pacing.' },
          { t: 'Spikes are visible on the monitor', g: X, next: 'c', why: 'Spikes only prove the pacer is firing. Without a QRS and a pulse after each one there is no capture.' },
          { t: 'The patient twitches with each spike', g: X, next: 'c', why: 'Skeletal muscle twitching happens even without cardiac capture. Feel for a pulse.' },
        ] },
      end: { end: 'good', rhythm: 'paced_v', v: { bp: '108/66', spo2: 98, rr: 16 }, see: 'Awake and oriented. Cardiology called for a transvenous pacing wire; look for causes (inferior MI, drugs such as beta-blockers or digoxin, hyperkalemia).' },
    } },
  {
    id: 'svt', title: 'Racing heart at the gym', tag: 'Stable narrow tachycardia',
    intro: '28-year-old with sudden palpitations while lifting weights. Talking in full sentences.',
    start: 'a', nodes: {
      a: { rhythm: 'svt', v: { bp: '124/78', spo2: 99, rr: 18 }, see: 'Warm, alert, mild chest flutter, no chest pain.',
        ask: 'Stable, regular, narrow-complex tachycardia. First step?',
        choices: [
          { t: 'Vagal maneuvers (modified Valsalva)', g: B, next: 'b', why: 'Stable regular narrow-complex tachycardia: start with vagal maneuvers. The modified Valsalva (strain, then lie flat with legs raised) works more often than the standard one.' },
          { t: 'Synchronized cardioversion 100 J', g: X, next: 'a', why: 'Cardioversion is for the unstable patient. This patient is stable: try vagal maneuvers and adenosine first.' },
          { t: 'Amiodarone 150 mg IV', g: X, next: 'a', why: 'Not first line for a stable narrow regular tachycardia; vagal maneuvers and adenosine come first.' },
        ] },
      b: { rhythm: 'svt', v: { bp: '122/76', spo2: 99, rr: 18 }, see: 'No change after a good Valsalva.',
        ask: 'Next?',
        choices: [
          { t: 'Adenosine 6 mg rapid IV push, then a fast saline flush', g: B, next: 'c', why: 'Adenosine 6 mg as a rapid push into a large proximal vein with an immediate 20 mL flush; warn the patient about a few seconds of chest discomfort and a sense of doom.' },
          { t: 'Adenosine 6 mg slowly over 2 minutes', g: X, next: 'b', why: 'Adenosine lasts seconds in the blood. Given slowly it is gone before it reaches the heart.' },
          { t: 'Diltiazem', g: OK, next: 'c2', why: 'A calcium-channel blocker is an option, but adenosine is the usual next step and can also reveal flutter.' },
        ] },
      c: { rhythm: 'svt', v: { bp: '120/76', spo2: 99, rr: 18 }, see: 'A brief pause, then the tachycardia returns.',
        ask: 'Adenosine 6 mg did not hold. Next?',
        choices: [
          { t: 'Adenosine 12 mg rapid push with flush', g: B, next: 'end', why: 'The second dose is 12 mg (a third 12 mg dose is in some protocols).' },
          { t: 'Defibrillate', g: X, next: 'c', why: 'Never an unsynchronized shock for a patient with a pulse and a stable rhythm.' },
        ] },
      c2: { rhythm: 'svt', v: { bp: '108/70', spo2: 99, rr: 18 }, see: 'Rate slowed a little, BP drifting down.',
        ask: 'Next?',
        choices: [{ t: 'Adenosine 6 mg, then 12 mg if needed', g: OK, next: 'end', why: 'Adenosine is still the drug most likely to terminate AV nodal re-entry.' }] },
      end: { end: 'good', rhythm: 'nsr', v: { bp: '118/74', spo2: 99, rr: 16 }, see: 'Converted to sinus rhythm. Get a 12-lead in sinus rhythm (look for a delta wave of WPW) and arrange follow-up.' },
    } },
  {
    id: 'afrvr', title: 'Palpitations and chest pain', tag: 'Unstable tachycardia',
    intro: '66-year-old with palpitations for 3 hours, now chest pressure and confusion.',
    start: 'a', nodes: {
      a: { rhythm: 'afib_rvr', v: { bp: '72/40', spo2: 93, rr: 24 }, see: 'Cool, mottled knees, slow to answer.',
        ask: 'Irregular narrow tachycardia with hypotension, chest pain and altered mental status. Treatment?',
        choices: [
          { t: 'Synchronized cardioversion (200 J biphasic), sedation if time allows', g: B, next: 'end', why: 'Any tachycardia causing instability gets synchronized cardioversion. For AF start at 200 J biphasic or more: lower first shocks fail more often. SVT and VT with a pulse start at 100 J.' },
          { t: 'Adenosine 6 mg rapid IV push', g: X, next: 'a2', why: 'Adenosine will not convert AF, and in an unstable patient it only delays the shock.' },
          { t: 'Diltiazem IV for rate control', g: X, next: 'a2', why: 'Rate control is for STABLE AF. Diltiazem lowers BP further in a patient who is already in shock.' },
          { t: 'Unsynchronized shock (defibrillation)', g: X, next: 'a2', why: 'This patient has a pulse: an unsynchronized shock can land on the T wave and cause VF. Use the SYNC button.' },
        ] },
      a2: { rhythm: 'afib_rvr', v: { bp: '66/38', spo2: 92, rr: 26 }, see: 'Worse: BP falling, barely rousable.',
        ask: 'Now?',
        choices: [{ t: 'Synchronized cardioversion 200 J', g: OK, next: 'end', why: 'Synchronized cardioversion is the answer for the unstable patient. Check SYNC is on before every shock (many devices reset it after each one).' }] },
      end: { end: 'good', rhythm: 'nsr', v: { bp: '108/68', spo2: 97, rr: 18 }, see: 'Sinus rhythm after one shock; mentation improving. Start anticoagulation planning and look for the trigger (ischemia, sepsis, thyrotoxicosis).' },
    } },
  {
    id: 'vt', title: 'Wide and fast', tag: 'VT with a pulse',
    intro: '61-year-old with a previous MI, palpitations for 20 minutes. Alert.',
    start: 'a', nodes: {
      a: { rhythm: 'vt', v: { bp: '118/72', spo2: 97, rr: 18 }, see: 'Warm, no chest pain, talking normally.',
        ask: 'Regular wide-complex tachycardia, stable. Best next step?',
        choices: [
          { t: 'Expert consult and an antiarrhythmic infusion (amiodarone 150 mg over 10 min, or procainamide); pads on', g: B, next: 'b', why: 'Stable wide-complex tachycardia: treat as VT until proven otherwise. Antiarrhythmic infusion (amiodarone 150 mg over 10 minutes, or procainamide 20–50 mg/min) with pads on and ready to cardiovert. Adenosine may be considered only if the rhythm is regular and monomorphic.' },
          { t: 'Diltiazem to slow the rate', g: X, next: 'x', why: 'Calcium-channel blockers can cause collapse in VT. Never give them for a wide-complex tachycardia of unknown origin.' },
          { t: 'Defibrillate now', g: X, next: 'a', why: 'This patient has a pulse and is stable: an unsynchronized shock is wrong. If they become unstable, use synchronized cardioversion (100 J).' },
        ] },
      x: { rhythm: 'vt', v: { bp: '64/30', spo2: 91, rr: 26 }, see: 'BP crashes after the diltiazem. Now confused and gray.',
        ask: 'VT with a pulse, now unstable. Next?',
        choices: [{ t: 'Synchronized cardioversion 100 J', g: OK, next: 'b', why: 'Unstable VT with a pulse: synchronized cardioversion, starting at 100 J.' },
          { t: 'Adenosine', g: X, next: 'x', why: 'Not for an unstable patient: cardiovert.' }] },
      b: { rhythm: 'vt', v: { bp: '---/---', spo2: '---', etco2: 12, rr: 0 }, see: 'Mid-infusion the patient goes limp. No pulse, agonal breathing. Same rhythm on the monitor.',
        ask: 'Pulseless VT. What now?',
        choices: [
          { t: 'Start CPR and defibrillate as soon as the defibrillator is ready', g: B, next: 'c', why: 'Pulseless VT is treated exactly like VF: high-quality CPR and an unsynchronized shock as soon as possible (biphasic per manufacturer, usually 120–200 J; monophasic 360 J), then 2 minutes of CPR before the next rhythm check.' },
          { t: 'Synchronized cardioversion', g: X, next: 'b', why: 'With no pulse there is no time to sync (and the device may not find an R wave to sync to). Defibrillate.' },
          { t: 'Epinephrine 1 mg IV first', g: X, next: 'b', why: 'In a shockable rhythm the shock comes first; epinephrine is given after the second shock.' },
        ] },
      c: { rhythm: 'nsr', v: { bp: '96/58', spo2: 95, etco2: 38, rr: 12 }, see: 'After one shock and 2 minutes of CPR: organized rhythm, a carotid pulse, end-tidal CO₂ jumped from 12 to 38.',
        ask: 'Return of spontaneous circulation. Priorities?',
        choices: [
          { t: 'Airway and breathing (SpO₂ 90–98%), keep MAP ≥ 65, 12-lead ECG, cath lab if STEMI', g: B, next: 'end', why: 'Post-cardiac-arrest care: avoid hypoxia and hyperoxia, avoid hypotension, get a 12-lead quickly (STEMI → emergency coronary angiography), and control temperature (32–37.5 °C for at least 36 hours) if the patient is not following commands.' },
          { t: 'Give 100% oxygen indefinitely and a fluid bolus only if the BP drops below 60', g: X, next: 'c', why: 'Aim for SpO₂ 90–98% (too much oxygen may harm) and treat a MAP below 65.' },
        ] },
      end: { end: 'good', rhythm: 'nsr', v: { bp: '104/64', spo2: 96, etco2: 38, rr: 14 }, see: 'Stable after ROSC. 12-lead: no STEMI; the cause is scar-related VT. Cardiology for an ICD assessment.' },
    } },
  {
    id: 'vf', title: 'Collapse in the waiting room', tag: 'VF arrest',
    intro: '55-year-old collapses in the waiting room. Unresponsive, not breathing normally, no pulse. CPR started, pads on.',
    start: 'a', nodes: {
      a: { rhythm: 'vf_coarse', v: { bp: '---/---', spo2: '---', etco2: 18 }, see: 'First rhythm check.',
        ask: 'Rhythm?',
        choices: [
          { t: 'VF: shock, then resume CPR immediately for 2 minutes', g: B, next: 'b', why: 'VF is shockable. Charge while compressions continue, clear, shock, and restart compressions at once without a pulse check.' },
          { t: 'Asystole: CPR and epinephrine', g: X, next: 'a', why: 'Look again: chaotic deflections of varying size are VF. Asystole is a (nearly) flat line.' },
          { t: 'Check for a pulse for 30 seconds before deciding', g: X, next: 'a', why: 'Pulse checks take no more than 10 seconds. Every pause in compressions lowers the chance of survival.' },
        ] },
      b: { rhythm: 'vf_coarse', v: { bp: '---/---', spo2: '---', etco2: 16 }, see: 'Second rhythm check after 2 minutes of CPR: still VF. IV access established.',
        ask: 'Still VF. Next?',
        choices: [
          { t: 'Shock, resume CPR, epinephrine 1 mg IV during this cycle', g: B, next: 'c', why: 'Shock again, then CPR. In a shockable rhythm epinephrine 1 mg goes in after the second shock and every 3–5 minutes after that.' },
          { t: 'Amiodarone 300 mg now, no shock', g: X, next: 'b', why: 'The shock always comes first in VF. Amiodarone 300 mg is given after the third shock.' },
        ] },
      c: { rhythm: 'vf_fine', v: { bp: '---/---', spo2: '---', etco2: 15 }, see: 'Third rhythm check: lower-amplitude VF.',
        ask: 'Still VF. Next?',
        choices: [
          { t: 'Shock, resume CPR, amiodarone 300 mg IV (or lidocaine 1–1.5 mg/kg)', g: B, next: 'd', why: 'Shock-refractory VF after the third shock: amiodarone 300 mg IV/IO bolus (second dose 150 mg), or lidocaine 1–1.5 mg/kg (then 0.5–0.75 mg/kg). Keep looking for reversible causes (the Hs and Ts).' },
          { t: 'Stop shocking: it is asystole now', g: X, next: 'c', why: 'Fine VF is still VF: check the gain and a second lead. Low amplitude does not make it asystole.' },
        ] },
      d: { rhythm: 'sinus_tach', v: { bp: '92/56', spo2: 94, etco2: 41 }, see: 'Next rhythm check: organized rhythm, end-tidal CO₂ up to 41, a pulse is felt.',
        ask: 'ROSC. Which matters most in the next 10 minutes?',
        choices: [
          { t: '12-lead ECG, SpO₂ 90–98%, MAP ≥ 65, and a plan for temperature control', g: B, next: 'end', why: 'Post-arrest bundle: oxygenation without hyperoxia, blood pressure support, early 12-lead for STEMI, and temperature control (32–37.5 °C for at least 36 hours) if the patient is not following commands.' },
          { t: 'A second dose of amiodarone 150 mg', g: X, next: 'd', why: 'The second dose is for VF that keeps going or comes back. With a pulse, oxygen, blood pressure and a 12-lead come first.' },
        ] },
      end: { end: 'good', rhythm: 'sinus_tach', v: { bp: '104/62', spo2: 96, etco2: 39 }, see: 'The 12-lead shows an anterior STEMI: straight to the cath lab.' },
    } },
  {
    id: 'asys', title: 'Found down at dialysis', tag: 'Asystole / PEA',
    intro: '63-year-old who missed two dialysis sessions is found unresponsive and pulseless. CPR in progress.',
    start: 'a', nodes: {
      a: { rhythm: 'asystole', v: { bp: '---/---', spo2: '---', etco2: 14 }, see: 'Flat line in lead II. Leads and gain checked; flat in a second lead too.',
        ask: 'Asystole. Next?',
        choices: [
          { t: 'Continue CPR, epinephrine 1 mg IV/IO as soon as possible, think about the cause', g: B, next: 'b', why: 'Non-shockable rhythm: high-quality CPR and epinephrine as early as possible (every 3–5 minutes), then search for reversible causes.' },
          { t: 'Defibrillate in case it is fine VF', g: X, next: 'a', why: 'Asystole is not shockable. You already confirmed it in two leads with the gain up; shocking only interrupts compressions.' },
          { t: 'Atropine 1 mg', g: X, next: 'a', why: 'Atropine was removed from the cardiac arrest algorithm years ago: it does not help in asystole or PEA.' },
        ] },
      b: { rhythm: 'asystole', v: { bp: '---/---', spo2: '---', etco2: 13 }, see: 'Missed dialysis twice. The last potassium two days ago was 6.4.',
        ask: 'Which reversible cause should you treat now?',
        choices: [
          { t: 'Hyperkalemia: IV calcium (e.g. calcium chloride 1 g) and consider sodium bicarbonate, while CPR continues', g: B, next: 'c', why: 'Suspected hyperkalemic arrest: give IV calcium to stabilize the myocardium and consider bicarbonate (and insulin with glucose), alongside standard ACLS. The evidence during arrest is limited, so never let these delay CPR or epinephrine.' },
          { t: 'Hypothermia: start rewarming', g: X, next: 'b', why: 'Nothing here suggests hypothermia. Missed dialysis points to potassium.' },
          { t: 'Tension pneumothorax: needle decompression', g: X, next: 'b', why: 'No trauma, ventilation is easy and breath sounds are equal. The history points to hyperkalemia.' },
        ] },
      c: { rhythm: 'hyperk', v: { bp: '84/50', spo2: 93, etco2: 36 }, see: 'After calcium and two more cycles: an organized rhythm with peaked T waves and a pulse.',
        ask: 'ROSC with peaked T waves. Next?',
        choices: [
          { t: 'Shift potassium into cells (insulin + glucose, albuterol), repeat calcium if needed, urgent dialysis; post-arrest care', g: B, next: 'end', why: 'Calcium protects the heart for 30–60 minutes only. Shift potassium (insulin with glucose, nebulized albuterol) and remove it (dialysis), with standard post-arrest care.' },
          { t: 'Nothing more: the rhythm is back', g: X, next: 'c', why: 'The potassium is still high and the arrest can recur. Keep treating it.' },
        ] },
      end: { end: 'good', rhythm: 'nsr', v: { bp: '112/66', spo2: 96, etco2: 37 }, see: 'Potassium falling; T waves normalizing. Off to emergency dialysis.' },
    } },
];

export class CasePage {
  constructor(main, id) {
    this.main = main;
    if (!id || !CASES.find((c) => c.id === id)) return this.list();
    this.run(CASES.find((c) => c.id === id));
  }
  stop() { this.mon?.stop(); }
  list() {
    const done = store.get().cases || {};
    this.main.innerHTML = `
      <section class="page-head"><p class="eyebrow">Cases</p><h1>Run the code</h1>
        <p class="lead">The monitor shows the patient; you choose what happens next, and the patient responds. Each case follows the AHA adult algorithms (2025 guidelines). Study aid only: follow your local protocols.</p></section>
      <div class="case-grid">${CASES.map((c) => `<a class="card case-card" href="#/cases/${c.id}"><span class="pill">${esc(c.tag)}</span><h2 class="h3">${esc(c.title)}</h2><p class="muted">${esc(c.intro)}</p>${done[c.id] ? `<p class="small">Best: ${done[c.id]}%</p>` : ''}</a>`).join('')}</div>`;
  }
  run(c) {
    this.c = c; this.log = []; this.pts = 0; this.max = 0;
    this.main.innerHTML = `
      <section class="case-run">
        <div class="case-head"><a class="chip" href="#/cases">‹ All cases</a><span class="pill">${esc(c.tag)}</span><h1>${esc(c.title)}</h1></div>
        <div class="case-grid2">
          <div class="device"><canvas class="monitor" id="cmon"></canvas><p class="small muted" id="crx"></p></div>
          <div class="panel case-q">
            <p class="muted" id="cintro">${esc(c.intro)}</p>
            <p id="csee"></p>
            <h2 id="cask"></h2>
            <div class="opts" id="copts"></div>
            <div class="feedback" id="cfb" aria-live="polite" hidden></div>
            <div class="after"><span class="sp"></span><button class="btn primary" id="cnext" hidden>Continue ›</button></div>
          </div>
        </div>
      </section>`;
    this.mon = new Monitor(this.main.querySelector('#cmon'));
    this.mon.start();
    this.main.querySelector('#cnext').onclick = () => this.go(this.nextId);
    this.go(c.start);
  }
  go(id) {
    const n = this.c.nodes[id]; this.node = n; this.answered = false;
    const src = simSource(n.rhythm, 7, 30);
    this.mon.setSource(src); this.mon.vitals = n.v;
    this.main.querySelector('#crx').textContent = n.v.rr != null ? `Respiratory rate ${n.v.rr}/min` : 'No spontaneous breathing: CPR in progress';
    this.main.querySelector('#csee').textContent = n.see;
    this.main.querySelector('#cfb').hidden = true; this.main.querySelector('#cnext').hidden = true;
    if (n.end) return this.finish(n);
    this.main.querySelector('#cask').textContent = n.ask;
    const opts = this.main.querySelector('#copts');
    this.order = [...n.choices].sort(() => Math.random() - 0.5);
    opts.innerHTML = this.order.map((ch, j) => `<button class="opt" data-j="${j}"><span class="kbd">${j + 1}</span>${esc(ch.t)}</button>`).join('');
    opts.querySelectorAll('.opt').forEach((b) => { b.onclick = () => this.choose(+b.dataset.j); });
  }
  choose(j) {
    if (this.answered) return; this.answered = true;
    const ch = this.order[j], best = this.node.choices.find((x) => x.g === B);
    this.pts += ch.g === B ? 2 : ch.g === OK ? 1 : 0; this.max += 2;
    this.log.push({ ask: this.node.ask, picked: ch.t, g: ch.g, best: best?.t });
    store.record({ qtype: 'case', item: `case:${this.c.id}`, correct: ch.g !== X, picked: ch.t, answer: best?.t || ch.t, ms: 0, source: 'sim' });
    this.main.querySelectorAll('#copts .opt').forEach((b, k) => { b.disabled = true; const g = this.order[k].g; if (k === j) b.classList.add(g === X ? 'wrong' : 'right'); else if (g === B && ch.g === X) b.classList.add('right'); });
    const fb = this.main.querySelector('#cfb');
    fb.hidden = false; fb.className = `feedback${ch.g === X ? '' : ' ok'}`;
    fb.innerHTML = `<p><b>${ch.g === B ? 'Yes.' : ch.g === OK ? 'Acceptable.' : 'No.'}</b> ${esc(ch.why)}</p>`;
    this.nextId = ch.next;
    const nb = this.main.querySelector('#cnext'); nb.hidden = false; nb.textContent = this.c.nodes[ch.next] === this.node ? 'Try again ›' : 'Continue ›';
  }
  finish(n) {
    const pct = this.max ? Math.round(100 * this.pts / this.max) : 100;
    const s = store.get(); s.cases = s.cases || {}; s.cases[this.c.id] = Math.max(s.cases[this.c.id] || 0, pct); store.save();
    this.main.querySelector('#cask').textContent = n.end === 'good' ? 'Outcome: the patient survives' : 'Outcome';
    this.main.querySelector('#copts').innerHTML = '';
    const fb = this.main.querySelector('#cfb'); fb.hidden = false; fb.className = 'feedback ok';
    fb.innerHTML = `<p><b>${pct}%</b> of the best possible decisions.</p><ol class="case-log">${this.log.map((l) => `<li><b>${esc(l.ask)}</b><br>You: ${esc(l.picked)} <span class="pill ${l.g === X ? '' : 'ok'}">${l.g === B ? 'best' : l.g === OK ? 'acceptable' : 'wrong'}</span>${l.g !== B && l.best ? `<br><span class="muted">Best: ${esc(l.best)}</span>` : ''}</li>`).join('')}</ol><p class="muted small">Study aid only: follow current guidelines and local protocols.</p>
      <div class="row" style="justify-content:flex-start"><a class="btn" href="#/cases">All cases</a><button class="btn primary" id="cagain">Run it again</button></div>`;
    this.main.querySelector('#cagain').onclick = () => this.run(this.c);
  }
  key(e) {
    const k = { 1: 0, 2: 1, 3: 2, ' ': 2, 4: 3 }[e.key];
    if (!this.node || this.node.end) return;
    if (!this.answered && k != null && this.order?.[k]) { e.preventDefault(); this.choose(k); }
    else if (this.answered && (k != null || e.key === 'Enter' || e.key === 'ArrowRight')) { e.preventDefault(); this.go(this.nextId); }
  }
}
