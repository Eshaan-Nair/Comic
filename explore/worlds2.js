// About, Work and Contact, painted in the same hand as the cover and the Skills page:
// flat black shapes, one huge dotted sun, torn paper, few colours.
import { W, H, INK, PAPER, TAU, NEON, rng, lerp, clamp, ss, sheet, poly, grad, dots, brush, splat, misprint, FACE } from './worlds.js';

function kit(c, R) {
  const torn = (P, fill, e = 9) => {
    const T = (r, s) => { const Q = rng(s), o = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, l / 9); for (let j = 0; j < n; j++) { const t = j / n, d = (Q() - .5) * 9 + Math.sin(j * .33 + s) * 5 - r, nx = (b[1] - a[1]) / l, ny = (a[0] - b[0]) / l; o.push([lerp(a[0], b[0], t) + nx * d, lerp(a[1], b[1], t) + ny * d]); } }); return o; }, s = 1 + Math.floor(R() * 9999);
    c.save(); c.shadowColor = 'rgba(20,0,10,.7)'; c.shadowOffsetX = -9; c.shadowOffsetY = 11; c.shadowBlur = 1; poly(c, T(0, s)); c.fillStyle = PAPER; c.fill(); c.restore(); c.save(); poly(c, T(e, s + 7)); c.clip(); fill(c); c.restore();
  };
  const flat = (col, d, a = 0, b = H, g = 10) => c => { c.fillStyle = col; c.fillRect(0, 0, W, H); if (d) dots(c, d, g, (x, y) => ss(a, b, y) * .8, .5); };
  const news = (ang, col = '#efe4cd') => c => {
    c.fillStyle = col; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.rotate(ang); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    for (let x = -1100; x < 1100; x += 178) { let y = -900; while (y < 900) { if (R() < .06) { c.fillStyle = INK; c.font = '34px ' + FACE; c.fillText(['影の道', '無限', '侍の夜', '最後の一歩'][Math.floor(R() * 4)], x, y + 34, 160); y += 52; } else { c.fillStyle = 'rgba(18,6,11,.75)'; let X = 0; while (X < 158) { const l = 5 + R() * 9; c.fillRect(x + X, y, Math.min(l, 160 - X), 5); X += l + 3; } y += 10.5; } } } c.restore();
  };
  const tape = (x, y, w, a, col = 'rgba(251,241,190,.78)') => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; const p = []; for (let i = 0; i <= 6; i++) p.push([w / 2 + (i % 2 ? 6 : 0), -17 + i * 5.7]); for (let i = 6; i >= 0; i--) p.push([-w / 2 - (i % 2 ? 6 : 0), -17 + i * 5.7]); poly(c, p); c.fill(); c.restore(); };
  const cut = (t, x, y, z, bg, fg, a) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = INK; c.fillRect(-z * .56 - 5, -z * .56 + 6, z * 1.12, z * 1.12); poly(c, [[-z * .58, -z * .54], [z * .54, -z * .6], [z * .6, z * .52], [-z * .52, z * .58]]); c.fillStyle = bg; c.fill(); c.fillStyle = fg; c.font = z * .9 + 'px ' + FACE; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 0, 0); c.restore(); };
  const mark = (p, w, col) => { c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; for (let j = 0; j < 3; j++) { c.lineWidth = w * (.5 + R() * .5); c.beginPath(); p.forEach(([x, y], i) => { const a = x + (R() - .5) * 8, b = y + (R() - .5) * 8; i ? c.lineTo(a, b) : c.moveTo(a, b); }); c.stroke(); } };
  const crow = (x, y, s, a) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.fillStyle = INK; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-26, -46, -86, -52); c.lineTo(-66, -36); c.lineTo(-76, -30); c.lineTo(-54, -20); c.lineTo(-60, -10); c.lineTo(-30, 0); c.lineTo(-44, 24); c.lineTo(-12, 12); c.quadraticCurveTo(16, 14, 40, 2); c.lineTo(22, -4); c.lineTo(48, -16); c.lineTo(40, -24); c.lineTo(62, -36); c.lineTo(52, -44); c.lineTo(78, -66); c.quadraticCurveTo(24, -50, 0, 0); c.fill(); c.restore(); };
  const rays = (sx, sy, r, n, cols, skip = 1) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + R() * .02, w = TAU / n * .25; poly(c, [[sx + Math.cos(a - w) * r, sy + Math.sin(a - w) * r], [sx + Math.cos(a - w) * 1700, sy + Math.sin(a - w) * 1700], [sx + Math.cos(a + w) * 1700, sy + Math.sin(a + w) * 1700], [sx + Math.cos(a + w) * r, sy + Math.sin(a + w) * r]]); c.fillStyle = cols[i % cols.length]; c.fill(); } };
  const sun = (sx, sy, r, col, dot, lo = .1) => { c.fillStyle = col; c.beginPath(); c.arc(sx, sy, r, 0, TAU); c.fill(); dots(c, dot, 12, (x, y) => Math.hypot(x - sx, y - sy) < r - 3 ? lo + ss(sy - r * .9, sy + r * .8, y) * .95 : 0); c.strokeStyle = INK; for (let i = 0; i < 3; i++) { c.lineWidth = 2 + i; c.beginPath(); c.arc(sx + i * 3, sy + i * 2, r + 3 + i * 2, .4 + i * .2, 4.2 + i * .5); c.stroke(); } };
  // quick knife scratches down the shaded side of a shape
  const hatch = (x, y, w, h, n, col) => { c.strokeStyle = col; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const X = x + R() * w, Y = y + R() * h, l = 24 + R() * 90; c.lineWidth = 1 + R() * 3.5; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + l * .34, Y + l); c.stroke(); } };
  const grain = () => { for (let i = 0; i < 2600; i++) { c.fillStyle = R() < .5 ? 'rgba(251,241,224,.3)' : 'rgba(18,6,11,.35)'; c.fillRect(R() * W, R() * H, 1 + R() * 2, 1 + R() * 2); } };
  return { torn, flat, news, tape, cut, mark, crow, rays, sun, hatch, grain };
}

