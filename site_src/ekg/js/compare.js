// Mix-up comparison: after a wrong answer, the strip that was shown and a strip of the rhythm
// that was picked, one above the other at the same scale, with the single feature that tells
// them apart measured on both strips and marked on the paper.
import { simSource, byId } from './sources.js';
import { fitCanvas, drawTrace } from './trace.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SECS = 6;
const ATRIAL = { sinus: 'upright P waves, one shape', retro: 'inverted (retrograde) P waves', multi: 'P waves of three or more shapes', fib: 'fibrillation waves, no P waves', ponly: 'P waves only, and not one is followed by a QRS', dissoc: 'P waves marching through at their own rate, unrelated to the QRS complexes (AV dissociation)', flutter: 'saw-tooth flutter waves', vf: 'no organized activity at all', none: 'no visible P waves' };

// What the strip actually shows in the window [t0, t0+SECS]: from the simulator's own events
// for a simulated strip, from the beat list and the database measurements for a real one.
// Start the 6-second window just before the first thing worth seeing (an early or wide beat,
// a blocked P wave, a pause), so the comparison shows the feature rather than plain beats.
export function pickWindow(src) {
  const s0 = src.loopStart || 0, last = s0 + (src.loop || src.duration) - SECS;
  if (src.kind !== 'sim') return s0;
  const qs = src.events.filter((e) => e.kind === 'QRS').sort((a, b) => a.t - b.t);
  const rr = []; for (let i = 1; i < qs.length; i++) rr.push(qs[i].t - qs[i - 1].t);
  const med = [...rr].sort((a, b) => a - b)[Math.floor(rr.length / 2)] || 1;
  const hits = [];
  qs.forEach((q, i) => { if (beatLetter(q) !== 'N') hits.push(q.t); if (i && rr[i - 1] > 1.4 * med) hits.push(qs[i - 1].t); });
  for (const e of src.events) if (e.kind === 'P' && !e.hidden && !e.conducted) hits.push(e.t);
  const t = hits.filter((x) => x >= s0 + 1.5 && x <= last + 2.5).sort((a, b) => a - b)[0];
  return t == null ? s0 : Math.max(s0, Math.min(last, t - 2));
}
const beatLetter = (q) => (q.origin === 'ventricular' ? 'V' : q.origin === 'paced' ? 'S' : q.origin === 'junctional' ? 'J' : q.from && !['sinus', 'retro'].includes(q.from.type) ? 'A' : 'N');

