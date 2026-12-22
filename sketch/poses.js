// Stance options. Joints are in metres; `sword` points from the blade towards the hilt end.
import { POSE } from './body.js';
export const POSES = {
  approach: { ...POSE, // seen from behind at ankle height: back leg towers over us, he strides away to the right
    hipL: [.115, .87, .05], kneeL: [.17, .55, .42], ankL: [.2, .14, .7], footL: [.2, 0, 1], hipR: [-.115, .87, -.02], kneeR: [-.2, .5, -.28], ankR: [-.29, .14, -.64], footR: [-.45, -.4, .8],
    waist: [0, .94, -.02], chest: [0, 1.17, -.13], neck: [-.06, 1.44, -.07], head: [-.17, 1.64, .11], shL: [.31, 1.31, -.24], elL: [.47, 1.04, -.32], wrL: [.5, .8, -.24], shR: [-.3, 1.22, -.21], elR: [-.47, 1.0, -.06], wrR: [-.48, .78, .12],
    twist: .05, look: [-.9, -.2, .42], hat: [-.4, 1, -.08], palmL: [.35, 0, 1], palmR: [-1, 0, .25], loose: 1,
    view: { yaw: 1.98, eye: [-.4, .28, 1.72], at: [.03, .84, 0], fov: 65, tilt: .24, key: [1.3, 2.7, 3.4], fill: 1.35 } },
  pocket: { ...POSE, // the agreed diagonal view, but tall, slim and relaxed: hands in his pockets, back straight
    hipL: [.1, .9, .04], kneeL: [.15, .56, .4], ankL: [.18, .14, .62], footL: [.15, 0, 1], hipR: [-.1, .9, -.02], kneeR: [-.17, .51, -.22], ankR: [-.25, .16, -.57], footR: [-.4, -.4, .8],
    waist: [0, 1.0, -.01], chest: [0, 1.25, -.05], neck: [-.02, 1.52, -.04], head: [-.06, 1.71, .07], shL: [.28, 1.4, -.1], elL: [.52, 1.15, -.24], wrL: [.31, .95, -.08], shR: [-.28, 1.38, -.06], elR: [-.47, 1.15, -.31], wrR: [-.34, .93, -.13],
    twist: .05, look: [-.75, -.12, .6], hat: [-.25, 1, -.02], palmL: [.35, 0, 1], palmR: [-.35, 0, 1], loose: 1, pocket: 1, slim: .8, scale: [.92, 1.03, .92],
    view: { yaw: 2.15, eye: [-.42, .22, 1.7], at: [.02, .92, 0], fov: 66, tilt: .17, key: [1.3, 2.7, 3.4], fill: 1.35 } },
  lunge: { ...POSE, // driving forward, front leg thrown at the viewer
    hipL: [.115, .74, .1], kneeL: [.2, .62, .56], ankL: [.19, .125, .7], footL: [.05, 0, 1], hipR: [-.115, .74, .02], kneeR: [-.37, .42, -.18], ankR: [-.64, .15, -.52], footR: [-.5, -.25, .8],
    waist: [0, .83, .05], chest: [-.02, 1.06, .19], neck: [-.03, 1.24, .36], head: [-.03, 1.305, .46], shL: [.25, 1.21, .22], elL: [.51, 1.0, .1], wrL: [.32, .86, .28], shR: [-.29, 1.17, .35], elR: [-.6, 1.0, .3], wrR: [-.72, .8, .47],
    look: [-.28, -.08, 1], sword: [.62, .34, -.62], view: { yaw: .3, eye: [.16, .2, 1.72], at: [-.06, .68, 0], fov: 66 } },
  stalk: { ...POSE, // upright, looming, mid-step, blade dragging low towards us
    hipL: [.115, .88, .03], kneeL: [.18, .66, .43], ankL: [.17, .19, .6], footL: [.1, .3, 1], hipR: [-.115, .88, -.02], kneeR: [-.18, .44, -.03], ankR: [-.26, .18, -.43], footR: [-.12, -.55, .8],
    waist: [0, .97, 0], chest: [0, 1.22, .03], neck: [0, 1.46, .09], head: [0, 1.55, .15], shL: [.28, 1.39, -.05], elL: [.48, 1.13, -.14], wrL: [.31, .98, .07], shR: [-.28, 1.38, .08], elR: [-.49, 1.12, .06], wrR: [-.57, .9, .22],
    twist: -.28, look: [-.2, -.24, 1], sword: [.42, .72, -.42], view: { yaw: .42, eye: [.05, .2, 1.95], at: [-.05, .84, 0], fov: 57 } },
  raised: { ...POSE, // wide and low, blade held high behind the hat
    kneeL: [.3, .58, .47], ankL: [.36, .125, .58], shR: [-.27, 1.31, .16], elR: [-.6, 1.33, .24], wrR: [-.62, 1.58, .4], shL: [.27, 1.26, .12],
    look: [-.15, -.16, 1], sword: [.42, -.82, .28], view: { yaw: .4, eye: [.05, .3, 2.05], at: [-.05, .95, 0], fov: 60 } }
};

