// A real human heart in 3D, drawn as a hologram you can turn. The surface comes from a segmented body scan (see
// tools/heart/bake_mesh.py for the source and licence). A gold wave runs over it, driven by the SAME event list that drew
// the ECG: SA node, across the atria, a pause in the AV node, down the bundles, out through the Purkinje fibers.
// Plain WebGL 2, no library. Without WebGL 2 the host shows a still picture of the same heart.
const BEAT = `// how the muscle moves, sized from published normals: the base sinks about 13 mm toward the apex, the apex twists about 7 degrees
// (counterclockwise seen from below), the outside narrows a little and the lining much more, so the walls thicken
vec3 beat(vec3 q, float thick, float at, float pipe){ float h = dot(q - gp, gn), w = smoothstep(.02, -.30, h) * (1. - pipe); vec3 ax = gp + gn * h, d = q - ax;
  float th = -sys * .12 * smoothstep(.0, -.5, h) * (1. - pipe); d = d * cos(th) + cross(gn, d) * sin(th);
  d *= 1. - sys * mix(.05, .17, thick) * w - kick * .05 * at * smoothstep(.03, .15, h) * (1. - smoothstep(.28, .42, h));
  // the lower vena cava is held by the diaphragm, so the floor beside it stays put
  return ax + d - gn * sys * .10 * smoothstep(.04, .5, distance(q, pin)) * smoothstep(-.55 + .5 * pipe * (1. - smoothstep(.2, .5, distance(q, pin))), .02, h) * (1. - smoothstep(.06, .42, h)); }`;
