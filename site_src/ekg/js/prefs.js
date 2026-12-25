// Display preferences kept in this browser: color-blind-safe colors and reduced motion.
// index.html applies them before the first paint; this module changes them at run time.
const root = document.documentElement;
const get = (k, d) => { try { return localStorage.getItem(`ekg-${k}`) ?? d; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(`ekg-${k}`, v); } catch (e) { /* private mode */ } };

export const colourSafe = () => root.dataset.cb === '1';
export const reducedMotion = () => root.dataset.motion === 'reduce';
export const motionPref = () => get('motion', 'auto'); // auto | reduce | full

export function apply() {
  if (get('cb', '0') === '1') root.dataset.cb = '1'; else delete root.dataset.cb;
  const m = motionPref();
  const sys = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (m === 'reduce' || (m === 'auto' && sys)) root.dataset.motion = 'reduce'; else delete root.dataset.motion;
}
export function setColourSafe(on) { put('cb', on ? '1' : '0'); apply(); }
export function setMotion(m) { put('motion', m); apply(); }