export function profile(src, t0 = pickWindow(src)) {
  const t1 = t0 + SECS, inW = (t) => t >= t0 && t < t1;
  const p = { real: src.kind === 'real', t0, t1 };
  const qs = src.kind === 'sim' ? src.events.filter((e) => e.kind === 'QRS' && inW(e.t)).sort((a, b) => a.t - b.t) : src.beats.filter(inW).map((t) => ({ t }));
  p.qrsT = qs.map((q) => q.t);
  const rr = []; for (let i = 1; i < qs.length; i++) rr.push(qs[i].t - qs[i - 1].t);
  const mean = rr.reduce((a, b) => a + b, 0) / (rr.length || 1);
  p.rate = rr.length ? Math.round(60 / mean) : 0;
  p.cv = rr.length > 1 ? Math.sqrt(rr.reduce((a, b) => a + (b - mean) ** 2, 0) / rr.length) / mean : 0;
  p.rr = rr;
  if (src.kind === 'real') {
    p.qrs = src.meta.measured?.qrs ?? null; p.pr = src.meta.measured?.pr ?? null;
    return p;
  }
  p.qrsDur = qs.map((q) => q.dur);
  p.seq = qs.map(beatLetter);
  p.vShapes = new Set(qs.filter((q) => q.origin === 'ventricular').map((q) => q.focus || q.morph)).size;
  p.uniform = Math.max(...p.qrsDur) - Math.min(...p.qrsDur) < 0.025;
  p.qrs = qs.length ? Math.round(1000 * qs.reduce((a, q) => a + q.dur, 0) / qs.length) : null;
  const cont = new Set(src.continuous.map((c) => c.type));
  const ps = src.events.filter((e) => e.kind === 'P' && !e.hidden && inW(e.t));
  p.ps = ps;
  p.atrial = cont.has('af') ? 'fib' : cont.has('flutter') ? 'flutter' : cont.has('vf') || cont.has('tdp') ? 'vf'
    : !ps.length ? 'none' : new Set(ps.map((e) => e.type)).size >= 3 ? 'multi' : ps.every((e) => e.type === 'retro') ? 'retro' : 'sinus';
  p.blocked = ps.filter((e) => !e.conducted).length;
  if (ps.length && !qs.length) p.atrial = 'ponly';
  if (ps.length && p.atrial === 'sinus' && qs.length && qs.filter((q) => !q.from).length >= 0.6 * qs.length && p.blocked) p.atrial = 'dissoc';
  { // P waves per QRS over the whole loop (a 6-second window cuts ratios at its edges)
    const L0 = src.loopStart || 0, L1 = L0 + (src.loop || src.duration);
    const nP = src.events.filter((e) => e.kind === 'P' && !e.hidden && e.t >= L0 && e.t < L1).length, nQ = src.events.filter((e) => e.kind === 'QRS' && e.t >= L0 && e.t < L1).length;
    p.pPerQ = nQ ? nP / nQ : null;
  }
  p.tSym = qs.some((q) => q.tSym); p.uWave = qs.some((q) => q.uWave);
  p.qt = qs.length ? Math.round(1000 * qs.reduce((a, q) => a + q.qt, 0) / qs.length) : null;
  p.qtc = p.qt && rr.length ? Math.round(p.qt / Math.sqrt(mean)) : null;
  const sp = src.events.filter((e) => e.kind === 'spike' && e.chamber === 'V' && inW(e.t) && e.t < t1 - 0.2);
  p.noCapture = sp.filter((e) => !src.events.some((q) => q.kind === 'QRS' && q.t >= e.t - 0.01 && q.t < e.t + 0.12)).length;
  const lead = src.leads.II; let lo = 0, hi = 0;
  for (let i = Math.floor(t0 * src.fs); i < Math.min(lead.length, t1 * src.fs); i++) { lo = Math.min(lo, lead[i]); hi = Math.max(hi, lead[i]); }
  p.ampMM = Math.round((hi - lo) * 10);
  p.tdp = cont.has('tdp');
  const prs = qs.filter((q) => q.pr && inW(q.pr ? q.t - q.pr : -1)).map((q) => q.pr * 1000);
  p.prs = prs;
  p.pr = prs.length ? Math.round(prs.reduce((a, b) => a + b, 0) / prs.length) : null;
  p.prSd = prs.length > 1 ? Math.sqrt(prs.reduce((a, b) => a + (b - p.pr) ** 2, 0) / prs.length) : 0;
  p.spikes = src.events.filter((e) => e.kind === 'spike' && inW(e.t)).length;
  return p;
}

