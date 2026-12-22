// Second stage: the flat drawing gets cut out, misprinted and torn. Pure 2D canvas work.
const sheet = (w, h) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); return [c, c.getContext('2d', { willReadFrequently: true })]; };
const send = async (path, c, type, q) => { const b = await new Promise(k => c.toBlob(k, type, q)); return (await fetch('http://localhost:5181' + path, { method: 'POST', body: await b.arrayBuffer() })).text(); };
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export async function print(src, name) {
  // trim to the drawing, leaving room for the plates
  const [a, ac] = sheet(src.width, src.height); ac.drawImage(src, 0, 0);
  const d = ac.getImageData(0, 0, a.width, a.height).data; let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
  for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) if (d[(y * a.width + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const cut = [x0 === 0, x1 === a.width - 1, y0 === 0, y1 === a.height - 1], M = 70, W = x1 - x0 + 1 + M * 2, H = y1 - y0 + 1 + M * 2, k = H / 1900;
  const [clean, cc] = sheet(W, H); cc.drawImage(a, M - x0, M - y0);
  const flat = col => { const [s, c] = sheet(W, H); c.drawImage(clean, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, W, H); return s; };
  // halftone colour plates
  const dots = (col, soft) => { const s = flat(col), c = s.getContext('2d'), g = 13 * k; c.globalCompositeOperation = 'destination-out'; for (let y = 0; y < H; y += g) for (let x = (Math.round(y / g) % 2) * g / 2; x < W; x += g) { c.beginPath(); c.arc(x, y, g * soft, 0, 7); c.fill(); } return s; };
  const [out, o] = sheet(W, H), f = rnd(77), ring = (s, r, ox, oy) => { for (let i = 0; i < 24; i++) { const t = i / 24 * 6.2832; o.drawImage(s, ox + Math.cos(t) * r, oy + Math.sin(t) * r); } };
  o.drawImage(dots('#17c3d6', .3), -52 * k, 18 * k); o.drawImage(dots('#ff3a86', .3), 52 * k, -16 * k);
  o.drawImage(flat('#17c3d6'), -20 * k, 7 * k); o.drawImage(flat('#ff3a86'), 20 * k, -7 * k);
  ring(flat('#fbf1e0'), 8 * k, 0, 0); o.drawImage(clean, 0, 0);
  // torn strips: [height on the figure 0-1, thickness, push, from x, to x]. None crosses the face.
  const [snap, sc] = sheet(W, H); sc.drawImage(out, 0, 0);
  const T = [[.05, 9, 44, .3, .72], [.21, 20, -64, .05, .5], [.25, 8, 90, .05, .48], [.33, 12, 46, .55, 1], [.43, 34, 50, 0, .6], [.475, 9, -96, .25, .85], [.56, 12, 58, .1, .7], [.655, 44, -56, .25, 1], [.7, 11, 110, .2, 1], [.79, 14, -48, .3, 1], [.875, 32, 60, .2, 1], [.915, 9, -88, .2, 1]];
  for (const [y, h, push, a0, a1] of T) {
    const Y = Math.round(y * H), h1 = Math.round(h * k), X = a0 * W, w1 = (a1 - a0) * W, p = push * k; o.clearRect(X, Y, w1, h1);
    for (const [q, col] of [[1.45, '#17c3d6'], [.55, '#ff3a86']]) { const [t, tc] = sheet(Math.ceil(w1), h1); tc.drawImage(snap, X, Y, w1, h1, 0, 0, w1, h1); tc.globalCompositeOperation = 'source-in'; tc.fillStyle = col; tc.fillRect(0, 0, w1, h1); o.drawImage(t, X + p * q, Y); }
    o.drawImage(snap, X, Y, w1, h1, X + p, Y, w1, h1);
    o.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 4; i++) { o.fillStyle = ['#17c3d6', '#ff3a86', '#fbf1e0', '#120a12'][i]; o.fillRect(X + f() * w1 * .9, Y + f() * h1, (40 + f() * 170) * k, 4 * k); } o.globalCompositeOperation = 'source-over';
  }
  // the version for the site: untouched drawing, bold paper edge, hard ink shadow behind, no glitch
  const [fin, fc] = sheet(W, H), paper = flat('#fbf1e0'), edge = (s, r, x, y) => { for (let i = 0; i < 32; i++) { const t = i / 32 * 6.2832; fc.drawImage(s, x + Math.cos(t) * r, y + Math.sin(t) * r); } };
  edge(flat('#2a0610'), 10 * k, -24 * k, 20 * k); edge(paper, 10 * k, 0, 0); fc.drawImage(clean, 0, 0);
  return [cut, W, H, await send(`/${name}-cut.webp`, fin, 'image/webp', .93), await send(`/${name}.png`, clean, 'image/png'), await send(`/${name}.webp`, clean, 'image/webp', .92), await send(`/${name}-glitch.webp`, out, 'image/webp', .92)];
}
