// Practice questions on potassium, drug effects and the QTc. The strips are the slider's own shapes (js/effects-model.js); every answer
// comes from the trainer's electrolyte and interval sheets. No drawing here, so tools/check_effects.mjs can test every question.
import { shapeOf, effectSource, bazett, fridericia, judge, which, limit } from './effects-model.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)], between = (a, b) => a + Math.random() * (b - a);
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const opt = (l) => ({ key: l, label: l });

// what can be on the strip: which slider, the part of it where the pattern is clear, and how to tell
export const PATTERNS = {
  hyperk: { name: 'High potassium', tool: 'k', at: [[0.9, 1.4], [2, 2.25], [2.8, 3.2], [3.8, 4]], say: (x) => (x < 1.7 ? 'The T waves are tall, narrow and pointed. The rest still looks normal, so this is early.' : x < 2.5 ? 'Tall pointed T waves with a flat P and a long PR.' : x < 3.5 ? 'No P waves, a wide QRS and tall T waves.' : 'QRS and T have merged into a sine wave.') },
  hypok: { name: 'Low potassium', tool: 'k', at: [[-2, -1.4]], say: () => 'The T wave is flat, the ST sags, and a U wave stands up after it.' },
  dig: { name: 'Digoxin', tool: 'dig', at: [[0.75, 1]], say: () => 'The “reverse tick”: a scooped ST segment, a small T and a short QT.' },
  qt: { name: 'A QT-prolonging drug', tool: 'qt', at: [[0.7, 1]], say: () => 'The T wave ends late, past halfway to the next QRS. Its shape is normal.' },
  tca: { name: 'A TCA overdose', tool: 'tca', at: [[0.75, 1]], say: () => 'A fast rate, a wide QRS and a tall last R wave in aVR: blocked sodium channels.' },
  node: { name: 'A beta-blocker or diltiazem', tool: 'node', at: [[0.85, 1]], say: () => 'A slow sinus rate with a long PR. The QRS, ST and T are normal.' },
};
// what a machine would print: what it measures, never the cause
const MACHINE = { hyperk: 'Consider hyperkalemia', hypok: 'Consider hypokalemia', dig: 'ST depression, short QT', tca: 'Sinus tachycardia, wide QRS', node: 'Sinus bradycardia' };
const mid = (t) => t.replace(/^(High|Low|Digoxin|A )/, (w) => w.toLowerCase());
const STEP = { calcium: 'IV calcium', kmg: 'Replace potassium and magnesium', bicarb: 'IV sodium bicarbonate', stopqt: 'Stop the drug and correct K⁺ and Mg²⁺', atropine: 'Atropine' };
export const FIRST = [ // the story, the answer, and choices that are clearly wrong for it
  ['hyperk', 'A dialysis patient missed two sessions and is weak.', 'calcium', ['kmg', 'stopqt', 'atropine'], 'ECG changes from high K⁺: IV calcium first to steady the membrane. Then insulin with glucose and albuterol to shift K⁺, then remove it.'],
  ['hypok', 'Days of vomiting on a loop diuretic. The patient’s legs are weak.', 'kmg', ['calcium', 'bicarb', 'atropine'], 'Flat T waves with U waves point to low K⁺. Replace magnesium too: low Mg²⁺ makes K⁺ hard to correct.'],
  ['tca', 'Found drowsy beside an empty bottle of amitriptyline.', 'bicarb', ['kmg', 'stopqt', 'atropine'], 'A wide QRS with a tall R in aVR means blocked sodium channels. Give IV sodium bicarbonate.'],
  ['qt', 'Started an antibiotic and an antiemetic this week, then fainted.', 'stopqt', ['calcium', 'bicarb', 'atropine'], 'A long QT after new drugs risks torsades. Stop the drugs and correct K⁺ and Mg²⁺. If torsades starts, give magnesium.'],
  ['node', 'Took extra metoprolol tablets. Dizzy, BP 80/46.', 'atropine', ['bicarb', 'kmg', 'stopqt'], 'A slow rate with poor perfusion: atropine first, and get pacing ready.'],
];
export const NEXT = [ // potassium keeps rising: what comes after this strip
  [[0.95, 1.2], 'The P flattens and the PR lengthens', 'Tall T waves come first, then the P and the PR, then the QRS.'],
  [[2, 2.2], 'The QRS widens', 'The T is already tall and the P is already flat. The QRS goes next.'],
  [[2.9, 3.15], 'QRS and T merge into a sine wave', 'The P is gone and the QRS is wide. The sine wave is the last step before VF, asystole or PEA.'],
];
const NEVER = ['A U wave appears', 'A delta wave appears', 'The QT stretches and torsades starts'];

