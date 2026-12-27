// A real human heart in 3D, drawn as a hologram you can turn. The surface comes from a segmented body scan (see
// tools/heart/bake_mesh.py for the source and licence). A gold wave runs over it, driven by the SAME event list that drew
// the ECG: SA node, across the atria, a pause in the AV node, down the bundles, out through the Purkinje fibers.
// Three ways to see it: cut open (a slice through all four chambers, the back half drawn like a diagram, the front half left as faint
// glass), all glass, or whole. The slice carries the same arrival times as the surfaces, so the wave is seen crossing the wall.
// Plain WebGL 2, no library. Without WebGL 2 the host shows a still picture of the same heart.
const BEAT = `// how the muscle moves, sized from published normals: the base sinks about 13 mm toward the apex, the apex twists about 7 degrees
// (counterclockwise seen from below), the outside narrows a little and the lining much more, so the walls thicken
vec3 beat(vec3 q, float thick, float at, float pipe){ float h = dot(q - gp, gn), w = smoothstep(.02, -.30, h) * (1. - pipe); vec3 ax = gp + gn * h, d = q - ax;
  float th = -sys * .12 * smoothstep(.0, -.5, h) * (1. - pipe); d = d * cos(th) + cross(gn, d) * sin(th);
  d *= 1. - sys * mix(.05, .17, thick) * w - kick * .05 * at * smoothstep(.03, .15, h) * (1. - smoothstep(.28, .42, h));
  // the lower vena cava is held by the diaphragm, so the floor beside it stays put
  return ax + d - gn * sys * .10 * smoothstep(.04, .5, distance(q, pin)) * smoothstep(-.55 + .5 * pipe * (1. - smoothstep(.2, .5, distance(q, pin))), .02, h) * (1. - smoothstep(.06, .42, h)); }`;
