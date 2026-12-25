// Blind waveform measurements: finds QRS complexes, P waves and T ends directly from the
// millivolt samples, the way a person with calipers would. Used by the verifier (to prove each
// synthetic strip matches its label) and by the app's 12-lead header.
const MEAS_LEADS = ['I', 'II', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'];

// pacing spikes are one sample wide and land on the same sample in every lead:
// find them in whichever lead shows them best, then remove that sample everywhere
function spikeIndex(leads) {
  const idx = new Set();
  for (const x of Object.values(leads)) for (let i = 1; i < x.length - 1; i++) {
    const d = x[i] - (x[i - 1] + x[i + 1]) / 2;
    if (Math.abs(d) > 0.5 && Math.abs(x[i - 1] - x[i + 1]) < 0.3 * Math.abs(d)) idx.add(i);
  }
  return [...idx].sort((a, b) => a - b);
}
function despike(x, idx) {
  const y = Float32Array.from(x);
  for (const i of idx) y[i] = (x[i - 1] + x[i + 1]) / 2;
  return y;
}

export function findSpikes(leads, fs) { return spikeIndex(leads).map((i) => i / fs); }

export function measure(leadsIn, fs, { from = 0, to = null } = {}) {
  const avail = MEAS_LEADS.filter((l) => leadsIn[l]);
  const names = avail.length ? avail : Object.keys(leadsIn);
  const n = leadsIn[names[0]].length;
  const sp = spikeIndex(leadsIn);
  const L = {}; for (const k of names) L[k] = despike(leadsIn[k], sp);
  const i0 = Math.floor(from * fs), i1 = to ? Math.min(n, Math.floor(to * fs)) : n;
  // spatial velocity (mV/s) and spatial magnitude (mV)
  const vel = new Float32Array(n), mag = new Float32Array(n);
  for (let i = 1; i < n; i++) {
    let s = 0, m = 0;
    for (const k of names) { const d = (L[k][i] - L[k][i - 1]) * fs; s += d * d; m += L[k][i] * L[k][i]; }
    vel[i] = Math.sqrt(s); mag[i] = Math.sqrt(m);
  }
  const w = Math.max(1, Math.round(0.012 * fs));
  const sv = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = i - w; j <= i + w; j++) if (j >= 0 && j < n) { s += vel[j]; c++; } sv[i] = s / c; }
  // QRS: spatial velocity well above anything P or T can produce
  const sorted = Array.from(sv.slice(i0, i1)).sort((a, b) => a - b);
  const p99 = sorted[Math.floor(sorted.length * 0.995)] || 0;
  const thr = Math.max(32, 0.40 * p99);
  let qrs = [];
  let i = 0;
  while (i < n) {
    if (sv[i] > thr) {
      let j = i; let pk = i;
      while (j < n && j < i + Math.round(0.14 * fs) && sv[j] > thr * 0.5) { if (sv[j] > sv[pk]) pk = j; j++; }
      // onset/offset: where velocity falls to a low level (~ the speed of a P or T wave)
      const lo = Math.max(14, 0.07 * sv[pk]);
      // walk outwards; a broad complex can pause at its summit, so keep going while
      // another fast segment follows within 70 ms
      const lim0 = pk - Math.round(0.12 * fs), lim1 = pk + Math.round(0.16 * fs);
      const ext = (k, dir) => {
        for (;;) {
          if (k <= lim0 || k >= lim1) return Math.max(lim0, Math.min(lim1, k));
          // stop at baseline speed, or at a speed valley (where a preceding T runs into this QRS)
          while (k > 0 && k < n - 1 && sv[k] > lo && !(sv[k] < 0.2 * sv[pk] && sv[k + dir] >= sv[k] && sv[k + 2 * dir] > sv[k])) k += dir;
          let m = k, found = -1;
          for (let s = 1; s <= Math.round(0.045 * fs) && m + dir * s > 0 && m + dir * s < n - 1; s++) if (sv[m + dir * s] > 0.35 * sv[pk]) { found = m + dir * s; break; }
          if (found < 0) return k; k = found;
        }
      };
      const on = ext(pk, -1), off = ext(pk, 1);
      if (!qrs.length || on / fs - qrs[qrs.length - 1].off > 0.05) qrs.push({ on: on / fs, off: off / fs, peak: pk / fs, dur: (off - on) / fs, v: sv[pk] });
      i = Math.max(j, off) + Math.round(0.08 * fs);
    } else i++;
  }
  // a steep (e.g. peaked) T wave can cross the threshold: reject candidates that sit where
  // the previous beat's T belongs and are much slower than that beat
  for (let b = qrs.length - 1; b >= 1; b--) {
    const a = qrs[b - 1], c = qrs[b];
    if (c.on - a.on < 0.40 && c.v < 0.5 * a.v) qrs.splice(b, 1);
  }
  // per beat: T end, then look for an isolated P wave between T end and next QRS onset
  const lead = L.II ? 'II' : names[0];
  const base = (t) => { const k = Math.round(t * fs); return L[lead][Math.max(0, Math.min(n - 1, k))]; };
  for (let b = 0; b < qrs.length; b++) {
    const q = qrs[b];
    const next = qrs[b + 1];
    const lim = next ? next.on : Math.min(n / fs, q.on + 0.75);
    // T peak = largest spatial magnitude between QRS end+60ms and limit-40ms
    let tp = -1, tpv = 0;
    for (let k = Math.round((q.off + 0.06) * fs); k < Math.round(Math.min(lim - 0.02, q.on + 0.65) * fs); k++) if (mag[k] > tpv) { tpv = mag[k]; tp = k; }
    if (tp > 0 && tpv > 0.04) {
      let k = tp; const endLevel = Math.max(0.02, 0.10 * tpv);
      // stop at baseline, or at a valley (a P wave sitting on the end of the T)
      while (k < n - 1 && k / fs < lim && mag[k] > endLevel && !(mag[k] < 0.5 * tpv && mag[k + 2] > mag[k] + 0.002)) k++;
      q.tEnd = k / fs; q.qt = q.tEnd - q.on;
    }
  }
  for (let b = 0; b < qrs.length; b++) {
    const q = qrs[b], prev = qrs[b - 1];
    const startSearch = Math.max(q.on - 0.42, prev ? (prev.tEnd ?? prev.off + 0.2) : 0);
    // scan backwards from QRS onset for a bump with spatial magnitude above 0.05 mV
    let k = Math.round((q.on - 0.035) * fs), pk = -1, pv = 0;
    for (; k > Math.round(startSearch * fs); k--) if (mag[k] > pv) { pv = mag[k]; pk = k; }
    if (pk > 0 && pv > 0.05) {
      let s = pk; while (s > startSearch * fs && mag[s] > 0.012) s--;
      // the bump must return close to baseline before QRS onset (otherwise it is the T tail)
      let e = pk; while (e < q.on * fs && mag[e] > 0.012) e++;
      const isolated = s > startSearch * fs + 1;
      if (isolated) { q.pOn = s / fs; q.pr = q.on - q.pOn; q.pAmpII = base(pk / fs); }
    }
  }
  qrs = qrs.filter((q) => q.on >= i0 / fs && q.on <= i1 / fs);
  const rr = []; for (let b = 1; b < qrs.length; b++) rr.push(qrs[b].on - qrs[b - 1].on);
  const mean = rr.reduce((a, b) => a + b, 0) / (rr.length || 1);
  const sd = Math.sqrt(rr.reduce((a, b) => a + (b - mean) ** 2, 0) / (rr.length || 1));
  const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; };
  const qts = qrs.filter((q) => q.qt).map((q) => q.qt), prs = qrs.filter((q) => q.pr).map((q) => q.pr);
  const qtMed = med(qts);
  return {
    qrs, rr,
    hr: rr.length ? 60 / mean : null,
    rrCV: rr.length ? sd / mean : null,
    qrsDur: med(qrs.map((q) => q.dur)),
    pr: med(prs), prAll: prs,
    qt: qtMed, qtcF: qtMed && mean ? qtMed / Math.cbrt(mean) : null, qtcB: qtMed && mean ? qtMed / Math.sqrt(mean) : null,
    pFraction: qrs.length ? prs.length / qrs.length : 0,
  };
}

// Heart rate the way a monitor does it: from the last few R–R intervals
export function monitorHR(beatTimes, now, n = 4) {
  const past = beatTimes.filter((t) => t <= now).slice(-(n + 1));
  if (past.length < 2 || now - past[past.length - 1] > 6) return null;
  const rr = []; for (let i = 1; i < past.length; i++) rr.push(past[i] - past[i - 1]);
  return Math.round(60 / (rr.reduce((a, b) => a + b, 0) / rr.length));
}
