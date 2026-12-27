// Colors, beat-by-beat narration and the ladder diagram. The heart itself is js/heart3d.js.
// Everything is driven by the SAME event list that drew the ECG, so the heart, the ladder and
// the trace can never disagree. Original drawing.

// state colors: resting muscle, depolarizing wavefront, depolarized, repolarizing, block
export const C = { rest1: '#2f8fc4', rest2: '#4fb3e0', front: '#fff3c4', done: '#ff9a3d', repol: '#a877ff', block: '#ff4d5e', cond: '#ffd84a', line: 'rgba(160,220,255,0.55)' };
// Color-blind-safe set (Okabe-Ito based): the front turns white, depolarized muscle orange,
// repolarization reddish purple and block vermillion, so no two states differ by red-green alone. Blocks also carry an X.
const C_STD = { ...C }, C_SAFE = { ...C, front: '#ffffff', done: '#e69f00', repol: '#cc79a7', block: '#d55e00', cond: '#f0e442' };
export function applyPalette() { Object.assign(C, document.documentElement.dataset.cb === '1' ? C_SAFE : C_STD); }

// One plain sentence for an instant of the recording. Shown when the strip is paused or stepped, never while it runs.
export class Narrator {
  setSource(src) {
    this.src = src; this.qrs = src.events.filter((e) => e.kind === 'QRS'); this.ps = src.events.filter((e) => e.kind === 'P' && e.type !== 'flutter' && !e.hidden); this.cont = src.continuous || [];
    this.infraBlock = src.id === 'mobitz2' || src.category === 'mobitz2';
    this.preex = this.qrs.some((q) => q.morph === 'wpw' || q.morph === 'wpw_full') || src.heart === 'avrt_o';
  }
  last(list, t) { let lo = 0, hi = list.length - 1, ans = null; while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m].t <= t) { ans = list[m]; lo = m + 1; } else hi = m - 1; } return ans; }
  contAt(t) { return this.cont.find((c) => t >= c.t0 && t < c.t1); }
  narrate(t) {
    if (!this.src) return '';
    const cont = this.contAt(t), mode = this.src.heart;
    if (mode === 'asys' || (this.src.category === 'asystole')) return 'No electrical activity: no P waves, no QRS. Nothing to shock: CPR, epinephrine, find the cause.';
    if (cont?.type === 'vf') return 'Ventricular fibrillation: hundreds of tiny wavelets re-enter chaotically. No coordinated contraction, no output. Shockable.';
    if (cont?.type === 'tdp') return 'Torsades: an early afterdepolarization in a long QT sets it off, then the wave keeps shifting its path through the ventricles, so the QRS twists around the baseline.';
    const P = this.last(this.ps, t), Q = this.last(this.qrs, t), next = this.qrs.find((q) => q.t > t);
    const qDown = Q ? t - Q.t : 9;
    if (Q && qDown < Q.dur) {
      if (Q.morph === 'wpw') return 'Pre-excitation: the impulse reaches the ventricle early through the accessory pathway (the slurred delta wave), then normal conduction catches up and fuses with it.';
      if (Q.morph === 'wpw_full') return mode === 'avrt_a' ? 'Antidromic AVRT: down the accessory pathway, so the ventricles fill muscle to muscle (wide QRS), then back up through the His bundle and AV node. The next P is buried in the QRS and T.' : 'Fully pre-excited beat: the whole ventricle is activated through the accessory pathway, so the QRS is very wide.';
      if (Q.morph === 'paced') return 'Pacemaker spike → the ventricles are activated from the lead tip in the RV apex, cell to cell: wide QRS.';
      if (Q.morph === 'idio') return this.src.id === 'aivr' ? 'Accelerated idioventricular beat: a ventricular focus fires a little faster than the sinus node. It spreads through muscle, so the QRS is wide.' : 'Ventricular escape: a slow pacemaker low in the ventricles takes over because nothing faster reached them. Wide QRS, slow rate.';
      if (Q.origin === 'ventricular') return mode === 'vt' ? 'VT, shown here as the most common kind: a loop at the edge of a scar. Each lap leaves the scar at the same spot and spreads muscle to muscle, so every QRS is wide and looks the same.' : 'Ectopic ventricular beat: it starts in the muscle, not the conduction system, so it spreads slowly → wide, bizarre QRS with an opposite T wave.';
      if (Q.morph === 'rbbb') return 'Right bundle blocked: the left ventricle activates first, the right ventricle late → wide QRS, rSR\' in V1.';
      if (Q.morph === 'rbbb_lafb') return 'Right bundle and left anterior fascicle blocked: only the posterior fascicle conducts → RBBB + left axis.';
      if (Q.morph === 'lbbb') return 'Left bundle blocked: the right ventricle activates first, the left late → wide QRS, broad S in V1.';
      if (Q.origin === 'junctional') return 'Junctional beat: it starts at the AV junction and goes down the normal His\u2013Purkinje route, so the QRS is narrow.';
      if (mode === 'avnrt') return 'Each lap of the loop in the AV node sends one impulse down the His bundle, so the QRS is narrow.';
      return 'QRS: the His bundle, bundle branches and Purkinje fibers fire almost at once and both ventricles depolarize together.';
    }
    if (Q && qDown < Q.qt - 0.17) return 'ST segment: the ventricles are fully depolarized (plateau phase) — the flat line should sit on the baseline.';
    if (Q && qDown < Q.qt + 0.02) return 'T wave: the ventricles repolarize, starting from the outer wall (epicardium) — which is why the T points the same way as the QRS.';
    if (cont?.type === 'af' && this.preex) return 'Pre-excited AF: the accessory pathway has no AV-node-style brake, so fibrillation can drive the ventricles at 250+ a minute. Never give AV-nodal blockers.';
    if (cont?.type === 'af') return 'Atrial fibrillation: many disorganized waves cross the atria at once. They bombard the AV node, which lets impulses through irregularly.';
    if (cont?.type === 'flutter') return 'Atrial flutter: one loop circles the tricuspid valve in the right atrium about 300 times a minute, and the left atrium just follows. The AV node passes only some laps (2:1, 4:1…).';
    if (P && P.retro && t - P.t < 0.11 && mode === 'avrt_o') return 'Retrograde P: the impulse has come back up the accessory pathway, so the atria fire after the QRS (RP over 70 ms).';
    if (P && t - P.t < 0.11) {
      if (P.type === 'sinus') return t - P.t < 0.035 ? 'The SA node fires.' : 'P wave: the impulse spreads across both atria (via Bachmann\'s bundle to the left atrium).';
      if (P.paced) return 'Atrial pacing spike: the lead in the right atrial appendage fires, and the wave spreads across both atria from there.';
      if (P.type === 'retro') return 'Retrograde P: the atria are activated from below (from the AV junction), so the P is inverted in II.';
      return 'Ectopic P: a spot in the atria outside the SA node fires, so the wave crosses the atria in another direction and the P changes shape.';
    }
    if (P && !P.conducted && P.type !== 'retro' && t - P.t < 0.6) {
      const prevQ = this.last(this.qrs, P.t);
      if (prevQ && prevQ.origin === 'ventricular' && P.t - prevQ.t < 0.5) return mode === 'vt' ? 'AV dissociation: the sinus node keeps firing on its own, but the ventricles are busy with VT, so the AV node is still recovering when these P waves reach it. The node is not blocked by disease.' : 'This sinus P arrives while the ventricles are still refractory from the ectopic beat, so it cannot conduct (that is why the pause after a PVC is compensatory).';
      if (P.block === 'his' || this.infraBlock) return 'This P wave got through the AV node but was BLOCKED below it, in the His\u2013Purkinje system: no QRS follows it.';
      return P.block === 'av' ? 'This P wave was BLOCKED in the AV node: no QRS follows it.' : 'This P wave was BLOCKED in the AV conduction system: no QRS follows it.';
    }
    if (P && P.conducted && P.qrs && t < P.qrs.t && P.qrs.morph === 'wpw') return 'Short PR: the accessory pathway skips the AV node\u2019s delay, so the ventricle starts early.';
    if (P && P.conducted && P.qrs && t < P.qrs.t) return 'PR segment: the impulse is held up in the AV node (giving the ventricles time to fill), then races down the His bundle.';
    if (mode === 'avrt_o' && Q) return 'Orthodromic AVRT: down the AV node, up the accessory pathway, round and round. The QRS is narrow and the P comes after it.';
    if (mode === 'avrt_a' && Q) return 'Antidromic AVRT: the circuit runs the other way, down the pathway and up the AV node, so every QRS is wide.';
    if (mode === 'avnrt' && Q) return 'AVNRT: a tiny loop at the AV node, down a slow pathway and back up a fast one. Each lap fires the ventricles and atria almost together.';
    if (next && Q && next.t - Q.t > 1.6) return 'A long pause: no impulse is reaching the ventricles.';
    return 'Diastole: the heart is resting and filling, waiting for the next impulse.';
  }
}

