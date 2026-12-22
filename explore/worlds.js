// The cover (dawn) and Skills (zine) worlds, and the brushes all the worlds share. About, Work and Contact are in worlds2.js.
export const W = 1600, H = 760, INK = '#12060b', PAPER = '#fbf1e0', TAU = Math.PI * 2;
export const NEON = { red: '#ff1f3d', pink: '#ff2fa8', cyan: '#18f0ff', acid: '#e6ff2b', violet: '#5a1fff' };
export const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647, lerp = (a, b, t) => a + (b - a) * t, clamp = x => Math.min(1, Math.max(0, x)), ss = (a, b, x) => (x = clamp((x - a) / (b - a)), x * x * (3 - 2 * x));
// Q: how many pixels per unit; 1 for the board, more for the pictures the site uses
export const size = { Q: 1 };
export const sheet = (w = W, h = H, q = size.Q) => { const k = Object.assign(document.createElement('canvas'), { width: w * q, height: h * q }), c = k.getContext('2d'); c.scale(q, q); return [k, c]; };
export const poly = (c, p) => { c.beginPath(); p.forEach((v, i) => i ? c.lineTo(...v) : c.moveTo(...v)); c.closePath(); };
export const grad = (c, a, b, ...st) => { const g = c.createLinearGradient(...a, ...b); st.forEach(([t, k]) => g.addColorStop(t, k)); return g; };
// dots whose size follows a function
export function dots(c, col, g, f, ang = .4, x0 = 0, y0 = 0, w = W, h = H) {
  c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); c.fillStyle = col; c.beginPath(); const C = Math.cos(ang), S = Math.sin(ang), m = Math.hypot(w, h) / 2 + g, cx = x0 + w / 2, cy = y0 + h / 2;
  for (let a = -m; a < m; a += g) for (let b = -m; b < m; b += g) { const x = cx + a * C - b * S, y = cy + a * S + b * C; if (x < x0 - g || x > x0 + w + g || y < y0 - g || y > y0 + h + g) continue; const r = f(x, y) * g * .72; if (r > .5) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } } c.fill(); c.restore();
}
// one loaded brush stroke with dry, broken ends
export function brush(c, R, x, y, l, t, col, ang = 0, alpha = 1) {
  c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = col; c.globalAlpha *= alpha; const n = Math.max(4, Math.round(t / 2.6)); let a = 0, b = 0;
  for (let i = 0; i < n; i++) { a = lerp(a, R(), .5); b = lerp(b, R(), .5); const e = Math.abs(i / n - .5) * 2, s = l * (.02 + a * .16 + e * e * .1), q = l * (1 - b * .24 - e * e * .12); c.fillRect(s, i * t / n - t / 2, q - s, t / n + .6); if (R() < .3) c.fillRect(q + R() * l * .04, i * t / n - t / 2, l * R() * .12, t / n * .7); } c.restore();
}
// flicked ink: drops stretched along the direction they flew
export const splat = (c, R, x, y, r, n, col) => { c.fillStyle = col; for (let i = 0; i < n; i++) { const a = R() * TAU, d = r * Math.pow(R(), .7), q = .8 + Math.pow(R(), 7) * r * .018, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; c.beginPath(); c.ellipse(X, Y, q * (1.2 + d / r * 1.6), q, a, 0, TAU); c.fill(); } };
// colours printed out of line; stays sharp round the focus
export function misprint(k, d, focus) {
  const [o, c] = sheet(); c.fillStyle = '#000'; c.fillRect(0, 0, o.width, o.height); c.globalCompositeOperation = 'lighter';
  for (const [col, x, y] of [['#f00', -d, d * .2], ['#0f0', 0, 0], ['#00f', d, -d * .2]]) { const [t, q] = sheet(); q.drawImage(k, x - 14, y - 7, W + 28, H + 14); q.globalCompositeOperation = 'multiply'; q.fillStyle = col; q.fillRect(0, 0, t.width, t.height); c.drawImage(t, 0, 0, W, H); }
  const [s, z] = sheet(), g = z.createRadialGradient(...focus); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); z.fillStyle = g; z.fillRect(0, 0, W, H); z.globalCompositeOperation = 'source-in'; z.drawImage(k, -14, -7, W + 28, H + 14); c.globalCompositeOperation = 'source-over'; c.drawImage(s, 0, 0, W, H); return o;
}
export const FACE = '"Dela Gothic One", sans-serif';

