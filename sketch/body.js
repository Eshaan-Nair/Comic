// The battle suit. Every limb is built between two joints, so changing POSE
// re-poses him (this is what a walk will use later).
import { V, THREE, loft, plate, sheet, blade, box, cyl, ring, ball, pill, tube, mergeGeometries } from './geo.js';

export const POSE = {
  hipL: [.115, .8, .03], kneeL: [.31, .55, .45], ankL: [.38, .115, .5], footL: [.42, 0, 1],
  hipR: [-.115, .8, -.03], kneeR: [-.43, .43, .08], ankR: [-.6, .15, -.36], footR: [-.6, -.2, .8],
  waist: [0, .89, 0], chest: [0, 1.14, .09], neck: [.01, 1.35, .22], head: [.02, 1.425, .31],
  shL: [.275, 1.29, .1], elL: [.52, 1.06, .02], wrL: [.31, .92, .22],
  shR: [-.26, 1.27, .23], elR: [-.55, 1.07, .27], wrR: [-.6, .84, .48],
  twist: -.2, look: [-.12, -.2, 1]
};

export function kit(root) {
  const part = (o, y, z) => { // local frame: y up, z front, x his left
    const g = new THREE.Group(), Y = y.clone().normalize(), Z = z.clone().addScaledVector(Y, -z.dot(Y)).normalize();
    g.matrix.makeBasis(new THREE.Vector3().crossVectors(Y, Z), Y, Z).setPosition(o); g.matrixAutoUpdate = false; g.bag = {}; root.add(g); return g;
  };
  const bone = (a, b, front) => { const g = part(a, a.clone().sub(b), front); g.L = a.distanceTo(b); return g; };
  const mat = (p, r, s = [1, 1, 1]) => new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V(...s));
  const add = (g, m, geo, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => {
    geo.applyMatrix4(mat(p, r, s));
    if (s[0] * s[1] * s[2] < 0) for (const k of ['position', 'normal']) { const d = geo.attributes[k].array; for (let i = 0; i < d.length; i += 9) for (let j = 3; j < 6; j++) { const t = d[i + j]; d[i + j] = d[i + j + 3]; d[i + j + 3] = t; } }
    (g.bag[m] ??= []).push(geo);
  };
  const along = (g, m, geo, a, b) => { const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())); add(g, m, geo, a.clone().add(b).multiplyScalar(.5).toArray(), [e.x, e.y, e.z]); };
  const bolt = (g, x, y, z, r = [Math.PI / 2, 0, 0], q = .006) => add(g, 'gold', cyl(q, q * 1.15, .007, 8), [x, y, z], r);
  // a big plate with a raised gold border and an inlaid line, so its edge reads crisply
  const trim = (g, m, o, p, r) => { const k = .0075; add(g, 'gold', plate({ ...o, h: o.h + k * 2, w: o.w && o.w + k, w2: o.w && (o.w2 ?? o.w) + k, shape: o.shape && (q => o.shape(q) + k), t: o.t * .34, bev: .06 }).translate(0, k, 0), p, r); add(g, m, plate(o), p, r); };
  // rows of lacquered plates tied with cord
  function rows(g, n, o, M) {
    for (let i = 0; i < n; i++) {
      const { p, r } = o.at(i), w = o.w(i), R = o.R, m = mat(p, r); if (M) m.premultiply(M);
      const put = (k, geo) => { geo.applyMatrix4(m); (g.bag[k] ??= []).push(geo); };
      put(o.col(i), plate({ h: o.h, w, w2: w * 1.03, R, t: .011, bev: .16, prof: v => v * .008 }));
      put('gold', plate({ h: .007, w: w * 1.02, R, t: .017, bev: .3, ny: 3 }).translate(0, -o.h + .004, .008));
      const k = Math.max(3, Math.round(w * 2 / .026));
      for (let j = 0; j < k; j++) { const a = ((j + .5) / k * 2 - 1) * w * .93 / R, c = box(.0075, o.h * .5, .006); c.rotateY(a); c.translate(Math.sin(a) * (R + .015), -o.h * .36, Math.cos(a) * (R + .015) - R); put('cord', c); }
    }
  }
  // raised gold scrollwork laid over a curved plate of radius R
  // press points onto the armour already on this limb, so ornament sits on the surface
  const ray = new THREE.Raycaster(), drape = (g, pts, dir, lift = .0034) => {
    const M = ['navy', 'bone', 'dark', 'suit', 'gold'].flatMap(k => g.bag[k] || []).map(q => new THREE.Mesh(q, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })));
    return pts.map(p => { ray.set(p.clone().addScaledVector(dir, .16), dir.clone().negate()); ray.far = .3; const h = ray.intersectObjects(M, false)[0]; return h ? h.point.clone().addScaledVector(dir, lift) : p; });
  };
  const scroll = (g, x, y, z, k, R, r = [0, 0, 0], s = 1) => {
    for (const [ox, oy, a0, turn, q] of [[-.012, .004, -.6, 6.4, 1], [.018, -.026, 2.6, -6.2, .9], [-.012, -.05, -.4, 6, .7], [.012, -.07, 2.4, -5.4, .5], [.026, .012, 3.6, -4.4, .5]]) {
      const P = []; for (let i = 0; i <= 26; i++) { const t = i / 26, a = a0 + t * turn, d = .02 * k * q * (1 - t * .78), X = s * (ox * k + Math.cos(a) * d), Y = oy * k + Math.sin(a) * d; P.push(V(X, Y, Math.sqrt(Math.max(0, R * R - X * X)) - R)); }
      const m = mat([x, y, z], r); P.forEach(p => p.applyMatrix4(m)); (g.late ??= []).push(tube(drape(g, P, V(0, 0, 1).transformDirection(m)), .0024 * k, 60, 6));
    }
  };
  const bake = () => root.traverse(g => {
    if (!g.bag) return;
    if (g.late) (g.bag.gold ??= []).push(...g.late);
    for (const k in g.bag) { const m = new THREE.Mesh(mergeGeometries(g.bag[k].map(q => { for (const n of Object.keys(q.attributes)) if (n !== 'position' && n !== 'normal') q.deleteAttribute(n); return q; }))); m.userData.mat = k; m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.frustumCulled = false; g.add(m); }
    g.bag = null;
  });
  return { trim, drape, part, bone, add, along, bolt, rows, scroll, bake };
}

