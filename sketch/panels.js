// Draws every small comic panel for the wall into one sheet (art/panels.webp).
// The page uses seven of them, drawn large: open panels.html?big and run save().
import { samurai } from './samurai.js';
import { InkView } from './ink.js';
import { POSES } from './poses.js';
import { POSE } from './body.js';

const W = 640, H = 480, COLS = 6, K = '#14070d', P = '#fbf1e0', R = '#e01f2d', D = '#8d0f22', Y = '#ffc02e', C = '#19c3dc', M = '#ff2f7d', V = '#5a22d6', G = '#7be03a', TAU = 6.2832;
// panels.html?big draws only the seven for the page, large, one file each
const BIG = location.search.includes('big') && ['dusk', 'tiles', 'mask', 'slash', 'raised', 'eyes', 'fuji'], Z = BIG ? 2.5 : 1;
const cv = document.getElementById('c'), base = { ...POSE, view: { yaw: 0 } }, bare = { ...POSES.stalk, head: [0, 1.6, .15], hat: [0, 1, -.42], look: [0, -.02, 1] }, figs = {}, make = n => figs[n] ??= samurai(n === 'base' ? base : n === 'bare' ? bare : POSES[n]);
const view = new InkView(cv, make('base'));
const mk = (w = W, h = H) => { const c = Object.assign(document.createElement('canvas'), { width: w * Z, height: h * Z }), x = c.getContext('2d', { willReadFrequently: true }); x.scale(Z, Z); return [c, x]; };
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

/* ---------- the samurai from any angle, camera in his own space ---------- */
function shot(c, pose, eye, at, fov, o = {}) {
  const S = BIG ? Z : 2; view.show(make(pose)); view.fig.rotation.y = 0; view.key.position.set(...(o.key || [2.2, 3.4, 2.8])); view.fill.intensity = o.fill || .8; view.key.target.position.set(0, 1, 0);
  view.size(W * S, H * S, 1); view.s = 1.24 * H * S / 900 * (o.line || 1.25); view.cam.fov = fov; view.cam.up.set(o.tilt || 0, 1, 0); view.cam.position.set(...eye); view.cam.lookAt(...at); view.cam.updateProjectionMatrix(); view.render();
  const [k, q] = mk(); q.imageSmoothingQuality = 'high'; q.drawImage(cv, 0, 0, W, H);
  if (o.solid) { q.globalCompositeOperation = 'source-in'; q.fillStyle = o.solid; q.fillRect(0, 0, W, H); }
  if (o.duo) duo(q, o.duo);
  if (o.edge) { const [e, ec] = mk(); ec.drawImage(k, 0, 0); ec.globalCompositeOperation = 'source-in'; ec.fillStyle = o.edge; ec.fillRect(0, 0, W, H); for (let i = 0; i < 20; i++) c.drawImage(e, Math.cos(i / 20 * TAU) * 7 / Math.sqrt(Z), Math.sin(i / 20 * TAU) * 7 / Math.sqrt(Z), W, H); }
  c.drawImage(k, 0, 0, W, H);
}
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), st = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// three-ink version of whatever is on the canvas
function duo(q, inks) { const im = q.getImageData(0, 0, W * Z, H * Z), d = im.data, [a, b, e, x = b] = inks.map(hex), sh = inks[3] ? 1 : 0; for (let i = 0; i < d.length; i += 4) { const l = (d[i] * .35 + d[i + 1] * .5 + d[i + 2] * .15) / 255, u = st(.1, .16, l), v = st(.5, .58, l), m = sh ? st(.24, .28, l) : 1; for (let n = 0; n < 3; n++) d[i + n] = (a[n] + (x[n] + (b[n] - x[n]) * m - a[n]) * u) * (1 - v) + e[n] * v; } q.putImageData(im, 0, 0); }