/* About: daylight. Mountains torn out of coloured paper under a red sun */
export function peaks() {
  const [k, c] = sheet(), R = rng(77), K = kit(c, R), sx = 1040, sy = 262;
  c.fillStyle = '#f4dfb8'; c.fillRect(0, 0, W, H); K.rays(sx, sy, 240, 34, ['rgba(255,90,44,.34)']); dots(c, 'rgba(224,31,45,.85)', 11, (x, y) => ss(420, 1150, Math.hypot(x - sx, y - sy)) * .8, .3);
  for (let i = 0; i < 26; i++) brush(c, R, R() * W - 200, R() * 400, 200 + R() * 420, 5 + R() * 20, ['#ff5a3c', '#fbf1e0', '#ffb84a'][i % 3], -.07, .55);
  K.torn([[-30, -30], [430, -30], [380, 190], [250, 236], [-30, 262]], K.news(-.1)); K.torn([[1350, -30], [1640, -30], [1640, 250], [1400, 190]], K.flat(NEON.acid, 'rgba(150,170,0,.9)', -100, 420));
  K.torn(Array.from({ length: 26 }, (_, i) => [sx + Math.cos(i / 26 * TAU) * 238, sy + Math.sin(i / 26 * TAU) * 238]), K.flat('#ff1f3d', '#7c0620', 170, 620, 12), 8);
  for (let i = 0; i < 7; i++) brush(c, R, sx - 380 + R() * 200, sy + 60 + i * 20, 380 + R() * 260, 4 + i * 1.7, ['#f4dfb8', INK, '#ff8a3c'][i % 3], -.03);
  K.crow(690, 120, .8, -.12); K.crow(820, 205, .45, .1); K.crow(1230, 96, .6, .12);
  // [ridge, colour, dots, scratches]
  const range = (p, col, d, y0, sc) => { K.torn([...p, [W + 30, H + 40], [-30, H + 40]], c => { K.flat(col, d, y0, y0 + 420, 11)(c); p.forEach(([x, y], i) => { const q = p[i + 1]; if (q && q[1] > y) K.hatch(x, y + 10, (q[0] - x) * .7, (q[1] - y) * .8, 9, sc); }); }, 8); };
  range([[-30, 470], [90, 400], [250, 236], [330, 300], [420, 420], [560, 470], [700, 388], [800, 440], [930, 500], [1090, 420], [1260, 340], [1370, 400], [1500, 330], [1630, 420]], '#e3182f', '#8a0a34', 300, 'rgba(124,6,32,.9)');
  // the high peak keeps its snow
  K.torn([[164, 330], [250, 226], [342, 330], [312, 372], [286, 340], [256, 392], [226, 346], [196, 376]], K.flat(PAPER, 'rgba(18,6,11,.35)', 200, 640, 9), 4);
  range([[-30, 560], [120, 486], [240, 540], [390, 500], [520, 590], [690, 520], [860, 596], [1010, 530], [1180, 480], [1330, 560], [1480, 500], [1630, 540]], '#5c0726', '#2c0418', 440, 'rgba(255,47,106,.75)');
  range([[-30, 660], [160, 620], [340, 668], [560, 640], [800, 690], [1040, 640], [1260, 676], [1460, 630], [1630, 660]], INK, 0, 600, 'rgba(255,90,60,.8)');
  K.tape(404, 112, 160, 1.35); K.tape(1396, 150, 150, 1.0); K.tape(742, 392, 130, -.5, 'rgba(24,240,255,.8)');
  K.cut('第', 1392, 92, 92, INK, PAPER, -.09); K.cut('一', 1482, 108, 86, NEON.red, PAPER, .07); K.cut('歩', 1562, 88, 96, PAPER, INK, -.04);
  K.mark([[1330, 184], [1590, 168]], 8, INK); for (let i = 0; i < 6; i++) K.mark([[470 + i * 22, 60], [458 + i * 22, 128]], 5, NEON.red);
  splat(c, R, 560, 300, 300, 80, 'rgba(18,6,11,.85)'); K.grain(); return misprint(k, 5, [sx, 300, 260, sx, 300, 800]);
}