const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec4 n; layout(location=2) in float tag; layout(location=3) in vec4 f0; layout(location=4) in vec4 f1; layout(location=5) in vec4 m;
uniform mat4 vp; uniform mat3 rot; uniform vec3 gp, gn, pin; uniform float sys, kick; uniform int kind; uniform vec4 aO0, aO1, vO0, vO1; uniform vec2 slow; uniform float lap;
out vec3 N, M, P, V; out vec2 ring; out float fat, T, isA, left, up, rim_;
${BEAT}
void main(){
  int t = int(tag + .5); isA = float(t & 1); up = float(t >> 3) / 31.; left = m.w;
  vec3 q = beat(p, kind == 1 ? 1. : kind == 6 ? n.w : 0., kind < 2 || kind == 6 ? isA : 0., kind == 2 || kind == 3 ? 1. : 0.); vec4 v = vec4(q, 1.); gl_Position = vp * v; N = rot * n.xyz; M = rot * m.xyz; rim_ = m.x; P = p; V = rot * q; fat = n.w;
  vec4 d0 = f0 * 255., d1 = f1 * 255.; ring = isA > .5 ? vec2(cos(d1.w * 6.28319 / lap), sin(d1.w * 6.28319 / lap)) : vec2(0.); // place in the flutter lap, as a direction so the seam never shows
  vec4 a = isA > .5 ? aO0 + d0 * slow.x : vO0 + d0 * slow.y, b = isA > .5 ? aO1 + d1 * slow.x : vO1 + d1 * slow.y;
  a = min(a, b); T = min(min(a.x, a.y), min(a.z, a.w));
}`;
const NOISE = `float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
// kind: 0 outside of the wall, 1 lining, 2 artery, 3 vein, 4 coronary artery, 5 coronary vein, 6 cut face, 7 valve, 8 chamber space
// mode: 0 solid, 1 solid but only behind the cut, 2 glass but only in front of it, 3 glass, 4 thin membrane behind the cut (valves), 5 vessel: one even layer of tinted glass that fades out where the scan ends
const FS = `#version 300 es
precision highp float; precision highp int;
in vec3 N, M, P, V; in vec2 ring; in float fat, T, isA, left, up, rim_; out vec4 o;
uniform int kind, mode; uniform float now, clock, glass, front; uniform vec4 aS, vS; uniform vec3 gold, amber, cp, cn; uniform vec3 look; // look: diagram, hologram, natural
${NOISE}
float fbm(vec3 x){ return noise(x) * .6 + noise(x * 2.1 + 7.3) * .4; }
float chaos(vec3 p, float r){ float a = noise(p * 4.2 + vec3(0., clock * r, clock * r * .6)), b = noise(p * 5.1 - vec3(clock * r * .8, 0., 3.)); return smoothstep(.10, .0, abs(a - b)); }
void main(){
  float side = dot(P - cp, cn); if ((mode == 1 && kind != 6 || mode == 4) && side > 0.) discard; if (mode == 2 && side < 0.) discard;
  bool see = mode > 1, muscle = kind < 2 || kind == 6, hollow = !gl_FrontFacing && !see;
  vec3 n = normalize(see || look.x > .5 && kind < 2 ? mix(N, M, see ? 1. : .55) : N); vec3 e = normalize(vec3(0., 0., 3.4) - V); if (mode > 2 ? dot(n, e) < 0. : !gl_FrontFacing) n = -n; float torn = mode > 2 ? 1. - smoothstep(.07, .30, length(fwidth(M))) : 1.; // where thin slivers of wall meet at an opening the light would fray, so it fades there
  float grain = 0.;
  if (muscle && !see) { // fine relief: fibers that wrap the ventricles, lobules in the fat. Quieter in the diagram look
    vec3 w = vec3(P.x + P.z * .55, P.y, P.z - P.x * .5); float g0 = fbm(w * vec3(9., 9., 48.)), g1 = fbm((w + vec3(.003, .0, .006)) * vec3(9., 9., 48.)), ft = kind == 0 ? fat : 0.;
    float l0 = fbm(P * 30.), l1 = fbm((P + .008) * 30.); float d = mix((g1 - g0) * .8, (l1 - l0) * 1.25, ft) * (1. - .8 * look.x); if (kind != 6) n = normalize(n + d * vec3(.7, .55, .3)); grain = (mix(g0, l0, ft) - .5) * (1. - .6 * look.x); }
  vec3 L = normalize(vec3(-.45, .75, .62)), L2 = normalize(vec3(.8, -.15, .35)); float dif = max(dot(n, L), 0.), fill = max(dot(n, L2), 0.);
  float nv = clamp(dot(n, e), 0., 1.), rim = pow(1. - nv, 2.6) * torn, sp = pow(max(dot(n, normalize(L + e)), 0.), 46.), sp2 = pow(max(dot(n, normalize(L + e)), 0.), 9.);
  vec3 holo = kind == 0 ? mix(vec3(.105, .36, .56), vec3(.40, .62, .70), fat * .8) : kind == 1 ? vec3(.10, .30, .47) : kind == 2 ? vec3(.46, .42, .56) : kind == 3 ? vec3(.13, .37, .68) : kind == 4 ? vec3(.92, .52, .50) : vec3(.20, .42, .80);
  if (kind == 0) holo = mix(holo, vec3(.17, .43, .62), .6 * up);
  vec3 flesh = kind == 0 ? mix(vec3(.52, .13, .11), vec3(.86, .68, .42), fat * .85) : kind == 1 ? vec3(.50, .16, .14) : kind == 2 ? vec3(.80, .42, .36) : kind == 3 ? vec3(.34, .38, .58) : kind == 4 ? vec3(.78, .16, .12) : vec3(.27, .30, .52);
  if (kind == 0) flesh = mix(flesh, vec3(.60, .24, .20), .7 * up);
  // diagram: the colors every textbook uses. Blue side carries blood to the lungs, red side to the body; atria lighter than ventricles
  vec3 blue = mix(vec3(.13, .33, .74), vec3(.25, .56, .90), up), red = mix(vec3(.72, .17, .24), vec3(.90, .42, .45), up), room = mix(blue, red, left);
  vec3 flat_ = muscle || kind == 8 ? room : kind == 2 ? vec3(.80, .25, .29) : kind == 3 ? vec3(.20, .42, .82) : kind == 4 ? vec3(.95, .45, .42) : vec3(.32, .50, .90);
  if (kind == 0) flat_ = mix(flat_, vec3(.50, .40, .52), .30);
  if (kind == 6) { holo = vec3(.16, .30, .44); flesh = vec3(.62, .24, .20); flat_ = mix(vec3(.34, .22, .33), mix(vec3(.25, .27, .42), vec3(.42, .20, .28), left), .45); }
  if (kind == 7) { holo = vec3(.62, .80, .88); flesh = vec3(.88, .78, .66); flat_ = mix(room, vec3(.86, .78, .78), .45); }
  if (kind == 8) { holo = flat_ * .8; flesh = flat_; }
  vec3 base = flat_ * look.x + holo * look.y + flesh * look.z; base *= 1. + grain * .5;
  vec3 edge = mix(vec3(.22, .72, 1.), mix(vec3(.35, .75, 1.), vec3(1., .55, .58), kind == 2 ? 1. : kind == 3 ? 0. : left), look.x), shine = mix(vec3(.55, .85, 1.), vec3(1., .95, .9), look.z);
  vec3 c; float a = 1.;
  if (kind == 6) { // the cut muscle: flat, with a bright line where it meets a chamber or the outside
    float d = rim_ * 4., w = fwidth(d) * 1.1; float ln = 1. - smoothstep(.0, .55 + w, d); float fib = fbm(vec3(P.x * 26., P.y * 26., P.z * 26.) + 3.) - .5; c = base * (.80 + .20 * smoothstep(.0, 1.5, d) + .26 * smoothstep(.4, 3.4, d) + .10 * dot(n, L)) * (1. + fib * .10); c = mix(c, mix(mix(vec3(.60, .82, 1.), vec3(1., .74, .76), left * .7), vec3(1., .84, .78), look.z), ln * .62);
  } else if (hollow && kind > 1) { c = base * .30;                         // looking into a cut vessel
  } else {
    c = base * (mix(.13, .30, look.x) + dif * mix(.95, .62, look.x) + fill * .26) + shine * (sp * mix(.38, .16, look.x) + sp2 * .07) * (kind == 1 ? .3 : 1.) + mix(edge, vec3(.55, .35, .32), look.z) * rim * mix(mix(.75, .42, look.x), .4, look.z);
    if (kind == 1 && mode == 1) c *= .55 + .50 * smoothstep(-.46, .02, side);  // deeper parts of a chamber fall into shade
  }
  if (see) { float body = kind == 0 ? .05 : kind == 8 ? .16 : kind == 7 ? .10 : kind > 3 ? .5 : mode == 5 ? .30 : .045; a = clamp((body + rim * (kind == 8 || kind == 7 ? .22 : .62) + sp * torn * (kind == 7 ? .05 : .22)) * (kind == 7 || mode == 5 ? 1. : glass), 0., 1.); if (mode == 5) a *= 1. - .88 * smoothstep(.56, .92, length(P - vec3(0., 0., .04))); c = mix(c, edge * (.5 + rim), kind == 8 || kind == 4 || kind == 5 || kind == 7 ? .1 : mode == 5 ? .28 : .6); }
  c *= 1. - .03 * look.y * (1. - sin(gl_FragCoord.y * 1.6));                              // the faintest scan line
  float g = 0., tail = 0.;
  if (muscle) {
    vec4 S = isA > .5 ? aS : vS;                                             // start, recovery, chaos rate, strength
    if (S.z > 0.) { g = chaos(P, S.z) * .9; tail = .16; }
    else if (S.z < 0.) { float cy = -S.z, age = fract((now - S.x) / cy - atan(ring.y, ring.x) / 6.28319) * cy; g = exp(-age / .020) + smoothstep(cy - .012, cy, age); tail = (.07 + .24 * exp(-age / .08)) * (1. - smoothstep(S.y - .05, S.y, age)); } // flutter: one wave going round and round
    else { float w = (noise(P * 5.) - .5) * .005, age = now - S.x - T - w;
      float on = smoothstep(-.012, .010, age), rec = 1. - smoothstep(S.y - .10, S.y + .05, now - S.x - T * .3);
      g = on * exp(-max(age, 0.) / .020); tail = on * rec * (.07 + .24 * exp(-max(age, 0.) / .10)); }
    // the ring between atria and ventricles does not conduct: the glow fades out toward it
    float spark = .94 + .12 * noise(P * 9. + vec3(0., clock * 1.2, clock * .8)); float ed = (isA > .5 ? smoothstep(.52, .86, up) : smoothstep(.48, .14, up)) * S.w; g *= ed * spark; tail *= ed * (.8 + .4 * spark); }
  if (kind == 6) { c = mix(c, vec3(1., .80, .36), clamp(g * 1.05, 0., .95)); c = mix(c, vec3(.86, .50, .16), clamp(tail * 1.5, 0., .55)); }
  else if (look.x > .5 && !see) { c = mix(c, vec3(1., .78, .34) * (.55 + .6 * dif), clamp(g * .95, 0., .92)); c = mix(c, vec3(.80, .46, .20) * (.45 + .6 * dif), clamp(tail * .95, 0., .30)); } // a clean gold, on the blue side too
  else c = mix(c, c * vec3(1.15, .92, .62), clamp(tail * 1.6, 0., .8)) + gold * g * (.30 + .52 * dif + .5 * sp2 + .4 * rim) + amber * tail * (.30 + .6 * dif);
  if (mode == 2) { g *= .7 + .3 * front; tail *= .35 + .9 * front; } a = max(a, clamp(g + tail * .6, 0., 1.) * (see ? .30 + .25 * glass : 1.)); o = vec4(c * a, a);
}`;
// conduction fibers: ribbons that always face the viewer
const LV = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 d; layout(location=2) in vec4 k; // side, seconds, width, stage
layout(location=3) in float id; uniform mat4 vp; uniform vec2 px; uniform vec3 gp, gn, pin; uniform float sys, wide, kick; uniform vec3 cp, cn; uniform float open; out float s, t, st, w, ahead; out float br;
${BEAT}
void main(){ vec3 q = beat(p, 1., 0., 0.);
  vec4 a = vp * vec4(q, 1.), b = vp * vec4(q + d * .01, 1.); vec2 u = normalize((b.xy / b.w - a.xy / a.w) / px + 1e-6), m = vec2(-u.y, u.x);
  gl_Position = a + vec4(m * px * k.x * k.z * wide * a.w, -.006 * a.w, 0.); s = k.x; t = k.y; st = k.w; w = k.z; br = id; ahead = open * smoothstep(.03, .16, dot(p - cp, cn)); }`;
const LF = `#version 300 es
precision highp float; in float s, t, st, w, ahead; in float br; out vec4 o; uniform vec4 head[4]; uniform float rest, dim, block[5]; uniform vec3 gold, amber, stop; uniform vec3 loop;
void main(){ float x = abs(s), wire = 1. - smoothstep(.24, .40, x), jacket = exp(-x * x * 7.) * (1. - smoothstep(.6, 1., x)), halo = exp(-s * s * 4.2) * (1. - smoothstep(.70, 1., x)), twig = step(2.5, st) * step(st, 3.5), fine = mix(1., .17, twig) * (st < .5 ? .5 : 1.);
  float tube = .74 + .34 * sqrt(max(0., 1. - x * x * 6.5)) - .10 * s;                                          // lit like a round cord
  if (st > 3.5) { if (abs(br - loop.x) > .5) discard; float d = fract((loop.y - t) * loop.z), k = exp(-d * 3.4) * smoothstep(0., .03, d) , hd = exp(-d * d * 420.) * step(.5, abs(loop.z)); vec3 c = vec3(.55, .30, .06) * wire * tube + mix(amber, vec3(1., .95, .75), k) * wire * k + vec3(1., .97, .85) * hd * wire + (gold * (.8 * k + .5 * hd) + amber * .12) * halo; o = vec4(c, max(wire, jacket * .30)); return; }
  int i = int(st + .5); vec4 H = head[i]; // H: position of the front 0..1+, lit (fades out), tail length, cut-off
  float cut = br > .5 && br < 4.5 ? block[int(br + .5)] : 0., on = H.y * (1. - cut) * (1. - smoothstep(H.w - .04, H.w + .01, t)), d = H.x - t, front = smoothstep(-.05, .03, d), al = rest * fine;
  float wake = on * front * exp(-max(d, 0.) / H.z) * (.42 + .58 * exp(-max(d, 0.) * 1.6)), comet = on * exp(-d * d * (d > 0. ? 26. : 260.)) * mix(1., .55, twig), f = max(wake, comet);
  vec3 cable = mix(vec3(.90, .66, .22), vec3(.95, .25, .28), cut);
  if (br > 4.5 && br < 6.5) { // the way across the right atrium: a dotted trail, because there is no cable here, only the quickest route through the muscle
    float u = fract(br) / .98, y = (fract(u * 17.) - .5) * 1.2, dotty = 1. - smoothstep(.17, .27, length(vec2(x, y))), hd = on * exp(-d * d * (d > 0. ? 900. : 1800.)), run = on * front * exp(-max(d, 0.) / .22), e = smoothstep(.0, .05, u) * smoothstep(1., .93, u);
    vec3 cc = vec3(.98, .82, .46) * dotty * .62 * rest * (1. - run) + vec3(1., .90, .60) * dotty * run + (gold * .80 + amber * .30) * halo * run * .62 + vec3(1., .95, .80) * hd * (1. - smoothstep(.34, .62, x)) + gold * halo * hd * 1.1; o = vec4(cc * e, max(dotty * .62 * rest, max(run * halo * .35, hd * wire)) * e); return; }
  if (twig > .5 && dim < .5) discard; // Purkinje fibers line the inside of the chamber: never drawn through a wall
  f *= mix(1., .62, twig) * mix(.35, 1., rest); float k = (st > .5 && st < 1.5 ? max(dim, .85) : dim) * mix(1., .42, ahead); // the His bundle runs inside the septum, so it is never dimmed; wires on the removed half are faint
  vec3 c = cable * tube * wire * al * .84 + (mix(vec3(1., .94, .72), vec3(1., .78, .34), twig) - cable * .4 * al) * wire * f * .9 + vec3(.35, .32, .24) * comet * wire * (1. - .7 * twig) + (gold * .95 + amber * .35) * halo * (f * .85 + comet * .55) * mix(1., .5, twig);
  o = vec4(c * k, max(max(wire, jacket * .34) * al, wire * f * .8) * k); }`;
const DF = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform vec3 col; uniform float amt, bead; void main(){ float r = dot(u, u), q = sqrt(r), in_ = 1. - smoothstep(.27, .31, q), ring = 1. - smoothstep(.37, .42, q); // a node: a solid bead with a dark ring, and its glow
  o = vec4(col * amt * (exp(-r * 22.) * 1.5 + exp(-r * 5.) * .5) * smoothstep(1., .5, r) + mix(vec3(.93, .70, .20), col.g < .5 ? vec3(1., .16, .20) : vec3(1., .97, .84), clamp(amt, 0., 1.)) * in_ * bead, max(in_, ring * .7) * bead); }`;
