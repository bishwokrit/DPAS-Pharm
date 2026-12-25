// Progress storage: everything lives in this browser (localStorage). Nothing is sent anywhere.
const KEY = 'ekg-mastery-v1';

const blank = () => ({
  version: 1,
  attempts: [],   // {ts, day, qtype, item, correct, picked, answer, ms, source}
  srs: {},        // item -> {ef, reps, interval (days), due (day number), lapses, seen, last}
  xp: 0,
  streak: { count: 0, last: null, best: 0 },
  sessions: [],   // {day, score, n}
  settings: { grid: true, speed: 1, reviewCap: 20 },
  reviewsDone: { day: null, n: 0 }, // reviews answered today, for the daily cap
  seen: {},       // explainer id -> day first watched to the end
  path: {},       // unit id -> {best, passed (day), tries}
});

let state = load();

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.version === 1) return { ...blank(), ...s };
  } catch (e) { /* ignore */ }
  return blank();
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full or disabled */ } }
export const get = () => state;

export const today = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 60000) / 86400000); };
export const dayLabel = (n) => new Date(n * 86400000).toISOString().slice(0, 10);

// ---- spaced repetition (SM-2 style) ----
// Each item has an ease factor (ef, 1.3-2.5+) and an interval in days. A miss sends it back to
// tomorrow and lowers its ease; each right answer multiplies the interval by the ease, so easy
// items fade out quickly and hard ones keep coming back. Quick right answers count as easier.
export const REVIEWABLE = /^(rx|tx|ms|c):/; // question kinds the Daily 10 can rebuild
const MAX_INTERVAL = 180;
const OLD_BOX = [1, 2, 4, 8, 16, 32]; // earlier versions used Leitner boxes
function upgrade(s) {
  if (s.ef == null) { const b = s.box || 0; s.ef = 2.5 - 0.15 * Math.min(4, s.lapses || 0); s.reps = b; s.interval = OLD_BOX[b]; delete s.box; }
  return s;
}
// answer quality 0-5 from correctness and speed (ms 0 = not timed)
export function quality(a) {
  if (!a.correct) return 1;
  if (a.ms && a.ms < 8000) return 5;
  if (a.ms && a.ms > 30000) return 3;
  return 4;
}
export function schedule(s, q, d) {
  s.seen = (s.seen || 0) + 1; s.last = d;
  if (q < 3) { s.reps = 0; s.interval = 1; s.lapses = (s.lapses || 0) + 1; }
  else if (s.seen === 1) { s.reps = 2; s.interval = 4; } // right the first time: no need to see it tomorrow
  else { s.reps = (s.reps || 0) + 1; s.interval = s.reps === 1 ? 1 : s.reps === 2 ? 3 : Math.round(s.interval * s.ef); }
  s.ef = Math.max(1.3, Math.min(3.0, s.ef + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  s.interval = Math.max(1, Math.min(MAX_INTERVAL, s.interval));
  s.due = d + s.interval;
  return s;
}

export function record(a) {
  const d = today();
  state.attempts.push({ ts: Date.now(), day: d, ...a });
  const s = upgrade(state.srs[a.item] || { ef: 2.5, reps: 0, interval: 0, due: d, lapses: 0, seen: 0 });
  if (REVIEWABLE.test(a.item) && s.seen > 0 && s.due <= d) { // this answer was a due review
    if (state.reviewsDone.day !== d) state.reviewsDone = { day: d, n: 0 };
    state.reviewsDone.n++;
  }
  schedule(s, quality(a), d);
  state.xp += a.correct ? 10 : 2;
  state.srs[a.item] = s;
  save();
}

export function markSeen(key) { if (!state.seen[key]) { state.seen[key] = today(); save(); } }
export function pathResult(unit, score, n, passed) {
  const u = state.path[unit] || (state.path[unit] = { best: 0, tries: 0, passed: null });
  u.tries++; u.best = Math.max(u.best, score / n);
  if (passed && !u.passed) u.passed = today();
  save();
}

export function finishSession(score, n) {
  const d = today();
  const st = state.streak;
  if (st.last !== d) {
    st.count = st.last === d - 1 ? st.count + 1 : 1;
    st.last = d;
    st.best = Math.max(st.best, st.count);
    state.xp += 20; // daily completion bonus
  }
  state.sessions.push({ day: d, score, n });
  save();
}

// items due for review today, most urgent first (overdue relative to their interval, then the
// least well known), limited by the daily review cap
export function dueItems({ capped = true } = {}) {
  const d = today();
  const list = Object.entries(state.srs).filter(([k, s]) => REVIEWABLE.test(k) && s.due <= d).map(([k, s]) => [k, upgrade(s)])
    .sort((a, b) => (d - b[1].due) / b[1].interval - (d - a[1].due) / a[1].interval || a[1].ef - b[1].ef).map(([k]) => k);
  if (!capped) return list;
  const cap = state.settings.reviewCap ?? 20, done = state.reviewsDone.day === d ? state.reviewsDone.n : 0;
  return cap > 0 ? list.slice(0, Math.max(0, cap - done)) : list;
}
// reviews coming up over the next n days (for the progress page)
export function forecast(n = 7) {
  const d = today(), out = Array(n).fill(0);
  for (const [k, s] of Object.entries(state.srs)) if (REVIEWABLE.test(k)) { const i = Math.max(0, s.due - d); if (i < n) out[i]++; }
  return out;
}

// per-item statistics for the audit
export function stats() {
  const by = {};
  for (const a of state.attempts) {
    const b = by[a.item] || (by[a.item] = { item: a.item, n: 0, right: 0, ms: 0, last: 0, confusions: {} });
    b.n++; if (a.correct) b.right++; b.ms += a.ms || 0; b.last = Math.max(b.last, a.ts);
    if (!a.correct && a.picked) b.confusions[a.picked] = (b.confusions[a.picked] || 0) + 1;
  }
  for (const b of Object.values(by)) { b.acc = b.right / b.n; b.avgMs = b.ms / b.n; }
  return by;
}

export function exportJSON() { return JSON.stringify(state, null, 1); }
export function importJSON(txt) {
  const s = JSON.parse(txt);
  if (!s || s.version !== 1 || !Array.isArray(s.attempts)) throw new Error('Not an EKG Mastery progress file');
  state = { ...blank(), ...s }; save();
}
export function reset() { state = blank(); save(); }
export function setSetting(k, v) { state.settings[k] = v; save(); }