const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec4 n; layout(location=2) in float tag; layout(location=3) in vec3 f0; layout(location=4) in vec3 f1;
uniform mat4 vp; uniform mat3 rot; uniform vec3 gp, gn, pin; uniform float sys, kick; uniform int kind; uniform vec3 aO0, aO1, vO0, vO1; uniform vec2 slow;
out vec3 N, P, V; out float fat, T, isA; flat out float left;
${BEAT}
void main(){
  int t = int(tag + .5); vec3 q = beat(p, kind == 1 ? 1. : 0., kind < 2 ? float(t & 1) : 0., kind == 2 || kind == 3 ? 1. : 0.); vec4 v = vec4(q, 1.); gl_Position = vp * v; N = rot * n.xyz; P = p; V = rot * q; fat = n.w;
  isA = float(t & 1); left = float((t >> 1) & 1); vec3 d0 = f0 * 255., d1 = f1 * 255.;
  vec3 a = isA > .5 ? aO0 + d0 * slow.x : vO0 + d0 * slow.y, b = isA > .5 ? aO1 + d1 * slow.x : vO1 + d1 * slow.y;
  T = min(min(min(a.x, a.y), min(a.z, b.x)), min(b.y, b.z));
}`;
const NOISE = `float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
const FS = `#version 300 es
precision highp float; precision highp int;
in vec3 N, P, V; in float fat, T, isA; flat in float left; out vec4 o;
uniform int kind; uniform float now, clock, ghost; uniform vec4 aS, vS; uniform vec3 gold, amber; uniform float real;
${NOISE}
float fbm(vec3 x){ return noise(x) * .6 + noise(x * 2.1 + 7.3) * .4; }
float chaos(vec3 p, float r){ float a = noise(p * 4.2 + vec3(0., clock * r, clock * r * .6)), b = noise(p * 5.1 - vec3(clock * r * .8, 0., 3.)); return smoothstep(.10, .0, abs(a - b)); }
void main(){
  vec3 n = normalize(N); if (!gl_FrontFacing) n = -n; vec3 e = normalize(vec3(0., 0., 3.4) - V);
  bool muscle = kind < 2; float grain = 0.;
  if (muscle) { // fine relief: fibers that wrap the ventricles, lobules in the fat
    vec3 w = vec3(P.x + P.z * .55, P.y, P.z - P.x * .5); float g0 = fbm(w * vec3(9., 9., 48.)), g1 = fbm((w + vec3(.003, .0, .006)) * vec3(9., 9., 48.));
    float l0 = fbm(P * 30.), l1 = fbm((P + .008) * 30.); float d = mix((g1 - g0) * .8, (l1 - l0) * 1.25, fat); n = normalize(n + d * vec3(.7, .55, .3)); grain = mix(g0, l0, fat) - .5; }
  vec3 L = normalize(vec3(-.45, .75, .62)), L2 = normalize(vec3(.8, -.15, .35)); float dif = max(dot(n, L), 0.), fill = max(dot(n, L2), 0.);
  float nv = clamp(dot(n, e), 0., 1.), rim = pow(1. - nv, 2.6), sp = pow(max(dot(n, normalize(L + e)), 0.), 46.), sp2 = pow(max(dot(n, normalize(L + e)), 0.), 9.);
  vec3 base = kind == 0 ? mix(vec3(.105, .36, .56), vec3(.40, .62, .70), fat * .8) : kind == 1 ? vec3(.10, .30, .47) : kind == 2 ? vec3(.46, .42, .56) : kind == 3 ? vec3(.13, .37, .68) : kind == 4 ? vec3(.92, .52, .50) : vec3(.20, .42, .80);
  if (kind == 0 && isA > .5) base = mix(base, vec3(.17, .43, .62), .6);
  vec3 flesh = kind == 0 ? mix(vec3(.52, .13, .11), vec3(.86, .68, .42), fat * .85) : kind == 1 ? vec3(.50, .16, .14) : kind == 2 ? vec3(.80, .42, .36) : kind == 3 ? vec3(.34, .38, .58) : kind == 4 ? vec3(.78, .16, .12) : vec3(.27, .30, .52);
  if (kind == 0 && isA > .5) flesh = mix(flesh, vec3(.60, .24, .20), .7);
  base = mix(base, flesh, real);
  base *= 1. + grain * .5;
  vec3 c = base * (.13 + dif * .95 + fill * .26) + mix(vec3(.55, .85, 1.), vec3(1., .95, .9), real) * (sp * .38 + sp2 * .07) + mix(vec3(.22, .72, 1.), vec3(.55, .35, .32), real) * rim * mix(.75, .4, real);
  c *= .97 + .03 * sin(gl_FragCoord.y * 1.6);                                // the faintest scan line
  float a = mix(1., kind == 1 && ghost > 0. ? .55 : .10 + rim * .75 + sp * .4, ghost), g = 0., tail = 0.;
  if (muscle) {
    vec4 S = isA > .5 ? aS : vS;                                             // start, recovery, chaos rate, strength
    if (S.z > 0.) { g = chaos(P, S.z) * .9; tail = .16; }
    else { float w = (noise(P * 11.) - .5) * .006, age = now - S.x - T - w;
      float on = smoothstep(-.006, .004, age), rec = 1. - smoothstep(S.y - .05, S.y + .03, now - S.x - T * .3);
      g = on * exp(-max(age, 0.) / .016); tail = on * rec * (.09 + .22 * exp(-max(age, 0.) / .09)); }
    float spark = .72 + .56 * noise(P * 46. + vec3(0., clock * 2.2, clock * 1.4)); float edge = smoothstep(.1, .8, abs(isA * 2. - 1.)) * S.w; g *= edge * spark; tail *= edge * (.8 + .4 * spark); }
  c = mix(c, c * vec3(1.15, .92, .62), clamp(tail * 1.6, 0., .8)) + gold * g * (.30 + .52 * dif + .5 * sp2 + .4 * rim) + amber * tail * (.30 + .6 * dif);
  a = max(a, clamp(g + tail * .6, 0., 1.)); o = vec4(c * a, a);
}`;
// conduction fibers: ribbons that always face the viewer
const LV = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 d; layout(location=2) in vec4 k; // side, seconds, width, stage
layout(location=3) in float id; uniform mat4 vp; uniform vec2 px; uniform vec3 gp, gn, pin; uniform float sys, wide, kick; out float s, t, st, w; flat out float br;
${BEAT}
void main(){ vec3 q = beat(p, 1., 0., 0.);
  vec4 a = vp * vec4(q, 1.), b = vp * vec4(q + d * .01, 1.); vec2 u = normalize((b.xy / b.w - a.xy / a.w) / px + 1e-6), m = vec2(-u.y, u.x);
  gl_Position = a + vec4(m * px * k.x * k.z * wide * a.w, 0., 0.); s = k.x; t = k.y; st = k.w; w = k.z; br = id; }`;
const LF = `#version 300 es
precision highp float; in float s, t, st, w; flat in float br; out vec4 o; uniform vec4 head[4]; uniform float rest, block[5]; uniform vec3 gold, amber, stop; uniform vec2 loop;
void main(){ float core0 = exp(-s * s * 9.), halo0 = exp(-s * s * 2.6);
  if (st > 3.5) { if (abs(br - loop.x) > .5) discard; float d = fract(loop.y - t); o = vec4((gold * core0 * 1.5 + amber * halo0 * .9) * exp(-d * 3.4) + amber * core0 * .28, 0.); return; }
  int i = int(st + .5); vec4 H = head[i]; float core = exp(-s * s * 9.), halo = exp(-s * s * 2.6); // H: position of the front 0..1+, lit, tail length, cut-off
  float cut = br > .5 && br < 5. ? block[int(br + .5)] : 0.; float on = H.y * (1. - cut) * step(t, H.w), d = H.x - t;
  float f = on * smoothstep(-.02, .01, d) * exp(-max(d, 0.) / H.z); vec3 c = amber * core * rest * (.35 + .4 * w) + (gold * core * 1.25 + amber * halo * .6) * f;
  c += stop * core * cut * .5; o = vec4(c, 0.); }`;
const DF = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform vec3 col; uniform float amt; void main(){ float r = dot(u, u); o = vec4(col * amt * (exp(-r * 22.) * 1.5 + exp(-r * 5.) * .5) * smoothstep(1., .5, r), 0.); }`;
const DV = `#version 300 es
layout(location=0) in vec2 q; uniform vec4 c; uniform vec2 px; uniform float size; out vec2 u; void main(){ u = q; gl_Position = c + vec4(q * px * size * c.w, 0., 0.); }`;
const QV = `#version 300 es
layout(location=0) in vec2 q; out vec2 u; void main(){ u = q * .5 + .5; gl_Position = vec4(q, 0., 1.); }`;
const BF = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D tex; uniform vec2 dir; uniform float pick;
void main(){ vec3 c = vec3(0.); float w = 0.; for (int i = -6; i <= 6; i++) { float k = exp(-float(i * i) / 14.); vec3 s = texture(tex, u + dir * float(i)).rgb;
  if (pick > .5) s *= smoothstep(.20, .5, s.g - s.b); c += s * k; w += k; } o = vec4(c / w, 1.); }`;
const CF = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D tex, glow; void main(){ vec4 a = texture(tex, u); vec3 g = texture(glow, u).rgb; o = vec4(a.rgb + g * .85, clamp(a.a + max(g.r, g.g) * .5, 0., 1.)); }`;

