// An original battle-suit samurai: straw hat, wrapped face, torn cloth over powered armour.
import { V, THREE, loft, plate, sheet, blade, box, cyl, ring, tube } from './geo.js';
import { POSE, kit, body } from './body.js';

// [colour, tint of its shadow side]
export const MATS = {
  navy: [0x2f58a6, 0x1a2a66], dark: [0x474a66, 0x232238], suit: [0x3d3d54, 0x1e1b2e], bone: [0xefe2c6, 0xae9689], red: [0xd3182b, 0x7c0d2a],
  gold: [0xd29a3c, 0x7d4a2a], steel: [0xe6e6e0, 0x8e93a6], cloth: [0x8494bd, 0x3d477c], rag: [0xd2c8bb, 0x7d7488], wrap: [0x474a63, 0x252640],
  cord: [0xd3182b, 0x7c0d2a], straw: [0xe9d7ab, 0xa5805f], under: [0x6b4a3c, 0x3a2530], glow: [0xff5a36, 0xff5a36], neon: [0x18f0ff, 0x18f0ff] // neon: his own light, nobody else on the site has this colour
};
const S = Math.sin, C = Math.cos, hash = n => { const x = S(n * 127.1) * 43758.5; return x - Math.floor(x); };
const wob = x => { const i = Math.floor(x), f = x - i, t = f * f * (3 - 2 * f); return hash(i) * (1 - t) + hash(i + 1) * t; };
// ragged hem: how far down each thread survives
const hem = (q, n, seed, depth) => 1 - depth * (.7 * wob(q * n + seed) + .3 * wob(q * n * 1.7 + seed * 2)) - (Math.max(0, wob(q * n * .6 + seed * 3) - .6) * depth * 2);