// loose cloth round a limb: [t, radius] rows, folds gather where the cords tie it
const S = Math.sin, slack = (L, rows, amp, seed, pleat = 0) => sheet((u, q) => {
  const a = q * 6.2832, n = rows.length - 1, x = Math.min(n - 1e-6, u * n), i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f), R = rows[i][1] + (rows[i + 1][1] - rows[i][1]) * k, y = rows[i][0] + (rows[i + 1][0] - rows[i][0]) * f;
  const ridge = x => 1 - 2 * Math.pow(Math.abs(S(x)), .55), w = ridge(a * 2.5 + S(u * 6 + seed) * 1.5 + u * 5 + seed) * .7 + ridge(u * 8 + S(a * 2 + seed) * 1.3 + seed) * .75 * (.3 + u) + S(a * 3 + u * 9) * .4 + ridge(a * 5 + S(u * 9 + seed) * 2 - u * 7) * .16;
  if (pleat) { // long pleats running down from the ties, a few slack creases crossing them
    const c = 1 - Math.pow(Math.min(1, Math.abs(u - .5) * 2), 2), z = -.75 * ridge(a * 4 + S(u * 3.4 + seed) * 1.1) * (1 - c * .55) - .8 * (.35 + c) * ridge(u * 6.5 + S(a + seed) * 1.7 + S(a * 2 - seed) * .7) * (.55 + .45 * S(a * 2 + seed * 2)) - .3 * ridge(a * 7 - u * 6 + S(u * 7 + seed)) * (1 - c * .6);
    return V(S(a) * (R + z * amp), -y * L, Math.cos(a) * (R + z * amp));
  }
  return V(S(a) * (R + w * amp), -y * L, Math.cos(a) * (R + w * amp));
}, 110, 150, .7);
export function body(K, P) {
  const { trim, part, bone, add, along, bolt, rows, scroll, drape } = K, v = k => V(...P[k]), H90 = Math.PI / 2;

  function leg(s, hip, knee, ank, toe) {
    const N = v(knee), A = v(ank), T = v(toe), fr = T.clone().setY(.35), th = bone(v(hip), N, fr), L = th.L;
    add(th, 'suit', loft([[.06, .098, .1], [0, .112, .116], [-L * .3, .106, .112, 0, .006], [-L * .7, .08, .086, 0, .004], [-L, .062, .066]]));
    add(th, 'cloth', slack(L, [[-.1, .12], [.2, P.loose ? .185 * (P.slim || 1) : .135], [.45, P.loose ? .192 * (P.slim || 1) : .132], [.68, P.loose ? .172 * (P.slim || 1) : .122], [.84, P.loose ? .112 : .088], [.9, .07]], P.loose ? .017 : .0115, s * 2 + 5, P.loose)); for (const y of [.82, .855]) add(th, 'cord', ring(P.loose ? .124 : .094, .0075), [0, -L * y, 0], [H90, 0, 0]);
    trim(th, 'navy', { h: L * .56, w: .094, w2: .068, R: .108, t: .02, keel: .012, bev: .14, cut: .14 }, [s * .012, -L * .3, P.loose ? .2 * (P.slim || 1) : .134], [.09, 0, 0]);
    scroll(th, s * .006, -L * .42, P.loose ? .234 * (P.slim || 1) : .17, 1.7, .12, [.06, 0, 0], s);
    if (!P.loose) add(th, 'dark', plate({ h: L * .62, w: .075, w2: .055, R: .105, t: .018, bev: .14 }), [s * .13, -L * .2, .004], [0, s * 1.45, 0]);
    if (!P.loose) for (let i = 0; i < 4; i++) add(th, 'steel', box(.011, .008, .062), [s * .158, -L * (.34 + i * .055), .004]);
    for (const q of [-1, 1]) { bolt(th, q * .05, -L * .36, .152); bolt(th, q * .035, -L * .76, .134); }

    const sh = bone(N, A, fr), M = sh.L;
    add(sh, 'suit', loft([[.05, .058, .06], [0, .066, .068], [-.06, .064, .068], [-M * .3, .078, .088, 0, -.02], [-M * .62, .058, .064, 0, -.008], [-M, .044, .05]]));
    add(sh, 'dark', cyl(.05, .05, .158, 28), [0, 0, -.002], [0, 0, H90]);
    for (const q of [-1, 1]) { add(sh, 'gold', cyl(.032, .036, .014, 10), [q * .083, 0, -.002], [0, 0, H90]); add(sh, 'steel', cyl(.015, .015, .02, 6), [q * .088, 0, -.002], [0, 0, H90]); }
    trim(sh, 'bone', { h: .15, R: .07, t: .022, keel: .03, bev: .22, shape: q => .034 + .042 * Math.sin(Math.PI * (q * .82 + .1)), prof: q => Math.sin(Math.PI * q) * .022 }, [0, .078, .068], [-.08, 0, 0]);
    add(sh, 'red', plate({ h: .07, w: .024, w2: .006, R: .07, t: .016, bev: .3 }), [0, .038, .13], [-.05, 0, 0]);
    trim(sh, 'navy', { h: M * .74, R: .078, t: .022, keel: .024, bev: .1, shape: q => .098 - q * .032 + .012 * Math.sin(q * 3.1), prof: q => .012 * Math.sin(q * Math.PI) - q * .014 }, [0, -.075, .072]);
    if (!P.loose) for (const q of [-1, 1]) add(sh, 'bone', plate({ h: M * .3, w: .012, w2: .007, R: .08, t: .014, bev: .3 }), [q * .046, -.11, .088], [.03, q * .55, 0]);
    scroll(sh, 0, -M * .34, .11, 1.5, .12, [0, 0, 0], s);
    if (!P.loose) for (const y of [.5, .56, .62]) add(sh, 'bone', plate({ h: .02, w: .062 - y * .03, R: .078, t: .03, keel: .024, bev: .25, ny: 5, cut: .5 }), [0, -M * y - .04, .078]);
    add(sh, 'gold', plate({ h: .016, w: .1, R: .08, t: .02, bev: .3, ny: 4 }), [0, -.082, .083]);
    if (P.loose) for (const y of [.52, .58, .64]) add(sh, 'gold', plate({ h: .009, w: .072 - (y - .5) * .1, R: .078, t: .031, keel: .024, bev: .25, ny: 3 }), [0, -M * y - .04, .072]);
    add(sh, 'gold', plate({ h: .013, w: .07, R: .07, t: .018, bev: .3, ny: 4 }), [0, -M * .82, .078]);
    if (!P.loose) add(sh, 'dark', plate({ h: M * .52, w: .076, w2: .044, R: .08, t: .016, bev: .14, cut: .12 }), [0, -.085, -.094], [-.04, Math.PI, 0]);
    if (!P.loose) for (const q of [-1, 1]) { add(sh, 'steel', cyl(.0075, .0075, M * .5, 10), [q * .07, -M * .55, -.044], [.07, 0, -q * .06]); add(sh, 'dark', cyl(.013, .013, M * .2, 10), [q * .074, -M * .38, -.036], [.07, 0, -q * .06]); }
    if (!P.loose) for (const y of [.3, .36, .7]) add(sh, 'cord', ring(.088, .0055), [0, -M * y, .002], [H90 + .08, 0, 0], [1, 1.12, 1]);

    if (P.loose) { // full trouser legs: heavier greaves, cloth billowing behind the calf and gathered at the ankle
      const m = new THREE.Matrix4().makeScale(1.36 * (P.slim || 1), 1, 1.36 * (P.slim || 1)); for (const k in sh.bag) sh.bag[k].forEach(q => q.applyMatrix4(m)); (sh.late || []).forEach(q => q.applyMatrix4(m));
      add(sh, 'cloth', slack(M, [[.02, .08], [.14, .115 * (P.slim || 1)], [.34, .142 * (P.slim || 1)], [.55, .138 * (P.slim || 1)], [.74, .108 * (P.slim || 1)], [.86, .08], [.92, .066]], .015, s * 3 + 2, 1), [0, 0, -.028]);
      for (const y of [.8, .84]) add(sh, 'cord', ring(.106, .0075), [0, -M * y, -.024], [H90, 0, 0]);
    }
    const f = part(A, V(0, 1, 0).addScaledVector(T, -T.y), T); // split-toed boot
    add(f, 'suit', ball(.054)); for (let i = 0; i < 3; i++) add(f, 'dark', ring(.052, .009), [0, .03 - i * .02, 0], [H90, 0, 0]);
    add(f, 'dark', loft([[-.11, .03, .026, 0, -.062, 3], [-.09, .046, .046, 0, -.052, 3], [-.02, .056, .06, 0, -.042, 3], [.06, .058, .044, 0, -.06, 3], [.11, .062, .034, 0, -.07, 3]], { axis: 'z' }));
    for (const [x, w, l] of [[-s * .034, .026, .225], [s * .02, .038, .205]]) add(f, 'dark', loft([[.09, w, .035, x, -.069, 2.8], [.15, w * 1.03, .031, x, -.073, 2.8], [l - .02, w * .85, .022, x, -.081, 2.6], [l, w * .4, .01, x, -.088, 2.4]], { axis: 'z' }));
    add(f, 'bone', loft([[-.122, .044, .008, 0, -.106, 5], [.1, .068, .008, 0, -.106, 5]], { axis: 'z', sub: 2, crease: .3 }));
    for (const [x, w, l] of [[-s * .034, .029, .236], [s * .021, .041, .216]]) add(f, 'bone', loft([[.09, w, .008, x, -.106, 5], [l - .02, w, .008, x, -.106, 5], [l, w * .6, .008, x, -.104, 4]], { axis: 'z', sub: 3, crease: .3 }));
    for (let i = 0; i < 4; i++) add(f, i % 2 ? 'bone' : 'navy', plate({ h: .06, w: .055 + i * .004, w2: .06 + i * .004, R: .062, t: .013, bev: .2, cut: .18 }), [0, .022 - i * .021, .038 + i * .034], [-1.02 - i * .1, 0, 0]);
    if (!P.loose) add(f, 'navy', plate({ h: .085, w: .05, w2: .056, R: .052, t: .015, bev: .16 }), [0, 0, -.058], [.24, Math.PI, 0]);
    else {
      trim(f, 'navy', { h: .082, w: .068, w2: .082, R: .056, t: .016, bev: .12, keel: .008 }, [0, -.006, -.062], [.26, Math.PI, 0]);
      for (const q of [-1, 1]) { // side guards, straps with buckles, studs along the welt
        trim(f, 'navy', { h: .042, w: .062, w2: .07, R: .14, t: .014, bev: .2 }, [q * .055, -.05, .03], [.05, q * 1.5, 0]);
        for (const [z, y] of [[-.028, .0], [.03, -.012]]) add(f, 'cord', tube([V(0, y + .012, z + .05), V(q * .05, y - .012, z + .03), V(q * .07, -.055, z), V(q * .066, -.095, z - .02)], .0055, 18));
        for (let i = 0; i < 9; i++) add(f, 'gold', ball(.0036), [q * (.053 + .012 * Math.sin(i / 8 * 2.4)), -.096, -.1 + i * .03]);
      }
    }
  }
  leg(1, 'hipL', 'kneeL', 'ankL', 'footL'); leg(-1, 'hipR', 'kneeR', 'ankR', 'footR');

  /* hips and hanging skirt armour */
  const pel = part(v('waist'), V(0, 1, 0), V(Math.sin(P.twist * .3), 0, 1));
  add(pel, 'suit', loft([[.08, .125, .1], [0, .135, .11], [-.08, .155, .125], [-.16, .12, .11], [-.21, .05, .07]]));
  add(pel, 'cloth', loft([[.05, .146, .121, 0, 0, 2.4], [.04, .158, .133, 0, 0, 2.4], [-.026, .164, .138, 0, 0, 2.4], [-.036, .15, .125, 0, 0, 2.4]], { sub: 2, crease: .4 }));
  for (const y of [.024, .006, -.012]) add(pel, 'cord', loft([[y + .007, .16, .135, 0, 0, 2.4], [y + .004, .169, .144, 0, 0, 2.4], [y - .004, .169, .144, 0, 0, 2.4], [y - .007, .16, .135, 0, 0, 2.4]], { sub: 2 }));
  // cord knot with two loops and hanging tassels
  add(pel, 'cord', ball(.019), [.03, .006, .152]);
  for (const q of [-1, 1]) {
    add(pel, 'cord', tube([V(.03, .006, .155), V(.03 + q * .035, .03, .175), V(.03 + q * .07, .012, .165), V(.03 + q * .045, -.018, .17), V(.03, .002, .16)], .0062, 24));
    const e = V(.03 + q * .045, -.21 - q * .025, .245); add(pel, 'cord', tube([V(.03, 0, .16), V(.03 + q * .02, -.08, .21), e], .0058, 18)); add(pel, 'gold', cyl(.011, .013, .016, 10), [e.x, e.y - .006, e.z]); add(pel, 'cord', cyl(.012, .019, .055, 12), [e.x, e.y - .04, e.z]);
  }
  const skirt = (ang, tilt, n, w, roll = 0) => rows(pel, n, { h: .062, R: .2, w: i => w + i * .0055, at: i => ({ p: [0, -i * .049, i * .007], r: [-.05, 0, 0] }), col: i => i === n - 1 ? 'bone' : i % 2 ? 'dark' : 'navy' },
    new THREE.Matrix4().makeRotationY(ang).multiply(new THREE.Matrix4().makeTranslation(0, -.03, .135 + .024 * Math.abs(Math.sin(ang)))).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-tilt, 0, roll))));
  skirt(0, .2, 4, .05); skirt(.72, .82, 5, .064, .1); skirt(-.72, .34, 5, .064, -.12); if (!P.pocket) { skirt(1.5, .5, 5, .07); skirt(-1.5, .52, 5, .07); } if (P.loose) { if (!P.pocket) { skirt(2.35, .35, 5, .066, .06); skirt(-2.35, .35, 5, .066, -.06); } skirt(Math.PI, .3, P.pocket ? 3 : 4, .06); }

  // his crest, one large sign on his back, turned to the reader: a sun cut in two along the line of his blade, the halves slipped apart
  const crest = g => {
    const at = [-.05, .062, -.178], tip = [.08, Math.PI + .42, 0], R = .128, T = -.62, put = (m, geo, z = 0, r = 0) => { geo.rotateZ(r); geo.translate(0, 0, z); add(g, m, geo, at, tip); };
    const disc = cyl(R, R * 1.05, .03, 56); disc.rotateX(H90); put('dark', disc); put('gold', ring(R, .0085, 64), .015);
    const half = q => { const p = []; for (let i = 0; i <= 36; i++) { const a = Math.PI * i / 36; p.push([Math.cos(a) * .09 + q * .016, Math.sin(a) * .09 * q + q * .012]); } return blade(p, .016, .0015); };
    put('neon', half(1), .02, T); // the upper half is whole, the lower one sinks into bars
    let y = -.017; for (const h of [.021, .015, .011, .007]) { const w = v => Math.sqrt(Math.max(0, .09 * .09 - (v + .012) ** 2)), t = y, b = y - h; put('neon', blade([[-w(t) - .022, t], [w(t) - .022, t], [w(b) - .022, b], [-w(b) - .022, b]], .016, .001), .02, T); y = b - .0085; }
    put('bone', blade([[-.165, -.007], [.13, -.009], [.185, -.003], [.13, .001], [-.165, -.001]], .012, .001), .03, T);
  };

  /* torso */
  const ch = part(v('chest'), v('neck').sub(v('waist')), V(Math.sin(P.twist), 0, Math.cos(P.twist)));
  add(ch, 'suit', loft([[-.27, .14, .108], [-.18, .142, .108], [-.05, .168, .12], [.09, .185, .124], [.18, .165, .105], [.24, .07, .07]]));
  rows(ch, 4, { h: .066, R: .145, w: () => .2, at: i => ({ p: [0, -.09 - i * .045, .117 - i * .004], r: [.02, 0, 0] }), col: i => i % 2 ? 'navy' : 'dark' });
  if (P.loose) rows(ch, 5, { h: .062, R: .15, w: () => .17, at: i => ({ p: [0, -.05 - i * .043, .112], r: [.02, 0, 0] }), col: i => i % 2 ? 'dark' : 'navy' }, new THREE.Matrix4().makeRotationY(Math.PI));
  for (const s of [-1, 1]) {
    add(ch, 'navy', plate({ h: .215, R: .155, t: .03, bev: .16, keel: .014, shape: q => .098 - Math.max(0, q - .55) * .09, prof: q => .022 * Math.sin(Math.PI * Math.min(1, q * 1.05)) }), [s * .088, .172, .098], [-.12, s * .4, -s * .07]);
    add(ch, 'bone', plate({ h: .1, w: .062, w2: .04, R: .16, t: .018, bev: .2 }), [s * .094, .125, .166], [-.06, s * .42, -s * .07]);
    scroll(ch, s * .096, .105, .172, 1.25, .17, [-.06, s * .42, -s * .07], s);
    for (let i = 0; i < 4; i++) add(ch, 'dark', box(.05 - i * .005, .0065, .012), [s * .112, .012 - i * .015, .152 - i * .002], [0, s * .5, -s * .07]);
    add(ch, 'gold', plate({ h: .011, w: .092, R: .158, t: .036, bev: .3, ny: 4 }), [s * .087, .178, .1], [-.12, s * .4, -s * .07]);
    bolt(ch, s * .152, .14, .122, [H90, 0, -s * .7], .008); bolt(ch, s * .04, .148, .154, undefined, .007); bolt(ch, s * .138, -.005, .117, [H90, 0, -s * .7], .008);
    for (let i = 0; i < 5; i++) add(ch, P.loose ? (i % 2 ? 'bone' : 'navy') : 'dark', plate({ h: .03, w: .07, R: .11, t: .014, bev: .3, ny: 6 }), [s * (.165 - i * .009 + (P.loose ? .022 : 0)), .03 - i * .034, -.004], [0, s * 1.6, 0]);
    trim(ch, 'navy', { h: .23, w: .09, w2: .06, R: .17, t: .024, bev: .14, cut: .1 }, [s * .085, .17, -.112], [.08, Math.PI - s * .3, 0]);
    if (P.loose) { if (s > 0) crest(ch); } else add(ch, 'steel', cyl(.028, .036, .13, 16), [s * .07, .05, -.165], [.15, 0, s * .12]); if (!P.loose) add(ch, 'dark', cyl(.037, .03, .03, 16), [s * .064, -.03, -.178], [.15, 0, s * .12]);
  }
  add(ch, 'dark', plate({ h: .24, R: .16, t: .026, keel: .02, bev: .2, shape: q => .03 - q * .015 }), [0, .15, .124], [-.05, 0, 0]);
  for (let i = 0; i < 3; i++) add(ch, 'glow', blade([[-.017 + i * .002, .008], [0, -.002], [.017 - i * .002, .008], [.017 - i * .002, .002], [0, -.009], [-.017 + i * .002, .002]], .006, .0008), [0, .085 - i * .026, .176]);
  // bead strands and loose cords slung across the breastplate
  const beads = [], sling = p => tube(drape(ch, new THREE.CatmullRomCurve3(p).getPoints(28), V(0, 0, 1), .004), .005, 60);
  for (const [n, d, y] of [[28, .125, .165]]) { const B = drape(ch, Array.from({ length: n }, (_, i) => { const a = i / (n - 1) * 2 - 1; return V(a * .105, y - d * (1 - a * a), .17); }), V(0, 0, 1), .005); beads.push(...B); }
  const c1 = sling([V(.17, .16, .09), V(.1, .06, .185), V(-.02, -.04, .185), V(-.12, -.11, .13), V(-.17, -.17, .05)]);
  const c2 = sling([V(.18, .13, .09), V(.11, 0, .18), V(0, -.09, .175), V(-.1, -.15, .14), V(-.16, -.2, .05)]); add(ch, 'cord', c1); add(ch, 'cord', c2); beads.forEach((p, i) => add(ch, i % 7 === 3 ? 'red' : 'bone', ball(.0082), p.toArray()));

  /* arms */
  function arm(s, a, b, w, pole, palm) {
    const B = v(b), W = v(w), u = bone(v(a), B, pole), L = u.L;
    add(u, 'suit', ball(.077)); add(u, 'cloth', slack(L, [[-.05, .07], [.2, .09], [.45, .085], [.52, .076], [.7, .096], [.86, .08], [.95, .05]], P.loose ? .011 : .009, s + 9, P.loose));
    for (const y of [.5, .54, .9]) add(u, 'cord', ring(P.loose ? .092 : .083, .006), [0, -L * y, 0], [H90 + .1, 0, 0]);
    add(u, 'bone', loft([[.085, .02, .02, 0, 0, 2.3], [.074, .062, .066, 0, 0, 2.3], [.035, .096, .1, 0, 0, 2.3], [-.018, .108, .11, 0, 0, 2.3], [-.03, .103, .105, 0, 0, 2.3]]), [s * .008, 0, 0], [0, 0, s * .3]);
    add(u, 'gold', loft([[-.018, .11, .112, 0, 0, 2.3], [-.028, .114, .116, 0, 0, 2.3], [-.036, .108, .11, 0, 0, 2.3]], { sub: 2 }), [s * .008, 0, 0], [0, 0, s * .3]);
    scroll(u, s * .075, .045, .075, 1.5, .11, [-.35, s * .75, 0], s);
    rows(u, 5, { h: .066, R: .16, w: i => .112 + i * .004, at: i => ({ p: [s * ((P.loose ? .1 : .114) + i * (P.loose ? .002 : .012)), -i * .05, .004], r: [0, s * 1.35, s * .16] }), col: i => i % 2 ? 'bone' : 'navy' });
    scroll(u, s * .152, -.02, .012, 1.8, .17, [0, s * 1.35, s * .16], s);

    const f = bone(B, W, pole), M = f.L;
    add(f, 'suit', loft([[.03, .044, .046], [0, .05, .052], [-M * .3, .055, .058], [-M, .036, .034]]));
    add(f, 'bone', plate({ h: .1, R: .055, t: .018, keel: .02, bev: .25, shape: q => .022 + .034 * Math.sin(Math.PI * (q * .8 + .1)), prof: q => .012 * Math.sin(Math.PI * q) }), [0, .05, -.05], [0, Math.PI, 0]); add(f, 'gold', cyl(.028, .032, .122, 10), [0, 0, 0], [0, 0, H90]);
    trim(f, 'navy', { h: M * .74, w: .086, w2: .064, R: .058, t: .018, keel: .014, bev: .12 }, [s * .036, -M * .18, .02], [0, s * .85, 0]);
    add(f, 'dark', plate({ h: M * .66, w: .07, w2: .05, R: .056, t: .014, bev: .14 }), [-s * .044, -M * .22, 0], [0, -s * 1.9, 0]);
    scroll(f, s * .05, -M * .38, .046, 1.5, .075, [0, s * .85, 0], s);
    for (const y of [.19, .86]) add(f, 'gold', plate({ h: .009, w: .08 - y * .02, R: .058, t: .022, bev: .3, ny: 3 }), [s * .038, -M * y, .022], [0, s * .85, 0]);
    for (const y of [.28, .33, .78]) add(f, 'cord', ring(.066 - y * .014, .0048), [0, -M * y, .002], [H90 - .08, 0, 0], [1.05, 1.1, 1]);
    // hand: relaxed and open, or closed round a grip that lines up with the sword
    const hold = s < 0 && (P.armed || P.grab), free = P.loose && !hold;
    if (hold) { const q = V(...P.sword).cross(B.clone().sub(W)); palm = q.dot(palm) < 0 ? q.negate() : q; }
    if (P.pocket && !(s < 0 && P.out)) { // the hand is inside the trousers: a cuff, the pocket's edge and the shape of the fist under the cloth
      const c = part(W, B.clone().sub(W), palm);
      add(c, 'dark', loft([[.03, .036, .036], [.0, .045, .045], [-.03, .05, .046]])); add(c, 'gold', ring(.046, .006), [0, .004, 0], [H90, 0, 0]);
      add(c, 'cord', ring(.066, .008), [0, -.03, 0], [H90 + .25, 0, 0], [1.25, 1, 1]);
      add(c, 'cloth', loft([[-.025, .07, .06], [-.06, .085, .07], [-.12, .08, .066], [-.17, .04, .04]]));
      return V(0, -.088, -.022).applyMatrix4(c.matrix);
    }
    const h = part(W, B.clone().sub(W), palm);
    add(h, 'suit', loft([[.012, .033, .03, 0, 0, 3], [-.03, .046, .03, 0, 0, 3], [-.082, .05, .03, 0, 0, 3], [-.098, .046, .022, 0, 0, 3]])); add(h, 'navy', plate({ h: .078, w: .042, w2: .046, R: .08, t: .013, bev: .2, keel: .006 }), [0, -.008, .029]);
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * .0245, l = [.9, 1, .96, .82][s > 0 ? 3 - i : i], c = free ? [.1, .55, .35, .8][i] : 0, sp = 1 + .22 * (free ? 1 : 0), j = free
        ? [V(x, -.092, .01), V(x * sp, -.092 - .044 * l, .004 - .012 * c), V(x * sp * 1.05, -.092 - .078 * l + .008 * c, -.008 - .03 * c), V(x * sp * 1.05, -.092 - .102 * l + .02 * c, -.026 - .045 * c)]
        : [V(x, -.09, .014), V(x, -.128 * (.75 + l * .25), -.004), V(x, -.118, -.046), V(x, -.078, -.05)];
      for (let k = 0; k < 3; k++) along(h, 'dark', pill(.0128 - k * .0008, j[k].distanceTo(j[k + 1])), j[k], j[k + 1]);
      add(h, 'bone', box(.02, .032, .009), [x, -.106, .02], [.42, 0, 0]); add(h, 'gold', box(.02, .006, .012), [x, -.09, .029], [.2, 0, 0]); if (!free) add(h, 'bone', box(.018, .024, .006), [x, -.134 * (.8 + l * .2), -.024], [1.5, 0, 0]);
    }
    const t = free ? [V(-s * .04, -.03, -.01), V(-s * .068, -.07, -.026), V(-s * .072, -.108, -.04)] : [V(-s * .04, -.03, -.012), V(-s * .058, -.066, -.036), V(-s * .024, -.092, -.064)]; for (let k = 0; k < 2; k++) along(h, 'dark', pill(.0155, t[k].distanceTo(t[k + 1])), t[k], t[k + 1]);
    if (free) { const m = new THREE.Matrix4().makeScale(1.28, 1.28, 1.28); for (const k in h.bag) h.bag[k].forEach(q => q.applyMatrix4(m)); }
    h.updateMatrix = () => {}; return V(0, -.088, -.022).applyMatrix4(h.matrix); // centre of the grip
  }
  const gripL = arm(1, 'shL', 'elL', 'wrL', V(.5, 0, 1), V(...(P.palmL || [.6, .75, .35]))), gripR = arm(-1, 'shR', 'elR', 'wrR', V(-.4, 0, 1), V(...(P.palmR || [-.75, .5, .35])));
  return { pel, ch, gripL, gripR };
}
