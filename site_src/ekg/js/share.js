// Deep links: every strip, explainer step and question can be opened again from its URL.
//   #/explore?r=<rhythm>&s=<seed>   a simulated strip (same seed = the same "patient")
//   #/explore?real=<record>         a real recording
//   #/learn/<explainer>?step=<n>    an explainer at step n (1-based)
//   #/q/sim/<rhythm>/<seed>         one question on a simulated strip
//   #/q/real/<record>               one question on a real recording
export const hashQuery = () => new URLSearchParams((location.hash.split('?')[1]) || '');
export const fullURL = (hash) => `${location.origin}${location.pathname}${hash}`;
// keep the address bar in step with what is on screen, without adding history entries
export function setHash(hash) { if (location.hash !== hash) history.replaceState(null, '', hash); }
export function questionHash(src) { return src.kind === 'real' ? `#/q/real/${src.id}` : `#/q/sim/${src.id}/${src.seed}`; }

export async function copyLink(hash, btn) {
  const url = fullURL(hash), label = btn?.textContent;
  const done = (msg) => { if (btn) { btn.textContent = msg; setTimeout(() => { btn.textContent = label; }, 1600); } };
  try {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ url, title: document.title }); return; }
    await navigator.clipboard.writeText(url); done('Link copied ✓');
  } catch (e) {
    if (e && e.name === 'AbortError') return; // share sheet closed
    window.prompt('Copy this link:', url);
  }
}
