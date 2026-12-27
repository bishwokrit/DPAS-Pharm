// Where the ten electrodes go, drawn on a scanned human chest (tools/heart/bake_torso.py). Sites were found on that body the
// way they are found on a patient: rib spaces, edge of the breastbone, middle of the collarbone, armpit line.
const NS = 'http://www.w3.org/2000/svg';
export function el(tag, attrs = {}, parent) { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); if (parent) parent.appendChild(e); return e; }
let data; export const loadTorso = () => (data ||= fetch('assets/torso.json').then((r) => r.json()).catch((e) => { data = null; throw e; }));

// US cable colors
export const COLOR = { RA: '#f7f8fb', LA: '#23262e', RL: '#2fa84f', LL: '#e0353f', V1: '#e0353f', V2: '#f4cf3a', V3: '#2fa84f', V4: '#3b7ff0', V5: '#f08a2c', V6: '#8f5bd8' };
const DARK = new Set(['LA', 'RL', 'LL', 'V1', 'V3', 'V4', 'V6']);
export const NEG = { I: ['RA'], II: ['RA'], III: ['LA'], aVR: ['LA', 'LL'], aVL: ['RA', 'LL'], aVF: ['RA', 'LA'] };
export const POS = { I: 'LA', II: 'LL', III: 'LL', aVR: 'RA', aVL: 'LA', aVF: 'LL' };
export const STEPS = [ // the order used at the bedside
  ['V1', 'Feel the ridge on the breastbone (sternal angle): the 2nd rib meets it there. Count down to the 4th space, right edge of the breastbone.'],
  ['V2', 'Same space, left edge of the breastbone.'],
  ['V4', '5th space, in line with the middle of the left collarbone. Place it before V3.'],
  ['V3', 'Halfway between V2 and V4.'],
  ['V6', 'Straight round from V4 to the middle of the armpit line. Same level, do not follow the rib.'],
  ['V5', 'Between V4 and V6, at the front fold of the armpit. Same level.'],
];
const BS = 0.224, BX = -300; // the whole body, scaled down beside the chest