// one strip, ready for the monitor, the 12-lead sheet, the machine printout and the 3D heart
export function stripOf(tool, x, key) {
  const s = typeof tool === 'object' ? tool : shapeOf(tool, x), secs = s.rr * Math.floor(20 / s.rr), src = effectSource(s, secs, { axis: between(-10, 10), gain: between(0.92, 1.1) });
  const Q = src.events.filter((e) => e.kind === 'QRS' && e.t >= 0), sum = (L) => { let v = 0; for (let i = Math.round(Q[1].t * src.fs); i < (Q[1].t + s.dur) * src.fs; i++) v += src.leads[L][i]; return v; }, ms = (v) => (v == null ? null : Math.round(v * 1000)), hr = Math.round(60 / s.rr);
  return Object.assign(src, { id: `fx_${key}`, seed: Math.floor(Math.random() * 1e6), key: `fx_${key}`, name: MACHINE[key] || 'Sinus rhythm', leadNames: Object.keys(src.leads), beats: Q.map((q) => q.t), twelve: true, def: { spec: {} }, group: 'Electrolytes & QT', x,
    _head: { hr, pr: ms(s.pr), qrs: ms(s.dur), qt: ms(s.qt), qtc: s.qt ? Math.round(fridericia(ms(s.qt), hr)) : null, axis: Math.round((Math.atan2(sum('aVF'), sum('I')) * 180) / Math.PI) } });
}
const link = (key, x) => `<p><a href="#/effects${key === 'hyperk' || key === 'hypok' ? '' : `/drugs/${key}`}?at=${x.toFixed(1)}">Drag it yourself</a></p>`;
const strip = (key, range = pick(PATTERNS[key].at)) => { const x = between(...range); return { x, src: stripOf(PATTERNS[key].tool, x, key) }; };