export function samurai(P = POSE) {
  const root = new THREE.Group(), K = kit(root), { part, bone, add, bake } = K, v = k => V(...P[k]), H90 = Math.PI / 2;
  const { pel, gripL, gripR } = body(K, P);

  /* ---------- swords: y runs up the hilt, blade or scabbard hangs below the guard ---------- */
  const curve = y => -.13 * y * y;
  const hilt = g => {
    add(g, 'gold', cyl(.05, .05, .009, 24), [0, -.03, 0]); add(g, 'dark', cyl(.038, .038, .014, 24), [0, -.03, 0]);
    add(g, 'bone', loft([[-.03, .015, .021, 0, 0, 2.4], [.12, .014, .019, 0, -.002, 2.4], [.27, .016, .022, 0, -.008, 2.4]]));
    for (let i = 0; i < 10; i++) for (const q of [-1, 1]) for (const z of [-1, 1]) add(g, 'wrap', box(.007, .042, .009), [z * .0145, -.008 + i * .028, -.002], [q * .8, 0, 0]);
    add(g, 'gold', loft([[.266, .018, .025, 0, -.008, 2.4], [.294, .016, .022, 0, -.01, 2.4]], { sub: 2 }));
  };
  const sheath = (g, L, k) => {
    add(g, k, loft([.06, .2, .4, .6, .8, 1].map((q, i) => [-q * L, i === 5 ? .012 : .018, i === 5 ? .016 : .027, 0, curve(q * L), 2.4]), { sub: 6 }));
    for (const q of [.1, .3, .72]) add(g, 'gold', loft([[-q * L, .022, .031, 0, curve(q * L), 2.4], [-q * L - .018, .022, .031, 0, curve(q * L + .018), 2.4]], { sub: 1 }));
    for (let i = 0; i < 5; i++) add(g, 'cord', ring(.028, .005), [0, -L * .16 - i * .01, curve(L * .16)], [H90 + .15 * (i % 2 ? 1 : -1), 0, 0], [.9, 1.15, 1]);
  };
  // long blade, drawn, held low and out to the side
  if (!P.loose || P.armed) { const dr = part(gripR, V(.12, .02, -1).normalize(), V(.9, .5, 0)); { // tip reaches past the viewer
    const g = part(gripR.clone().add(V(0, 0, 0)), V(...(P.sword || [.8, .2, -.42])), V(.2, 1, .5)); hilt(g); g.children.length;
    const n = 44, sec = [], L = P.loose ? .8 : .62; for (let i = 0; i <= n; i++) { const q = i / n, w = q > .91 ? Math.sqrt((1 - q) / .09) : 1; sec.push([q, w]); }
    const pt = (q, w, side) => V(side * .0052 * (w < .02 ? 0 : 1), -.04 - q * L, curve(q * L * 1.15));
    add(g, 'steel', sheet((u, t) => { // flattened diamond section, edge at -z
      const [q, w] = sec[Math.round(u * n)], c = pt(q, w, 0), a = t * 4, k = Math.floor(a) % 4, f = a - Math.floor(a), D = [[0, .017], [.0055, .003], [0, -.021 * w + .017 * (1 - w)], [-.0055, .003]], A = D[k], B = D[(k + 1) % 4];
      return V(c.x + (A[0] + (B[0] - A[0]) * f) * (w < .05 ? .1 : 1), c.y, c.z + A[1] + (B[1] - A[1]) * f);
    }, n, 8, .25));
    add(g, 'gold', loft([[-.036, .01, .022, 0, 0, 3], [-.066, .009, .021, 0, 0, 3]], { sub: 1 }));
  } dr.bag = {}; }
  // sheathed pair at the left hip, one more slung across the back
  const s1 = part(P.loose ? v('waist').add(V(.13, -.035, .36)) : gripL.clone().add(V(-.01, 0, 0)), V(...(P.loose ? [-.44, .13, .85] : [-.3, .34, .85])), V(0, 1, -.3)); if (!P.armed) hilt(s1); sheath(s1, P.loose ? 1.12 : .86, 'dark');
  const s2 = part(v('waist').add(V(.2, -.01, .1)), V(-.12, .5, .8), V(0, 1, -.3)); hilt(s2); sheath(s2, .6, 'red');
  if (!P.loose) { const s3 = part(v('neck').add(V(-.2, .0, -.2)), V(-.62, .78, -.05), V(0, 0, 1)); hilt(s3); sheath(s3, .9, 'dark'); }

  /* ---------- head: wrapped face, half mask, wide straw hat ---------- */
  const nk = bone(v('head'), v('neck').add(V(0, -.04, -.02)), V(0, 0, 1)); add(nk, 'suit', loft([[.03, .056, .058], [-.13, .07, .07]]));
  const lk = V(...P.look).normalize(), hd = part(v('head').add(V(0, .035, .008)), V(.06, 1, 0), lk), hh = (...a) => add(hd, ...a);
  hh('suit', loft([[-.085, .04, .05, 0, .01], [-.05, .058, .07, 0, .006], [0, .072, .086], [.07, .08, .094], [.13, .05, .06]]));
  // lacquered half mask
  hh('navy', loft([[-.102, .02, .018, 0, .07, 2.6], [-.088, .04, .034, 0, .066, 2.6], [-.05, .06, .05, 0, .056, 2.6], [-.012, .068, .054, 0, .05, 2.6], [.006, .069, .048, 0, .046, 2.6]]));
  hh('bone', plate({ h: .05, R: .06, t: .012, keel: .024, bev: .2, shape: q => .016 + .02 * q }), [0, .006, .102], [.24, 0, 0]);
  for (const s of [-1, 1]) {
    hh('neon', blade([[.011, -.003], [.05, .012], [.053, .005], [.042, -.005], [.015, -.009]], .006, .001), [0, .026, .0955], [-.04, s * .42, 0], [s, 1, 1]);
    hh('dark', blade([[.002, .006], [.056, .023], [.066, .034], [.056, .046], [0, .03]], .02, .004), [0, .024, .092], [-.1, s * .42, 0], [s, 1, 1]);
    hh('bone', blade([[0, 0], [.034, .01], [.046, -.012], [.03, -.044], [.008, -.05]], .008, .002), [s * .036, -.02, .092], [0, s * .85, 0], [s, 1, 1]);
    for (let i = 0; i < 3; i++) hh('gold', box(.026 - i * .003, .004, .012), [s * .02, -.06 - i * .011, .112 - i * .003], [0, s * .45, s * .28]);
    hh('cord', tube([V(s * .066, -.02, .07), V(s * .085, .03, .03), V(s * .09, .085, 0)], .0045, 16)); hh('cord', tube([V(s * .062, -.03, .075), V(s * .045, -.1, .085), V(s * .006, -.135, .095)], .0045, 16));
  }
  hh('cord', tube([V(.006, -.135, .095), V(.012, -.2, .1), V(.004, -.26, .11)], .0045, 14)); hh('cord', cyl(.008, .014, .045, 10), [.004, -.28, .112]);
  // head cloth: overlapping bands
  for (let i = 0; i < 5; i++) hh('wrap', loft([[.045 + i * .017, .083, .097], [.05 + i * .017, .087, .102], [.058 + i * .017, .087, .101], [.066 + i * .017, .082, .096]], { sub: 3 }), [0, 0, 0], [(i % 2 ? 1 : -1) * .07, 0, (i % 2 ? -1 : 1) * .09]);
  // hat
  const hat = part(v('head').add(V(0, .1, -.01)), V(...(P.hat || [-.12, 1, .36])), lk), hr = r => .165 * Math.pow(1 - Math.min(1, r / .36), .82) + .012 * S(r * 11), 
    // the brim is broken: a bite with ragged ends at angle BITE, and light in the cracks that run in from it
    BITE = 2.95, WIDE = .34, gone = a => { const d = Math.abs(((a - BITE + 9.4248) % 6.2832) - 3.1416) / WIDE; return d < 1 ? (.125 + .03 * wob(a * 40)) * Math.pow(1 - d, .45) : 0; }, edge = a => .355 + .008 * wob(a * 9) + .007 * wob(a * 31) - gone(a);
  hat.updateMatrix = () => {};
  const HP = (a, r, up = 0) => V(S(a) * r * .94, hr(r) + up + .008 * S(a * 2 + 1) * r / .36, C(a) * r);
  add(hat, 'straw', sheet((u, q) => HP(u * 6.2832, Math.max(.004, q * edge(u * 6.2832))), 160, 30, .5)); add(hat, 'under', sheet((u, q) => HP(u * 6.2832, Math.max(.004, q * edge(u * 6.2832) * .99), -.016), 120, 14, .5));
  for (let i = 0; i < 9; i++) { const r = .035 + i * .038, L = []; let run = []; const lay = () => { if (run.length > 2) add(hat, 'straw', tube(run, i === 8 ? .005 : .0026, 144, 5)); run = []; }; for (let k = 0; k <= 144; k++) { const a = k / 144 * 6.2832; if (r > edge(a) + .012) lay(); else run.push(HP(a, r, .0025)); } lay(); }
  for (const [da, r1, seed] of [[-.17, .17, 1], [.02, .045, 5], [.16, .2, 9]]) { const r0 = edge(BITE + da), L = []; for (let k = 0; k <= 5; k++) L.push([BITE + da * (1 + k * .3) + (k % 2 ? 1 : -1) * .16 * (k ? 1 : 0) * hash(k + seed), r0 + (r1 - r0) * k / 5]); for (const up of [.004, -.021]) for (let k = 0; k < L.length - 1; k++) add(hat, 'neon', tube([HP(...L[k], up), HP(...L[k + 1], up)], .0062 * (1 - k / L.length * .75), 2, 5)); }
  for (let i = 0; i < 64; i++) { const a = (i + hash(i) * .35) / 64 * 6.2832, L = []; for (let k = 0; k <= 6; k++) L.push(HP(a + (k / 6) * .05 * (hash(i + 9) - .5), .03 + k / 6 * (edge(a) - .03), .0018)); add(hat, 'straw', tube(L, .0016, 12, 4)); }
  for (let i = 0; i < 70; i++) { const a = hash(i) * 6.2832, e = HP(a, edge(a) - .005), l = .012 + hash(i + 50) * .04, d = V(S(a + hash(i + 7) - .5), -.35 - hash(i + 3) * .6, C(a + hash(i + 7) - .5)).multiplyScalar(l); add(hat, 'straw', tube([e, e.clone().addScaledVector(d, .5), e.clone().add(d)], .0013, 4, 4)); }
  add(hat, 'gold', loft([[.12, .062, .062], [.128, .064, .064], [.17, .02, .02], [.182, .01, .01]], { sub: 4 })); add(hat, 'red', cyl(.008, .012, .03, 10), [0, .19, 0]);
  // broken crest plate on the front of the hat
  const cr = [0, .108, .158]; add(hat, 'steel', blade([[-.03, .03], [-.012, .05], [0, .1], [.012, .05], [.03, .03], [.022, -.01], [0, -.035], [-.022, -.01]], .008), cr, [-.62, 0, 0]); add(hat, 'red', blade([[-.011, .014], [0, .03], [.011, .014], [0, -.014]], .016, .002), cr, [-.62, 0, 0]);

  /* ---------- cloth ---------- */
  const cl = part(v('neck'), V(0, 1, 0), V(0, 0, 1));
  const cowl = (r0, k0, y, f, ph) => sheet((u, q) => { const a = u * 6.2832, b = q * 6.2832, r = r0 + .012 * S(a * 3 + ph), k = k0 + .006 * S(a * f + b * 2 + ph); return V(S(a) * (r + C(b) * k), y + S(b) * k * 1.1 + .02 * C(a + ph), C(a) * (r + C(b) * k) - .01); }, 100, 18);
  add(cl, 'rag', cowl(.098, .032, .0, 7, 1)); add(cl, 'cloth', cowl(.118, .028, -.036, 6, 2.4)); add(cl, 'rag', cowl(.104, .02, .036, 8, .4));
  // torn mantle over the shoulders, in two layers
  const mantle = (len, r0, seed, a0, a1, y0) => sheet((u, q) => { const a = a0 + (a1 - a0) * q; if (u > hem(q, 26, seed, .5)) return null; const w = .1 + .15 * Math.pow(Math.abs(S(a)), 1.4), out = r0 + Math.min(1, u * 2.4) * w + u * .05, fold = S(q * 46 + seed + u * 2) * .012 * (.25 + u); return V(S(a) * (out + fold) - u * u * .05, y0 - u * u * len - u * .05 + S(q * 13 + seed) * .012, C(a) * (r0 + Math.min(1, u * 2) * .06 + u * .05 + fold) - .03 - (C(a) < 0 ? u * .06 : 0)); }, 34, 170);
  add(cl, 'cloth', mantle(.3, .1, 3, .75, P.loose ? 3.7 : 5.6, -.01)); add(cl, 'rag', mantle(.17, .1, 11, .6, P.loose ? 3.5 : 5.75, .012));
  // two long scarf tails and strips caught by the wind
  const tail = (o, len, w, ph0, rise, back, seed, n = 90, ph = ph0 + (P.flow || 0)) => sheet((u, q) => { if (u > hem(q, 6, seed, .2)) return null; const z = (q - .5) * w * (1 - u * .3), t = u; return V(o[0] - t * len + z * .16, o[1] + rise * t + z * C(t * 5 + ph) + S(t * 7 + ph) * .06 * t + S(q * 9 + t * 5) * .007, o[2] - back * t + S(t * 6 + ph + q * 1.6) * .07 * t + z * S(t * 5 + ph) * .7); }, n, 24);
  const wind = [0, P.loose ? .35 - P.view.yaw : 0, 0], O = [0, 0, 0];
  add(cl, 'red', tail([-.06, .02, -.08], 1.15, .25, .3, .26, .05, 4, 120), O, wind); add(cl, 'rag', tail([-.05, -.02, -.1], .95, .2, 2.1, .02, .2, 8, 110), O, wind);
  add(cl, 'cloth', tail([.05, .02, -.12], 1.05, .1, 1.2, .5, .25, 15, 110), O, wind); add(cl, 'rag', tail([-.2, -.12, -.02], .42, .05, 3.3, .05, .1, 21, 50), O, wind);
  // long coat panels, split at the front so the legs read clearly
  const coat = (a0, a1, len, r0, seed, spread, drift) => sheet((u, q) => { if (u > hem(q, 16, seed, .34)) return null; const a = a0 + (a1 - a0) * q, r = r0 + u * spread + S(q * 30 * (a1 - a0) / 2 + u * 3 + seed) * .022 * (.2 + u); return V(S(a) * r - u * u * drift, -.02 - u * len + u * u * .1 + S(q * 11 + seed) * .02 * u, C(a) * r * .95 - u * u * .1); }, 60, 110);
  if (P.loose) { add(pel, 'cloth', coat(1.5, 2.75, .62, .172, 5, .3, -.34)); add(pel, 'rag', coat(1.7, 2.5, .72, .16, 13, .26, -.42)); }
  else { add(pel, 'cloth', coat(1.75, 4.55, .72, .168, 5, .34, .22)); add(pel, 'wrap', coat(2.1, 4.2, .82, .15, 13, .26, .3)); add(pel, 'rag', coat(.95, 1.75, .46, .172, 19, .2, .02)); add(pel, 'rag', coat(4.5, 5.3, .5, .172, 23, .24, .1)); }

  bake(); if (P.scale) root.scale.set(...P.scale);
  return root;
}