// ---- ladder diagram (A / AV / V) ---------------------------------------------------------
function ladderPalette() {
  const light = document.documentElement.dataset.theme === 'light';
  return light
    ? { bg: '#f6f8fc', grid: '#cfd6e2', text: '#4a5468', atrial: '#2d6cdf', atrialAlt: '#7a68d0', block: '#d92d3a', vent: '#c97400', cond: '#14884a', spike: '#111', playhead: '#0a84ff' }
    : { bg: '#08111f', grid: '#1f3350', text: '#8fb4d9', atrial: '#ffe066', atrialAlt: '#b9a6ff', block: '#ff4d5e', vent: '#ffa94d', cond: '#5ee0a0', spike: '#ffffff', playhead: '#3ee8ff' };
}
export class Ladder {
  constructor(canvas) { this.c = canvas; this.ctx = canvas.getContext('2d'); this.src = null; }
  setSource(src) { this.src = src; }
  draw(t, winS = 4) {
    const c = this.c, r = c.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    const w = Math.max(200, r.width), h = Math.max(90, r.height);
    if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const ctx = this.ctx; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const K = ladderPalette(); ctx.fillStyle = K.bg; ctx.fillRect(0, 0, w, h);
    if (!this.src) return;
    const lab = 34, rows = [8, h / 3, (2 * h) / 3 - 4, h - 8];
    ctx.strokeStyle = K.grid; ctx.lineWidth = 1;
    for (const y of rows) { ctx.beginPath(); ctx.moveTo(lab, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.fillStyle = K.text; ctx.font = '600 11px system-ui';
    ctx.fillText('A', 12, (rows[0] + rows[1]) / 2 + 4); ctx.fillText('AV', 8, (rows[1] + rows[2]) / 2 + 4); ctx.fillText('V', 12, (rows[2] + rows[3]) / 2 + 4);
    const dur = this.src.loop || this.src.duration, t0 = t - winS * 0.85;
    const X = (tt) => lab + ((tt - t0) / winS) * (w - lab);
    const evs = []; // events near the window, unrolled over the loop
    const k = Math.floor(t / dur);
    const S0 = this.src.loopStart || 0;
    for (const kk of [k - 1, k]) for (const e of this.src.events) { const tt = e.t - S0 + kk * dur; if (tt > t0 - 1 && tt < t + 0.3) evs.push({ e, tt }); }
    ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (const c2 of this.src.continuous || []) {
      if (c2.type === 'af' || c2.type === 'flutter') {
        ctx.strokeStyle = K.atrialAlt;
        const step = c2.type === 'af' ? 0.07 : (c2.params.cycle || 0.2);
        for (let tt = Math.floor(t0 / step) * step; tt < t; tt += step) {
          const jit = c2.type === 'af' ? ((Math.sin(tt * 91.7) * 0.5 + 0.5) * 0.6) : 0;
          ctx.beginPath(); ctx.moveTo(X(tt), rows[0] + jit * 20); ctx.lineTo(X(tt + 0.04), rows[1] - (c2.type === 'af' ? 6 : 0)); ctx.stroke();
        }
      }
      if (c2.type === 'vf' || c2.type === 'tdp') {
        ctx.strokeStyle = K.block;
        for (let tt = Math.floor(t0 / 0.09) * 0.09; tt < t; tt += 0.09) { ctx.beginPath(); ctx.moveTo(X(tt), rows[2] + 4 + ((tt * 37) % 1) * 20); ctx.lineTo(X(tt + 0.05), rows[3] - ((tt * 53) % 1) * 20); ctx.stroke(); }
      }
    }
    for (const { e, tt } of evs) {
      if (tt > t) continue;
      if (e.kind === 'P' && e.type !== 'flutter' && !e.hidden) {
        ctx.strokeStyle = e.type === 'sinus' ? K.atrial : K.atrialAlt;
        if (e.type === 'retro') { ctx.beginPath(); ctx.moveTo(X(tt), rows[1]); ctx.lineTo(X(tt + 0.05), rows[0]); ctx.stroke(); }
        else { ctx.beginPath(); ctx.moveTo(X(tt), rows[0]); ctx.lineTo(X(tt + 0.05), rows[1]); ctx.stroke(); }
        if (e.conducted && e.qrs) {
          const tq = e.qrs.t + (tt - e.t);
          const tEnd = Math.min(t, tq);
          const f = (tEnd - (tt + 0.05)) / Math.max(0.01, tq - (tt + 0.05));
          if (f > 0) { ctx.beginPath(); ctx.moveTo(X(tt + 0.05), rows[1]); ctx.lineTo(X(tt + 0.05 + f * (tq - tt - 0.05)), rows[1] + f * (rows[2] - rows[1])); ctx.stroke(); }
        } else if (e.type !== 'retro') {
          const tEnd = Math.min(t, tt + 0.16); const f = (tEnd - tt - 0.05) / 0.11;
          if (f > 0) {
            ctx.strokeStyle = K.block; const xe = X(tt + 0.05 + f * 0.11), ye = rows[1] + f * (rows[2] - rows[1]) * (e.block === 'his' ? 0.8 : 0.45);
            ctx.beginPath(); ctx.moveTo(X(tt + 0.05), rows[1]); ctx.lineTo(xe, ye); ctx.stroke();
            if (f >= 1) { ctx.beginPath(); ctx.moveTo(xe - 6, ye + 3); ctx.lineTo(xe + 6, ye - 3); ctx.stroke(); }
          }
        }
      }
      if (e.kind === 'QRS' && !e.from && e.origin !== 'ventricular' && e.morph !== 'paced' && e.morph !== 'idio' && (this.src.continuous || []).some((c) => c.type === 'af' || c.type === 'flutter')) {
        ctx.strokeStyle = K.atrialAlt; ctx.beginPath(); ctx.moveTo(X(tt - 0.12), rows[1]); ctx.lineTo(X(tt), rows[2]); ctx.stroke();
      }
      if (e.kind === 'QRS') {
        const vent = e.origin === 'ventricular' || e.morph === 'idio' || e.morph === 'paced';
        ctx.strokeStyle = vent ? K.vent : K.cond;
        if (vent) {
          const ym = (rows[2] + rows[3]) / 2; ctx.fillStyle = ctx.strokeStyle;
          ctx.beginPath(); ctx.arc(X(tt), ym, 3, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.moveTo(X(tt), ym); ctx.lineTo(X(tt + e.dur), rows[2]); ctx.moveTo(X(tt), ym); ctx.lineTo(X(tt + e.dur), rows[3]); ctx.stroke();
        } else { ctx.beginPath(); ctx.moveTo(X(tt), rows[2]); ctx.lineTo(X(tt + e.dur * 0.7), rows[3]); ctx.stroke(); }
      }
      if (e.kind === 'spike') {
        ctx.strokeStyle = K.spike; const y = e.chamber === 'A' ? rows[0] : rows[2];
        ctx.beginPath(); ctx.moveTo(X(tt), y - 6); ctx.lineTo(X(tt), y + 10); ctx.stroke();
      }
    }
    // playhead
    ctx.strokeStyle = K.playhead; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(t), 0); ctx.lineTo(X(t), h); ctx.stroke();
  }
}