const DV = `#version 300 es
layout(location=0) in vec2 q; uniform vec4 c; uniform vec2 px; uniform float size; out vec2 u; void main(){ u = q; gl_Position = c + vec4(q * px * size * c.w, 0., 0.); }`;
const QV = `#version 300 es
layout(location=0) in vec2 q; out vec2 u; void main(){ u = q * .5 + .5; gl_Position = vec4(q, 0., 1.); }`;
const BF = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D tex; uniform vec2 dir; uniform float pick;
void main(){ vec3 c = vec3(0.); float w = 0.; for (int i = -6; i <= 6; i++) { float k = exp(-float(i * i) / 14.); vec3 s = texture(tex, u + dir * float(i)).rgb;
  if (pick > .5) s *= smoothstep(.20, .5, s.g - s.b); c += s * k; w += k; } o = vec4(c / w, 1.); }`;
const CF = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D tex, glow; void main(){ vec4 a = texture(tex, u); vec3 g = texture(glow, u).rgb; o = vec4(a.rgb + g * .62, clamp(a.a + max(g.r, g.g) * .5, 0., 1.)); }`;

const KIND = { outer: 0, inner: 1, artery: 2, vein: 3, coronary: 4, cvein: 5, cut: 6, valve: 7, room: 8 }, FAR = 90;
const BRANCH = { LA: 1, LP: 2, LS: 3, RA: 4, back: 5, flutter: 11, avnrt: 12, avrt: 13, vt: 14 };
let data; // one download, shared by every heart on the page
const load = () => (data ||= Promise.all([fetch('assets/heart3d.json').then((r) => r.json()), fetch('assets/heart3d.bin').then((r) => r.arrayBuffer())]).then(([m, b]) => ({ m, b })).catch((e) => { data = null; throw e; }));

// Where a beat starts in the ventricles, seconds after its onset. Columns: left bundle network, right bundle network, right outflow tract, side of the
// mitral ring (left lateral accessory pathway), left apex, pacing lead at the right apex, lower side wall of the left ventricle, left network without
// its anterior fascicle. tools/heart/vectors.mjs checks each against the QRS it must produce.
export const V_FROM = {
  normal: [0, 0.006], rbbb: [0], lbbb: [FAR, 0], rbbb_lafb: [FAR, FAR, FAR, FAR, FAR, FAR, FAR, 0], pvc_rv: [FAR, FAR, 0], pvc_apex: [FAR, FAR, FAR, FAR, 0], pvc_lv: [FAR, FAR, FAR, FAR, FAR, FAR, 0], vt: [FAR, FAR, FAR, FAR, FAR, FAR, 0],
  idio: [FAR, 0], paced: [FAR, FAR, FAR, FAR, FAR, 0], wpw: [0.035, 0.041, FAR, 0], wpw_full: [FAR, FAR, FAR, 0],
};
// In the atria: SA node, left upper pulmonary vein, AV junction, mouth of the coronary sinus, upper terminal crest, right atrial appendage (and the
// atrial pacing lead), atrial end of the left lateral pathway. The eighth column is the flutter lap.
export const A_FROM = { sinus: [0], flat: [0], retro: [FAR, FAR, 0], retro_way: [FAR, FAR, FAR, FAR, FAR, FAR, 0], ect1: [FAR, FAR, FAR, FAR, 0], ect2: [FAR, 0], ect3: [FAR, FAR, FAR, 0], ect4: [FAR, FAR, FAR, FAR, FAR, 0] };
const SITE = { V2: 'Starts in the RV outflow tract (in front)', V4: 'Starts at the apex', V6: 'Starts low in the LV wall', A1: 'Starts by the left pulmonary veins', A3: 'Starts low in the right atrium', A4: 'Starts high in the right atrium', A5: 'Starts in the right atrial appendage' }, SHORT = { V2: 'RV outflow (front)', V4: 'Apex', V6: 'Low LV wall', A1: 'Left pulm. vein', A3: 'Low right atrium', A4: 'High right atrium', A5: 'RA appendage' };
export const COLS = 8; const six = (a = []) => Array.from({ length: COLS }, (_, i) => a[i] ?? FAR);
export const FLUTTER = 0.55; // where the lap stands when a flutter wave begins on the strip: the value at which the heart's own wave draws lead II (0.98 correlation)
// piecewise time to share of a lap: the slow limb of a circuit takes most of the time, so the head must not run at one speed
const along = (x, ...k) => { for (let i = 1; i < k.length; i++) if (x <= k[i][0]) { const [a, u] = k[i - 1], [b, v] = k[i]; return u + (v - u) * Math.max(0, (x - a) / Math.max(1e-6, b - a)); } return k[k.length - 1][1]; };