const KIND = { outer: 0, inner: 1, artery: 2, vein: 3, coronary: 4, cvein: 5 }, FAR = 90;
const BRANCH = { LA: 1, LP: 2, LS: 3, RA: 4, flutter: 11, avnrt: 12, avrt: 13, vt: 14 };
let data; // one download, shared by every heart on the page
const load = () => (data ||= Promise.all([fetch('assets/heart3d.json').then((r) => r.json()), fetch('assets/heart3d.bin').then((r) => r.arrayBuffer())]).then(([m, b]) => ({ m, b })).catch((e) => { data = null; throw e; }));

// Where a beat starts in the ventricles: [LV network, RV network, RV outflow, LV side wall, apex, RV lead tip], seconds after onset
const V_FROM = {
  normal: [0, 0.006], rbbb: [0], rbbb_lafb: [0], lbbb: [FAR, 0], pvc_rv: [FAR, FAR, 0], pvc_lv: [FAR, FAR, FAR, 0], vt: [FAR, FAR, FAR, 0], pvc_apex: [FAR, FAR, FAR, FAR, 0],
  idio: [FAR, FAR, FAR, FAR, 0], paced: [FAR, FAR, FAR, FAR, FAR, 0], wpw: [0.035, 0.041, FAR, 0], wpw_full: [FAR, FAR, FAR, 0],
};
// In the atria: [SA node, left atrial roof where Bachmann's bundle lands, AV node, low right atrium]
const A_FROM = { sinus: [0], flat: [0], retro: [FAR, FAR, 0], ect1: [FAR, FAR, FAR, 0], ect3: [FAR, FAR, 0.01, 0.02], ect2: [FAR, 0], ect4: [FAR, 0] };
const six = (a = []) => [0, 1, 2, 3, 4, 5].map((i) => a[i] ?? FAR);

const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const reduced = () => document.documentElement.dataset.motion === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches;