export function buildTorso(svg, T) {
  const [x, y, w, h] = T.chest.box, id = `ch${Math.random().toString(36).slice(2, 7)}`, body = ([a, b]) => [BX + a * BS, y + 5 + b * BS];
  // phones: only the half that matters for the chosen lead, so the letters stay readable
  let last = 'II'; const small = matchMedia('(max-width: 760px)'), frame = () => svg.setAttribute('viewBox', !small.matches ? `${BX - 84} ${y} ${w + (x - BX) + 84} ${h}` : last[0] === 'V' ? '-168 -1418 356 348' : `${BX - 106} ${y} 212 ${h}`); small.onchange = frame;
  const defs = el('defs', {}, svg), m = el('marker', { id, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 4.5, markerHeight: 4.5, orient: 'auto' }, defs); el('path', { d: 'M0 0L10 5L0 10z', class: 'el-tip' }, m);
  const g = el('g', { transform: `translate(${BX} ${y + 5}) scale(${BS})` }, svg); el('path', { class: 'el-body', d: T.body }, g);
  el('image', { href: 'assets/chest.webp', x, y, width: w, height: h }, svg);
  const marks = el('g', { class: 'el-marks' }, svg), line = (p) => p.map(([a, b], i) => `${i ? 'L' : 'M'}${a} ${-b}`).join('');
  for (const [k, n] of [['R4', 4], ['L4', 4], ['L5', 5]]) if (T.lines[k]?.length > 1) el('path', { class: `el-space s${n}`, d: line(T.lines[k]) }, marks);
  const top = -1352; el('path', { class: 'el-guide', d: `M${T.mcl} ${top}V${-T.sites.V4[2]}H${T.sites.V6[0]}` }, marks);
  const note = (s, a, b, c = '') => { const t = el('text', { class: `el-note ${c}`, x: a, y: b, 'text-anchor': 'middle' }, marks); t.textContent = s; };
  note('Middle of the collarbone', T.mcl + 4, top - 44); el('path', { class: 'el-guide', d: `M${T.mcl} ${top - 39}V${top}` }, marks);
  for (const [k, [a, b]] of Object.entries(T.ribs)) note(k.slice(1), a - 3, -b + 3, 'el-rib');
  const at = (k) => T.lines[k][T.lines[k].length - 1]; note('4th space', at('R4')[0] - 28, -at('R4')[1] + 3, 's4'); note('5th space', (T.sites.V4[0] + T.sites.V5[0]) / 2, -T.sites.V4[2] + 17, 's5');
  const hl = el('g', { class: 'el-hl' }, svg), dots = {}, pos = {};
  const put = (k, [a, b], r) => { pos[k] = [a, b];
    const d = el('g', { class: `elec${k[0] === 'V' ? '' : ' limb'}`, 'data-e': k, transform: `translate(${a} ${b})`, tabindex: 0, role: 'button', 'aria-label': `Electrode ${k}` }, svg);
    el('circle', { class: 'el-pad', r: r + 3.4 }, d); el('circle', { class: 'el-snap', r, fill: COLOR[k] }, d); const t = el('text', { y: 2.9, 'text-anchor': 'middle', class: DARK.has(k) ? 'on-dark' : 'on-light' }, d); t.textContent = k; el('text', { class: 'el-sign', x: r + 4, y: -r - 1 }, d); dots[k] = d; };
  for (const k of ['RA', 'LA', 'RL', 'LL']) put(k, body(T.limb[k]), 7.4);
  for (const k of ['V1', 'V2', 'V3', 'V4', 'V5', 'V6']) put(k, [T.sites[k][0], -T.sites[k][2]], 7.4);
  // Arms and left leg only carry the signal: they join the trunk at the shoulders and the left hip, so the leads form a triangle around the heart
  // (Einthoven). Averaging all three corners gives its center, the heart: the reference for the chest leads (Wilson).
  const heart = [12, -1237], core = body([12, 418]), corner = { RA: body([-178, 304]), LA: body([202, 304]), LL: body([12, 646]) };
  const wire = { RA: [[-250, 792], [-212, 560]], LA: [[249, 792], [207, 560]], LL: [[85, 1500], [82, 1200], [84, 980]] };
  const show = (L) => { last = L; frame();
    hl.innerHTML = ''; for (const d of Object.values(dots)) { d.classList.remove('pos', 'neg'); d.querySelector('.el-sign').textContent = ''; }
    const sign = (k, s) => { dots[k].classList.add(s === '+' ? 'pos' : 'neg'); dots[k].querySelector('.el-sign').textContent = s; };
    const seg = (a, b, c, tip) => el('line', { class: c, x1: a[0], y1: a[1], x2: b[0], y2: b[1], ...(tip ? { 'marker-end': `url(#${id})` } : {}) }, hl), short = (a, b, r) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [b[0] - (b[0] - a[0]) / l * r, b[1] - (b[1] - a[1]) / l * r]; };
    const poly = (pts, c) => el('polyline', { class: c, points: pts.map((q) => q.join(',')).join(' ') }, hl), used = L[0] === 'V' ? ['RA', 'LA', 'LL'] : [...NEG[L], POS[L]], neg = L[0] === 'V' ? used : NEG[L];
    el('polygon', { class: 'el-tri', points: ['RA', 'LA', 'LL'].map((k) => corner[k].join(',')).join(' ') }, hl);
    for (const k of used) { poly([...wire[k].map(body), corner[k]], neg.includes(k) ? 'el-wire neg' : 'el-wire pos'); sign(k, neg.includes(k) ? '−' : '+'); }
    if (L[0] === 'V') { sign(L, '+'); for (const k of used) seg(corner[k], core, 'el-ref'); el('circle', { class: 'el-mid', cx: core[0], cy: core[1], r: 4 }, hl); el('circle', { class: 'el-mid', cx: heart[0], cy: heart[1], r: 4 }, hl); seg(heart, short(heart, pos[L], 12), 'el-lead', true); }
    else { const n = neg.map((k) => corner[k]); let a = n[0]; if (n[1]) { a = [(n[0][0] + n[1][0]) / 2, (n[0][1] + n[1][1]) / 2]; seg(n[0], n[1], 'el-ref'); el('circle', { class: 'el-mid', cx: a[0], cy: a[1], r: 3 }, hl); } el('circle', { class: 'el-core', cx: core[0], cy: core[1], r: 4 }, hl); seg(a, corner[POS[L]], 'el-lead', true); }
  };
  return { dots, marks, show };
}