export function reachOf(F, T, n) { // 95% of the muscle is reached by then, for each starting pattern
  const out = {}, vi = [], ai = []; for (let i = 0; i < n; i += 7) if (F[i * COLS] | F[i * COLS + 1] | F[i * COLS + 2]) (T[i] & 1 ? ai : vi).push(i);
  const far = (list, from) => { const d = list.map((i) => Math.min(...from.map((o, j) => (o >= FAR ? 1e3 : F[i * COLS + j])))).sort((a, c) => a - c); return Math.max(20, d[Math.floor(d.length * 0.95)] || 60); };
  for (const [k, f] of Object.entries(V_FROM)) out[k] = far(vi, f); for (const [k, f] of Object.entries(A_FROM)) out[k] = far(ai, f); return out;
}
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const reduced = () => document.documentElement.dataset.motion === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches;

// view: cut (open), glass (see-through all round), whole. look: diagram, holo, natural. glass: how strong the front half shows, 0..1.
export const LOOK = { view: 'cut', look: 'diagram', glass: 0.5, labels: 'all', vessels: true, coronary: false };
const HOME = { cut: [0.06, 0.46], glass: [0.32, 0.12], whole: [0.32, 0.05] };
// names on the heart: [mark, name, group, when it lights up]. Chamber names sit in the chamber, the rest hang on a leader line
const TAGS = [['cRA', 'Right atrium', 'chamber'], ['cLA', 'Left atrium', 'chamber'], ['cRV', 'Right ventricle', 'chamber'], ['cLV', 'Left ventricle', 'chamber'], ['sept', 'Septum', 'side', null, 1],
  ['sa', 'SA node', 'wire', (S) => S.sa > 0.4, 0], ['path', 'To the AV node', 'wire', (S) => S.from === 'sinus' && S.head[0][1] > 0.5 && S.head[0][0] < 0.5, 0], ['av', 'AV node', 'wire', (S) => S.av > 0.6 || (S.stop > 0.2 && S.stopAt === 'av'), 0], ['his', 'Bundle of His', 'wire', (S) => (S.stop > 0.2 && S.stopAt === 'his') || S.head[1][1] && S.head[1][0] > 0.86 && S.head[1][0] < 1.6 && S.head[1][3] > 1, 0],
  ['rbb', 'Right bundle branch', 'wire', (S) => S.head[2][1] && S.head[2][0] > 0.1 && S.head[2][0] < 2.4 && !S.cut[4], 0], ['lbb', 'Left bundle branch', 'wire', (S) => S.head[2][1] && S.head[2][0] > 0.1 && S.head[2][0] < 2.4 && !S.cut[1], 1], ['org', '', 'wire', (S) => S.start && S.start.lit > 0.25, 0], ['pkj', 'Purkinje fibers', 'wire', (S) => S.head[3][1] && S.head[3][0] > 0 && S.head[3][0] < 2.2, 1]];

