// Sculpting tools: lofted volumes, curved armour plates and cloth sheets.
import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
export { THREE, mergeGeometries };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

const build = (pos, idx, crease) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return toCreasedNormals(g, crease);
};

// sections [t, rx, rz, cx, cz, squareness] stacked along an axis
export function loft(S, { axis = 'y', seg = 36, sub = 5, crease = .55 } = {}) {
  const at = (s, m) => s[m] ?? (m === 5 ? 2 : 0), R = [];
  const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < S.length - 1; i++) for (let k = 0; k < sub; k++) {
    const q = [S[Math.max(0, i - 1)], S[i], S[i + 1], S[Math.min(S.length - 1, i + 2)]];
    R.push([0, 1, 2, 3, 4, 5].map(m => cr(...q.map(s => at(s, m)), k / sub)));
  }
  R.push([0, 1, 2, 3, 4, 5].map(m => at(S[S.length - 1], m)));
  const pos = [], idx = [], n = R.length;
  const put = (t, a, b) => axis === 'y' ? pos.push(a, t, b) : axis === 'z' ? pos.push(a, b, t) : pos.push(t, a, b);
  for (const [t, rx, rz, cx, cz, e] of R) for (let j = 0; j < seg; j++) {
    const a = j / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), p = 2 / e;
    put(t, cx + Math.sign(c) * Math.abs(c) ** p * Math.max(rx, .0004), cz + Math.sign(s) * Math.abs(s) ** p * Math.max(rz, .0004));
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) {
    const a = i * seg + j, b = i * seg + (j + 1) % seg;
    idx.push(a, a + seg, b, b, a + seg, b + seg);
  }
  for (const r of [0, n - 1]) {
    const k = pos.length / 3; put(R[r][0], R[r][3], R[r][4]);
    for (let j = 0; j < seg; j++) { const a = r * seg + j, b = r * seg + (j + 1) % seg; r ? idx.push(a, k, b) : idx.push(a, b, k); }
  }
  return build(pos, idx, crease);
}

// armour plate: hangs from y=0, wraps a cylinder of radius R, faces +z
export function plate({ h, w, w2 = w, R = .1, t = .012, bev = .1, keel = 0, prof = () => 0, shape, nx = 22, ny = 16, cut = 0 }) {
  const half = shape || (v => w + (w2 - w) * v), pos = [], idx = [], W = nx + 1, N = W * (ny + 1);
  for (const side of [1, 0]) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const u = i / nx * 2 - 1, v = j / ny, a = u * half(v) / R;
    const ed = Math.min(1, Math.min(1 - Math.abs(u), v * 1.4, (1 - v) * 1.4) / bev);
    const r = R + (side ? t * (.35 + .65 * ed) + keel * Math.max(0, 1 - Math.abs(u) * 1.6) : 0) + prof(v);
    pos.push(Math.sin(a) * r, -v * h - cut * (1 - Math.abs(u)) * v * h, Math.cos(a) * r - R);
  }
  const q = (a, b, c, d) => idx.push(a, c, b, b, c, d);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * W + i; q(a, a + 1, a + W, a + W + 1); q(N + a + 1, N + a, N + a + W + 1, N + a + W); }
  for (let j = 0; j < ny; j++) { const a = j * W, b = a + nx; q(N + a, a, N + a + W, a + W); q(b, N + b, b + W, N + b + W); }
  for (let i = 0; i < nx; i++) { const b = ny * W + i; q(N + i, N + i + 1, i, i + 1); q(b, b + 1, N + b, N + b + 1); }
  return build(pos, idx, .42);
}

// free cloth: fn(u, v) -> point, or null where the cloth is torn away
export function sheet(fn, nu = 60, nv = 16, crease = 1.2) {
  const pos = [], idx = [], ok = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = fn(i / nu, j / nv); ok.push(!!p); p ? pos.push(p.x, p.y, p.z) : pos.push(0, 0, 0); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = i * (nv + 1) + j, b = a + nv + 1;
    if (ok[a] && ok[b] && ok[a + 1]) idx.push(a, b, a + 1);
    if (ok[a + 1] && ok[b] && ok[b + 1]) idx.push(a + 1, b, b + 1);
  }
  return build(pos, idx, crease);
}
const bare = g => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv'); return q; };
export function blade(pts, d, bevel = .004) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), { depth: d, bevelEnabled: true, bevelThickness: bevel * 1.6, bevelSize: bevel, bevelSegments: 1 });
  g.translate(0, 0, -d / 2); return bare(g);
}
export const box = (x, y, z) => bare(new THREE.BoxGeometry(x, y, z));
export const cyl = (a, b, h, n = 20) => bare(new THREE.CylinderGeometry(a, b, h, n));
export const ring = (r, t, n = 40) => bare(new THREE.TorusGeometry(r, t, 10, n));
export const ball = r => bare(new THREE.SphereGeometry(r, 26, 18));
export const pill = (r, l) => bare(new THREE.CapsuleGeometry(r, l, 6, 12));
export const tube = (pts, r, n = 14, k = 6) => bare(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, k));