/* ---------- backdrops ---------- */
const fill = (c, col) => { c.fillStyle = col; c.fillRect(0, 0, W, H); };
const poly = (c, pts, col, lw = 0, sc = K) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); if (col) { c.fillStyle = col; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = sc; c.lineJoin = 'round'; c.stroke(); } };
const dots = (c, col, f, g = BIG ? 8 : 13) => { c.fillStyle = col; let r = 0; for (let y = 0; y < H + g; y += g * .5, r++) for (let x = (r % 2) * g / 2; x < W + g; x += g) { const s = f(x / W, y / H) * g * .62; if (s > .6 / Z) { c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); } } };
const burst = (c, x, y, n, r0, r1, col, seed, lw = 0) => { const f = rng(seed), p = []; for (let i = 0; i < n * 2; i++) { const a = i / n / 2 * TAU + .1, r = i % 2 ? r0 * (.85 + f() * .3) : r1 * (.75 + f() * .6); p.push([x + Math.cos(a) * r, y + Math.sin(a) * r * .8]); } poly(c, p, col, lw); };
const focus = (c, x, y, r, n, col, seed, w = 8) => { const f = rng(seed); c.fillStyle = col; for (let i = 0; i < n; i++) { const a = f() * TAU, s = r * (.8 + f() * .9), q = (1 + f() * w) / 700, k = 900; c.beginPath(); c.moveTo(x + Math.cos(a) * s, y + Math.sin(a) * s * .75); c.lineTo(x + Math.cos(a - q) * k, y + Math.sin(a - q) * k); c.lineTo(x + Math.cos(a + q) * k, y + Math.sin(a + q) * k); c.fill(); } };
const speed = (c, ang, n, col, seed, w = 9) => { const f = rng(seed); c.save(); c.translate(W / 2, H / 2); c.rotate(ang); c.fillStyle = col; for (let i = 0; i < n; i++) { const y = (f() - .5) * 900, x = (f() - .7) * 1100, l = 180 + f() * 700, h = 1 + f() * w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y - h / 2); c.lineTo(x + l * .8, y + h / 2); c.fill(); } c.restore(); };
const slab = (c, col, seed) => { const f = rng(seed); for (let i = 0; i < 5; i++) { const x = f() * W, w = 30 + f() * 120, k = 140 - f() * 280; poly(c, [[x, -10], [x + w, -10], [x + w + k, H + 10], [x + k, H + 10]], col); } };
const splat = (c, x, y, n, r, col, seed) => { const f = rng(seed); c.fillStyle = col; for (let i = 0; i < n; i++) { const a = f() * TAU, d = Math.pow(f(), 1.7) * r; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, (1 - d / r) * 7 * f() + 1, 0, TAU); c.fill(); } };
const sfx = (c, t, x, y, size, rot, col, back = K, lw = 34, out = P) => { c.save(); c.translate(x, y); c.rotate(rot); c.transform(1, 0, -.16, 1, 0, 0); c.font = `${size}px "Dela Gothic One"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'miter'; c.miterLimit = 3; c.lineWidth = lw + 18; c.strokeStyle = out; c.strokeText(t, 0, 0); c.lineWidth = lw; c.strokeStyle = back; c.strokeText(t, 0, 0); c.fillStyle = col; c.fillText(t, 0, 0); c.restore(); };
const crow = (c, x, y, s, r = 0, col = K) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); poly(c, [[-34, 4], [-8, -6], [-30, -40], [-58, -58], [-20, -56], [8, -34], [16, -10], [46, -46], [80, -56], [60, -30], [34, 0], [30, 8], [46, 10], [28, 16], [0, 18], [-22, 22], [-44, 14]], col); c.restore(); };
const ridge = (c, y, amp, n, col, seed, lw = 5) => { const f = rng(seed), p = [[-10, H + 10], [-10, y]]; for (let i = 0; i <= n; i++) p.push([i / n * W, y - (i % 2 ? amp * (.5 + f() * .6) : f() * amp * .25)]); p.push([W + 10, y], [W + 10, H + 10]); poly(c, p, col, lw); };
const torii = (c, x, y, s, a, b, lw = 5) => { c.save(); c.translate(x, y); c.scale(s, s); for (const q of [-1, 1]) poly(c, [[q * 92, -150], [q * 74, -150], [q * 84, 60], [q * 106, 60]], a, lw); poly(c, [[-128, -120], [128, -120], [128, -102], [-128, -102]], a, lw); poly(c, [[-10, -156], [10, -156], [10, -118], [-10, -118]], b, lw); poly(c, [[-160, -192], [-60, -176], [60, -176], [160, -192], [150, -158], [-150, -158]], a, lw); poly(c, [[-172, -210], [-60, -190], [60, -190], [172, -210], [164, -190], [60, -174], [-60, -174], [-164, -190]], b, lw); c.restore(); };
const moon = (c, x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill(); };
const grass = (c, y, n, col, seed) => { const f = rng(seed); c.fillStyle = col; c.fillRect(0, y, W, H); for (let i = 0; i < n; i++) { const x = f() * W, h = 30 + f() * 80, b = (f() - .2) * 60; c.beginPath(); c.moveTo(x - 4, y + 12); c.quadraticCurveTo(x, y - h * .5, x + b, y - h); c.quadraticCurveTo(x + 6, y - h * .4, x + 5, y + 12); c.fill(); } };
const wave = (c, x, y, s, a, b) => { c.save(); c.translate(x, y); c.scale(s, s); poly(c, [], a); c.beginPath(); c.moveTo(-330, 260); c.bezierCurveTo(-210, 220, -170, -130, 60, -150); c.bezierCurveTo(170, -156, 220, -70, 170, -10); c.bezierCurveTo(150, -60, 100, -70, 70, -30); c.bezierCurveTo(20, 40, 90, 170, 330, 260); c.closePath(); c.fillStyle = a; c.fill(); c.lineWidth = 9; c.strokeStyle = K; c.stroke(); c.lineWidth = 11; c.strokeStyle = b; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-230 + i * 44, 230); c.bezierCurveTo(-150 + i * 36, 150, -110 + i * 28, -50 + i * 26, 40 + i * 4, -108 + i * 34); c.stroke(); } for (const [u, v, r] of [[60, -150, 26], [100, -146, 24], [140, -126, 26], [168, -92, 24], [178, -52, 22], [170, -14, 18], [130, -66, 15], [92, -52, 14]]) { c.beginPath(); c.arc(u, v, r, 0, TAU); c.fillStyle = P; c.fill(); c.lineWidth = 6; c.strokeStyle = K; c.stroke(); } c.restore(); };

// a crow with spread wing feathers, seen from below
const raven = (c, x, y, s, rot, col = K) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = col; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(0, -8); c.bezierCurveTo(q * 20, -30, q * 46, -34, q * 66, -20); for (let i = 0; i < 6; i++) { const a = -.32 + i * .3, l = 50 - i * 5, bx = 62 - i * 9, by = -16 + i * 3; c.quadraticCurveTo(q * (bx + Math.cos(a) * l * .7), by + Math.sin(a) * l * .5 - 3, q * (bx + Math.cos(a) * l), by + Math.sin(a) * l); c.lineTo(q * (bx - 5), by + 8); } c.quadraticCurveTo(q * 10, 14, 0, 14); c.fill(); } c.beginPath(); c.ellipse(0, 2, 8, 22, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(0, -22, 7, 0, TAU); c.moveTo(-4, -27); c.lineTo(0, -40); c.lineTo(4, -27); c.fill(); poly(c, [[-5, 18], [-15, 46], [-5, 42], [0, 48], [5, 42], [15, 46], [5, 18]], col); c.restore(); };
const cloud = (c, x, y, w, col, line) => { for (const [dx, dy, k] of [[0, 0, 1], [w * .18, 17, .8], [-w * .12, 34, .62]]) { c.beginPath(); c.roundRect(x + dx, y + dy, w * k, 18, 9); c.fillStyle = col; c.fill(); if (line) { c.lineWidth = 2.4; c.strokeStyle = line; c.stroke(); } } };
const tower = (c, x, y, s, col, win) => { c.save(); c.translate(x, y); c.scale(s, s); for (let i = 0; i < 5; i++) { const w = 34 + i * 9, Y = -210 + i * 42; poly(c, [[-w * .5, Y + 10], [w * .5, Y + 10], [w * .55, Y + 46], [-w * .55, Y + 46]], col); c.fillStyle = win; for (let k = -1; k < 2; k++) c.fillRect(k * w * .28 - 3, Y + 20, 6, 14); poly(c, [[-w - 12, Y + 6], [-w * .6, Y + 2], [-w * .3, Y - 12], [w * .3, Y - 12], [w * .6, Y + 2], [w + 12, Y + 6], [w * .9, Y + 15], [-w * .9, Y + 15]], col); } poly(c, [[-3, -218], [3, -218], [1, -262], [-1, -262]], col); c.restore(); };

/* ---------- the panels: name, glitch strength, drawing ---------- */
const hd = [.02, 1.46, .34];
export const TILES = [
  ['face', 1, c => { fill(c, R); burst(c, 330, 230, 16, 210, 460, Y, 3, 0); dots(c, D, (x, y) => Math.abs(x - .5) * 1.1); shot(c, 'bare', [-.42, 1.46, 1.55], [0, 1.65, .15], 25, { edge: P, key: [-1.6, 2, 3.4], fill: 1.4 }); }],
  ['eyes', 2, c => { fill(c, K); shot(c, 'bare', [-.16, 1.62, 1.3], [0, 1.655, .24], 10.5, { duo: [K, R, P, '#96101f'], key: [-3, 2.6, 2.2], fill: .9 }); }],
  ['profile', 0, c => { fill(c, P); focus(c, 320, 230, 190, 190, K, 4, 7); shot(c, 'stalk', [-1.5, 1.52, .3], [0, 1.6, .16], 27, { duo: [K, '#9a9096', P] }); }],
  ['hat', 0, c => { fill(c, D); slab(c, R, 4); dots(c, K, (x, y) => y * .8 - .1); shot(c, 'stalk', [.5, 2.75, 1.1], [0, 1.6, .15], 34, { edge: P }); }],
  ['crest', 1, c => { fill(c, V); dots(c, M, (x, y) => 1 - x * 1.2); shot(c, 'approach', [-.75, 1.25, -1.35], [-.08, 1.2, -.24], 26, { key: [-2, 3.2, -3], edge: P }); }],
  ['grip', 1, c => { fill(c, K); focus(c, 320, 240, 200, 160, R, 8, 8); shot(c, 'raised', [-1.1, 1.45, 1.6], [-.68, 1.68, .4], 27, { key: [-2.6, 3, 3], edge: P }); }],
  ['boot', 0, c => { fill(c, Y); dots(c, '#f07a1c', (x, y) => y * .9); splat(c, 330, 380, 150, 320, K, 5); shot(c, 'approach', [-1.3, .2, -.1], [-.32, .2, -.52], 34, { key: [-2.6, 3, .6] }); }],
  ['knee', 0, c => { fill(c, P); speed(c, .5, 60, '#b9aeb0', 5); shot(c, 'lunge', [.75, .5, 1.7], [.2, .5, .56], 32, { duo: [K, '#8f858c', P] }); }],
  ['raised', 1, c => { fill(c, R); burst(c, 320, 250, 14, 200, 480, Y, 9); burst(c, 320, 250, 12, 130, 300, P, 5); shot(c, 'raised', [-.5, .55, 2.6], [-.05, .98, 0], 46); }],
  ['lunge', 1, c => { fill(c, K); speed(c, -.35, 90, R, 7, 14); shot(c, 'lunge', [-.7, .35, 2.2], [-.05, .7, .1], 48, { edge: P }); }],
  ['stalk', 0, c => { fill(c, '#2a0a55'); moon(c, 330, 200, 190, Y); dots(c, V, (x, y) => y * .9 - .2); shot(c, 'stalk', [.6, .3, 2.7], [-.02, .95, 0], 44); }],
  ['shoulder', 0, c => { fill(c, C); dots(c, V, (x, y) => x * .8); shot(c, 'approach', [-1.35, 1.55, .15], [-.34, 1.18, -.16], 24, { key: [-3, 3, 1.4] }); }],
  ['blade', 2, c => { fill(c, R); speed(c, -.5, 70, K, 11, 12); shot(c, 'lunge', [-2.3, .75, 1.7], [-1.0, .62, .72], 33, { key: [-3, 3, 2], edge: P }); }],
  ['shade', 0, c => { fill(c, R); moon(c, 320, 210, 180, P); dots(c, D, (x, y) => y * 1.1 - .35); shot(c, 'stalk', [.4, .5, 3.3], [0, .98, 0], 38, { solid: K }); grass(c, 420, 90, K, 3); }],
  ['walkoff', 0, c => { fill(c, P); moon(c, 440, 180, 120, R); ridge(c, 330, 90, 9, '#a59a9c', 4); shot(c, 'approach', [-1.4, .5, 3.6], [.1, .72, 0], 36, { solid: K }); grass(c, 440, 80, K, 8); }],
  ['mask', 1, c => { fill(c, C); burst(c, 320, 240, 18, 190, 430, P, 6); shot(c, 'bare', [.75, 1.5, 1.15], [0, 1.63, .17], 21, { duo: [K, V, P], edge: P, key: [2, 1.8, 3], fill: 1.2 }); }],
  ['torii', 0, c => { fill(c, Y); moon(c, 320, 210, 150, R); dots(c, '#f07a1c', (x, y) => y - .3); ridge(c, 370, 60, 11, D, 6); torii(c, 320, 390, 1.5, R, K, 5); grass(c, 446, 60, K, 5); }],
  ['fuji', 0, c => { fill(c, C); dots(c, P, (x, y) => .8 - y * 1.2); poly(c, [[60, 400], [250, 130], [290, 116], [350, 118], [390, 134], [590, 400]], V, 7); poly(c, [[196, 208], [250, 130], [290, 116], [350, 118], [390, 134], [448, 212], [404, 196], [376, 240], [340, 192], [304, 244], [268, 194], [236, 226]], P, 6); wave(c, 200, 330, .7, '#1b3fa0', C); wave(c, 520, 380, .6, '#1b3fa0', C); }],
  ['wave', 1, c => { fill(c, R); moon(c, 470, 130, 80, Y); wave(c, 290, 260, 1.15, '#1b3fa0', C); splat(c, 430, 160, 70, 230, P, 9); }],
  ['bamboo', 0, c => { fill(c, '#10203a'); moon(c, 380, 200, 150, G); for (const [x, w] of [[60, 34], [170, 46], [300, 30], [430, 52], [560, 38]]) for (let i = 0; i < 5; i++) { const y = i * 110 - 30 + x % 50; poly(c, [[x + i * 5, y], [x + w + i * 5, y], [x + w + 4 + i * 5, y + 104], [x + 4 + i * 5, y + 104]], x % 60 ? K : '#1c6b43', 5); } poly(c, [[0, 330], [W, 120], [W, 132], [0, 350]], P); }],
  ['city', 1, c => { fill(c, '#2a0a55'); dots(c, M, (x, y) => y * 1.1 - .1); const f = rng(12); for (const [y, col] of [[190, V], [260, '#1b0a38']]) for (let x = -20; x < W; ) { const w = 44 + f() * 60, h = y + f() * 110; poly(c, [[x, H], [x, h], [x + w, h - 14], [x + w, H]], col, 5); if (y > 200) for (let a = x + 10; a < x + w - 12; a += 16) for (let b = h + 16; b < H; b += 24) if (f() > .45) { c.fillStyle = f() > .8 ? C : Y; c.fillRect(a, b, 8, 13); } x += w; } }],
  ['pagoda', 0, c => { fill(c, R); burst(c, 320, 230, 20, 170, 520, D, 4); for (let i = 0; i < 5; i++) { const y = 90 + i * 74, w = 66 + i * 24; poly(c, [[320 - w * .55, y + 26], [320 + w * .55, y + 26], [320 + w * .6, y + 80], [320 - w * .6, y + 80]], P, 6); c.fillStyle = K; for (let k = -2; k < 3; k++) c.fillRect(314 + k * w * .22, y + 44, 12, 34); poly(c, [[320 - w - 26, y + 22], [320 - w * .5, y + 6], [320 - w * .3, y - 16], [320 + w * .3, y - 16], [320 + w * .5, y + 6], [320 + w + 26, y + 22], [320 + w, y + 36], [320 - w, y + 36]], K, 5); } poly(c, [[314, 76], [326, 76], [322, 14], [318, 14]], K); }],
  ['crows', 0, c => { fill(c, P); moon(c, 330, 230, 160, R); for (const [x, y, s, r] of [[300, 230, 2.1, .1], [120, 120, 1, -.3], [520, 110, 1.2, .3], [540, 340, .9, -.2], [110, 360, 1.3, .2], [420, 60, .6, 0]]) crow(c, x, y, s, r); }],
  ['go', 1, c => { fill(c, V); dots(c, K, (x, y) => y); sfx(c, 'ゴ', 150, 150, 190, -.12, Y); sfx(c, 'ゴ', 330, 250, 220, -.06, Y); sfx(c, 'ゴ', 520, 350, 200, .05, Y); }],
  ['don', 2, c => { fill(c, Y); burst(c, 320, 240, 15, 200, 430, R, 8, 8); focus(c, 320, 240, 280, 90, K, 3); sfx(c, 'ドン', 320, 245, 230, -.1, P); }],
  ['zan', 2, c => { fill(c, K); focus(c, 320, 240, 180, 260, P, 6, 6); sfx(c, '斬', 320, 240, 330, -.06, R, K, 30, P); }],
  ['bu', 0, c => { fill(c, R); dots(c, D, (x, y) => 1 - y); moon(c, 320, 240, 200, P); sfx(c, '武', 320, 240, 280, 0, K, P, 6, P); }],
  ['za', 1, c => { fill(c, C); slab(c, P, 7); sfx(c, 'ザッ', 330, 240, 240, .08, M); }],
  ['slash', 2, c => { fill(c, K); splat(c, 330, 230, 200, 340, R, 4); poly(c, [[-20, 420], [330, 236], [660, 20], [660, 52], [340, 262], [-20, 430]], P); poly(c, [[-20, 330], [300, 170], [560, -20], [600, -20], [312, 190], [-20, 340]], R); poly(c, [[120, 500], [400, 330], [660, 180], [660, 196], [410, 346], [160, 500]], C); }],
  ['rush', 0, c => { fill(c, P); speed(c, .02, 190, K, 14, 8); }],
  ['seigaiha', 0, c => { fill(c, R); for (let r = 0; r < 14; r++) for (let i = -1; i < 9; i++) for (let k = 4; k > 0; k--) { c.beginPath(); c.arc(i * 88 + (r % 2) * 44, 30 + r * 42, k * 12, Math.PI, 0); c.closePath(); c.fillStyle = k % 2 ? R : P; c.fill(); c.lineWidth = 4; c.strokeStyle = K; c.stroke(); } }],
  ['petals', 0, c => { fill(c, M); dots(c, V, (x, y) => x * .9); const f = rng(8); for (let i = 0; i < 26; i++) { c.save(); c.translate(f() * W, f() * H); c.rotate(f() * TAU); const s = .5 + f() * 1.1; c.scale(s, s * (.6 + f() * .4)); c.beginPath(); c.moveTo(0, 34); c.bezierCurveTo(-34, 10, -26, -30, -8, -34); c.lineTo(0, -24); c.lineTo(8, -34); c.bezierCurveTo(26, -30, 34, 10, 0, 34); c.fillStyle = i % 4 ? P : '#ffb3c8'; c.fill(); c.lineWidth = 5; c.strokeStyle = K; c.stroke(); c.restore(); } }],
  ['bolt', 1, c => { fill(c, V); burst(c, 330, 230, 13, 170, 420, G, 11, 0); poly(c, [[380, -20], [210, 230], [310, 226], [230, 500], [470, 180], [360, 186], [470, -20]], P, 11); }],
  ['shades', 1, c => { fill(c, P); dots(c, R, (x, y) => x * 1.1); shot(c, 'raised', [1.1, .6, 2.3], [.0, 1.1, 0], 34, { solid: R }); c.globalCompositeOperation = 'multiply'; c.drawImage(c.canvas, 26, -8); c.globalCompositeOperation = 'source-over'; shot(c, 'raised', [1.1, .6, 2.3], [0, 1.1, 0], 34); }],
  ['dusk', 0, c => { const A = '#b01424', B = '#7a0c1e', Q = '#4a0716'; fill(c, R); dots(c, A, (x, y) => (1 - y) * .75 - .05); moon(c, 330, 190, 168, '#f04438'); dots(c, R, (x, y) => Math.hypot(x - .515, (y - .4) * .75) < .262 ? Math.max(0, y * 1.5 - .45) : 0); cloud(c, 20, 96, 190, A, Q); cloud(c, 440, 60, 220, A, Q); cloud(c, 470, 250, 190, A, Q); cloud(c, -40, 236, 170, A, Q); ridge(c, 372, 90, 8, A, 21, 3); dots(c, B, (x, y) => y > .74 ? (y - .7) * 2 : 0); ridge(c, 414, 60, 11, B, 9, 3); tower(c, 74, 428, .98, Q, '#f04438'); tower(c, 588, 436, .7, Q, '#f04438'); ridge(c, 452, 34, 15, Q, 6, 0); for (const [x, y, s, q] of [[120, 60, .62, -.5], [520, 170, .8, .5], [575, 110, .5, .8], [420, 40, .42, .3], [40, 170, .4, -.8], [470, 330, .5, .6]]) raven(c, x, y, s, q, '#2b0410'); }],
  ['tiles', 0, c => { const A = '#b01424', B = '#7a0c1e', Q = '#4a0716', e = 46; fill(c, A); for (let q = 0; q < 24; q++) for (let i = -1; i < 9; i++) { const x = i * e * 2 + (q % 2) * e, y = 14 + q * e * .5; for (let k = 5; k > 0; k--) { c.beginPath(); c.arc(x, y, e * k / 5, Math.PI, 0); c.closePath(); c.fillStyle = k % 2 ? (q < 8 ? '#c91a2a' : A) : B; c.fill(); c.lineWidth = 1.8; c.strokeStyle = Q; c.stroke(); } } dots(c, Q, (x, y) => y * .95 - .25); }],
  ['step', 0, c => { fill(c, K); splat(c, 320, 420, 160, 330, R, 3); focus(c, 320, 330, 260, 120, D, 5); shot(c, 'lunge', [.5, .16, 1.75], [.19, .22, .72], 36, { edge: P }); }],
  ['duel', 1, c => { fill(c, Y); poly(c, [[0, 0], [380, 0], [250, H], [0, H]], R); shot(c, 'lunge', [-1.9, .7, 2.6], [.35, .8, .1], 42, { solid: K }); c.save(); c.translate(W, 0); c.scale(-1, 1); shot(c, 'stalk', [-1.2, .5, 3], [.75, .85, 0], 42, { solid: K }); c.restore(); poly(c, [[372, 0], [388, 0], [258, H], [242, H]], P); }]
];
// plates out of register and torn scanlines
function glitch(c, g, seed) {
  const W = 640 * Z, H = 480 * Z;
  const f = rng(seed * 77 + 3), a = c.getImageData(0, 0, W, H), b = c.createImageData(W, H), sh = Math.round([3, 5, 9][g] * (BIG ? 1.1 : 1)), off = new Int16Array(H);
  for (let i = 0; i < [0, 3, 6][g]; i++) { const y = f() * H | 0, h = (5 + f() * 30) * (BIG ? 1.5 : 1), x = (f() - .5) * 110 * Z; for (let k = y; k < y + h && k < H; k++) off[k] = x; }
  const at = (x, y, n) => a.data[(y * W + Math.min(W - 1, Math.max(0, x))) * 4 + n];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, o = off[y]; b.data[i] = at(x + o - sh, y, 0); b.data[i + 1] = at(x + o, y, 1); b.data[i + 2] = at(x + o + sh, y, 2); b.data[i + 3] = 255; }
  c.putImageData(b, 0, 0);
}
await document.fonts.load('100px "Dela Gothic One"', 'ゴドン斬武ザッ');
const post = async (path, k, q) => { const b = await new Promise(r => k.toBlob(r, 'image/webp', q)); return (await fetch('http://localhost:5181/' + path, { method: 'POST', body: await b.arrayBuffer() })).text(); };
if (BIG) window.save = async () => { const out = []; for (const [i, [n, g, fn]] of TILES.entries()) if (BIG.includes(n)) { const [k, c] = mk(); c.save(); fn(c); c.restore(); glitch(c, g, i + 1); document.body.append(k); k.style.width = '24vw'; out.push(await post(`panel-${n}.webp`, k, .86)); } return out; };
else {
const sheet = document.getElementById('sheet'), ROWS = Math.ceil(TILES.length / COLS); sheet.width = W * COLS; sheet.height = H * ROWS; const sc = sheet.getContext('2d');
TILES.forEach(([n, g, fn], i) => { const [k, c] = mk(); c.save(); fn(c); c.restore(); glitch(c, g, i + 1); sc.drawImage(k, i % COLS * W, (i / COLS | 0) * H); });
window.save = () => post('panels.webp', sheet, .84);
}
document.title = 'ready';