// Pick the one feature that separates the two strips, in the order a careful reader checks.
export function separator(a, b, nameA, nameB) {
  const both = (f) => a[f] != null && b[f] != null;
  const sim = !a.real && !b.real;
  const pair = (fa, fb) => (fa(a) ? [[nameA, a], [nameB, b]] : [[nameB, b], [nameA, a]]);
  // 1. pacing
  if (sim && (a.spikes > 0) !== (b.spikes > 0)) {
    const [w, wo] = pair((p) => p.spikes > 0);
    return { dim: 'spikes', text: `Pacing spikes. ${w[0]} has a sharp vertical spike (arrowed) before the complexes it paces; ${wo[0]} has none.` };
  }
  if (sim && (a.noCapture > 0) !== (b.noCapture > 0)) {
    const [w, wo] = pair((p) => p.noCapture > 0);
    if (w[1].seq?.includes('N')) return { dim: 'pattern', text: `Who is in charge? In ${w[0]} the patient's own beats (N) and paced beats (S) compete: the pacemaker fires spikes right after the patient's own QRS because it did not see them (undersensing), and those spikes fall in the refractory period so nothing follows (✕). In ${wo[0]} the spikes fire on schedule and each one captures.` };
    return { dim: 'nocapture', text: `Spikes with nothing after them. In ${w[0]}, ${w[1].noCapture} pacing spike${w[1].noCapture > 1 ? 's are' : ' is'} not followed by a QRS (✕): failure to capture. In ${wo[0]} every spike captures.` };
  }
  // 2. chaotic rhythms
  if (sim && a.atrial === 'vf' && b.atrial === 'vf') {
    if (a.tdp !== b.tdp) { const [t, v] = pair((p) => p.tdp); return { dim: 'amp', text: `The envelope. ${t[0]} has fast wide complexes whose height swells and shrinks, twisting around the baseline every few seconds. ${v[0]} has no repeatable complexes at all, just chaotic waves.` }; }
    return { dim: 'amp', text: `Amplitude. ${nameA}: waves up to about ${a.ampMM} mm peak to peak. ${nameB}: about ${b.ampMM} mm. Both are VF and both are shocked; fine VF can be mistaken for asystole, so check the gain and a second lead.` };
  }
  if (sim && (a.atrial === 'vf') !== (b.atrial === 'vf')) {
    const [v, o] = pair((p) => p.atrial === 'vf');
    if (v[1].tdp && o[1].seq?.includes('V')) return { dim: 'amp', text: `Do the complexes keep one shape? ${v[0]} is polymorphic: the QRS changes height and direction from beat to beat, twisting around the baseline. ${o[0]}: ${o[1].seq.every((x) => x === 'V') ? 'monomorphic, every wide complex looks the same' : 'single wide beats between normal ones, not a run of twisting complexes'}.` };
    const what = v[1].tdp ? 'fast, ever-changing complexes twisting around the baseline' : 'chaotic waves of every size and shape, with no QRS you could count';
    return { dim: 'rate', text: `Organized complexes or not? ${v[0]}: ${what}. ${o[0]}: ${o[1].rate ? `identifiable QRS complexes at about ${o[1].rate}/min` : 'a flat line, no complexes at all (confirm in a second lead and at higher gain)'}.` };
  }
  // a purely ventricular rhythm against anything else: width first, then the pattern
  const allV = (p) => p.seq?.length && p.seq.every((x) => x === 'V');
  if (sim && a.seq?.length && b.seq?.length && allV(a) !== allV(b)) {
    if (a.uniform && b.uniform && (a.qrs >= 120) !== (b.qrs >= 120)) return { dim: 'qrs', text: `QRS width. ${nameA}: about ${a.qrs} ms (${a.qrs >= 120 ? 'wide' : 'narrow'}). ${nameB}: about ${b.qrs} ms (${b.qrs >= 120 ? 'wide' : 'narrow'}). Three small boxes (120 ms) is the line.` };
    if (!a.uniform || !b.uniform) return { dim: 'pattern', text: `The pattern of beats. ${nameA}: ${a.seq.join(' ')}. ${nameB}: ${b.seq.join(' ')}. (N = normal conducted beat, V = wide beat from the ventricle.) A run that keeps going is sustained; one that stops on its own is non-sustained.` };
  }
  // 3. AV conduction (either strip has P waves that do not conduct)
  const avb = (p) => p.blocked > 0 || p.atrial === 'dissoc';
  if (sim && (avb(a) || avb(b)) && a.ps?.length && b.ps?.length) {
    if ((a.atrial === 'dissoc') !== (b.atrial === 'dissoc')) {
      const [d, o] = pair((p) => p.atrial === 'dissoc');
      return { dim: 'p', text: `Is there any relationship between P and QRS? In ${d[0]} the P waves march through at their own rate and the PR is different for every beat (AV dissociation). In ${o[0]} each QRS has its own P wave at a fixed distance.` };
    }
    if (a.prs.length > 1 && b.prs.length > 1 && Math.abs(a.prSd - b.prSd) > 15) {
      const [v, s] = pair((p) => p.prSd > (p === a ? b.prSd : a.prSd));
      return { dim: 'pr', text: `The PR interval. In ${v[0]} it changes from beat to beat (${Math.min(...v[1].prs).toFixed(0)}–${Math.max(...v[1].prs).toFixed(0)} ms)${v[1].blocked ? ', stretching until a P wave is dropped' : ''}. In ${s[0]} it stays about ${s[1].pr} ms every time${s[1].blocked ? ', even right before the dropped beat' : ''}.` };
    }
    if (both('pPerQ') && Math.abs(a.pPerQ - b.pPerQ) > 0.3) return { dim: 'p', text: `P waves per QRS. ${nameA}: ${a.pPerQ.toFixed(1)}. ${nameB}: ${b.pPerQ.toFixed(1)}. Blocked P waves are marked ✕.` };
  }
  // 4. QRS width (when every beat on each strip is the same width)
  if (a.uniform !== false && b.uniform !== false && both('qrs') && (a.qrs >= 120) !== (b.qrs >= 120)) return { dim: 'qrs', text: `QRS width. ${nameA}: about ${a.qrs} ms (${a.qrs >= 120 ? 'wide' : 'narrow'}). ${nameB}: about ${b.qrs} ms (${b.qrs >= 120 ? 'wide' : 'narrow'}). Three small boxes (120 ms) is the line.` };
  if (both('qrs') && a.qrs >= 120 && b.qrs >= 120 && a.uniform && b.uniform && Math.abs(a.rate - b.rate) > 0.25 * Math.max(a.rate, b.rate)) return { dim: 'rate', text: `The rate. Both are wide-complex rhythms from the ventricle; ${nameA} runs at about ${a.rate}/min and ${nameB} at about ${b.rate}/min. 20–40 is an idioventricular escape, about 50–110 is accelerated idioventricular, and faster than that is VT.` };
  // 5. which beats are normal and which are not
  const mixed = (p) => p.seq && new Set(p.seq).size > 1;
  if (sim && a.seq.length && b.seq.length && (mixed(a) || mixed(b)) && (a.seq.join('') !== b.seq.join('') || a.vShapes !== b.vShapes)) {
    const shapes = a.vShapes !== b.vShapes && a.vShapes && b.vShapes ? ` PVC shapes: ${a.vShapes} in ${nameA}, ${b.vShapes} in ${nameB}.` : '';
    return { dim: 'pattern', text: `The pattern of beats. ${nameA}: ${a.seq.join(' ')}. ${nameB}: ${b.seq.join(' ')}. (N = normal conducted beat, V = wide beat from the ventricle, A = early beat from an atrial focus, J = junctional, S = paced.)${shapes} Each beat is lettered on the strips.` };
  }
  // 6. atrial activity
  if (both('atrial') && a.atrial !== b.atrial) return { dim: 'atrial', text: `Atrial activity. ${nameA}: ${ATRIAL[a.atrial]}. ${nameB}: ${ATRIAL[b.atrial]}.` };
  // 7. repolarization
  if (sim && a.tSym !== b.tSym) { const [k, o] = pair((p) => p.tSym); return { dim: 'repol', text: `The T waves. ${k[0]}: tall, narrow, symmetric, peaked T waves (tented). ${o[0]}: normal T waves, a slow up-slope and a quicker down-slope.` }; }
  if (sim && a.uWave !== b.uWave) { const [u, o] = pair((p) => p.uWave); return { dim: 'repol', text: `U waves. ${u[0]} has a U wave after each T (marked U), with a flattened T. ${o[0]} has none.` }; }
  if (sim && both('qtc') && Math.abs(a.qtc - b.qtc) > 50) return { dim: 'qt', text: `The QT. ${nameA}: QT about ${a.qt} ms (QTc ≈ ${a.qtc}). ${nameB}: QT about ${b.qt} ms (QTc ≈ ${b.qtc}). Prolonged is QTc 450 ms or more in men, 460 or more in women.` };
  // 8. timing
  const reg = (p) => (p.cv < 0.06 ? 'regular' : p.cv > 0.1 ? 'irregular' : 'slightly irregular');
  if (Math.abs(a.cv - b.cv) > 0.05 && reg(a) !== reg(b)) return { dim: 'rr', text: `Regularity. ${nameA} is ${reg(a)} (R–R ${Math.round(Math.min(...a.rr) * 1000)}–${Math.round(Math.max(...a.rr) * 1000)} ms); ${nameB} is ${reg(b)} (R–R ${Math.round(Math.min(...b.rr) * 1000)}–${Math.round(Math.max(...b.rr) * 1000)} ms). Every R–R is printed under the strips.` };
  if (both('pr') && (a.pr > 200) !== (b.pr > 200)) return { dim: 'pr', text: `PR length. ${nameA}: about ${a.pr} ms. ${nameB}: about ${b.pr} ms. Over 200 ms (one big box) is first-degree block.` };
  if (Math.abs(a.rate - b.rate) > 0.15 * Math.max(a.rate, b.rate)) return { dim: 'rate', text: `The rate. ${nameA}: about ${a.rate}/min. ${nameB}: about ${b.rate}/min.` };
  return { dim: 'rr', text: `On one short strip these two can look almost the same. Measure every R–R (printed under the strips) and look for a P wave in front of every QRS.` };
}