/* Skills. Torn zine: photocopies, tape, spray, marker */
export function zine(art) {
  const [k, c] = sheet(), R = rng(23); c.fillStyle = '#0d0a0d'; c.fillRect(0, 0, W, H); dots(c, '#2c262c', 8, () => .55, .7);
  const xerox = (im, a, b, g) => {
    const [t, x] = sheet(900, 675, 1); x.drawImage(im, 0, 0, 900, 675); const D = x.getImageData(0, 0, 900, 675).data, l = (X, Y) => { const i = ((Math.min(674, Math.max(0, Y | 0))) * 900 + Math.min(899, Math.max(0, X | 0))) * 4; return (D[i] * .35 + D[i + 1] * .5 + D[i + 2] * .15) / 255; };
    const [o, q] = sheet(900, 675, 1); q.fillStyle = b; q.fillRect(0, 0, 900, 675); dots(q, a, g, (X, Y) => clamp((.5 - l(X, Y)) * 2.6 + .12) * 1.12, .78, 0, 0, 900, 675); for (let i = 0; i < 60; i++) { q.fillStyle = b; q.globalAlpha = R() * .5; q.fillRect(R() * 900, 0, 1 + R() * 2, 675); } q.globalAlpha = 1; return o;
  };
  // a torn piece: white fibre edge, then what is printed on it
  const torn = (P, fill, e = 9) => {
    const T = (r, s) => { const Q = rng(s), o = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, l / 9); for (let j = 0; j < n; j++) { const t = j / n, d = (Q() - .5) * 9 + Math.sin(j * .33 + s) * 5 - r, nx = (b[1] - a[1]) / l, ny = (a[0] - b[0]) / l; o.push([lerp(a[0], b[0], t) + nx * d, lerp(a[1], b[1], t) + ny * d]); } }); return o; }, s = 1 + Math.floor(R() * 9999);
    c.save(); c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowOffsetX = -9; c.shadowOffsetY = 11; c.shadowBlur = 1; poly(c, T(0, s)); c.fillStyle = PAPER; c.fill(); c.restore(); c.save(); poly(c, T(e, s + 7)); c.clip(); fill(c); c.restore();
  };
  const flat = (col, d) => c => { c.fillStyle = col; c.fillRect(0, 0, W, H); if (d) dots(c, d, 10, (x, y) => ss(0, H, y) * .75, .5); };
  const news = (ang, col = '#efe4cd') => c => {
    c.fillStyle = col; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.rotate(ang); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    for (let x = -1100; x < 1100; x += 178) { let y = -900; while (y < 900) { if (R() < .06) { c.fillStyle = INK; c.font = `34px ${FACE}`; c.fillText(['影の道', '無限', '侍の夜', '最後の一歩'][Math.floor(R() * 4)], x, y + 34, 160); y += 52; } else { c.fillStyle = 'rgba(18,6,11,.75)'; let X = 0; while (X < 158) { const l = 5 + R() * 9; c.fillRect(x + X, y, Math.min(l, 160 - X), 5); X += l + 3; } y += 10.5; } } } c.restore();
  };
  const pic = (im, x, y, w, a = 0) => c => { c.save(); c.translate(x, y); c.rotate(a); c.drawImage(im, 0, 0, w, w * .75); c.restore(); };
  const A = xerox(art.mask, INK, PAPER, 5.4), B = xerox(art.raised, INK, NEON.red, 6), C = xerox(art.eyes, INK, NEON.acid, 6);
  torn([[-30, -30], [560, -30], [430, 330], [-30, 430]], news(-.12)); torn([[-30, 380], [520, 260], [650, 800], [-30, 800]], flat(NEON.red, '#7c0d2a')); torn([[480, -30], [900, -30], [800, 420], [400, 330]], flat(NEON.acid, 'rgba(150,170,0,.9)'));
  torn([[1180, -30], [1640, -30], [1640, 360], [1260, 300]], news(.16, '#ffd9ea')); torn([[640, 60], [1290, -10], [1210, 640], [560, 560]], pic(A, 470, -20, 900, -.03), 13); torn([[1190, 250], [1640, 210], [1640, 640], [1130, 600]], pic(B, 1040, 170, 640, .04), 12);
  torn([[430, 520], [1130, 590], [1080, 800], [400, 800]], pic(C, 330, 340, 860, .06), 12); torn([[1060, 610], [1640, 570], [1640, 800], [1020, 800]], flat(NEON.pink, '#8f0d63')); torn([[-30, 560], [330, 610], [280, 800], [-30, 800]], news(.05));
  const tape = (x, y, w, a, col = 'rgba(251,241,190,.72)') => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; const p = []; for (let i = 0; i <= 6; i++) p.push([w / 2 + (i % 2 ? 6 : 0), -17 + i * 5.7]); for (let i = 6; i >= 0; i--) p.push([-w / 2 - (i % 2 ? 6 : 0), -17 + i * 5.7]); poly(c, p); c.fill(); c.restore(); };
  tape(660, 66, 170, -.6); tape(1262, 40, 150, .7); tape(1220, 606, 170, -.12, 'rgba(24,240,255,.75)'); tape(480, 566, 150, .5); tape(1540, 236, 140, -.2);
  // letters cut from different papers
  const cut = (t, x, y, z, bg, fg, a) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = INK; c.fillRect(-z * .56 - 5, -z * .56 + 6, z * 1.12, z * 1.12); poly(c, [[-z * .58, -z * .54], [z * .54, -z * .6], [z * .6, z * .52], [-z * .52, z * .58]]); c.fillStyle = bg; c.fill(); c.fillStyle = fg; c.font = `${z * .9}px ${FACE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 0, 0); c.restore(); };
  cut('無', 1200, 672, 118, PAPER, INK, -.1); cut('法', 1336, 660, 112, INK, NEON.acid, .08); cut('者', 1474, 676, 126, NEON.red, PAPER, -.05);
  // spray and marker
  const spray = (pts, w, col) => { c.fillStyle = col; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = Math.hypot(b[0] - a[0], b[1] - a[1]) / 3; for (let j = 0; j < n; j++) { const x = lerp(a[0], b[0], j / n), y = lerp(a[1], b[1], j / n); c.beginPath(); c.arc(x, y, w * .42, 0, TAU); c.fill(); for (let q = 0; q < 5; q++) { const r = R() * TAU, d = w * (.4 + R() * R() * 1.1); c.fillRect(x + Math.cos(r) * d, y + Math.sin(r) * d, 1.6, 1.6); } } } };
  spray(Array.from({ length: 60 }, (_, i) => [900 + Math.cos(i / 56 * TAU) * (250 + i * .5), 290 + Math.sin(i / 56 * TAU) * (190 + i * .6)]), 15, NEON.cyan); spray([[1390, 330], [1580, 500]], 17, NEON.acid); spray([[1580, 320], [1400, 510]], 17, NEON.acid);
  for (const [x, l] of [[655, 90], [1130, 130], [1580, 110]]) { c.fillStyle = x === 1580 ? NEON.acid : NEON.cyan; c.fillRect(x, x === 1580 ? 500 : 330, 5, l); }
  const mark = (p, w, col) => { c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; for (let j = 0; j < 3; j++) { c.lineWidth = w * (.5 + R() * .5); c.beginPath(); p.forEach(([x, y], i) => { const a = x + (R() - .5) * 8, b = y + (R() - .5) * 8; i ? c.lineTo(a, b) : c.moveTo(a, b); }); c.stroke(); } };
  mark([[745, 82], [770, 14], [812, 66], [858, 4], [894, 60], [946, 12], [962, 80], [745, 82]], 7, NEON.pink); for (let i = 0; i < 7; i++) mark([[520 + i * 24, 440], [508 + i * 24, 520]], 5, INK); mark([[60, 330], [390, 270]], 8, NEON.red); mark([[70, 348], [380, 292]], 6, NEON.red);
  for (let i = 0; i < 2600; i++) { c.fillStyle = R() < .5 ? 'rgba(251,241,224,.35)' : 'rgba(18,6,11,.4)'; c.fillRect(R() * W, R() * H, 1 + R() * 2, 1 + R() * 2); }
  return misprint(k, 5, [900, 300, 260, 900, 300, 800]);
}

/* Cover. Red dawn: the world he starts in, seen on the cover. The middle 900 units matter most. */
export function dawn() {
  const [k, c] = sheet(), R = rng(8), sx = 830, sy = 285;
  c.fillStyle = grad(c, [0, 0], [0, H], [0, '#7c0620'], [.35, '#d3122f'], [.7, '#ff3a3a'], [1, '#ff7a3a']); c.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { const y = R() * 560; brush(c, R, R() * W - 300, y, 240 + R() * 620, 7 + R() * 40, ['#a80a2a', '#e3182f', '#ff3b3f', '#ff5a3c', '#8a0a34', '#ff2f6a'][i % 6], -.09 + R() * .04, .6); }
  for (let i = 0; i < 70; i++) { const a = i / 70 * TAU + R() * .03, w = .012 + R() * .016, r = 270; poly(c, [[sx + Math.cos(a - w) * r, sy + Math.sin(a - w) * r], [sx + Math.cos(a - w * 1.6) * 1500, sy + Math.sin(a - w * 1.6) * 1500], [sx + Math.cos(a + w * 1.6) * 1500, sy + Math.sin(a + w * 1.6) * 1500], [sx + Math.cos(a + w) * r, sy + Math.sin(a + w) * r]]); c.fillStyle = i % 3 ? 'rgba(255,120,60,.2)' : 'rgba(90,0,40,.22)'; c.fill(); }
  c.fillStyle = '#ffdf9a'; c.beginPath(); c.arc(sx, sy, 235, 0, TAU); c.fill(); dots(c, '#ff4a2e', 12, (x, y) => Math.hypot(x - sx, y - sy) < 232 ? .12 + ss(sy - 210, sy + 190, y) * .95 : 0); dots(c, 'rgba(110,0,35,.8)', 11, (x, y) => (Math.hypot(x - sx, y - sy) > 246 ? ss(330, 1000, Math.hypot(x - sx, y - sy)) * .8 : 0), .25);
  c.strokeStyle = INK; for (let i = 0; i < 3; i++) { c.lineWidth = 2 + i; c.beginPath(); c.arc(sx + i * 3, sy + i * 2, 238 + i * 2, .4 + i * .2, 4.2 + i * .5); c.stroke(); }
  for (let i = 0; i < 9; i++) brush(c, R, sx - 420 + R() * 260, sy + 40 + i * 19, 420 + R() * 260, 5 + i * 1.6, ['#c40f30', '#ff5a3c', '#8a0a34'][i % 3], -.03);
  // hills, drawn with a brush
  const hill = (y, a, f, s, col, ed) => { const p = []; for (let x = -20; x <= W + 20; x += 8) p.push([x, y - a * (.5 + .5 * Math.sin(x * f + s)) - Math.abs(Math.sin(x * f * 2.7 + s * 2)) * a * .42 - R() * 7]); poly(c, [...p, [W + 20, H + 20], [-20, H + 20]]); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineCap = 'round'; for (let j = 1; j < p.length; j++) { c.lineWidth = 1.5 + Math.abs(Math.sin(j * .17 + s)) * 6; c.beginPath(); c.moveTo(...p[j - 1]); c.lineTo(...p[j]); c.stroke(); if (p[j][1] > p[j - 1][1] && R() < .75) { const l = 20 + R() * a * .6; c.lineWidth = 1 + R() * 3; c.strokeStyle = ed; c.beginPath(); c.moveTo(...p[j]); c.lineTo(p[j][0] + l * .35, p[j][1] + l); c.stroke(); c.strokeStyle = INK; } } };
  hill(560, 150, .0062, 1, '#b30d3a', 'rgba(90,31,255,.55)');
  // pagodas, one near, one far
  const pagoda = (x, y, s, col, win) => { for (let i = 0; i < 5; i++) { const w = (118 - i * 15) * s, Y = y - i * 74 * s, h = 48 * s; c.fillStyle = col; c.fillRect(x - w * .5, Y - h, w, h); c.strokeStyle = INK; c.lineWidth = 3 * s; c.strokeRect(x - w * .5, Y - h, w, h); for (let j = -1; j < 2; j++) { c.fillStyle = win; c.fillRect(x + j * w * .28 - 7 * s, Y - h * .78, 14 * s, 26 * s); c.fillStyle = INK; c.fillRect(x + j * w * .28 - 1 * s, Y - h * .78, 2 * s, 26 * s); } const e = w * .98; c.beginPath(); c.moveTo(x - e, Y - h + 9 * s); c.quadraticCurveTo(x - w * .5, Y - h - 4 * s, x - w * .3, Y - h - 26 * s); c.lineTo(x + w * .3, Y - h - 26 * s); c.quadraticCurveTo(x + w * .5, Y - h - 4 * s, x + e, Y - h + 9 * s); c.quadraticCurveTo(x, Y - h + 2 * s, x - e, Y - h + 9 * s); c.fillStyle = INK; c.fill(); c.strokeStyle = NEON.pink; c.lineWidth = 2.4 * s; c.beginPath(); c.moveTo(x + e, Y - h + 9 * s); c.quadraticCurveTo(x + w * .5, Y - h - 4 * s, x + w * .3, Y - h - 26 * s); c.stroke(); } c.fillStyle = INK; c.fillRect(x - 3 * s, y - 480 * s, 6 * s, 120 * s); for (let i = 0; i < 4; i++) c.fillRect(x - (12 - i * 2) * s, y - (400 + i * 18) * s, (24 - i * 4) * s, 5 * s); };
  pagoda(1165, 590, .72, '#4a0626', '#ffc23a'); pagoda(505, 660, 1.12, '#2c0418', '#ffd35a');
  hill(690, 105, .0085, 3.4, '#5c0726', 'rgba(255,47,168,.5)');
  for (let i = 0; i < 5; i++) brush(c, R, 100 + R() * 500, 600 + i * 12, 600 + R() * 500, 4 + R() * 8, '#ff5a3c', 0, .5);
  hill(790, 90, .011, 5, '#1d0412', 'rgba(255,31,61,.6)');
  // crows
  for (const [x, y, s, a] of [[640, 110, 1, -.2], [985, 95, .8, .15], [1080, 200, .5, -.1], [560, 230, .55, .2], [720, 60, .45, 0], [930, 210, .35, .1]]) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.fillStyle = INK; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-26, -46, -86, -52); c.lineTo(-66, -36); c.lineTo(-76, -30); c.lineTo(-54, -20); c.lineTo(-60, -10); c.lineTo(-30, 0); c.lineTo(-44, 24); c.lineTo(-12, 12); c.quadraticCurveTo(16, 14, 40, 2); c.lineTo(22, -4); c.lineTo(48, -16); c.lineTo(40, -24); c.lineTo(62, -36); c.lineTo(52, -44); c.lineTo(78, -66); c.quadraticCurveTo(24, -50, 0, 0); c.fill(); c.restore(); }
  splat(c, R, 1000, 420, 420, 110, 'rgba(255,220,150,.8)'); return misprint(k, 7, [sx, 340, 220, sx, 340, 780]);
}