// One moment of his walk, f from 0 to 1. f = 0 is the agreed stance: left foot landing ahead, right foot flat behind.
// Each foot stays on the ground a little over half the time, rolls off its toe, swings through, and lands heel first.
// slope tips the soles so that they lie flat along the bottom of the picture.
// GAIT: front, back: how far a foot lands ahead and leaves behind. raise: how high a foot swings. bend: how low he walks at rest. lift: [cos, sin] pairs, his body going up and down, once, twice, three times... per two steps; worked out so that he hardly bobs on the page.
// heel: how far the back heel comes up before the foot leaves. tip: how much of the slope of his soles the ground has. sway: hips from side to side. roll: shoulders over the standing leg
export const GAIT = { front: .5, back: -.46, raise: .055, bend: 0, lift: [[.0139, .0204], [-.0622, -.039], [-.0055, .0005], [.0209, -.0098], [.0045, -.0032], [.0019, .0072]], sway: .075, roll: .07, tip: .5, heel: .42 };
export function stride(f, slope = 0, name = 'pocket') {
  const A = POSES[name], slim = A.pocket, HIP = slim ? .9 : .87, WIDE = slim ? .1 : .115, TAU = Math.PI * 2, wrap = x => x - Math.floor(x), lerp = (a, b, t) => a + (b - a) * t, ease = t => (t = Math.min(1, Math.max(0, t)), t * t * (3 - 2 * t));
  const FRONT = slim ? GAIT.front : .68, BACK = slim ? GAIT.back : -.62, ON = .58, TOE = .2, speed = (FRONT - BACK) * 2, s2 = Math.pow(Math.sin(TAU * f), 2), lift = slim ? GAIT.lift.reduce((v, [c, s], i) => v + c * (Math.cos((i + 1) * TAU * f) - 1) + s * Math.sin((i + 1) * TAU * f), -GAIT.bend) : .12 * s2, sway = (slim ? GAIT.sway : .02) * Math.sin(TAU * f), dip = slim ? Math.sin(TAU * f + .5) : 0, turn = slim ? Math.cos(TAU * f) : 0, // sinks into the step, rises late; dip: weight on his left (1) or right (-1) leg
    P = { ...A };
  const up = (k, z = 0, x = 0, y = 0) => { P[k] = [A[k][0] + x + sway, A[k][1] + lift + y, A[k][2] + z]; };
  const planted = p => { const a = (slim ? GAIT.heel : .8) * ease((p - .47) / .2), z = FRONT - speed * p + TOE; return [z - TOE * Math.cos(a) + .14 * Math.sin(a), TOE * Math.sin(a) + .14 * Math.cos(a), a]; }; // rolls over the toe
  const leg = (s, p, hip, knee, ank, foot, x, toe) => {
    const H = [s * WIDE + sway * (slim ? 1 : .5), HIP + lift + s * .026 * dip, s * .03 * turn + lerp(.05, -.02, p < .5 ? p * 2 : 2 - p * 2)]; let z, y, a;
    if (p < ON) { [z, y, a] = planted(p); a -= .22 * (1 - ease(p / .07)); }
    else { const u = (p - ON) / (1 - ON), [z0, y0, a0] = planted(ON), v = -speed * (1 - ON) * .45, u2 = u * u, u3 = u2 * u; z = (2 * u3 - 3 * u2 + 1) * z0 + (u3 - 2 * u2 + u) * v + (3 * u2 - 2 * u3) * FRONT + (u3 - u2) * v; y = lerp(y0, .14, ease(u)) + (slim ? GAIT.raise : .13) * Math.pow(Math.sin(Math.PI * u), 1.5); a = lerp(a0, -.22, ease(u * 1.15)) + (slim ? .06 : .2) * Math.sin(Math.PI * Math.min(1, u * 1.5)); }
    if (slim) y -= slope * GAIT.tip * z; // the ground tips the same way as his soles, so a foot sliding back does not sink out of the picture and push him up
    const N = [s * x + sway * .3, y, z], A1 = .49, B1 = .505, d = N.map((v, i) => v - H[i]), D = Math.hypot(...d), L = Math.min(A1 + B1 - .003, D), u = d.map(v => v / D), c = (A1 * A1 - B1 * B1 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, A1 * A1 - c * c));
    const q = [s * .22, .15, 1], k = q[0] * u[0] + q[1] * u[1] + q[2] * u[2], w = q.map((v, i) => v - u[i] * k), m = Math.hypot(...w); // knee bends forward and a little out
    P[hip] = H; P[knee] = H.map((v, i) => v + u[i] * c + w[i] / m * h); P[ank] = H.map((v, i) => v + u[i] * L); P[foot] = [s * toe, -Math.tan(Math.min(1.3, a)) - slope, 1];
  };
  leg(1, wrap(f), 'hipL', 'kneeL', 'ankL', 'footL', slim ? .17 : .2, .2); leg(-1, wrap(f + .5), 'hipR', 'kneeR', 'ankR', 'footR', slim ? .24 : .28, .4);
  const g = (1 - Math.cos(TAU * f)) / 2; // arms swing against the legs
  up('waist'); if (!slim) { up('chest', .01 * g); up('neck'); up('head', 0, 0, -lift * .3); }
  if (slim) { // the swagger: hands stay in the pockets, the shoulder over the standing leg drops while the other rolls through, the head comes along late
    const late = Math.sin(TAU * f - .25), nod = Math.sin(2 * TAU * f - .6), low = GAIT.roll * dip;
    up('chest', -.03, -.012 * dip); up('neck', -.035, -.03 * late); up('head', -.025 + .014 * nod, -.045 * late, -lift * .25 - .012 * nod);
    up('shL', .13 * g - .035, .01 * dip, -low); up('elL', .15 * g - .04, .035 * dip, -low * .7); up('wrL', .03 * g, 0, .026 * dip);
    up('shR', -.13 * g + .005, .01 * dip, low); up('elR', -.14 * g + .02, .035 * dip, low * .7); up('wrR', -.03 * g, 0, -.026 * dip);
    P.hat = [A.hat[0] - .1 * late, 1, A.hat[2] + .04 * nod]; P.twist = A.twist - .26 * g; P.flow = TAU * f; return P;
  }
  up('shL', .1 * g); up('elL', .27 * g, 0, .01 * g); up('wrL', .46 * g, -.05 * g, .06 * g); up('shR', -.08 * g); up('elR', -.24 * g, 0, .02 * g); up('wrR', -.42 * g, .03 * g, .02 * g);
  P.twist = A.twist - .16 * g; P.flow = TAU * f; return P;
}