function drawMarks(ctx, box, src, p, dim, label) {
  const { x, y, w, h } = box, pxs = w / SECS, X = (t) => x + (t - p.t0) * pxs;
  const mark = '#b3261e', good = '#1b7f3b', bad = '#c62828';
  ctx.save();
  // strip name first, so the marks are drawn over it
  ctx.font = '600 12px Inter, system-ui, sans-serif';
  const tw = ctx.measureText(label).width;
  ctx.fillStyle = 'rgba(255, 250, 243, 0.88)'; ctx.fillRect(x + 4, y + h - 21, tw + 10, 17);
  ctx.fillStyle = '#2b2f38'; ctx.fillText(label, x + 9, y + h - 9);
  ctx.font = '600 11px Inter, system-ui, sans-serif'; ctx.textAlign = 'center';
  if (dim === 'atrial' || dim === 'p') {
    if (p.ps?.length && p.atrial !== 'fib' && p.atrial !== 'flutter') for (const e of p.ps) { ctx.fillStyle = e.conducted ? good : bad; ctx.fillText(e.conducted ? 'P' : 'P✕', X(e.t + 0.045), y + 30); }
    ctx.fillStyle = mark; ctx.textAlign = 'right';
    ctx.fillText(p.real ? '' : p.atrial === 'none' ? 'no P waves' : p.atrial === 'fib' ? 'f-waves, no P' : p.atrial === 'flutter' ? 'F waves' : p.atrial === 'vf' ? 'chaotic' : '', x + w - 8, y + 15);
  }
  if (dim === 'pr' && !p.real) {
    ctx.strokeStyle = mark; ctx.fillStyle = mark; ctx.lineWidth = 1.5;
    for (const q of src.events.filter((e) => e.kind === 'QRS' && e.pr && e.t - e.pr >= p.t0 && e.t < p.t1)) {
      const a = X(q.t - q.pr), b = X(q.t), yy = y + 26;
      ctx.beginPath(); ctx.moveTo(a, yy - 4); ctx.lineTo(a, yy + 4); ctx.moveTo(a, yy); ctx.lineTo(b, yy); ctx.moveTo(b, yy - 4); ctx.lineTo(b, yy + 4); ctx.stroke();
      ctx.fillText(`${Math.round(q.pr * 1000)}`, (a + b) / 2, yy - 6);
    }
  }
  if (dim === 'qrs') {
    ctx.fillStyle = 'rgba(198, 40, 40, 0.14)';
    p.qrsT.forEach((t, i) => { const d = (p.qrsDur?.[i] ?? (p.qrs || 100) / 1000); ctx.fillRect(X(t), y + 4, d * pxs, h - 8); });
    ctx.fillStyle = mark; if (p.qrsT.length) ctx.fillText(`${p.qrs} ms`, X(p.qrsT[0]) + 20, y + 15);
  }
  if (dim === 'rr' || dim === 'rate') {
    ctx.fillStyle = mark;
    for (let i = 1; i < p.qrsT.length; i++) ctx.fillText(dim === 'rr' ? `${Math.round((p.qrsT[i] - p.qrsT[i - 1]) * 1000)}` : '', (X(p.qrsT[i]) + X(p.qrsT[i - 1])) / 2, y + h - 6);
    ctx.textAlign = 'right'; ctx.fillText(`${p.rate}/min`, x + w - 8, y + 15);
  }
  if (dim === 'pattern' && p.seq) {
    p.qrsT.forEach((t, i) => { const L = p.seq[i]; ctx.fillStyle = L === 'N' ? good : L === 'V' ? bad : mark; ctx.fillText(L, X(t + 0.04), y + h - 6); });
  }
  if ((dim === 'qt' || dim === 'repol') && !p.real) {
    ctx.strokeStyle = mark; ctx.fillStyle = mark; ctx.lineWidth = 1.5;
    for (const q of src.events.filter((e) => e.kind === 'QRS' && e.t >= p.t0 && e.t + e.qt < p.t1)) {
      if (dim === 'qt') { const a = X(q.t), b = X(q.t + q.qt), yy = y + 26; ctx.beginPath(); ctx.moveTo(a, yy - 4); ctx.lineTo(a, yy + 4); ctx.moveTo(a, yy); ctx.lineTo(b, yy); ctx.moveTo(b, yy - 4); ctx.lineTo(b, yy + 4); ctx.stroke(); ctx.fillText(`QT ${Math.round(q.qt * 1000)}`, (a + b) / 2, yy - 6); }
      else if (q.uWave) ctx.fillText('U', X(q.t + q.qt + 0.085), y + 30);
      else if (q.tSym) ctx.fillText('peaked T', X(q.t + q.qt - 0.08), y + 30);
    }
  }
  if ((dim === 'nocapture' || dim === 'pattern') && !p.real && p.noCapture) {
    ctx.fillStyle = bad;
    for (const e of src.events.filter((e) => e.kind === 'spike' && e.chamber === 'V' && e.t >= p.t0 && e.t < p.t1)) {
      const cap = src.events.some((q) => q.kind === 'QRS' && q.t >= e.t - 0.01 && q.t < e.t + 0.12);
      ctx.fillText(cap ? '↓' : '✕', X(e.t), y + 14);
    }
  }
  if (dim === 'spikes' && !p.real) {
    ctx.fillStyle = mark;
    for (const e of src.events.filter((e) => e.kind === 'spike' && e.t >= p.t0 && e.t < p.t1)) ctx.fillText('↓', X(e.t), y + 14);
  }
  ctx.restore();
}