export class Heart3D {
  constructor(host, { sway = true, zoom = 1, ...look } = {}) {
    Object.assign(this, { host, sway, zoom, vy: 0, vp_: 0, at: 0, touched: -1e9, opt: { ...LOOK, ...look } }); this.home = HOME[this.opt.view]; [this.yaw, this.pitch] = this.home;
    host.classList.add('h3');
    const cv = this.cv = document.createElement('canvas'); cv.className = 'h3-canvas'; cv.tabIndex = 0; cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', 'Three-dimensional human heart. Cut open to show the four chambers, the septum and the conduction system. A gold wave shows the electrical impulse. Drag, or use the arrow keys, to turn it.');
    host.appendChild(cv);
    const still = () => { host.classList.add('h3-still'); cv.remove(); host.insertAdjacentHTML('beforeend', '<img class="h3-pic" src="assets/heart3d.webp" alt="Front of a human heart with its coronary vessels">'); this.dead = true; this.svg?.remove(); this.svg = null; };
    const gl = this.gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    this.ready = gl ? load().then((d) => { this.init(d); this.names(); this.draw(); host.classList.add('on'); }).catch((e) => { console.warn('3D heart:', e.message); still(); }) : Promise.resolve(still());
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
  set(o) { const v = this.opt.view; Object.assign(this.opt, o); if (this.opt.view !== v) { this.home = HOME[this.opt.view]; this.face(0); } this.names(); this.draw(); }
  idle() { return performance.now() - (this.last_ || 0) > 120; } // nobody is calling update(): draw on demand
  kick() { const go = () => { if (!this.dead && this.idle() && this.goal) { this.draw(); requestAnimationFrame(go); } }; setTimeout(go, 130); this.draw(); }

  program(v, f) {
    const gl = this.gl, p = gl.createProgram(), sh = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([k, s]) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); return x; });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || sh.length);
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); }
    return { p, u };
  }
  init({ m, b }) {
    const gl = this.gl, n = m.verts, pad = (x) => x + ((4 - (x % 4)) % 4); this.meta = m;
    let at = 0; const take = (len) => { const s = at; at = pad(at + len); return s; };
    const oP = take(n * 6), oN = take(n * 8), oT = take(n), oF = take(n * COLS), oI = at;
    this.surf = this.program(VS, FS); this.line = this.program(LV, LF); this.dot = this.program(DV, DF); this.blur = this.program(QV, BF); this.comp = this.program(QV, CF);
    const vb = gl.createBuffer(), va = this.va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(b, 0, oI), gl.STATIC_DRAW);
    const attr = (i, c, t, norm, s, o) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, c, t, norm, s, o); };
    attr(0, 3, gl.SHORT, true, 6, oP); attr(1, 4, gl.BYTE, true, 8, oN); attr(5, 4, gl.BYTE, true, 8, oN + 4); attr(2, 1, gl.UNSIGNED_BYTE, false, 1, oT); attr(3, 4, gl.UNSIGNED_BYTE, true, COLS, oF); attr(4, 4, gl.UNSIGNED_BYTE, true, COLS, oF + 4);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(b, oI), gl.STATIC_DRAW); this.it = m.wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT; this.isz = m.wide ? 4 : 2;
    // how far the wave travels for each starting pattern, so a beat fills the ventricles in exactly the width of its QRS
    const F = new Uint8Array(b, oF, n * COLS), T = new Uint8Array(b, oT, n);
    this.reach = reachOf(F, T, n);
    // fibers
    const V = [], I = []; let base = 0;
    for (const l of m.lines) { const p = l.p, L = p.length; p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], c = p[Math.min(L - 1, i + 1)], d = [0, 1, 2].map((j) => c[j] - a[j]), len = Math.hypot(...d) || 1, t = l.t ? l.t[i] : l.a + (l.b - l.a) * (i / (L - 1)); const u = i / (L - 1), thin = l.s === 2 ? 1 - 0.55 * Math.max(0, (u - 0.7) / 0.3) : l.s === 3 ? 1 - 0.65 * u : 1, id = (BRANCH[l.n] || 0) + (l.n === 'back' ? u * 0.98 : 0); for (const s of [-1, 1]) V.push(...q, ...d.map((x) => x / len), s, t, l.w * thin, l.s, id); if (i) I.push(base + i * 2 - 2, base + i * 2 - 1, base + i * 2, base + i * 2, base + i * 2 - 1, base + i * 2 + 1); }); base += L * 2; }
    this.la = gl.createVertexArray(); gl.bindVertexArray(this.la); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
    attr(0, 3, gl.FLOAT, false, 44, 0); attr(1, 3, gl.FLOAT, false, 44, 12); attr(2, 4, gl.FLOAT, false, 44, 24); attr(3, 1, gl.FLOAT, false, 44, 40);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); this.ln = I.length;
    this.qa = gl.createVertexArray(); gl.bindVertexArray(this.qa); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); attr(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    this.main = m.lines.filter((l) => l.s < 3); this.loops = Object.fromEntries(m.lines.filter((l) => l.s === 4).map((l) => [l.n, l.k])); this.on = true;
  }
  target(w, h) { // multisampled scene, its flat copy, and two small layers for the glow
    const gl = this.gl; if (this.tw === w && this.th === h) return; this.tw = w; this.th = h;
    for (const x of this.junk || []) x();
    const J = this.junk = [], tex = (a, b) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, a, b, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); J.push(() => { gl.deleteTexture(t); gl.deleteFramebuffer(f); }); return { t, f, w: a, h: b }; };
    const ms = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    for (const [k, a] of [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, k, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, r); J.push(() => gl.deleteRenderbuffer(r)); }
    J.push(() => gl.deleteFramebuffer(f)); this.scene = f; this.flat = tex(w, h); const s = 5; this.g1 = tex(Math.ceil(w / s), Math.ceil(h / s)); this.g2 = tex(Math.ceil(w / s), Math.ceil(h / s));
  }

  setSource(src) { this.src = src; this.qrs = src.events.filter((e) => e.kind === 'QRS'); this.ps = src.events.filter((e) => e.kind === 'P' && e.type !== 'flutter'); this.cont = src.continuous || []; this.way = this.qrs.some((q) => /^wpw/.test(q.morph)) || /^avrt/.test(src.heart || ''); }
  last(list, t) { let lo = 0, hi = list.length - 1, a = null; while (lo <= hi) { const m = (lo + hi) >> 1; if (list[m].t <= t) { a = list[m]; lo = m + 1; } else hi = m - 1; } return a; }
  resize() {}
  update(t) { this.at = t; this.last_ = performance.now(); if (this.on && !this.dead && this.seen && !document.hidden) this.draw(); }

  // seconds from the start of a P wave until its wave reaches the AV node
  avArrival(P) { const o = A_FROM[P.site] ? P.site : A_FROM[P.type] ? P.type : 'sinus'; return this.reach ? this.meta.avt[A_FROM[o].indexOf(0)] * 0.095 / this.reach[o] : 0.047; }
  // the place an abnormal beat starts from, so it can be marked: a focus, a pacing lead, an escape site, or the accessory pathway
  startOf(P, Q, c, s, t) {
    const lit = (e) => Math.max(0, Math.min(1, (t - e.t + 0.02) / 0.02) * Math.exp(-Math.max(0, t - e.t - 0.05) / 0.16));
    if (this.way) return { at: 'V3', name: 'Accessory pathway', lit: Math.max(Q && /^wpw/.test(Q.morph) ? lit(Q) : 0, P?.site === 'retro_way' ? lit(P) : 0) };
    if (c?.type === 'tdp') return { at: 'V' + s.vO.indexOf(0), name: 'Starting point moves', lit: lit({ t: s.vS[0] }) };
    const q = Q && ['ventricular', 'paced'].includes(Q.origin) && V_FROM[Q.morph] ? { e: Q, at: 'V' + V_FROM[Q.morph].indexOf(0), name: Q.morph === 'paced' ? 'Pacing lead' : Q.morph === 'idio' ? 'Escape focus' : this.src.heart === 'vt' ? 'Exit from the scar' : null } : null;
    const p = P && /^ect/.test(P.type) ? { e: P, at: 'A' + A_FROM[P.type].indexOf(0), name: P.paced ? 'Atrial pacing lead' : null } : null, x = q && p ? (q.e.t > p.e.t ? q : p) : q || p;
    return x && t - x.e.t < 1.2 ? { at: x.at, name: x.name || SITE[x.at], short: x.name || SHORT[x.at], lit: lit(x.e) } : null;
  }

  // everything the shaders need to know about this instant of the ECG
  state(t) {
    const s = { aS: [-99, 0.2, 0, 0], vS: [-99, 0.3, 0, 0], aO: six(), vO: six(), slow: [1e-3, 1e-3], head: [0, 1, 2, 3].map(() => [0, 0, 1, 9]), sa: 0, av: 0, stop: 0, stopAt: 'av', sys: 0, kick: 0, cut: [0, 0, 0, 0, 0], hold: null, loop: [0, 0], from: null, start: null };
    if (!this.src) return s;
    const P = this.last(this.ps, t), Q = this.last(this.qrs, t), c = this.cont.find((k) => t >= k.t0 && t < k.t1), dead = (x, a, b, k = 0.06) => [x, a, k, b], off = [0, 0, 1, 9];
    const flut = c?.type === 'flutter', vChaos = c && (c.type === 'vf' || c.type === 'tdp'), aChaos = flut || c?.type === 'af', fade = (x, end, over = 0.16) => (x < 0 ? 0 : x < end ? 1 : Math.max(0, 1 - (x - end) / over) ** 2); // a lit path dims away, it never blinks off
    const nextQ = this.qrs.find((q) => q.t > t), pq = P && P.conducted && P.qrs ? P.qrs : null, mode = this.src.heart, origin = P && (A_FROM[P.site] ? P.site : A_FROM[P.type] ? P.type : 'sinus');
    // ---- atria
    if (flut) s.aS = [(c.params?.phase || 0) - FLUTTER * c.params.cycle, 0.75 * c.params.cycle, -c.params.cycle, 1];
    else if (aChaos) s.aS = [0, 1, 5.5, 1];
    else if (P) { s.aO = six(A_FROM[origin]); s.slow[0] = 0.095 / this.reach[origin]; s.aS = [P.t, 0.26, 0, 1]; s.from = origin; }
    if (P && !aChaos) { const k = (t - P.t - 0.08) / 0.17; if (k > 0 && k < 1) s.kick = Math.sin(Math.PI * k); } // the atrial kick follows the P wave; none in fibrillation or flutter
    // ---- ventricles
    if (c?.type === 'tdp') { // torsades: one wave per beat, but the place it starts from wanders round the heart, so the axis twists. Fibrillation is many waves at once
      const beat = 60 / c.params.rate, k = Math.floor((t - c.t0) / beat), th = (Math.PI * (k + 0.25) * beat) / (c.params.twist ?? 2.4), u = [0.8 * Math.cos(th), 0.9 * Math.sin(th) + 0.15, 0.45 * Math.cos(th + 0.6)];
      let best = 2, top = -9; for (const j of [2, 3, 4, 5, 6]) { const d = this.meta.dirs['V' + j], x = d[0] * u[0] + d[1] * u[1] + d[2] * u[2]; if (x > top) { top = x; best = j; } }
      s.vO = six(); s.vO[best] = 0; s.slow[1] = (beat * 0.62) / 120; s.vS = [c.t0 + k * beat, beat * 0.95, 0, 1];
    } else if (vChaos) s.vS = [0, 1, 4.5, 1];
    else if (Q) { const m = V_FROM[Q.morph] ? Q.morph : 'normal'; s.vO = six(V_FROM[m]); s.slow[1] = (Q.dur * 0.95) / this.reach[m]; s.vS = [Q.t, Q.qt - 0.06, 0, 1]; const a = t - Q.t; if (a > 0.03 && a < Q.qt + 0.08) s.sys = Math.sin((Math.PI * (a - 0.03)) / (Q.qt + 0.05)) ** 1.3; }
    // ---- fibers: a front position per stage (0 atrial muscle bundles, 1 AV node and His, 2 bundle branches, 3 Purkinje fibers)
    const pa = P ? t - P.t : 9, down = P && !aChaos && !/^retro/.test(origin); // an atrial beat that heads for the AV node
    s.head[0] = down && A_FROM[origin][0] === 0 ? dead(pa / (100 * s.slow[0]), fade(pa, 0.2), 9, 0.3) : off;
    // the wave reaches the AV node partway through the P wave, waits there, and the His bundle fires about 45 ms before the QRS
    const HV = 0.045, his = (q) => (q.morph === 'wpw' ? 0.02 : -HV), col = down ? A_FROM[origin].indexOf(0) : 0, in_ = this.meta.avt[col] * s.slow[0];
    const ownBeat = pq && (pq.morph === 'paced' || pq.origin === 'ventricular' || pq.origin === 'paced'); // the P is followed by a paced beat: it did not come through the node
    if (down) {
      const low = P.block === 'his', stopped = !pq || ownBeat, end = stopped ? (low ? 0.115 : 0.16) : Math.max(in_ + 0.03, pq.t - P.t + his(pq));
      s.head[1] = dead((pa - in_) / (end - in_), pa > in_ ? fade(pa - end, 0.06) || +(pa < end) : 0, stopped && !low ? 0.5 : 9, 0.35);
      if (stopped && !ownBeat && pa > 0.12 && pa < 0.55) { s.stop = 1 - Math.abs(pa - 0.33) / 0.22; s.stopAt = low ? 'his' : 'av'; s.busy = !P.block && (P.dissociated || this.qrs.some((q) => q.origin === 'ventricular' && q.t <= P.t && P.t - q.t < 0.5)); } // stopped in the AV node, or below it at the His bundle. busy: nothing is diseased, the node is only still recovering from the ventricular beat
      if (!stopped && pa >= in_ && pa < end + 0.05) s.hold = Math.min(1, (pa - in_) / (end - in_)); // how much of the pause in the node has passed
      s.av = pa <= in_ ? 0 : pa < end + 0.02 ? 1 : Math.max(0, 1 - (pa - end) / 0.26);
    }
    const net = (q) => q && !vChaos && q.origin !== 'ventricular' && ['normal', 'rbbb', 'rbbb_lafb', 'lbbb', 'wpw'].includes(V_FROM[q.morph] ? q.morph : 'normal'), soon = net(nextQ) && nextQ.t + his(nextQ) <= t, look = soon ? nextQ : net(Q) ? Q : null, qa = look ? t - look.t : 9, b0 = look ? (qa - his(look)) / HV : 0;
    s.head[2] = look && b0 >= 0 ? dead(b0, fade((b0 - 1) * HV, 0.06) || +(b0 < 1), 9, 0.7) : off; s.head[3] = look ? dead((qa - his(look) - HV + 0.004) / 0.034, fade(qa, 0.10), 9, 0.55) : off;
    // fibrillation and flutter: some waves get through the node. Junctional beats and re-entry through the node: the beat is born there, with no atrial beat before it
    const near = net(nextQ) && nextQ.t - t < 0.14 ? nextQ : net(Q) ? Q : null, born = near && (near.origin === 'junctional' || near.origin === 'reentry');
    if (near && (aChaos || born)) { const x = t - near.t + HV, lead = born ? 0.03 : 0.09; if (x > -lead) { s.head[1] = dead(born ? 0.45 + 0.55 * (x + lead) / lead : (x + lead) / lead, fade(x + lead, lead + 0.05), 9, 0.35); s.av = Math.min(1, (x + lead) / 0.01) * (x < 0.02 ? 1 : Math.max(0, 1 - (x - 0.02) / 0.2)); } }
    s.start = this.startOf(P && !aChaos ? P : null, Q, c, s, t);
    const m = Q?.morph || nextQ?.morph; if (m === 'rbbb' || m === 'rbbb_lafb') s.cut[4] = 1; if (m === 'rbbb_lafb') s.cut[1] = 1; if (m === 'lbbb') s.cut[1] = s.cut[2] = s.cut[3] = 1;
    // ---- re-entry: one lap per beat (flutter: one lap per flutter wave). Each part of a lap takes the time it takes in people: the AV node and the slow pathway hold the wave longest
    const L = this.loops;
    if (flut) s.loop = [11, (((t - (c.params.phase || 0)) / c.params.cycle + FLUTTER) % 1 + 1) % 1];
    else if (Q || nextQ) {
      const q = Q || nextQ, rr = Math.max(0.2, Math.min(0.9, Q && nextQ ? nextQ.t - Q.t : 0.36)), x = (((t - q.t) % rr) + rr) % rr, P1 = this.ps.find((p) => p.t >= q.t && p.t < q.t + rr), va = P1 ? P1.t - q.t : 0.1;
      if (mode === 'avnrt') s.loop = [12, along(x, [0, 0.22], [va, 0.5], [rr - HV, 1], [rr, 1.22]) % 1];                                    // up the fast pathway (the atria fire), then slowly back down
      else if (mode === 'avrt_o') { const k = L.avrt; s.loop = [13, along(x, [0, (k.his + k.wayV) * 0.42], [va - 0.03, k.wayV], [va, k.wayA], [va + 0.07, k.cs], [va + 0.09, 1], [rr - HV, 1 + k.his], [rr, 1 + (k.his + k.wayV) * 0.42]) % 1]; }
      else if (mode === 'avrt_a') { const k = L.avrt; s.loop = [13, 1 - along(x, [0, 1 - k.wayV], [0.11, 1 - k.his], [va, 1], [va + 0.02, 2 - k.cs], [rr - 0.02, 2 - k.wayA], [rr, 2 - k.wayV]) % 1, -1]; } // the same ring, run backwards
      else if (mode === 'vt' && Q) s.loop = [14, along(x, [0, 0], [Math.min(0.12, rr * 0.4), 0.5], [rr, 1]) % 1];                           // quick outside the scar, slow through the channel inside it
    }
    this.src.paint?.(s, t, L); // a lesson can say exactly where its loop stands (js/reentry-model.js)
    s.sa = P && !aChaos && down && A_FROM[origin][0] === 0 && pa < 0.3 ? Math.min(1, pa / 0.008) * Math.exp(-Math.max(0, pa - 0.02) / 0.09) : 0;
    return s;
  }

  draw() {
    if (!this.on || this.dead) return; const gl = this.gl, cv = this.cv, now = performance.now(), dt = Math.min(0.05, (now - (this.t0 || now)) / 1000), calm = reduced(); this.t0 = now;
    // turning: follow the hand, glide a little, then drift back to a slow sway around the front
    if (!this.held() && !calm) {
      if (this.goal) { const k = 1 - Math.exp(-dt * 6); this.yaw += (this.goal[0] - this.yaw) * k; this.pitch += (this.goal[1] - this.pitch) * k; if (Math.abs(this.goal[0] - this.yaw) + Math.abs(this.goal[1] - this.pitch) < 0.002) this.goal = null; }
      else if (Math.abs(this.vy) + Math.abs(this.vp_) > 0.0004) { this.yaw += this.vy; this.pitch = Math.max(-1.25, Math.min(1.25, this.pitch + this.vp_)); const k = Math.exp(-dt * 4); this.vy *= k; this.vp_ *= k; }
      else if (this.sway && now - this.touched > 6000) { this.sw = (this.sw || 0) + dt; const g = Math.min(1, (now - this.touched - 6000) / 4000), yaw = this.home[0] + (this.opt.view === 'cut' ? 0.24 : 0.42) * Math.sin(this.sw * 0.28), k = (1 - Math.exp(-dt * 1.2)) * g; const off = ((yaw - this.yaw + 9.4248) % 6.2832 + 6.2832) % 6.2832 - 3.1416; this.yaw += off * k; this.pitch += (this.home[1] - this.pitch) * k; }
    }
    const dpr = Math.max(1.5, Math.min(2, window.devicePixelRatio || 1)), w = Math.max(2, Math.round(cv.clientWidth * dpr)), h = Math.max(2, Math.round(cv.clientHeight * dpr)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } this.target(w, h);
    const O = this.opt, cut = O.view === 'cut', whole = O.view === 'whole', S = this.state(this.at), cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    // scan axes (x left, y back, z up) to view axes (x right, y up, z to the viewer), then yaw and pitch
    const X = [cy, 0, -sy], Y = [-sy, 0, -cy], Z = [0, 1, 0], pit = ([a, b, c]) => [a, cp * b - sp * c, sp * b + cp * c], c0 = pit(X), c1 = pit(Y), c2 = pit(Z);
    const R = new Float32Array([...c0, ...c1, ...c2]), asp = w / h, F = this.focus, f = 3.9 * this.zoom * (F?.zoom || 1) * (cut ? 1.14 : 1) * Math.min(1, asp * 1.04), D = 3.4, MV = new Float32Array([...c0, 0, ...c1, 0, ...c2, 0, 0, cut ? -0.135 : -0.06, -D, 1]), PR = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, -1.5, -1, 0, 0, -5, 0]), M0 = F && mul(PR, MV), pt = (i) => M0[i] * F.p[0] + M0[4 + i] * F.p[1] + M0[8 + i] * F.p[2] + M0[12 + i]; if (F) { PR[8] = pt(0) / pt(3); PR[9] = pt(1) / pt(3); } const M = mul(PR, MV);
    const gold = [1, 0.74, 0.27], amber = [1, 0.5, 0.1], px = [2 / w, 2 / h];
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.scene); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const q = this.surf, u = q.u; gl.useProgram(q.p); gl.bindVertexArray(this.va);
    gl.uniformMatrix4fv(u.vp, false, M); gl.uniformMatrix3fv(u.rot, false, R); gl.uniform3fv(u.gp, this.meta.plane.p); gl.uniform3fv(u.gn, this.meta.plane.n); gl.uniform3fv(u.pin, this.meta.marks.ivc); gl.uniform1f(u.sys, calm ? 0 : S.sys); gl.uniform1f(u.kick, calm ? 0 : S.kick);
    gl.uniform4fv(u.aO0, S.aO.slice(0, 4)); gl.uniform4fv(u.aO1, S.aO.slice(4)); gl.uniform4fv(u.vO0, S.vO.slice(0, 4)); gl.uniform4fv(u.vO1, S.vO.slice(4)); gl.uniform1f(u.lap, this.meta.lap); gl.uniform2fv(u.slow, S.slow);
    gl.uniform4fv(u.aS, S.aS); gl.uniform4fv(u.vS, S.vS); gl.uniform1f(u.now, this.at); gl.uniform1f(u.clock, this.at % 60); gl.uniform1f(u.glass, O.glass * 2); gl.uniform1f(u.front, S.start?.at === 'V2' ? 1 : 0); gl.uniform3fv(u.look, [+(O.look === 'diagram'), +(O.look === 'holo'), +(O.look === 'natural')]); gl.uniform3fv(u.cp, this.meta.cut.p); gl.uniform3fv(u.cn, this.meta.cut.n); gl.uniform3fv(u.gold, gold); gl.uniform3fv(u.amber, amber);
    const all = this.meta.parts, show = (p) => (p.kind === 'artery' || p.kind === 'vein' ? O.vessels || whole : p.kind === 'coronary' || p.kind === 'cvein' ? O.coronary || whole : true);
    const run = (mode, ok) => { gl.uniform1i(u.mode, mode); for (const p of all) if (ok(p) && show(p)) { gl.uniform1i(u.kind, KIND[p.kind]); gl.drawElements(gl.TRIANGLES, p.count, this.it, p.start * this.isz); } };
    const solid = (p) => p.kind !== 'room' && p.kind !== 'cut', skin = (p) => solid(p) && p.kind !== 'inner' && p.kind !== 'valve', pipe = (p) => p.kind === 'artery' || p.kind === 'vein', layer = (mode, ok) => { gl.depthMask(true); gl.colorMask(false, false, false, false); run(mode, ok); gl.colorMask(true, true, true, true); gl.depthMask(false); run(mode, ok); }; // nearest surface only
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    if (whole) run(0, solid); else if (cut) { run(1, (p) => solid(p) && !pipe(p) && p.kind !== 'valve'); run(0, (p) => p.kind === 'cut'); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (O.view === 'glass') { gl.depthMask(false); gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); run(3, (p) => p.kind === 'inner'); gl.cullFace(gl.BACK); run(3, (p) => p.kind === 'room' || p.kind === 'valve'); gl.disable(gl.CULL_FACE); }
    if (cut) layer(4, (p) => p.kind === 'valve');
    // light: added on top, brighter when you look inside
    gl.depthMask(false);
    const l = this.line; gl.useProgram(l.p); gl.bindVertexArray(this.la); gl.uniformMatrix4fv(l.u.vp, false, M); gl.uniform2fv(l.u.px, px); gl.uniform1f(l.u.wide, Math.min(w, h) * 0.0118 * this.zoom); gl.uniform3fv(l.u.gp, this.meta.plane.p); gl.uniform3fv(l.u.gn, this.meta.plane.n); gl.uniform3fv(l.u.pin, this.meta.marks.ivc); gl.uniform1f(l.u.sys, calm ? 0 : S.sys); gl.uniform1f(l.u.kick, calm ? 0 : S.kick);
    gl.uniform4fv(l.u.head, S.head.flat()); gl.uniform1f(l.u.rest, whole ? 0.12 : 1); gl.uniform3fv(l.u.cp, this.meta.cut.p); gl.uniform3fv(l.u.cn, this.meta.cut.n); gl.uniform1f(l.u.open, cut ? 1 : 0); gl.uniform1fv(l.u.block, S.cut); gl.uniform3f(l.u.loop, S.loop[0], S.loop[1], S.loop[2] ?? 1); gl.uniform3fv(l.u.gold, gold); gl.uniform3fv(l.u.amber, amber); gl.uniform3fv(l.u.stop, [1, 0.2, 0.25]);
    const wires = (k) => { gl.uniform1f(l.u.dim, k); gl.drawElements(gl.TRIANGLES, this.ln, gl.UNSIGNED_SHORT, 0); };
    if (whole) { gl.disable(gl.DEPTH_TEST); wires(1); } else { gl.depthFunc(gl.GREATER); wires(0.34); gl.depthFunc(gl.LEQUAL); wires(1); } // behind a wall they show, but fainter
    // the front half, or the whole shell, as one thin layer of glass: nearest surface only, so it never clouds what is inside
    if (!whole) { gl.useProgram(q.p); gl.bindVertexArray(this.va); const m = cut ? 2 : 3; if (cut) layer(5, pipe); if (O.glass > 0.01) layer(m, cut ? (p) => skin(p) && !pipe(p) : skin); }
    gl.disable(gl.DEPTH_TEST);
    const o = this.dot; gl.useProgram(o.p); gl.bindVertexArray(this.qa); gl.uniform2fv(o.u.px, px);
    const spot = (p, col, amt, size) => { if (amt < 0.01) return; const c = [0, 1, 2, 3].map((i) => M[i] * p[0] + M[4 + i] * p[1] + M[8 + i] * p[2] + M[12 + i]); gl.uniform4fv(o.u.c, c); gl.uniform3fv(o.u.col, col); gl.uniform1f(o.u.amt, amt); gl.uniform1f(o.u.size, h * size); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const see = whole ? 0 : 1, bs = whole ? 1 : 1.25; gl.uniform1f(o.u.bead, 0);
    for (const n of this.main) { const H = S.head[n.s], k = n.t ? n.t.findIndex((x) => x >= H[0]) / (n.t.length - 1) : (H[0] - n.a) / (n.b - n.a), id = BRANCH[n.n] || 0; if (H[1] < 0.05 || k < 0 || k > 1 || H[0] > H[3] || S.cut[id]) continue; const x = k * (n.p.length - 1), i = Math.min(n.p.length - 2, Math.floor(x)), e = Math.min(1, k * 12, (1 - k) * 12); spot(n.p[i].map((v, j) => v + (n.p[i + 1][j] - v) * (x - i)), gold, H[1] * e * (n.s ? 1.15 : 0.7), 0.034 * bs); }
    gl.uniform1f(o.u.bead, see); spot(this.meta.marks.sa, gold, 0.10 + S.sa * 1.3, 0.040 * bs); const low = S.stop > 0 && S.stopAt === 'his'; spot(this.meta.marks.av, S.stop > 0 && !low ? [1, 0.2, 0.25] : gold, 0.10 + 0.95 * Math.max(S.av, low ? 0 : S.stop), 0.037 * bs); if (low) spot(this.meta.marks.his, [1, 0.2, 0.25], 0.10 + 0.95 * S.stop, 0.037 * bs); if (S.start) { gl.uniform1f(o.u.bead, 1); spot(this.meta.starts[S.start.at], [1, 0.62, 0.2], 0.12 + 1.1 * S.start.lit, 0.034 * bs); } this.place(M, S, R);
    // resolve, blur the gold, put it together
    gl.disable(gl.BLEND); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.scene); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.flat.f); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    const pass = (from, to, dx, dy, pick) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); gl.useProgram(this.blur.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, from.t); gl.uniform1i(this.blur.u.tex, 0); gl.uniform2f(this.blur.u.dir, dx / to.w, dy / to.h); gl.uniform1f(this.blur.u.pick, pick); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    pass(this.flat, this.g1, 1, 0, 1); pass(this.g1, this.g2, 0, 1, 0); pass(this.g2, this.g1, 2, 0, 0); pass(this.g1, this.g2, 0, 2, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.useProgram(this.comp.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.flat.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.g2.t); gl.uniform1i(this.comp.u.tex, 0); gl.uniform1i(this.comp.u.glow, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null);
  }
  // ---- names: chamber names sit in the chamber, the rest hang in two tidy columns with a leader line, and light up as the impulse passes
  names() {
    this.svg?.remove(); this.svg = null; const O = this.opt, want = { off: [], chambers: ['chamber', 'side'], wiring: ['wire'], all: ['chamber', 'side', 'wire'] }[O.labels] || []; if (!want.length || !this.meta) return;
    const el = (t, c, p) => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); if (c) e.setAttribute('class', c); p.appendChild(e); return e; }, svg = this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'h3-tags'); svg.setAttribute('aria-hidden', 'true'); this.host.appendChild(svg);
    if (!this.meta.marks.pkj) { const L = this.meta.lines.filter((l) => l.s === 3 && l.n === 'LA'), l = L.sort((a, b) => b.p.length - a.p.length)[0]; this.meta.marks.pkj = l.p[l.p.length >> 1]; }
    this.tags = TAGS.filter((t) => want.includes(t[2])).map(([k, name, kind, hot, col]) => { const g = el('g', kind, svg); return { k, name, kind, hot, col, g, line: kind === 'chamber' ? null : el('path', '', g), dot: kind === 'side' ? el('circle', '', g) : null, txt: el('text', '', g), y: null }; });
    this.ring = want.includes('wire') ? ['bg', 'fg'].map((c) => { const e = el('circle', `h3-hold ${c}`, svg); e.setAttribute('r', 15); e.setAttribute('pathLength', 100); return e; }) : null;
    for (const t of this.tags) { t.txt.textContent = t.name; t.dot?.setAttribute('r', 2.6); } this.sized = 0;
  }
  place(M, S, R) {
    if (!this.svg) return; const W = this.cv.clientWidth, H = this.cv.clientHeight, small = W < 400, cn = this.meta.cut.n, open = R[2] * cn[0] + R[5] * cn[1] + R[8] * cn[2] > 0.12 || this.opt.view === 'glass';
    if (this.sized !== W * 1e4 + H) { this.sized = W * 1e4 + H; this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`); this.svg.classList.toggle('small', small); this.svg.classList.toggle('mid', !small && W < 500); for (const t of this.tags) if (t.kind === 'chamber') t.txt.textContent = small ? t.k.slice(1) : t.name; for (const t of this.tags) { t.y = null; t.w = t.txt.getComputedTextLength(); } }
    const at = (p) => { const c = [0, 1, 3].map((i) => M[i] * p[0] + M[4 + i] * p[1] + M[8 + i] * p[2] + M[12 + i]); return [(c[0] / c[2] * 0.5 + 0.5) * W, (0.5 - c[1] / c[2] * 0.5) * H]; }, cols = [[], []];
    this.svg.classList.toggle('shut', !open || this.opt.view === 'whole');
    for (const t of this.tags) { if (t.k === 'org') { const s = S.start; t.g.style.display = s ? '' : 'none'; if (!s) continue; if (t.was !== s.at + s.name) { t.was = s.at + s.name; t.txt.textContent = W < 820 ? s.short || s.name : s.name; t.w = t.txt.getComputedTextLength(); t.y = null; t.col = this.meta.starts[s.at][0] > -0.12 && s.at !== 'V2' ? 1 : 0; } this.meta.marks.org = this.meta.starts[s.at]; }
      t.p = at(this.meta.marks[t.k]); if (this.focus) { const out = t.p[0] < 24 || t.p[0] > W - 24 || t.p[1] < 24 || t.p[1] > H - 24; t.g.style.display = out ? 'none' : ''; if (out) continue; } const hot = !!(t.hot && t.hot(S)); if (hot !== t.on) { t.on = hot; t.g.classList.toggle('hot', hot); }
      if (t.k === 'av' || t.k === 'his') { const no = S.stop > 0.15 && S.stopAt === t.k ? (S.busy ? 'still recovering' : 'blocked') : t.k === 'av' && S.hold != null && S.hold < 1 ? 'pause' : ''; if (no !== (t.no || '')) { t.no = no; t.g.classList.toggle('no', !!no && no !== 'pause'); t.txt.textContent = no ? `${t.name}: ${no}` : t.name; t.w = t.txt.getComputedTextLength(); } }
      if (t.kind === 'chamber') { t.txt.setAttribute('x', t.p[0].toFixed(1)); t.txt.setAttribute('y', (t.p[1] + 4 + (t.k === 'cRA' ? -0.052 : t.k === 'cLV' ? 0.05 : 0) * (small ? 0 : H)).toFixed(1)); continue; }
      const s = R[0] >= 0 ? t.col : 1 - t.col; if (s !== t.s) { t.s = s; t.y = null; } cols[s].push(t); } // right heart on the viewer's left, until you walk round the back
    if (this.ring) { const on = S.hold != null, [x, y] = at(this.meta.marks.av); for (const e of this.ring) { e.style.opacity = on ? (S.hold < 1 ? 1 : 0) : 0; e.setAttribute('cx', x.toFixed(1)); e.setAttribute('cy', y.toFixed(1)); } if (on) this.ring[1].setAttribute('stroke-dasharray', `${(S.hold * 100).toFixed(1)} 100`); } // a ring that fills while the AV node holds the wave
    cols.forEach((c, s) => { c.sort((a, b) => a.p[1] - b.p[1]); const gap = small ? 17 : 24, ys = c.map((t) => t.p[1] - 14); for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1] + gap); const over = Math.max(0, (ys[ys.length - 1] || 0) - (H - 16)); for (let i = ys.length - 1; i >= 0; i--) ys[i] = Math.max(16 + i * gap, Math.min(ys[i], i === ys.length - 1 ? ys[i] - over : ys[i + 1] - gap));
      c.forEach((t, i) => { t.y = t.y == null || reduced() ? ys[i] : t.y + (ys[i] - t.y) * 0.18; const x = s ? W - 10 : 10, x1 = s ? x - t.w - 7 : x + t.w + 7, [a, b] = t.p; t.txt.setAttribute('x', x); t.txt.setAttribute('y', (t.y + 4).toFixed(1)); t.txt.setAttribute('text-anchor', s ? 'end' : 'start');
        const far = s ? a < x1 - 14 : a > x1 + 14; t.line.setAttribute('d', far ? `M${x1.toFixed(1)} ${t.y.toFixed(1)}H${(x1 + (s ? -10 : 10)).toFixed(1)}L${a.toFixed(1)} ${b.toFixed(1)}` : `M${x1.toFixed(1)} ${t.y.toFixed(1)}L${a.toFixed(1)} ${b.toFixed(1)}`); if (t.dot) { t.dot.setAttribute('cx', a.toFixed(1)); t.dot.setAttribute('cy', b.toFixed(1)); } }); });
  }
  destroy() { this.dead = true; this.svg?.remove(); this.io?.disconnect(); this.gl?.getExtension('WEBGL_lose_context')?.loseContext(); }
}