/* Work: night. Rooftops cut out of black under a dotted moon */
export function roofs() {
  const [k, c] = sheet(), R = rng(52), K = kit(c, R), sx = 1030, sy = 280;
  c.fillStyle = grad(c, [0, 0], [0, 640], [0, '#1c0636'], [.4, '#5a0b5c'], [.75, '#c4123f'], [1, '#ff5a3c']); c.fillRect(0, 0, W, H);
  for (let i = 0; i < 80; i++) brush(c, R, R() * W - 300, R() * 520, 240 + R() * 560, 6 + R() * 34, ['#2a0848', '#7a0f5c', '#d3123f', '#3f0b6b', '#ff2f6a'][i % 5], -.07 + R() * .03, .5);
  K.rays(sx, sy, 250, 44, ['rgba(255,47,106,.2)', 'rgba(28,6,54,.3)']); dots(c, 'rgba(20,3,40,.8)', 11, (x, y) => ss(360, 1050, Math.hypot(x - sx, y - sy)) * .85, .25); K.sun(sx, sy, 226, '#ffe58a', '#ff4a5e');
  for (let i = 0; i < 8; i++) brush(c, R, sx - 400 + R() * 220, sy + 50 + i * 20, 400 + R() * 260, 4 + i * 1.6, ['#5a0b5c', '#ff5a3c', '#c4123f'][i % 3], -.03);
  // one building: a flat slab, a bright edge towards the moon, lit windows, something on the roof
  const tower = (x, w, top, col, lit, big, seed) => {
    const Q = rng(seed * 7919 + 13), m = x + w / 2 < sx ? 1 : -1; c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = big ? 5 : 3; c.lineJoin = 'round'; Q(); const kind = Math.floor(Q() * 5);
    if (kind === 0) { const e = w * .16; c.beginPath(); c.moveTo(x - e, top + 6); c.quadraticCurveTo(x + w * .18, top - 6, x + w * .3, top - w * .3); c.lineTo(x + w * .7, top - w * .3); c.quadraticCurveTo(x + w * .82, top - 6, x + w + e, top + 6); c.closePath(); c.fillStyle = INK; c.fill(); c.fillStyle = col; }
    if (kind === 1) { c.fillStyle = INK; c.fillRect(x + w * .3, top - w * .36, w * .4, w * .28); c.beginPath(); c.moveTo(x + w * .26, top - w * .36); c.lineTo(x + w * .5, top - w * .5); c.lineTo(x + w * .74, top - w * .36); c.fill(); for (const q of [.32, .48, .64]) c.fillRect(x + w * q, top - w * .1, 4, w * .1); c.fillStyle = col; }
    if (kind === 2) { c.fillStyle = INK; c.fillRect(x + w * .5, top - w * .9, 4, w * .9); for (let i = 0; i < 4; i++) c.fillRect(x + w * .5 - 14 + i * 3, top - w * (.85 - i * .16), 32 - i * 6, 4); c.fillStyle = col; }
    if (kind === 3) { c.fillRect(x + w * .15, top - 26, w * .45, 30); c.strokeRect(x + w * .15, top - 26, w * .45, 30); }
    c.fillRect(x, top, w, H - top + 20); c.strokeRect(x, top, w, H - top + 20); c.fillStyle = big ? NEON.pink : '#ff5a3c'; c.fillRect(m > 0 ? x + w - (big ? 9 : 5) : x + 2, top + 3, big ? 6 : 3, H);
    const g = big ? 34 : 19, a = big ? 18 : 9, b = big ? 21 : 10; for (let X = x + g * .55; X < x + w - g * .8; X += g) for (let Y = top + g * .7; Y < H; Y += g * 1.15) { const r = Q(); if (r < lit) { c.fillStyle = r < lit * .72 ? '#ffd35a' : r < lit * .86 ? NEON.acid : '#ff8a3c'; c.fillRect(X, Y, a, b); c.fillStyle = INK; c.fillRect(X + a / 2 - 1, Y, 2, b); if (big) c.fillRect(X, Y + b * .45, a, 2); } else if (r > .82) { c.fillStyle = 'rgba(18,6,11,.4)'; c.fillRect(X, Y, a, b); } }
  };
  const row = (base, lo, hi, w0, w1, col, lit, dip, s) => { let x = -40, j = 0; while (x < W + 20) { const w = lerp(w0, w1, R()), near = 1 - ss(120, 480, Math.abs(x + w / 2 - sx)); tower(x, w, base - lerp(lo, hi, R()) * (1 - near * dip), col, lit, false, s + j++ * 17); x += w + R() * 6; } };
  row(690, 150, 330, 54, 110, '#8a0f4a', .3, .45, 11); row(730, 120, 330, 70, 140, '#3d0a3c', .34, .6, 900);
  for (const [x, w, y, s] of [[-40, 170, 120, 5], [135, 150, 250, 78], [290, 170, 400, 31], [1330, 150, 330, 402], [1476, 170, 150, 66], [470, 190, 560, 88], [1150, 185, 520, 91]]) tower(x, w, y, '#16040f', .3, true, s);
  // signs, printed flat
  const sign = (x, y, w, t, bg, fg, a = 0) => { const z = w * .86, h = t.length * z + w * .3; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = INK; c.fillRect(-9, -5, w + 14, h + 14); c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.font = z * .84 + 'px ' + FACE; c.textAlign = 'center'; c.textBaseline = 'middle'; [...t].forEach((q, i) => c.fillText(q, w / 2, w * .16 + z * (i + .5))); c.restore(); };
  sign(300, 250, 84, '居酒屋', NEON.red, PAPER, -.02); sign(1290, 190, 86, '侍通り', NEON.acid, INK, .02); sign(596, 420, 60, '夜市', PAPER, INK, -.03);
  // wires with crows sitting on them
  c.strokeStyle = INK; for (const [y0, y1, d, w] of [[150, 96, 90, 4], [172, 128, 96, 3], [300, 236, 70, 4]]) { c.lineWidth = w; c.beginPath(); c.moveTo(-10, y0); c.quadraticCurveTo(W / 2, (y0 + y1) / 2 + d * 2, W + 10, y1); c.stroke(); }
  K.crow(720, 84, .75, -.15); K.crow(880, 150, .42, .1); K.crow(1210, 88, .55, .15); K.crow(560, 170, .35, 0);
  for (const [x, y] of [[830, 262], [892, 263], [1160, 246]]) { c.fillStyle = INK; c.beginPath(); c.ellipse(x, y - 13, 9, 14, .25, 0, TAU); c.fill(); c.beginPath(); c.arc(x + 6, y - 27, 7, 0, TAU); c.fill(); c.fillRect(x + 10, y - 29, 11, 4); c.fillRect(x - 15, y - 5, 12, 5); }
  // paper torn away along the bottom and in one corner
  K.torn([[-30, 700], [260, 716], [560, 694], [900, 722], [1200, 700], [1640, 716], [1640, 800], [-30, 800]], K.flat(NEON.red, '#7c0620', 640, 800, 10)); K.torn([[-30, -30], [330, -30], [250, 66], [-30, 92]], K.news(-.1)); K.torn([[1430, -30], [1640, -30], [1640, 118], [1510, 88]], K.flat(NEON.acid, 'rgba(150,170,0,.9)', -60, 260));
  K.tape(300, 40, 150, -.7); K.tape(1470, 60, 140, .7); K.tape(1010, 712, 150, .06, 'rgba(24,240,255,.8)'); K.mark([[1268, 560], [1420, 480]], 8, NEON.cyan); K.mark([[1262, 580], [1414, 500]], 6, NEON.cyan);
  splat(c, R, 1000, 420, 460, 100, 'rgba(255,220,150,.75)'); K.grain(); return misprint(k, 5, [sx, 300, 260, sx, 300, 800]);
}