export function qPattern(key = pick(Object.keys(PATTERNS))) {
  const { x, src } = strip(key), P = PATTERNS[key];
  return { type: 'effect', item: `fx:${key}`, src, x, answer: key, twelve: true, hide: ['qt'], prompt: 'What explains this ECG?', options: shuffle([key, ...shuffle(Object.keys(PATTERNS).filter((k) => k !== key)).slice(0, 3)]).map((k) => ({ key: k, label: PATTERNS[k].name })),
    html: (ok, k) => `<p>${ok ? '<b>Yes.</b>' : `This is <b>${mid(P.name)}</b>, not ${mid(PATTERNS[k].name)}.`} ${P.say(x)}</p>${link(key, x)}` };
}
export function qFirst(i = Math.floor(Math.random() * FIRST.length)) {
  const [key, story, a, d, why] = FIRST[i], { x, src } = strip(key); src.anon = true;
  return { type: 'effect', item: `fx:do-${key}`, src, x, answer: STEP[a], twelve: true, prompt: `${story} What do you do first?`, options: shuffle([a, ...d]).map((k) => opt(STEP[k])), html: (ok) => `<p>${ok ? '<b>Yes.</b>' : `First: <b>${STEP[a]}</b>.`} ${why}</p>${link(key, x)}` };
}
export function qOrder(i = Math.floor(Math.random() * NEXT.length)) {
  const [range, a, why] = NEXT[i], { x, src } = strip('hyperk', range);
  return { type: 'effect', item: 'fx:order', src, x, answer: a, twelve: true, prompt: 'The potassium is high and still rising. What usually changes next?', options: shuffle([a, ...NEVER]).map(opt), html: (ok) => `<p>${ok ? '<b>Yes.</b>' : `Next: <b>${a}</b>.`} ${why}</p>${link('hyperk', x)}` };
}
const RATES = [50, 60, 75, 100, 120]; // rates whose RR is an easy number
export function qtStrip(qt, hr) { // a normal beat whose T wave ends exactly at this QT
  const s = shapeOf('qt', 0), r = Math.cbrt(qt / 400), sr = 0.034 * r; return stripOf({ ...s, rr: 60 / hr, pr: 0.15, qt: qt / 1000, end: qt / 1000, tWave: { ...s.tWave, t: qt / 1000 - 2.45 * sr, sl: 0.0609 * r, sr } }, 0, 'qtc');
}
const qtRange = (hr) => [300, Math.min(560, 60000 / hr - 170)]; // the T must end before the next P
export function qQTc() {
  for (;;) {
    const hr = pick(RATES), f = which(hr) === 'f', c = f ? fridericia : bazett, qt = 10 * Math.round(between(...qtRange(hr)) / 10), v = Math.round(c(qt, hr)); if (v < 330 || v > 600) continue;
    const rr = 60 / hr, wrong = [qt * qt / c(qt, hr), f ? bazett(qt, hr) : fridericia(qt, hr), v + 45, v - 45, v + 90, v - 90].map(Math.round), o = [v]; for (const w of wrong) if (o.length < 4 && w > 250 && o.every((z) => Math.abs(z - w) >= 22)) o.push(w); if (o.length < 4) continue;
    return { type: 'effect', item: 'fx:qtc', src: qtStrip(qt, hr), answer: `${v} ms`, hide: ['qt'], qt, hr, value: v, prompt: `The QT is ${qt} ms at ${hr} a minute (RR ${+rr.toFixed(2)} s). What is the QTc by ${f ? 'Fridericia' : 'Bazett'}?`, options: o.sort((a, b) => a - b).map((z) => opt(`${z} ms`)),
      html: (ok) => `<p>${ok ? '<b>Yes.</b>' : `It is <b>${v} ms</b>.`} ${qt} ÷ ${f ? '∛' : '√'}${+rr.toFixed(2)} = ${v}. ${hr === 60 ? 'At 60 a minute the RR is 1 second, so the QTc equals the QT.' : hr > 60 ? 'Above 60 a minute, correcting makes the number bigger.' : 'Below 60 a minute, correcting makes the number smaller.'}${f ? ' Fridericia is the better choice at this rate.' : ''}</p><p><a href="#/effects/qtc?qt=${qt}&hr=${hr}">Open it in the calculator</a></p>` };
  }
}
const WORDS = ['Short', 'Normal', 'Prolonged', 'High torsades risk'];
export function qVerdict() {
  for (;;) {
    const hr = pick(RATES), f = which(hr) === 'f', c = f ? fridericia : bazett, qt = 10 * Math.round(between(...qtRange(hr)) / 10), sex = pick(['m', 'f']), v = Math.round(c(qt, hr)); if (v < 300 || v > 600 || [340, 360, 450, 460, 500].some((e) => Math.abs(v - e) < 7) || (v > 340 && v < 360)) continue;
    const j = judge(v, sex), a = j.word; if (a === 'Normal' && Math.random() < 0.5) continue;
    return { type: 'effect', item: 'fx:verdict', src: qtStrip(qt, hr), answer: a, hide: ['qt'], qt, hr, sex, value: v, prompt: `A ${sex === 'f' ? 'woman' : 'man'} has a QTc of ${v} ms (${f ? 'Fridericia' : 'Bazett'}). How do you read it?`, options: WORDS.map(opt), html: (ok) => `<p>${ok ? '<b>Yes.</b>' : `It reads <b>${a.toLowerCase()}</b>.`} ${j.say}${a === 'Prolonged' && sex === 'f' ? ` A man’s limit is lower: ${limit('m')} ms.` : ''}</p><p><a href="#/effects/qtc?qt=${qt}&hr=${hr}${sex === 'f' ? '&sex=f' : ''}">Open it in the calculator</a></p>` };
  }
}
export function qEffect() { const x = Math.random(); return x < 0.42 ? qPattern() : x < 0.62 ? qFirst() : x < 0.74 ? qOrder() : x < 0.88 ? qQTc() : qVerdict(); }
export const fxName = (k) => PATTERNS[k]?.name || (k.startsWith('do-') ? `First step: ${PATTERNS[k.slice(3)].name}` : { order: 'Potassium: what comes next', qtc: 'Working out a QTc', verdict: 'Reading a QTc' }[k]) || k;