export class Heart3D {
  constructor(host, { sway = true, inside = false, natural = false, zoom = 1, yaw = 0.32, pitch = 0.05 } = {}) {
    Object.assign(this, { host, sway, zoom, home: [yaw, pitch], yaw, pitch, vy: 0, vp_: 0, real: natural ? 1 : 0, ghost: inside ? 1 : 0, ghostTo: inside ? 1 : 0, at: 0, touched: -1e9 });
    host.classList.add('h3');
    const cv = this.cv = document.createElement('canvas'); cv.className = 'h3-canvas'; cv.tabIndex = 0; cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', 'Three-dimensional human heart. A gold wave shows the electrical impulse. Drag, or use the arrow keys, to turn it.');
    host.appendChild(cv);
    const still = () => { host.classList.add('h3-still'); cv.remove(); host.insertAdjacentHTML('beforeend', '<img class="h3-pic" src="assets/heart3d.webp" alt="Front of a human heart with its coronary vessels">'); this.dead = true; };
    const gl = this.gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    this.ready = gl ? load().then((d) => { this.init(d); this.draw(); host.classList.add('on'); }).catch((e) => { console.warn('3D heart:', e.message); still(); }) : Promise.resolve(still());
    if (!gl) return;
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (!this.dead) still(); });
    this.input(); this.seen = true;
    if ('IntersectionObserver' in window) { this.io = new IntersectionObserver((x) => { this.seen = x[x.length - 1].isIntersecting; }); this.io.observe(host); }
  }
  input() {
    const cv = this.cv; let id = null, x = 0, y = 0;
    cv.onpointerdown = (e) => { id = e.pointerId; x = e.clientX; y = e.clientY; cv.setPointerCapture(id); cv.classList.add('grab'); this.vy = this.vp_ = 0; };
    cv.onpointermove = (e) => { if (e.pointerId !== id) return; const k = 5.2 / cv.clientWidth; this.vy = (e.clientX - x) * k; this.vp_ = (e.clientY - y) * k; x = e.clientX; y = e.clientY; this.turn(this.vy, this.vp_); };
    cv.onpointerup = cv.onpointercancel = () => { id = null; cv.classList.remove('grab'); this.touched = performance.now(); };
    this.held = () => id !== null;
    cv.ondblclick = () => this.face(0);
    cv.onkeydown = (e) => { const d = { ArrowLeft: [-0.18, 0], ArrowRight: [0.18, 0], ArrowUp: [0, -0.14], ArrowDown: [0, 0.14] }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); this.turn(...d); };
  }
  turn(a, b) { this.yaw += a; this.pitch = Math.max(-1.25, Math.min(1.25, this.pitch + b)); this.goal = null; this.touched = performance.now(); if (this.idle()) this.draw(); }
  face(yaw, pitch = this.home[1]) { this.goal = [this.yaw + ((((yaw + this.home[0] - this.yaw) % 6.2832) + 9.4248) % 6.2832) - 3.1416, pitch]; this.touched = performance.now(); if (reduced()) { [this.yaw, this.pitch] = this.goal; this.goal = null; } this.kick(); }
  inside(on) { this.ghostTo = on ? 1 : 0; if (reduced()) this.ghost = this.ghostTo; this.kick(); }
  natural(on) { this.real = on ? 1 : 0; this.draw(); }
  idle() { return performance.now() - (this.last_ || 0) > 120; } // nobody is calling update(): draw on demand
  kick() { const go = () => { if (!this.dead && this.idle() && (this.goal || this.ghost !== this.ghostTo)) { this.draw(); requestAnimationFrame(go); } }; setTimeout(go, 130); this.draw(); }

  program(v, f) {
    const gl = this.gl, p = gl.createProgram(), sh = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([k, s]) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); return x; });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || sh.length);
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); }
    return { p, u };
  }
  init({ m, b }) {
    const gl = this.gl, n = m.verts, pad = (x) => x + ((4 - (x % 4)) % 4); this.meta = m;
    let at = 0; const take = (len) => { const s = at; at = pad(at + len); return s; };
    const oP = take(n * 6), oN = take(n * 4), oT = take(n), oF = take(n * 6), oI = at;
    this.surf = this.program(VS, FS); this.line = this.program(LV, LF); this.dot = this.program(DV, DF); this.blur = this.program(QV, BF); this.comp = this.program(QV, CF);
    const vb = gl.createBuffer(), va = this.va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(b, 0, oI), gl.STATIC_DRAW);
    const attr = (i, c, t, norm, s, o) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, c, t, norm, s, o); };
    attr(0, 3, gl.SHORT, true, 6, oP); attr(1, 4, gl.BYTE, true, 4, oN); attr(2, 1, gl.UNSIGNED_BYTE, false, 1, oT); attr(3, 3, gl.UNSIGNED_BYTE, true, 6, oF); attr(4, 3, gl.UNSIGNED_BYTE, true, 6, oF + 3);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(b, oI), gl.STATIC_DRAW); this.it = m.wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT; this.isz = m.wide ? 4 : 2;
    // how far the wave travels for each starting pattern, so a beat fills the ventricles in exactly the width of its QRS
    const F = new Uint8Array(b, oF, n * 6), T = new Uint8Array(b, oT, n), mus = m.parts.filter((p) => p.kind === 'inner' || p.kind === 'outer').reduce((s, p) => s + p.count, 0);
    this.reach = {}; const vi = [], ai = []; for (let i = 0; i < n; i += 7) if (F[i * 6] | F[i * 6 + 1] | F[i * 6 + 2]) (T[i] & 1 ? ai : vi).push(i);
    const far = (list, from) => { const d = list.map((i) => Math.min(...from.map((o, j) => (o >= FAR ? 1e3 : F[i * 6 + j])))).sort((a, c) => a - c); return Math.max(20, d[Math.floor(d.length * 0.95)] || 60); };
    for (const [k, f] of Object.entries(V_FROM)) this.reach[k] = far(vi, f); for (const [k, f] of Object.entries(A_FROM)) this.reach[k] = far(ai, f); void mus;
    // fibers
    const V = [], I = []; let base = 0;
    for (const l of m.lines) { const p = l.p, L = p.length; p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], c = p[Math.min(L - 1, i + 1)], d = [0, 1, 2].map((j) => c[j] - a[j]), len = Math.hypot(...d) || 1, t = l.t ? l.t[i] : l.a + (l.b - l.a) * (i / (L - 1)); for (const s of [-1, 1]) V.push(...q, ...d.map((x) => x / len), s, t, l.w, l.s, BRANCH[l.n] || 0); if (i) I.push(base + i * 2 - 2, base + i * 2 - 1, base + i * 2, base + i * 2, base + i * 2 - 1, base + i * 2 + 1); }); base += L * 2; }
    this.la = gl.createVertexArray(); gl.bindVertexArray(this.la); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
    attr(0, 3, gl.FLOAT, false, 44, 0); attr(1, 3, gl.FLOAT, false, 44, 12); attr(2, 4, gl.FLOAT, false, 44, 24); attr(3, 1, gl.FLOAT, false, 44, 40);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); this.ln = I.length;
    this.qa = gl.createVertexArray(); gl.bindVertexArray(this.qa); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); attr(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    this.on = true;
  }
  target(w, h) { // multisampled scene, its flat copy, and two small layers for the glow
    const gl = this.gl; if (this.tw === w && this.th === h) return; this.tw = w; this.th = h;
    for (const x of this.junk || []) x();
    const J = this.junk = [], tex = (a, b) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, a, b, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); J.push(() => { gl.deleteTexture(t); gl.deleteFramebuffer(f); }); return { t, f, w: a, h: b }; };
    const ms = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    for (const [k, a] of [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, k, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, r); J.push(() => gl.deleteRenderbuffer(r)); }
    J.push(() => gl.deleteFramebuffer(f)); this.scene = f; this.flat = tex(w, h); const s = 5; this.g1 = tex(Math.ceil(w / s), Math.ceil(h / s)); this.g2 = tex(Math.ceil(w / s), Math.ceil(h / s));
  }

  setSource(src) { this.src = src; this.qrs = src.events.filter((e) => e.kind === 'QRS'); this.ps = src.events.filter((e) => e.kind === 'P' && e.type !== 'flutter'); this.cont = src.continuous || []; }
  last(list, t) { let lo = 0, hi = list.length - 1, a = null; while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m].t <= t) { a = list[m]; lo = m + 1; } else hi = m - 1; } return a; }
  resize() {}
  update(t) { this.at = t; this.last_ = performance.now(); if (this.on && !this.dead && this.seen && !document.hidden) this.draw(); }

  // everything the shaders need to know about this instant of the ECG
  state(t) {
    const none = { aS: [-99, 0.2, 0, 0], vS: [-99, 0.3, 0, 0], aO: six(), vO: six(), slow: [1e-3, 1e-3], head: [], sa: 0, av: 0, stop: 0, sys: 0, kick: 0, cut: [0, 0, 0, 0, 0], loop: [0, 0] };
    if (!this.src) return none;
    const s = none, P = this.last(this.ps, t), Q = this.last(this.qrs, t), c = this.cont.find((k) => t >= k.t0 && t < k.t1), dead = (x, a, b, k = 0.06) => [x, a, k, b];
    const vChaos = c && (c.type === 'vf' || c.type === 'tdp'), aChaos = c && (c.type === 'af' || c.type === 'flutter');
    const nextQ = this.qrs.find((q) => q.t > t), pq = P && P.conducted && P.qrs ? P.qrs : null;
    if (c?.type === 'flutter') s.aS = [-99, 0.2, 0, 0]; else if (aChaos) s.aS = [0, 1, 5.5, 1];
    else if (P) { const f = A_FROM[P.type] || A_FROM.sinus, r = this.reach[P.type] || this.reach.sinus; s.aO = six(f); s.slow[0] = 0.095 / r; s.aS = [P.t, 0.26, 0, 1]; }
    if (P && !aChaos) { const k = (t - P.t - 0.08) / 0.17; if (k > 0 && k < 1) s.kick = Math.sin(Math.PI * k); } // the atrial kick follows the P wave; none in fibrillation or flutter
    if (vChaos) s.vS = [0, 1, c.type === 'vf' ? 4.5 : 3, 1];
    else if (Q) { const m = V_FROM[Q.morph] ? Q.morph : 'normal'; s.vO = six(V_FROM[m]); s.slow[1] = (Q.dur * 0.95) / this.reach[m]; s.vS = [Q.t, Q.qt - 0.06, 0, 1]; const a = t - Q.t; if (a > 0.03 && a < Q.qt + 0.08) s.sys = Math.sin((Math.PI * (a - 0.03)) / (Q.qt + 0.05)) ** 1.3; }
    // fibers: a front position per stage (0 atrial muscle bundles, 1 AV node and His, 2 bundle branches, 3 Purkinje fibers)
    const pa = P ? t - P.t : 9, viaNode = P && (P.type === 'sinus' || P.type === 'flat' || /^ect/.test(P.type || ''));
    s.head[0] = !aChaos && viaNode && P.type !== 'ect2' && P.type !== 'ect4' ? dead(pa / (100 * s.slow[0]), pa < 0.4 ? 1 : 0, 9, 0.3) : [0, 0, 1, 9];
    // the wave reaches the AV node partway through the P wave, waits there, and the His bundle fires about 45 ms before the QRS
    const HV = 0.045, his = (q) => (/^wpw/.test(q.morph || '') ? 0.02 : -HV), in_ = this.meta.avt * s.slow[0];
    if (viaNode && !aChaos) { const end = pq ? Math.max(in_ + 0.03, pq.t - P.t + his(pq)) : 0.16, blocked = !pq; s.head[1] = dead((pa - in_) / (end - in_), pa > in_ && pa < end + 0.25 ? 1 : 0, blocked ? 0.5 : 9, 0.35); if (blocked && pa > 0.12 && pa < 0.55) s.stop = 1 - Math.abs(pa - 0.33) / 0.22; s.av = pa <= in_ ? 0 : pa < end + 0.02 ? 1 : Math.max(0, 1 - (pa - end) / 0.26); } else s.head[1] = [0, 0, 1, 9];
    const net = (q) => q && !vChaos && ['normal', 'rbbb', 'rbbb_lafb', 'lbbb', 'wpw'].includes(V_FROM[q.morph] ? q.morph : 'normal'), soon = net(nextQ) && nextQ.origin !== 'ventricular' && nextQ.t + his(nextQ) <= t, look = soon ? nextQ : net(Q) ? Q : null, qa = look ? t - look.t : 9, b0 = look ? (qa - his(look)) / HV : 0;
    s.head[2] = look && b0 >= 0 ? dead(b0, b0 < 9 ? 1 : 0, 9, 0.7) : [0, 0, 1, 9]; s.head[3] = look ? dead((qa - his(look) - HV + 0.004) / 0.034, qa < 0.4 ? 1 : 0, 9, 0.55) : [0, 0, 1, 9];
    if (aChaos && look) { s.head[1] = dead((qa + 0.09 + HV) / 0.09, qa < 0.2 ? 1 : 0, 9, 0.35); s.av = qa < 0.2 ? 1 - qa / 0.2 : 0; }
    const m = Q?.morph || nextQ?.morph; if (m === 'rbbb' || m === 'rbbb_lafb') s.cut[4] = 1; if (m === 'rbbb_lafb') s.cut[1] = 1; if (m === 'lbbb') s.cut[1] = s.cut[2] = s.cut[3] = 1;
    // re-entry: one lap per beat (flutter: one lap per flutter wave)
    const mode = this.src.heart, id = { avnrt: 12, avrt_o: 13, avrt_a: 13, vt: 14 }[mode];
    if (c?.type === 'flutter') s.loop = [11, (t / (c.params?.cycle || 0.2)) % 1];
    else if (id && Q) { const rr = Math.max(0.2, Math.min(0.9, nextQ ? nextQ.t - Q.t : 0.36)), ph = ((t - Q.t) / rr + (id === 13 ? 0.2 : 0)) % 1; s.loop = [id, mode === 'avrt_a' ? 1 - ph : ph]; }
    s.sa = P && !aChaos && (P.type === 'sinus' || P.type === 'flat') && pa < 0.3 ? Math.min(1, pa / 0.008) * Math.exp(-Math.max(0, pa - 0.02) / 0.09) : 0;
    return s;
  }

  draw() {
    if (!this.on || this.dead) return; const gl = this.gl, cv = this.cv, now = performance.now(), dt = Math.min(0.05, (now - (this.t0 || now)) / 1000), calm = reduced(); this.t0 = now;
    // turning: follow the hand, glide a little, then drift back to a slow sway around the front
    if (!this.held() && !calm) {
      if (this.goal) { const k = 1 - Math.exp(-dt * 6); this.yaw += (this.goal[0] - this.yaw) * k; this.pitch += (this.goal[1] - this.pitch) * k; if (Math.abs(this.goal[0] - this.yaw) + Math.abs(this.goal[1] - this.pitch) < 0.002) this.goal = null; }
      else if (Math.abs(this.vy) + Math.abs(this.vp_) > 0.0004) { this.yaw += this.vy; this.pitch = Math.max(-1.25, Math.min(1.25, this.pitch + this.vp_)); const k = Math.exp(-dt * 4); this.vy *= k; this.vp_ *= k; }
      else if (this.sway && now - this.touched > 6000) { this.sw = (this.sw || 0) + dt; const g = Math.min(1, (now - this.touched - 6000) / 4000), yaw = this.home[0] + 0.42 * Math.sin(this.sw * 0.28), k = (1 - Math.exp(-dt * 1.2)) * g; const off = ((yaw - this.yaw + 9.4248) % 6.2832 + 6.2832) % 6.2832 - 3.1416; this.yaw += off * k; this.pitch += (this.home[1] - this.pitch) * k; }
    }
    if (this.ghost !== this.ghostTo) { const d = this.ghostTo - this.ghost, s = dt * 2.6; this.ghost = Math.abs(d) <= s ? this.ghostTo : this.ghost + Math.sign(d) * s; }
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.max(2, Math.round(cv.clientWidth * dpr)), h = Math.max(2, Math.round(cv.clientHeight * dpr)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } this.target(w, h);
    const S = this.state(this.at), cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    // scan axes (x left, y back, z up) to view axes (x right, y up, z to the viewer), then yaw and pitch
    const X = [cy, 0, -sy], Y = [-sy, 0, -cy], Z = [0, 1, 0], pit = ([a, b, c]) => [a, cp * b - sp * c, sp * b + cp * c], c0 = pit(X), c1 = pit(Y), c2 = pit(Z);
    const R = new Float32Array([...c0, ...c1, ...c2]), asp = w / h, f = 3.9 * this.zoom * Math.min(1, asp * 1.04), D = 3.4, MV = new Float32Array([...c0, 0, ...c1, 0, ...c2, 0, 0, -0.06, -D, 1]), PR = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, -1.5, -1, 0, 0, -5, 0]), M = mul(PR, MV);
    const gold = [1, 0.74, 0.27], amber = [1, 0.5, 0.1], px = [2 / w, 2 / h];
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.scene); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const q = this.surf, u = q.u; gl.useProgram(q.p); gl.bindVertexArray(this.va);
    gl.uniformMatrix4fv(u.vp, false, M); gl.uniformMatrix3fv(u.rot, false, R); gl.uniform3fv(u.gp, this.meta.plane.p); gl.uniform3fv(u.gn, this.meta.plane.n); gl.uniform3fv(u.pin, this.meta.marks.ivc); gl.uniform1f(u.sys, calm ? 0 : S.sys); gl.uniform1f(u.kick, calm ? 0 : S.kick);
    gl.uniform3fv(u.aO0, S.aO.slice(0, 3)); gl.uniform3fv(u.aO1, S.aO.slice(3)); gl.uniform3fv(u.vO0, S.vO.slice(0, 3)); gl.uniform3fv(u.vO1, S.vO.slice(3)); gl.uniform2fv(u.slow, S.slow);
    gl.uniform4fv(u.aS, S.aS); gl.uniform4fv(u.vS, S.vS); gl.uniform1f(u.now, this.at); gl.uniform1f(u.clock, this.at % 60); gl.uniform1f(u.ghost, this.ghost); gl.uniform1f(u.real, this.real); gl.uniform3fv(u.gold, gold); gl.uniform3fv(u.amber, amber);
    const part = (p) => { gl.uniform1i(u.kind, KIND[p.kind]); gl.drawElements(gl.TRIANGLES, p.count, this.it, p.start * this.isz); }, all = this.meta.parts;
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND);
    if (this.ghost < 1) { gl.colorMask(false, false, false, false); for (const p of all) part(p); gl.colorMask(true, true, true, true); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (this.ghost > 0.02) { gl.clear(gl.DEPTH_BUFFER_BIT); for (const p of all) if (p.kind === 'inner') part(p); gl.depthMask(false); if (this.ghost < 1) gl.disable(gl.DEPTH_TEST); }
    for (const p of all) if (p.kind !== 'inner' || !this.ghost) part(p);
    // light: added on top, brighter when you look inside
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE);
    const l = this.line; gl.useProgram(l.p); gl.bindVertexArray(this.la); gl.uniformMatrix4fv(l.u.vp, false, M); gl.uniform2fv(l.u.px, px); gl.uniform1f(l.u.wide, h * 0.0064 * this.zoom); gl.uniform3fv(l.u.gp, this.meta.plane.p); gl.uniform3fv(l.u.gn, this.meta.plane.n); gl.uniform3fv(l.u.pin, this.meta.marks.ivc); gl.uniform1f(l.u.sys, calm ? 0 : S.sys); gl.uniform1f(l.u.kick, calm ? 0 : S.kick);
    gl.uniform4fv(l.u.head, S.head.flat()); gl.uniform1f(l.u.rest, 0.10 + 0.55 * this.ghost); gl.uniform1fv(l.u.block, S.cut); gl.uniform2fv(l.u.loop, S.loop); gl.uniform3fv(l.u.gold, gold); gl.uniform3fv(l.u.amber, amber); gl.uniform3fv(l.u.stop, [1, 0.2, 0.25]);
    gl.drawElements(gl.TRIANGLES, this.ln, gl.UNSIGNED_SHORT, 0);
    const o = this.dot; gl.useProgram(o.p); gl.bindVertexArray(this.qa); gl.uniform2fv(o.u.px, px);
    const spot = (p, col, amt, size) => { if (amt < 0.01) return; const c = [0, 1, 2, 3].map((i) => M[i] * p[0] + M[4 + i] * p[1] + M[8 + i] * p[2] + M[12 + i]); gl.uniform4fv(o.u.c, c); gl.uniform3fv(o.u.col, col); gl.uniform1f(o.u.amt, amt); gl.uniform1f(o.u.size, h * size); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    spot(this.meta.marks.sa, gold, 0.12 + 0.2 * this.ghost + S.sa, 0.075); spot(this.meta.marks.av, S.stop > 0 ? [1, 0.2, 0.25] : gold, 0.08 + 0.2 * this.ghost + 0.75 * Math.max(S.av, S.stop), 0.06);
    // resolve, blur the gold, put it together
    gl.disable(gl.BLEND); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.scene); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.flat.f); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    const pass = (from, to, dx, dy, pick) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); gl.useProgram(this.blur.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, from.t); gl.uniform1i(this.blur.u.tex, 0); gl.uniform2f(this.blur.u.dir, dx / to.w, dy / to.h); gl.uniform1f(this.blur.u.pick, pick); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    pass(this.flat, this.g1, 1, 0, 1); pass(this.g1, this.g2, 0, 1, 0); pass(this.g2, this.g1, 2, 0, 0); pass(this.g1, this.g2, 0, 2, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.useProgram(this.comp.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.flat.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.g2.t); gl.uniform1i(this.comp.u.tex, 0); gl.uniform1i(this.comp.u.glow, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null);
  }
  destroy() { this.dead = true; this.io?.disconnect(); this.gl?.getExtension('WEBGL_lose_context')?.loseContext(); }
}