/* Contact: sunset. Black gates, one inside the other, on the steps to the sun */
export function shrine() {
  const [k, c] = sheet(), R = rng(19), K = kit(c, R), sx = 1024, sy = 372;
  c.fillStyle = grad(c, [0, 0], [0, H], [0, '#d3122f'], [.35, '#ff3a2e'], [.7, '#ff8a2e'], [1, '#ffb84a']); c.fillRect(0, 0, W, H); K.rays(sx, sy, 200, 30, ['#ffb13a', '#ff5a2c']);
  for (let i = 0; i < 44; i++) brush(c, R, R() * W - 300, R() * 520, 240 + R() * 520, 5 + R() * 24, ['#d3122f', '#ff5a3c', '#ffb84a', '#a80a2a'][i % 4], -.05, .45);
  dots(c, 'rgba(138,10,52,.85)', 12, (x, y) => ss(330, 1000, Math.hypot(x - sx, y - sy)) * .9, .3); K.sun(sx, sy, 214, '#fff0c2', '#ff6a2c', .05);
  K.crow(700, 150, .8, -.15); K.crow(620, 236, .42, .1); K.crow(1330, 128, .6, .15); K.crow(1130, 236, .36, 0);
  // cedars on both sides, cut with scissors
  const cedar = (x, y, h, col) => { const w = h * .24, p = [[x, y - h]]; for (let i = 1; i <= 6; i++) { p.push([x + w * i / 6 * (1 + (R() - .5) * .2), y - h * (1 - i / 6.2)]); if (i < 6) p.push([x + w * i / 6 * .5, y - h * (1 - i / 6.2) - h * .02]); } for (let i = 6; i >= 1; i--) { if (i < 6) p.push([x - w * i / 6 * .5, y - h * (1 - i / 6.2) - h * .02]); p.push([x - w * i / 6 * (1 + (R() - .5) * .2), y - h * (1 - i / 6.2)]); } poly(c, p); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); };
  for (let i = 0; i < 15; i++) { const x = i * 116 + R() * 40 - 10; if (Math.abs(x - sx) > 230) cedar(x, 640, 210 + R() * 130, '#8a0a34'); }
  for (let i = 0; i < 13; i++) { const x = i * 136 + R() * 50 - 30; if (Math.abs(x - sx) > 330) cedar(x, 720, 250 + R() * 190, '#3a0620'); }
  // ground and steps
  poly(c, [[-20, 640], [300, 600], [700, 588], [1350, 588], [1620, 610], [1620, 800], [-20, 800]]); c.fillStyle = '#1d0412'; c.fill(); K.hatch(20, 620, 620, 60, 40, 'rgba(255,90,60,.6)'); K.hatch(1360, 620, 220, 60, 16, 'rgba(255,90,60,.6)');
  for (let i = 0; i < 9; i++) { const u = i / 9, v = (i + 1) / 9, y = lerp(548, 780, Math.pow(u, 1.5)), y2 = lerp(548, 780, Math.pow(v, 1.5)), a = lerp(92, 520, Math.pow(u, 1.4)); c.fillStyle = i % 2 ? '#ff5a3c' : '#ffb84a'; c.fillRect(sx - a, y, a * 2, (y2 - y) * .45); c.fillStyle = '#5c0726'; c.fillRect(sx - a, y + (y2 - y) * .45, a * 2, (y2 - y) * .6); c.strokeStyle = INK; c.lineWidth = 2 + u * 3; c.strokeRect(sx - a, y, a * 2, y2 - y); }
  // a gate: x middle, y ground, s size
  const gate = (x, y, s, col, edge, rope) => {
    const p = (a, b) => [x + a * s, y - b * s], fill = (P, q = col) => { poly(c, P.map(v => p(...v))); c.fillStyle = q; c.fill(); c.strokeStyle = INK; c.lineWidth = 5 * Math.sqrt(s); c.lineJoin = 'round'; c.stroke(); };
    for (const m of [-1, 1]) { fill([[m * 268, 0], [m * 236, 470], [m * 196, 470], [m * 218, 0]]); fill([[m * 280, 0], [m * 276, 54], [m * 210, 54], [m * 206, 0]], INK); poly(c, [[m * 262, 60], [m * 235, 466], [m * 227, 466], [m * 250, 60]].map(v => p(...v))); c.fillStyle = edge; c.fill(); }
    fill([[-300, 392], [300, 392], [300, 356], [-300, 356]]); fill([[-24, 460], [24, 460], [24, 392], [-24, 392]], INK);
    c.beginPath(); c.moveTo(...p(-352, 566)); c.quadraticCurveTo(...p(0, 510), ...p(352, 566)); c.lineTo(...p(326, 500)); c.quadraticCurveTo(...p(0, 456), ...p(-326, 500)); c.closePath(); c.fillStyle = INK; c.fill(); c.beginPath(); c.moveTo(...p(-322, 498)); c.quadraticCurveTo(...p(0, 456), ...p(322, 498)); c.lineTo(...p(310, 470)); c.quadraticCurveTo(...p(0, 430), ...p(-310, 470)); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 4 * Math.sqrt(s); c.strokeStyle = INK; c.stroke();
    if (rope) { c.strokeStyle = PAPER; c.lineWidth = 11 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(...p(-214, 350)); c.quadraticCurveTo(...p(0, 262), ...p(214, 350)); c.stroke(); for (const u of [-.6, -.2, .2, .6]) { const X = u * 200, Y = 350 - 44 * (1 - u * u) - 4; poly(c, [[X, Y], [X + 26, Y - 24], [X + 8, Y - 28], [X + 30, Y - 56], [X + 10, Y - 60], [X + 20, Y - 92], [X - 14, Y - 54], [X + 6, Y - 48], [X - 18, Y - 22], [X, Y - 16]].map(v => p(...v))); c.fillStyle = PAPER; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); } }
  };
  gate(sx, 562, .44, '#d3122f', '#ff8a3c'); gate(sx, 622, .74, '#a80a2a', '#ff5a3c'); gate(sx, 748, 1.28, '#2c0418', NEON.pink, true);
  // torn paper in the corners
  K.torn([[-30, -30], [370, -30], [300, 84], [150, 132], [-30, 168]], K.news(-.12)); K.torn([[-30, 700], [180, 676], [430, 716], [560, 800], [-30, 800]], K.flat(NEON.acid, 'rgba(150,170,0,.9)', 560, 900)); K.torn([[1500, -30], [1640, -30], [1640, 260], [1560, 190]], K.flat(INK, '#4a0626', -100, 300)); K.torn([[1430, 800], [1500, 690], [1640, 640], [1640, 800]], K.flat(PAPER, '#ff1f3d', 520, 860));
  K.tape(330, 34, 150, -.75); K.tape(1546, 172, 140, 1.2); K.tape(470, 730, 150, .5, 'rgba(24,240,255,.8)'); K.cut('最', 1470, 566, 92, NEON.red, PAPER, -.1); K.cut('後', 1560, 584, 98, INK, NEON.acid, .07);
  K.mark([[60, 196], [300, 142]], 8, NEON.red); K.mark([[74, 214], [290, 164]], 6, NEON.red); splat(c, R, 1000, 420, 460, 110, 'rgba(255,240,194,.85)'); K.grain(); return misprint(k, 5, [sx, 340, 260, sx, 340, 800]);
}