// Fill `box` (an element) with the comparison. src = the strip that was shown; picked = rhythm id.
export function mountCompare(box, src, answerName, picked, pickedName, otherSrc = null, twin = false) {
  if (!byId[picked] && !otherSrc) return false;
  const other = otherSrc || simSource(picked, 1 + Math.floor(Math.random() * 1e6), 20);
  const lead = src.leads.II ? 'II' : src.leads.MLII ? 'MLII' : src.leadNames[0];
  const pa = profile(src), pb = profile(other);
  const sep = separator(pa, pb, answerName, pickedName);
  box.innerHTML = `<h3>Side by side</h3><p class="cmp-key"><b>What separates them:</b> ${esc(sep.text)}</p><canvas class="cmpc" aria-label="The strip shown and a strip of the rhythm you picked, one above the other"></canvas>
    <p class="muted small">Top: ${twin ? `a simulated ${esc(answerName)} (the strip you saw was a real recording; its simulated twin is used here so each feature can be marked exactly)` : `the right answer (${esc(answerName)})`}, lead ${lead}. Bottom: ${otherSrc ? 'the strip you picked' : 'a simulated'} (${esc(pickedName)}), lead II. Same paper speed and size.</p>`;
  const cv = box.querySelector('canvas');
  const draw = () => {
    if (!cv.isConnected) { window.removeEventListener('resize', draw); return; }
    let f = fitCanvas(cv); cv.style.height = `${Math.round(f.w * 0.42)}px`; f = fitCanvas(cv);
    const hh = (f.h - 6) / 2;
    const fit = (arr, fs, t0) => { let lo = 0, hi = 0; for (let i = Math.floor(t0 * fs); i < Math.min(arr.length, (t0 + SECS) * fs); i++) { lo = Math.min(lo, arr[i]); hi = Math.max(hi, arr[i]); } const mv = (f.w / SECS / 25) * 10, pad = 26; return Math.min(0.8, Math.max(0.2, (pad + hi * mv + (hh - 2 * pad - (hi - lo) * mv) / 2) / hh)); };
    const rows = [[src, pa, lead, answerName, 0], [other, pb, 'II', pickedName, hh + 6]];
    for (const [s, p, L, name, y] of rows) {
      const arr = s.leads[L];
      drawTrace(f.ctx, { x: 0, y, w: f.w, h: hh }, arr, s.fs, p.t0, p.t1, { base: fit(arr, s.fs, p.t0) });
      drawMarks(f.ctx, { x: 0, y, w: f.w, h: hh }, s, p, sep.dim, name);
    }
  };
  draw(); window.addEventListener('resize', draw);
  return true;
}