// the last page: he stands still and looks back over his shoulder at the reader, t from 0 to 1
export function glance(t, slope = 0) {
  const P = stride(0, slope), e = t * t * (3 - 2 * t), a = 2.25 + (3.95 - 2.25) * e; // angle of the head, turned past his right shoulder
  P.look = [Math.cos(a) * .96 - .1 * (1 - e), -.12 - .1 * e, Math.sin(a) * .96]; P.twist = P.twist - .3 * e; P.hat = [-.25 + .12 * e, 1, -.02 - .1 * e]; P.flow = .5 * e; return P;
}

// The slash: he takes his right hand out of his pocket, draws from the sheath at his left hip, winds up over his right shoulder,
// cuts down across the page and holds the follow-through. The left hand stays in its pocket the whole time. k is a key from CUT below.
const add3 = (a, b) => a.map((v, i) => v + b[i]), sub3 = (a, b) => a.map((v, i) => v - b[i]), mul3 = (a, k) => a.map(v => v * k), len3 = a => Math.hypot(...a), nrm3 = a => mul3(a, 1 / len3(a)), dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const slerp3 = (a, b, t) => { a = nrm3(a); b = nrm3(b); const c = Math.min(1, Math.max(-1, dot3(a, b))), o = Math.acos(c); if (o < 1e-4) return a; const s = Math.sin(o); return add3(mul3(a, Math.sin((1 - t) * o) / s), mul3(b, Math.sin(t * o) / s)); };
// shoulder S reaches for grip G: returns elbow and wrist, the elbow pushed towards pole
function reach(S, G, A, B, pole) {
  let W = G, E, Wr;
  for (let k = 0; k < 5; k++) { const d = sub3(W, S), D = Math.min(len3(d), A + B - .002), u = nrm3(d), c = (A * A - B * B + D * D) / (2 * D), h = Math.sqrt(Math.max(0, A * A - c * c)), p = sub3(pole, mul3(u, dot3(pole, u))); E = add3(add3(S, mul3(u, c)), mul3(nrm3(p), h)); Wr = add3(S, mul3(u, D)); W = sub3(G, mul3(nrm3(sub3(Wr, E)), .088)); }
  return [E, Wr];
}
export const SHEATH = { at: [.13, -.035, .36], dir: nrm3([-.44, .13, .85]) }; // the guard of the sheathed sword, from the waist, and the way the hilt points
export function cut(k, slope = .18) {
  const P = stride(0, slope), A = len3(sub3(P.elR, P.shR)), B = len3(sub3(P.wrR, P.elR)), w = P.waist, piv = [w[0], 0, w[2]];
  const spin = (p, a) => { const x = p[0] - piv[0], z = p[2] - piv[2], c = Math.cos(a), s = Math.sin(a); return [piv[0] + x * c + z * s, p[1], piv[2] - x * s + z * c]; };
  const bend = (p, l) => [p[0], p[1] - l * .25 * Math.max(0, p[1] - w[1]) * l, p[2] + l * Math.max(0, p[1] - w[1])]; // leans the upper body forward
  for (const j of ['chest', 'neck', 'head', 'shL', 'shR', 'elL']) P[j] = bend(spin(P[j], (j === 'elL' ? .5 : 1) * (k.spin || 0) * (j === 'chest' ? .7 : 1)), k.lean || 0);
  P.hat = [P.hat[0] + (k.hat || 0), 1, P.hat[2]]; if (k.look) P.look = k.look; P.twist = (P.twist || 0) + (k.twist || 0); P.flow = (P.flow || 0) + (k.flow || 0);
  const O = add3(w, SHEATH.at);
  if (k.out) { // the right hand is out of the pocket
    P.out = 1; let G = k.G, sw = k.sword;
    if (k.draw != null) { sw = SHEATH.dir; G = add3(O, mul3(SHEATH.dir, k.draw)); }
    if (k.blade) { sw = mul3(nrm3(k.blade), -1); G = add3(k.C || [-.1, 1.3, .25], mul3(nrm3(k.blade), k.r || .42)); }
    P.sword = sw; if (k.armed) P.armed = 1; else P.grab = k.grab ? 1 : 0;
    const [E, Wr] = reach(P.shR, G, A, B, k.pole || [-1, -.5, -.2]); P.elR = E; P.wrR = Wr; if (k.palm) P.palmR = k.palm;
    const grip = add3(Wr, mul3(nrm3(sub3(Wr, E)), .088)); P.grip = grip; if (sw) P.tip = add3(grip, mul3(sw, -.86)); // for the streak the blade leaves
  }
  return P;
}
// the keys, in order. draw: how far the hand has pulled along the sheath. blade: which way the blade points from his hand (it sweeps through these)
export const CUT = [
  { out: 1, G: [-.28, .98, .2], pole: [-1, -.3, -.6] },                                                        // 0 hand comes out of the pocket
  { out: 1, grab: 1, draw: .07, spin: -.1, hat: .05 },                                                        // 1 grips the hilt, shoulders coil
  { out: 1, armed: 1, draw: .3, spin: -.18, hat: .08 },                                                       // 2 draws
  { out: 1, armed: 1, draw: .55, spin: -.22, lean: .04, hat: .1 },                                            // 3 draws
  { out: 1, armed: 1, blade: [-.25, .9, -.35], C: [-.12, 1.56, -.06], r: .25, spin: -.3, lean: -.06, hat: -.05, pole: [-1, .2, -.4] },  // 4 wound up above his head
  { out: 1, armed: 1, blade: [-.4, .7, .55], C: [-.1, 1.48, .1], r: .3, spin: -.15, lean: -.02, pole: [-1, -.1, -.3] },               // 5 the cut comes over
  { out: 1, armed: 1, blade: [-.75, .05, .65], C: [-.2, 1.3, .2], r: .4, spin: 0, lean: .06, pole: [-1, -.5, -.2] },                  // 6
  { out: 1, armed: 1, blade: [-.75, -.55, .2], C: [-.25, 1.15, .15], r: .4, spin: .08, lean: .1, pole: [-.8, -.8, -.1] },              // 7
  { out: 1, armed: 1, blade: [-.55, -.75, -.3], C: [-.3, 1.05, .05], r: .35, spin: .1, lean: .12, pole: [-.6, -.9, -.3] },            // 8 follow-through, held while the page opens
];

// the slash as one flowing movement: t runs through the keys. 0 is his resting pose, 1 to 9 are CUT[0] to CUT[8], 10 is the blade settling.
// back runs from the settled blade (0) to the drawn sword at his hip (1), for putting it away; after that the draw is played backwards.
const FLOWS = [0, .08, .16, .25, .35, .5, .75, 1.05, 1.3, 1.45, 1.5], LAST_KEY = { ...CUT[8], blade: [-.47, -.79, -.36], C: [-.3, 1.03, .03], spin: .12, lean: .125 };
let ways;
const way = () => ways ??= (() => {
  const P = stride(0, .18), O = add3(P.waist, SHEATH.at), rest = { G: add3(P.wrR, mul3(nrm3(sub3(P.wrR, P.elR)), .088)), sword: SHEATH.dir, pole: nrm3(sub3(P.elR, mul3(add3(P.shR, P.wrR), .5))), body: [0, 0, 0, 0] };
  return [rest, ...[...CUT, LAST_KEY].map((k, i) => { const d = k.blade && nrm3(k.blade); return { G: d ? add3(k.C, mul3(d, k.r)) : k.draw != null ? add3(O, mul3(SHEATH.dir, k.draw)) : k.G, sword: d ? mul3(d, -1) : SHEATH.dir, pole: nrm3(k.pole || [-1, -.5, -.2]), body: [k.spin || 0, k.lean || 0, k.hat || 0, FLOWS[i + 1]] }; })];
})();
const curve = (a, b, c, d, t) => b.map((v, i) => .5 * (2 * v + (c[i] - a[i]) * t + (2 * a[i] - 5 * v + 4 * c[i] - d[i]) * t * t + (3 * v - a[i] - 3 * c[i] + d[i]) * t * t * t));
const moment = (K, t) => { const i = Math.min(K.length - 2, Math.floor(t)), f = t - i, q = j => K[Math.min(K.length - 1, Math.max(0, j))], m = n => curve(q(i - 1)[n], q(i)[n], q(i + 1)[n], q(i + 2)[n], f), [spin, lean, hat, flow] = m('body'); return { out: 1, G: m('G'), sword: slerp3(q(i).sword, q(i + 1).sword, f), pole: nrm3(m('pole')), spin, lean, hat, flow }; };
export const cutAt = t => { const k = moment(way(), t); if (t > 1.98 && t <= 2.02) k.grab = 1; else if (t > 2.02) k.armed = 1; return cut(k); };
export const cutBack = t => { const w = way(), k = moment([w[10], w[4]], t); k.G = add3(k.G, mul3([-.35, .05, .1], Math.sin(Math.PI * t))); k.armed = 1; return cut(k); };
// the drawings of the site: s0 to s22 go in, s23 to s25 lead back to the hip
export const SLASH = [...[.35, .7, 1.2, 1.7, 2, 2.35, 2.8, 3.3, 3.8, 4.15, 4.45, 4.7, 4.88, 5, 5.35, 5.9, 6.6, 7.3, 7.9, 8.4, 8.75, 9, 10].map(t => () => cutAt(t)), ...[.25, .5, .75].map(t => () => cutBack(t))];
