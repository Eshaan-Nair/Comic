/* The comic and the camera that travels into it.
   Each page has a panel that holds the next page. Scrolling only ever goes deeper: the panel grows until it is the screen.
   The samurai stays with the reader, one foot always on the bottom edge, walking into the page step by step. */
window.COMIC = {};
(() => {
  const D = window.CONTENT, INK = '#12060b', PAPER = '#fbf1e0', $ = s => document.querySelector(s), cv = $('#wall'), sharp = cv.getContext('2d', { alpha: false }), quick = $('#quick').getContext('2d', { alpha: false }), home = $('#home');
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647, lerp = (a, b, t) => a + (b - a) * t, step = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // [picture, corners clockwise as fractions of the screen, the spot in the picture to keep in view x, y, zoom]
  const WIDE = [
    ['dawn', [[0, 0], [.47, 0], [.4, 1], [0, 1]], .47, .4, 1],
    ['ink', [[.47, 0], [.79, 0], [.69, .47], [.435, .5]], .66, .1, 1],
    ['zine', [[.79, 0], [1, 0], [1, .55], [.69, .47]], .57, .3, 1.08],
    ['gates', [[.435, .5], [.69, .47], [.76, 1], [.4, 1]], .64, .5, 1],
    ['edo', [[.69, .47], [1, .55], [1, 1], [.76, 1]], .66, .3, 1]
  ], TALL = [
    ['ink', [[0, 0], [.58, 0], [.47, .235], [0, .2]], .68, .1, 1],
    ['edo', [[.58, 0], [1, 0], [1, .275], [.47, .235]], .64, .3, 1],
    ['zine', [[0, .2], [.47, .235], [.55, .47], [0, .43]], .57, .3, 1],
    ['gates', [[.47, .235], [1, .275], [1, .51], [.55, .47]], .64, .5, 1],
    ['dawn', [[0, .43], [.55, .47], [1, .51], [1, 1], [0, 1]], .5, .5, 1]
  ];
  // the middle of each picture, for narrow screens
  const HEART = { ink: .65, edo: .645, zine: .56, gates: .64 };
  const layout = (w, h) => (w < h ? TALL : WIDE).map(([name, p, fx, fy, zoom]) => ({ name, fx, fy, zoom, p: p.map(([x, y]) => [x <= 0 ? -20 : x >= 1 ? w + 20 : x * w, y <= 0 ? -20 : y >= 1 ? h + 20 : y * h]) }));
  const inset = (p, e) => { // move each edge inwards by e
    const L = p.map((a, i) => { const b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [a[0] - dy / l * e, a[1] + dx / l * e, dx, dy]; });
    return L.map((b, i) => { const a = L[(i + p.length - 1) % p.length], d = a[2] * b[3] - a[3] * b[2], t = ((b[0] - a[0]) * b[3] - (b[1] - a[1]) * b[2]) / d; return [a[0] + a[2] * t, a[1] + a[3] * t]; });
  };

  /* ---------- lettering, printed on the page before he is, so he overlaps it ---------- */
  const FACE = '"Dela Gothic One", "Arial Black", sans-serif';
  // one block of drawn letters: colour plates out of register, solid ink depth, dots rising through the fill, one torn slice
  function letter(c, s, t, x, y, size, rot, o = {}) {
    const pad = size * .5, k = document.createElement('canvas'), m = k.getContext('2d'); m.font = `${size}px ${FACE}`; const tw = m.measureText(t).width, W = tw + pad * 2, H = size * 1.1 + pad * 2; k.width = W * s; k.height = H * s;
    const set = d => { d.setTransform(s, 0, 0, s, 0, 0); d.font = `${size}px ${FACE}`; d.textBaseline = 'middle'; d.lineJoin = 'miter'; d.miterLimit = 2.5; }; set(m);
    const f = document.createElement('canvas'); f.width = k.width; f.height = k.height; const n = f.getContext('2d'); set(n); n.fillStyle = o.fill || PAPER; n.fillText(t, pad, H / 2); n.globalCompositeOperation = 'source-atop'; n.fillStyle = o.dot || '#ff5a3c'; const g = Math.max(3.2, size * .05);
    for (let r = 0, Y = H / 2 - size * .1; Y < H; Y += g / 2, r++) for (let X = (r % 2) * g / 2; X < W; X += g) { n.beginPath(); n.arc(X, Y, g * .62 * Math.min(1, Math.max(0, Y - H / 2 + size * .1) / (size * .62)), 0, 7); n.fill(); }
    const e = size * (o.edge || .16), at = (dx, dy, col, w) => { m.lineWidth = w; m.strokeStyle = col; m.strokeText(t, pad + dx, H / 2 + dy); };
    if (!o.plain) { at(-size * .05, 0, '#19c3dc', e * 1.1); at(size * .05, 0, '#ff2f7d', e * 1.1); }
    for (let i = 9; i >= 0; i--) at(-size * .011 * i, size * .012 * i, INK, e); m.drawImage(f, 0, 0, W, H);
    c.save(); c.translate(x, y); c.rotate(rot); c.transform(1, 0, -.14, 1, 0, 0); c.drawImage(k, -W / 2, -H / 2, W, H);
    if (!o.plain) for (const [v, h, dx] of [[.43, .05, .11], [.62, .03, -.16]]) { c.drawImage(k, 0, v * k.height, k.width, h * k.height, -W / 2 + dx * size, -H / 2 + v * H, W, h * H); }
    c.restore();
  }
  function words(c, s, w, h, small) {
    const go = small ? [[.13, .5, .06], [.1, .565, .075], [.15, .625, .055]] : [[.415, .09, .12], [.41, .21, .14], [.392, .325, .105]];
    go.forEach(([x, y, z], i) => letter(c, s, 'ゴ', x * w, y * h, z * (small ? h * .7 : Math.min(h, w * .47)), -.12 + i * .09, { fill: '#e6ff2b', dot: '#ffb02c', plain: 1, edge: .2 }));
  }

  // the largest screen-shaped window that fits in a panel: this is where the camera ends up
  function heart(p, w, h) {
    const E = p.map((a, i) => { const b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [-dy / l, dx / l, a]; }), X = p.map(v => v[0]), Y = p.map(v => v[1]), lo = [Math.min(...X), Math.min(...Y)], hi = [Math.max(...X), Math.max(...Y)]; let best = [0];
    for (let i = 1; i < 60; i++) for (let j = 1; j < 60; j++) { const x = lerp(lo[0], hi[0], i / 60), y = lerp(lo[1], hi[1], j / 60), t = Math.min(...E.map(([nx, ny, a]) => ((x - a[0]) * nx + (y - a[1]) * ny) / (Math.abs(nx) * w / 2 + Math.abs(ny) * h / 2))); if (t > best[0]) best = [t, x, y]; }
    return { k: 1.012 / best[0], x: best[1], y: best[2] };
  }
  const poly = (...rings) => { const q = new Path2D(); for (const r of rings) { r.forEach((v, i) => i ? q.lineTo(...v) : q.moveTo(...v)); q.closePath(); } return q; };


  /* ---------- the pages behind the cover ----------
     name, picture, shout, label spot on the cover [desktop, phone], how dark the pool behind him is,
     door: corners of the panel that holds the next page [desktop, phone] */
  const PAGES = [
    { name: 'About', art: 'ink', sfx: '歩', tag: [[.447, .425], [.03, .15]], pool: .3, door: [[[.62, .24], [.985, .17], [.965, .8], [.6, .74]], [[.55, .63], [.97, .6], [.97, .9], [.6, .925]]] },
    { name: 'Work', art: 'edo', sfx: '夜', tag: [[.785, .9], [.72, .2]], pool: .75, door: [[[.675, .17], [.95, .24], [.985, .86], [.66, .8]], [[.57, .645], [.97, .615], [.965, .915], [.55, .9]]] },
    { name: 'Skills', art: 'zine', sfx: '斬', tag: [[.86, .43], [.03, .385]], pool: .7, door: [[[.42, .21], [.985, .15], [.95, .63], [.39, .58]], [[.55, .6], [.96, .63], [.97, .92], [.59, .9]]] },
    { name: 'Contact', art: 'gates', sfx: '門', tag: [[.465, .9], [.68, .435]], pool: .5 }
  ], LAST = PAGES.length, slug = i => PAGES[i - 1].name.toLowerCase();

  // the journey in screen heights: rest on a page, then travel into the next. One step takes him from world to world.
  const REST = .55, TRAVEL = 1.3, LEG = REST + TRAVEL, EARLY = .45, END = LAST * LEG + REST - EARLY; // on the cover the first bit of scroll already lifts his foot
  $('#track').style.height = `calc(${END + 1} * 100svh)`;
  const stop = i => i ? i * LEG + .15 - EARLY : 0, slow = t => t * t * (3 - 2 * t) * .75 + t * .25;
  const depth = v => { v += EARLY; const i = Math.min(LAST, Math.floor(v / LEG)), u = (v - i * LEG - REST) / TRAVEL; return i === LAST ? LAST : i + slow(Math.min(1, Math.max(0, u))); };

  // the walk: 96 drawings make two steps (numbers 0 and 48 are the two poses he rests in), then 24 of him looking back over his shoulder.
  // GROUND: the lowest point of the foot on the ground, for each drawing. Sizes are those of the drawing sheet.
  const GROUND = [1142,1145,1148,1151,1155,1158,1164,1170,1173,1173,1172,1170,1166,1162,1156,1148,1141,1134,1126,1117,1118,1118,1118,1120,1121,1122,1124,1125,1126,1128,1129,1130,1132,1133,1134,1135,1138,1138,1140,1141,1142,1143,1145,1146,1149,1150,1151,1152,1154,1155,1157,1160,1162,1165,1169,1173,1177,1178,1176,1174,1170,1166,1160,1154,1149,1141,1134,1128,1122,1116,1108,1103,1102,1102,1104,1106,1107,1109,1110,1112,1114,1115,1117,1118,1120,1122,1123,1125,1126,1129,1131,1133,1135,1137,1139,1141], FRAMES = 96, HALF = FRAMES / 2, LOOK = 24, HIP = 638, TALL_MAN = 1031, CROP = [20, 108, 1096, 1200], NECK = 890; // above NECK is all that changes when he turns his head
  // where each drawing of the slash sits on the same sheet: left, top, width, height
  const BOX = [[30,158,880,1000],[30,158,880,1000],[30,158,880,1000],[30,158,880,1000],[30,158,880,1000],[30,158,880,1000],[25,158,885,1000],[30,163,880,995],[40,168,895,990],[35,163,905,995],[25,163,885,995],[15,-2,895,1160],[10,-147,900,1305],[10,-197,900,1355],[10,-182,900,1340],[20,-177,890,1335],[35,-132,1075,1290],[50,78,1300,1080],[60,153,1425,1005],[60,153,1425,1005],[65,158,1420,1000],[65,158,1085,1000],[65,158,970,1005],[60,158,1035,1000],[50,158,985,1000],[45,163,950,995]];
  const art = {}, walk = [], turn = [], blade = []; let S, pose = null, playing = 0; // blade: the drawings of the slash; pose: the number of the one shown instead of the walk

  const E = 10; let full = 0; // E: how far the page runs past the screen on every side

  /* ---------- everything that depends only on the size of the window ---------- */
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) });
  function setup() {
    const w = home.clientWidth, h = home.clientHeight; if (!w || !h) return; const small = w < h, s = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.6e6 / (w * h))), g = small ? 4 : 7, line = small ? 1.6 : 2.6; cv.width = (w + 2 * E) * s; cv.height = (h + 2 * E) * s; full = Math.round(w * s);
    const inside = (v, a, b) => Math.min(b, Math.max(a, v)), fit = (q, im, fx, fy, zoom) => { const k = Math.min(im.width / q.box[2], im.height / q.box[3]) / zoom, W = im.width / k, H = im.height / k; return [inside(q.box[0] + q.box[2] / 2 - fx * W, q.box[0] + q.box[2] - W, q.box[0]), q.box[1] - (H - q.box[3]) * fy, W, H]; };
    const shape = (q, g) => { const P = inset(q.p, g), X = P.map(v => v[0]), Y = P.map(v => v[1]), x = Math.min(...X), y = Math.min(...Y); q.box = [x, y, Math.max(...X) - x, Math.max(...Y) - y]; q.clip = poly(inset(q.p, g + line / 2)); q.frame = poly(inset(q.p, g * .45), inset(q.p, g * .45 + line)); q.shape = inset(q.p, g + 1.4); return q; };
    const all = layout(w, h).map(q => { shape(q, g); q.im = art[q.name]; q.at = fit(q, q.im, q.fx, q.fy, q.zoom); return q; });
    // door i leads from page i to page i + 1: the screen-sized window inside it, and how much it has to grow
    const doors = PAGES.map((P, i) => {
      if (!i) { const q = all.find(v => v.name === P.art); return Object.assign(q, heart(q.shape, w, h)); }
      const q = shape({ name: P.art, p: PAGES[i - 1].door[+small].map(([x, y]) => [x * w, y * h]) }, g * 1.15); q.im = art[P.art]; q.at = fit(q, q.im, HEART[P.art], .4, 1); q.edge = poly(q.p); return Object.assign(q, heart(q.shape, w, h));
    });
    const man = { f: (small ? h * .43 : Math.min(h * .91, w * .46)) / TALL_MAN }; man.x = small ? .42 : Math.min(.243, (HIP - CROP[0]) * man.f / w); // never so far right that the end of his scarf shows
    man.s = Math.min(s, 1.5); man.k = man.f * man.s;
    
    // one light and one screen of dots over every world: a layer of its own, so it is never redrawn
    const tile = canvas(8, 8), tx = tile.getContext('2d'); tx.fillStyle = 'rgba(70,10,40,.1)'; for (const [x, y] of [[0, 0], [8, 0], [4, 4], [0, 8], [8, 8]]) { tx.beginPath(); tx.arc(x, y, 1.25, 0, 7); tx.fill(); }
    paper.width = w + 2 * E; paper.height = h + 2 * E; const px = paper.getContext('2d'); px.fillStyle = px.createPattern(tile, 'repeat'); px.fillRect(0, 0, paper.width, paper.height);
    const G = px.createRadialGradient(w * .5, h * .45, h * .35, w * .5, h * .5, Math.hypot(w, h) * .6); G.addColorStop(0, 'rgba(40,0,20,0)'); G.addColorStop(1, 'rgba(40,0,20,.3)'); px.fillStyle = G; px.fillRect(0, 0, paper.width, paper.height);
    const f9 = rng(9), tears = Array.from({ length: small ? 4 : 6 }, () => ({ y: f9() * h, t: 3 + f9() * f9() * 26, x: f9() * w * .6, W: w * (.25 + f9() * .5), dx: (f9() < .5 ? -1 : 1) * (12 + f9() * 34) }));
    // the cover is printed once: panels, torn strips, title
    const cs = s * 1.35, print = canvas((w + 2 * E) * cs, (h + 2 * E) * cs), x = print.getContext('2d'); x.imageSmoothingQuality = 'high'; x.scale(cs, cs); x.translate(E, E); x.fillStyle = INK; x.fillRect(-E, -E, w + 2 * E, h + 2 * E);
    for (const q of all) { x.save(); x.clip(q.clip); x.drawImage(q.im, ...q.at); x.restore(); x.fillStyle = PAPER; x.fill(q.frame, 'evenodd'); }
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); for (const t of tears) tear(x, cs, t.x, t.y, t.W, t.t, t.dx); x.restore(); words(x, cs, w, h, small);
    // while the camera moves the background is one lighter picture, with the dots and the dark pool behind him printed in
    const q = Math.min(s, Math.sqrt(1.05e6 / (w * h))); quick.canvas.width = (w + 2 * E) * q; quick.canvas.height = (h + 2 * E) * q;
    const dark = canvas(w / 4, h / 4), dx = dark.getContext('2d'), [px0, py0, rx, ry] = small ? [.34, .82, .6, .3] : [.225, .58, .27, .62]; dx.scale(w / 4, h / 4); dx.translate(px0, py0); dx.scale(rx, ry); const dg = dx.createRadialGradient(0, 0, 0, 0, 0, 1); dg.addColorStop(0, 'rgba(14,3,24,.95)'); dg.addColorStop(.45, 'rgba(14,3,24,.6)'); dg.addColorStop(1, 'rgba(14,3,24,0)'); dx.fillStyle = dg; dx.fillRect(-9, -9, 18, 18);
    him.height = Math.round(h * s); widen(small, false); air.width = w; air.height = h;
    const z0 = small ? h * .05 : h * .115; boom.width = z0 * 3.3 * s; boom.height = z0 * 2 * s; boom.style.width = z0 * 3.3 + 'px'; const bc = boom.getContext('2d'); bc.scale(s, s); letter(bc, s, 'ドン', z0 * 1.65, z0, z0, -.12, { fill: '#e6ff2b', dot: '#ff8a2c', edge: .2 });
    S = { w, h, s, q, small, all, man, print, doors, dark }; calm = false; labels();
  }

  // his canvas is only as wide as he needs: half the page, and more while he swings the sword
  function widen(small, more) { const n = small ? full : Math.round(full * (more ? .64 : .5)); if (him.width === n) return; him.width = n; him.style.width = n / full * 100 + '%'; }

  // panels you can press, on the page they belong to, so they travel with the camera
  function press(q, i, tx, ty, picture) {
    const P = q.shape, [x, y, W, H] = q.box, t = PAGES[i - 1].name, a = document.createElement('a'); a.className = 'page'; a.href = '#' + slug(i); a.setAttribute('aria-label', t); a.style.cssText = `left:${x}px;top:${y}px;width:${W}px;height:${H}px;clip-path:polygon(${P.map(v => `${v[0] - x}px ${v[1] - y}px`).join(',')})`;
    if (picture) { const pic = document.createElement('i'); pic.style.cssText = `background:url(art/panel-${q.name}.webp) ${q.at[0] - x}px ${q.at[1] - y}px / ${q.at[2]}px auto`; a.append(pic); }
    const mid = n => P.reduce((m, v) => m + v[n], 0) / P.length, em = document.createElement('em'); em.textContent = PAGES[i - 1].sfx; em.lang = 'ja'; em.style.cssText = `left:${mid(0) - x}px;top:${mid(1) - y + H * .14}px;font-size:${Math.min(W * .24, H * .42)}px`; a.append(em);
    const tag = document.createElement('b'); tag.setAttribute('aria-hidden', 'true'); tag.innerHTML = `<span>${i}</span>`; tag.append(t); tag.style.cssText = `left:${tx}px;top:${ty}px`; a.onclick = e => { e.preventDefault(); go(i); }; a.onpointerenter = a.onfocus = () => tag.classList.add('on'); a.onpointerleave = a.onblur = () => tag.classList.remove('on'); return [a, tag];
  }
  function labels() {
    const { w, h, small, doors, all } = S;
    $('#pages').replaceChildren(...PAGES.flatMap((P, i) => press(all.find(v => v.name === P.art), i + 1, P.tag[+small][0] * w, P.tag[+small][1] * h, true)));
    sheets.forEach((el, i) => { el.querySelectorAll(':scope > .page, :scope > b').forEach(e => e.remove()); const q = doors[i + 1]; if (!q) return; const [a, tag] = press(q, i + 2, small ? Math.min(q.p[0][0] + 14, w - 122) : q.p[3][0] + w * .012, small ? Math.max(q.p[0][1], q.p[1][1]) + 10 : q.p[3][1] - 46); el.prepend(a); el.append(tag); });
  }

  /* ---------- the camera ---------- */
  const sheets = [...document.querySelectorAll('.sheet')], him = $('#him'), hc = him.getContext('2d'), paper = $('#paper'), pool = $('#pool'), boom = $('#boom'), air = $('#air'), ac = air.getContext('2d');
  // one torn strip of the page, slipped sideways with its colours out of register
  function tear(c, s, x, y, W, t, dx) { const cv = c.canvas; x = Math.round(x * s); y = Math.round(y * s); W = Math.round(W * s); t = Math.max(1, Math.round(t * s)); dx = Math.round(dx * s); if (y + t < 0 || y > cv.height || x > cv.width || x + W < 0) return; c.drawImage(cv, x, y, W, t, x + dx, y, W, t); c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(255,192,46,.55)'; c.fillRect(x + dx, y, W * .4, Math.max(1, t * .16)); c.fillStyle = 'rgba(255,47,125,.55)'; c.fillRect(x + dx + W * .5, y + t * .84, W * .5, Math.max(1, t * .16)); c.globalCompositeOperation = 'source-over'; }

  /* ---------- how one world opens into the next: a different way each time ----------
     drawn inside the panel that is growing. q: the panel, z: how far the step has come (0 to 1) */
  const RUSH = [[INK, PAPER, '#e01f2d'], ['#ff2fa8', '#c46bff', '#ffd35a'], [INK, '#e6ff2b', PAPER], [INK, '#ffd35a', '#e01f2d'], [INK, INK, INK]];
  const CROSS = [
    (c, q, z) => { // ink runs in from the edges, then drains away
      const [x, y, W, H] = q.box, a = Math.sin(Math.PI * Math.min(1, z / .62)) ** 1.3, g = rng(41), L = Math.max(W, H); c.fillStyle = INK; c.beginPath();
      for (let j = 0; j < 30; j++) { const t = j / 30 * 4, k = Math.floor(t), f = t - k, X = x + W * [f, 1, 1 - f, 0][k], Y = y + H * [0, f, 1, 1 - f][k], r = L * (.05 + g() * .13) * a; c.moveTo(X + r, Y); c.arc(X, Y, r, 0, 7); // blots on the edge, drops thrown towards the middle
        for (let n = 0; n < 3; n++) { const u = (.15 + g() * .5) * a, X2 = lerp(X, x + W / 2, u) + (g() - .5) * W * .1, Y2 = lerp(Y, y + H / 2, u) + (g() - .5) * H * .1, e = L * (.003 + g() * .014) * a; c.moveTo(X2 + e, Y2); c.arc(X2, Y2, e, 0, 7); } } c.fill();
    },
    (c, q, z) => { // the power is out; the signs stutter, then the whole street comes on
      const on = [[.06, 0], [.16, .2], [.2, .04], [.25, .18], [.28, .02], [.32, .14], [.35, 0], [.39, .08]], d = z < .06 ? z / .06 * .2 : (on.find(v => z < v[0]) || [0, 0])[1]; if (d <= 0) return; const [x, y, W, H] = q.box; c.fillStyle = `rgba(8,2,26,${d})`; c.fillRect(x - 9, y - 9, W + 18, H + 18);
      if (z > .1) { const u = H * .3, X = x + W * .5, Y = y + H * .5; c.font = `${u}px ${FACE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; for (const [b, col] of d > .15 ? [[.03, 'rgba(255,47,168,.35)']] : [[.2, 'rgba(255,47,168,.2)'], [.1, 'rgba(255,47,168,.4)'], [.035, '#ffc4ea']]) { c.lineWidth = u * b; c.strokeStyle = col; c.strokeText('夜', X, Y); } c.textAlign = 'start'; }
    },
    null, // torn paper: see ripped() and scraps()
    (c, q, z) => { // two doors swing in from the sides and part again; never quite shut, so the world behind them stays in sight
      const a = .58 * Math.sin(Math.PI * Math.min(1, z / .66)); if (a <= .001) return; const [x, y, W, H] = q.box, X = x + W / 2, l = W / 2 + 4;
      for (const m of [-1, 1]) { c.save(); c.translate(X + m * l * (1 - a), y - 4); c.scale(m, 1); c.fillStyle = '#b3122a'; c.fillRect(0, 0, l, H + 8); c.fillStyle = '#7c0620'; for (let j = 1; j < 5; j++) c.fillRect(l * j / 5, 0, l * .02, H); c.fillStyle = INK; for (const v of [.14, .5, .86]) c.fillRect(0, H * v - H * .035, l, H * .07); c.fillRect(0, 0, l * .035, H + 8); c.fillStyle = '#ffd35a'; c.beginPath(); for (const v of [.14, .5, .86]) for (let j = 0; j < 5; j++) { const r = H * .016, u = l * (.1 + j * .2); c.moveTo(u + r, H * v); c.arc(u, H * v, r, 0, 7); } c.fill(); c.beginPath(); c.arc(0, H * .5, H * .15, -1.5708, 1.5708); c.fill(); c.lineWidth = H * .014; c.strokeStyle = INK; c.stroke(); c.restore(); }
    }
  ];
  // the page rips open round the panel: a ragged paper edge that grows as the hole does. k: how large the page is drawn just now
  function ripped(c, q, z, k) {
    const amp = Math.sin(Math.PI * Math.min(1, z * 1.1)) * 62 / k, out = [], g = rng(77), P = q.p, mid = [0, 1].map(n => P.reduce((m, v) => m + v[n], 0) / P.length); if (amp < .2) return;
    for (const r of [1.35, 1]) { const o = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; for (let j = 0; j < 22; j++) { const t = j / 22, x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t), l = Math.hypot(x - mid[0], y - mid[1]), e = amp * r * (.35 + g() * .8); o.push([x + (x - mid[0]) / l * e, y + (y - mid[1]) / l * e]); } }); out.push(o); }
    c.fillStyle = 'rgba(18,6,11,.75)'; c.fill(poly(out[0])); c.fillStyle = PAPER; c.fill(poly(out[1]));
  }
  // bits of the torn page, flying past
  function scraps(c, s, w, h, z) { const a = (z - .08) / .8; if (a <= 0 || a >= 1) return; const g = rng(313); for (let j = 0; j < 16; j++) { const an = g() * 6.283, d = (.12 + a * (.5 + g() * .9)) * w * .62, r = w * (.008 + g() * .022) * (.5 + a), t = g() * 6 + a * (g() - .5) * 9; c.setTransform(s, 0, 0, s, s * (w * .6 + Math.cos(an) * d + E), s * (h * .45 + Math.sin(an) * d * .7 + E)); c.rotate(t); c.beginPath(); for (let n = 0; n < 6; n++) c.lineTo(Math.cos(n * 1.047) * r * (.6 + g() * .7), Math.sin(n * 1.047) * r * (.5 + g() * .6)); c.closePath(); c.fillStyle = INK; c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.fillStyle = ['#e6ff2b', PAPER, PAPER, '#e01f2d'][j % 4]; c.fill(); } }

  // the page jolts under his foot. age: milliseconds since it landed
  const world = $('#world'); let shaking = false;
  function jolt(age) { if (age >= 420) { if (shaking) { world.style.transform = ''; shaking = false; } return; } shaking = true; const j = Math.exp(-age / 95) * Math.cos(age / 24) * Math.min(3.5, S.h * .005); world.style.transform = `translate(${j * .35}px,${j}px)`; }

  let busy = false; // while things move, keep the words as ready-made layers and draw a little faster; at rest, everything is drawn at full quality
  // P: how deep into the comic, look: how far he has turned his head
  function paint(P, still, rest) {
    if (busy !== !rest) { busy = !rest; home.classList.toggle('busy', busy); }
    const c = rest ? sharp : quick, cv = c.canvas, s = rest ? S.s : S.q, { w, h, print, doors } = S, i = Math.min(LAST, Math.floor(P + 1e-6)), z = Math.max(0, P - i), d = doors[i];
    // grow door i until its window is the screen
    const k = d ? Math.exp(z * Math.log(d.k)) : 1, t = d ? (1 - 1 / k) / (1 - 1 / d.k) : 0, M = { k, x: w / 2 - lerp(w / 2, d?.x, t) * k, y: h / 2 - lerp(h / 2, d?.y, t) * k }; if (!d) { M.x = M.y = 0; }
    const into = (M, d) => ({ k: M.k / d.k, x: M.x + M.k * (d.x - w / 2 / d.k), y: M.y + M.k * (d.y - h / 2 / d.k) }), use = M => c.setTransform(s * M.k, 0, 0, s * M.k, s * (M.x + E), s * (M.y + E)), cover = im => { const r = Math.max((w + 2 * E) / im.width, (h + 2 * E) / im.height) * 1.02, W = im.width * r, H = im.height * r, f = HEART[Object.keys(art).find(n => art[n] === im)]; return [Math.min(-E, Math.max(w + E - W, w / 2 - f * W)), (h - H) * .5, W, H]; };
    // the panel that holds page n + 1; its picture slides from sitting in the panel to filling the screen
    // deep: how many panels inside it are drawn too. The page it leads to is always complete; only the third one, a few pixels wide, fades in
    const door = (M, n, o, deep) => {
      const q = doors[n]; if (!q) return; use(M); const C = cover(q.im), B = [(C[0] - M.x) / M.k, (C[1] - M.y) / M.k, C[2] / M.k, C[3] / M.k], N = into(M, q);
      const fx = !still && n === i && deep === 2 && z > .02 && z < .98; if (fx && n === 2) ripped(c, q, z, M.k);
      if (q.edge) { c.fillStyle = INK; c.fill(q.edge); } c.save(); c.clip(q.clip); c.drawImage(q.im, ...q.at.map((v, j) => lerp(v, B[j], o)));
      if (deep) { const a = c.globalAlpha; if (deep === 1) c.globalAlpha = a * Math.min(1, z * 3); if (deep > 1 || z > .01) door(N, n + 1, 0, deep - 1); c.globalAlpha = a; use(M); }
      if (fx) CROSS[n]?.(c, q, z); c.restore(); c.fillStyle = PAPER; c.fill(q.frame, 'evenodd');
    };
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = INK; c.fillRect(0, 0, cv.width, cv.height); c.imageSmoothingQuality = busy ? 'low' : 'high'; const o = step(.08, .97, z);
    if (!i) {
      use(M); c.drawImage(print, -E, -E, w + 2 * E, h + 2 * E); if (z > .001) { c.globalAlpha = step(0, .1, z); door(M, 0, o, 2); c.globalAlpha = 1; } else { c.save(); c.clip(d.clip); door(into(M, d), 1, 0, 0); c.restore(); }
    } else { const im = doors[i - 1].im; use(M); c.drawImage(im, ...cover(im)); door(M, i, o, 2); }
    if (i === 2 && !still) scraps(c, s, w, h, z); const rush = Math.sin(Math.PI * z) * (i === 1 ? 1 : .55); if (rush > .25 && !still) { c.setTransform(1, 0, 0, 1, 0, 0); const f = rng(1 + Math.floor(z * 14) * 97 + i * 11); for (let j = 0; j < 9; j++) { c.fillStyle = RUSH[i][j % 3]; c.globalAlpha = .75 * rush; c.fillRect(f() * w * .8 * s, f() * h * s, w * (.12 + f() * .4) * s, (1.5 + f() * f() * 9) * s); } c.globalAlpha = 1; }

    figure(P, look);
    const deep = lerp(i ? PAGES[i - 1].pool : .25, PAGES[i]?.pool ?? 0, z); // a pool of ink behind him where the world is busy
    if (rest) pool.style.opacity = deep; else { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(paper, 0, 0, cv.width, cv.height); c.globalAlpha = deep; c.drawImage(S.dark, 0, 0, cv.width, cv.height); c.globalAlpha = 1; }
    where = { i, z, C: i ? cover(doors[i - 1].im) : null };
    const windy = i === LAST || z < .15; air.style.visibility = windy ? 'visible' : 'hidden'; if (windy) air.style.opacity = 1 - z / .15;

    // the words ride on their pages
    const ride = (el, M, a) => { const on = a > .01; el.style.visibility = on ? 'visible' : 'hidden'; if (on) { el.style.opacity = a; el.style.transform = `translate(${M.x}px,${M.y}px) scale(${M.k})`; } };
    ride($('#pages'), M, i ? 0 : 1 - step(.12, .4, z)); sheets.forEach((el, j) => { j++; ride(el, j === i ? M : j === i + 1 ? into(M, d) : M, j === i ? 1 - step(.12, .42, z) : j === i + 1 ? step(.06, .34, z) : 0); });
    const on = z > .8 ? i + 1 : z < .25 ? i : -1; if (on !== paint.on) { paint.on = on; if (on >= 0) home.dataset.world = on; sheets.forEach((e, j) => e.classList.toggle('on', j + 1 === on)); $('#pages').classList.toggle('on', !on); }
  }

  // the light of each world falls on the side of him that faces it: one wash of colour, only where he is
  const LIGHT = [[255, 120, 50, .5], [255, 206, 120, .5], [214, 80, 255, .5], [222, 255, 50, .34], [255, 176, 20, .5]], both = canvas(CROP[2], CROP[3]), bc2 = both.getContext('2d'); // last number: how strong
  function light(P, from, to) {
    const i = Math.min(LAST, Math.floor(P)), t = P - i, b = LIGHT[Math.min(LAST, i + 1)], col = LIGHT[i].map((v, n) => n < 3 ? Math.round(lerp(v, b[n], t)) : lerp(v, b[n], t)), rgb = col.slice(0, 3).join(), g = hc.createLinearGradient(from, 0, to, 0);
    g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${col[3]})`); hc.globalCompositeOperation = 'source-atop'; hc.fillStyle = g; hc.fillRect(from, 0, him.width - from, him.height); hc.globalCompositeOperation = 'source-over';
  }

  // him, over the words as well: same ink, same paper, always on the bottom edge
  function figure(P, look) {
    const { w, h, s, small, man } = S, F = (P / 2 % 1) * FRAMES, n = Math.floor(F + 1e-4) % FRAMES, e = Math.max(0, F - n) % 1, low = lerp(GROUND[n], GROUND[(n + 1) % FRAMES], e), f = man.f, head = look > 0 && turn[Math.min(LOOK - 1, Math.round(look * (LOOK - 1)))];
    let m = n, back = 0; while (!walk[m] && back++ < FRAMES) m = (m + FRAMES - 1) % FRAMES; const im = walk[m]; if (!im) return;
    const X = (man.x * w * lerp(1, small ? .86 : .9, step(0, 1, P)) - HIP * f + CROP[0] * f) * s, Y = (h * 1.004 - (m === n ? low : GROUND[m]) * f + CROP[1] * f) * s, W = CROP[2] * f * s, H = CROP[3] * f * s;
    if (pose != null && Math.abs(P - Math.round(P)) > .004) { pose = null; playing++; } widen(small, pose != null); // he walked on: the sword is away
    if (pose != null) { const [l, t, bw, bh] = BOX[pose], g = f * s; hc.clearRect(0, 0, him.width, him.height); hc.imageSmoothingQuality = 'high'; hc.drawImage(blade[pose], X + (l - CROP[0]) * g, Y + (t - CROP[1]) * g, bw * g, bh * g); light(P, X + 560 * g, X + 960 * g); return; }
    hc.clearRect(0, 0, him.width, him.height); hc.imageSmoothingQuality = busy ? 'low' : 'high';
    let on = im; if (head) { const q = NECK / CROP[3], [, , bw, bh] = CROP; bc2.clearRect(0, 0, bw, bh); bc2.drawImage(head, 0, 0, bw, bh * q); bc2.drawImage(im, 0, im.height * q, im.width, im.height * (1 - q), 0, bh * q, bw, bh * (1 - q)); on = both; }
    hc.drawImage(on, X, Y, W, H); light(P, X + W * .5, X + W * .88);
  }
  // his foot lands: one shout, printed over everything, just past his toes
  function shout(P) {
    const { w, small, man } = S, far = Math.round(P) % 2, x = man.x * w * (P > .5 ? (small ? .86 : .9) : 1) + (far ? 470 : 285) * man.f; boom.style.left = Math.min(x + 6, w - boom.offsetWidth - 4) + 'px'; boom.classList.remove('pop'); void boom.offsetWidth; boom.classList.add('pop');
  }

  /* ---------- small things that never stop moving, drawn at a comic's choppy pace ---------- */
  let where = { i: 0, z: 0 };
  // scraps, petals and embers on the wind: n of them, colours, speed across and down
  const drift = (c, t, w, h, n, cols, vx, vy, big = 5) => { for (let j = 0; j < n; j++) { const g = rng(j * 104729 + 3), a = g(), b = g(), sp = .02 + g() * .035, x = ((a * 1.2 + t * sp * vx) % 1.2 + 1.2) % 1.2 * w - w * .1, y = ((b + t * sp * vy) % 1 + 1) % 1 * (h + 40) - 20, r = big * (.5 + g()); c.save(); c.translate(x + Math.sin(t * .9 + j) * 14, y); c.rotate(t * (.4 + a) + j); c.scale(1, .3 + .6 * Math.abs(Math.sin(t * 1.1 + j))); c.fillStyle = cols[j % cols.length]; c.beginPath(); c.ellipse(0, 0, r, r * .55, 0, 0, 7); c.fill(); c.restore(); } };
  // marker lines that never sit still, redrawn a few times a second
  const scrawl = (c, t, X, Y, k, lines, col, lw) => { const g = rng(5 + Math.floor(t * 7)), J = () => (g() - .5) * 8; c.strokeStyle = col; c.lineWidth = lw * k; c.lineCap = 'round'; c.beginPath(); for (const [x, y, x2, y2] of lines) { c.moveTo(X(x + J()), Y(y + J())); c.lineTo(X(x2 + J()), Y(y2 + J())); } c.stroke(); };
  // each world keeps breathing. X, Y: a spot in the picture (1600 x 760) on the screen
  const ALIVE = [
    (c, t, w, h) => { const d = S.all.find(q => q.name === 'dawn'); c.save(); c.clip(d.clip); drift(c, t, w * .5, h, 24, ['#ffdf9a', '#ff9aa8', '#e6ff2b'], -1, 1); c.restore(); },
    (c, t, w, h, X, Y, k) => { drift(c, t, w, h, 22, [PAPER, '#ff1f3d', INK, '#ff5a4a'], -1.4, .7, 6); scrawl(c, t, X, Y, k, Array.from({ length: 6 }, (_, i) => [470 + i * 22, 60, 458 + i * 22, 128]), '#ff1f3d', 5); },
    (c, t, w, h, X, Y, k) => { drift(c, t, w, h, 26, ['#ffd35a', '#c46bff', '#ff2fa8'], .8, -1.5, 3.6); scrawl(c, t, X, Y, k, [[1268, 560, 1420, 480], [1262, 580, 1414, 500]], '#ff2fa8', 7);
      for (const [x, y, W, H, j] of [[300, 250, 84, 242, 1], [1290, 190, 86, 247, 2], [596, 420, 60, 121, 3]]) { const n = Math.floor(t * 12), q = rng(j * 999 + Math.floor(n / 30))(); if (n % 30 < 7 && q < .6 && (n * j) % 3 < 2) { c.fillStyle = 'rgba(18,4,20,.72)'; c.fillRect(X(x), Y(y), W * k, H * k); } } },
    (c, t, w, h, X, Y, k) => { const g = rng(5 + Math.floor(t * 7)), J = () => (g() - .5) * 9, pen = (P, col, lw) => { c.strokeStyle = col; c.lineWidth = lw * k; c.lineCap = c.lineJoin = 'round'; c.beginPath(); P.forEach(([x, y], j) => { const a = X(x + J()), b = Y(y + J()); j ? c.lineTo(a, b) : c.moveTo(a, b); }); c.stroke(); };
      pen([[745, 82], [770, 14], [812, 66], [858, 4], [894, 60], [946, 12], [962, 80], [745, 82]], '#e6ff2b', 7); pen([[1386, 326], [1584, 504]], '#e6ff2b', 9); pen([[1584, 316], [1396, 514]], '#e6ff2b', 9); pen(Array.from({ length: 27 }, (_, j) => [900 + Math.cos(j / 24 * 6.283) * 268, 290 + Math.sin(j / 24 * 6.283) * 207]), '#ff1f3d', 5); pen([[60, 330], [390, 270]], '#ff1f3d', 7);
      for (let j = 0; j < 60; j++) { c.fillStyle = g() < .5 ? '#fbf1e0' : INK; c.globalAlpha = .7; c.fillRect(g() * w, g() * h, 1 + g() * 3, 1 + g() * 3); } c.globalAlpha = 1; },
    (c, t, w, h, X, Y, k) => { drift(c, t, w, h, 34, ['#fffbe6', '#ffd35a', '#e01f2d', '#fff0b8'], .7, -1.6, 4.4); scrawl(c, t, X, Y, k, [[60, 196, 300, 142], [74, 214, 290, 164]], '#ff1f3d', 7); }
  ];
  let beat = 0, wiped = false;
  function breathe() {
    clearTimeout(beat); const { i, z, C } = where, { w, h } = S, t = moving ? performance.now() / 1000 : 4;
    if (z < .15) { ac.clearRect(0, 0, w, h); wiped = false; const k = C ? C[2] / 1600 : 1; ac.save(); const q = i && S.doors[i]; if (q) { const out = new Path2D(); out.rect(0, 0, w, h); out.addPath(q.edge); ac.clip(out, 'evenodd'); } ALIVE[i](ac, t, w, h, x => C[0] + x * k, y => C[1] + y * k, k); ac.restore(); }
    else if (!wiped) { ac.clearRect(0, 0, w, h); wiped = true; }
    if (moving) beat = setTimeout(breathe, document.hidden ? 600 : 33);
  }

  /* ---------- scroll, clicks, and the motion switch ---------- */
  let at = 0, jump, run = 0, last = 0, touched = 0, held = false, dir = 1, seen = 0, land = -1e9, flying = false, look = 0, calm = false, moving = localStorage.getItem('motion'); moving = moving ? moving === 'on' : !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const want = () => depth(Math.min(scrollY / S.h, END)), scrollFor = i => scrollTo({ top: Math.ceil(stop(i) * S.h), behavior: 'instant' }), page = () => Math.round(jump ? jump.to : at), glide = u => .35 * u + .65 * u * u * (3 - 2 * u);
  // one move of the camera, start to finish, always in the same time however the reader scrolls
  // v: the speed he already has (steps per millisecond), carried into the move so nothing stops or jerks in between
  const STEP = 1500; // milliseconds for one step: he is in no hurry
  const travel = (to, ms, v) => { aim = null; nudged = false; jump = { from: at, to, ms, v }; scrollFor(to); wake(); };
  const finish = to => { const d = Math.abs(to - at), v = vel; let ms = 350 + 1000 * d; if (v * (to - at) > 0) ms = Math.min(ms, 2.4 * d / Math.abs(v)); travel(to, Math.max(220, ms), v); };
  const along = (j, u) => { const d = j.to - j.from; if (j.v == null) return lerp(j.from, j.to, glide(u)); const m = Math.min(3, Math.max(0, d ? j.v * j.ms / d : 0)); return j.from + d * (m * u * (1 - u) * (1 - u) + u * u * (3 - 2 * u) + .35 * u * u * (u - 1)); };
  // follow the hand: quick, but never with a jerk
  const follow = (goal, dt) => { const w = .022, x = at - goal, q = (vel + w * x) * dt, e = Math.exp(-w * dt); at = goal + (x + q) * e; vel = (vel - w * q) * e; if (Math.abs(at - goal) < .0006 && Math.abs(vel) < .00002) { at = goal; vel = 0; } return at !== goal; };
  function tick(now) {
    run = 0; const dt = now - last > 100 ? 8 : Math.max(1, now - last); last = now; let again = false;
    if (!moving) { at = Math.round(want()); look = at === LAST ? 1 : 0; paint(at, true, true); breathe(); $('#cue').style.opacity = at ? 0 : 1; return; }
    if (holding) { calm = true; paint(at, false, true); $('#cue').style.opacity = at ? 0 : 1; return; } // the walk is not in yet: the step starts the moment it is
    if (jump) { const u = Math.min(1, (now - (jump.t0 ??= now)) / jump.ms); const was = at; at = along(jump, u); vel = (at - was) / dt; if (u === 1) { at = jump.to; jump = null; vel = 0; stood = now; if (touching && !held) { lock = Math.round(at); touching = false; } } again = true; }
    else { // the wheel, a finger or the scrollbar drags him along; let go, and he finishes the step, or steps back if he had hardly started
      const d = aim ?? (touching ? Math.min(base + 1, Math.max(base - 1, want())) : want()), idle = now - touched; if (follow(d, dt)) again = true; else if (touching && !held && at !== base && at === Math.round(at)) { lock = at; touching = nudged = false; stood = now; } // a fling brought him all the way: he stands here too
      if (aim != null) { // half way, or let go a good part of the way: he finishes the step. Hardly started: he steps back
        const p = d - from, far = Math.abs(p); again = true; if (far >= .5 || far >= .1 && idle > 90) { spent = true; finish(from + Math.sign(p)); } else if (idle > 220) { if (far) finish(from); else aim = null; }
      } else { const f = d % 1; if (f > .0005 && f < .9995) { again = true; if (!held && idle > 120) finish(dir > 0 ? (scrollY - stop(Math.floor(d)) * S.h > 40 ? Math.ceil(d) : Math.floor(d)) : (stop(Math.ceil(d)) * S.h - scrollY > 40 ? Math.floor(d) : Math.ceil(d))); }
        else if (nudged) { again = true; if (!held && idle > 120) { nudged = false; const off = scrollY - stop(Math.round(d)) * S.h, to = Math.round(d) + Math.sign(off); if (Math.abs(off) > 40 && to >= 0 && to <= LAST) finish(to); } } } // a short swipe that has not reached the next step yet still counts
    }
    const near = !jump && Math.abs(at - Math.round(at)) < .004; if (!near) flying = true; else if (flying) { flying = false; land = now; shout(at); const p = Math.round(at); need(p); if (location.hash !== (p ? '#' + slug(p) : '')) history.replaceState(null, '', p ? '#' + slug(p) : location.pathname); }
    const landed = near && at === Math.round(at), age = landed ? now - land : 1e9; jolt(age); if (age < 420 || near && !landed) again = true;
    const goal = at > LAST - .001 && now - land > 300 ? 1 : 0, before = look; if (at > LAST - .001) again = again || facing && look < 1; look = goal && facing ? Math.min(1, look + dt / 950) : Math.max(0, look - dt / 160); if (look !== before) again = true;
    if (!landed) { calm = false; paint(at, false, false); $('#cue').style.opacity = Math.max(0, 1 - at * 5); } else if (!calm) { calm = true; paint(at, false, true); $('#cue').style.opacity = Math.max(0, 1 - at * 5); } else figure(at, look); // only he moves: leave the page alone
    if (again) wake();
  }
  const wake = () => { if (!run) run = requestAnimationFrame(tick); };
  function go(i, now) {
    i = Math.min(LAST, Math.max(0, i)); need(i); const n = Math.abs(i - at); if (moving && !now && n && (i > at || n < 1.5)) travel(i, STEP * Math.pow(n, .7)); else { jump = aim = null; vel = 0; at = i; flying = false; calm = false; if (i < LAST) look = 0; scrollFor(i); wake(); } // a long way back just turns the page
    history.replaceState(null, '', i ? '#' + slug(i) : location.pathname); if (i) { const read = () => { if (jump) setTimeout(read, 80); else if (page() === i) sheets[i - 1].querySelector('h2').focus({ preventScroll: true }); }; setTimeout(read, jump ? jump.ms + 60 : 60); }
  }
  const swordOut = () => document.body.classList.contains('drawing'), cutting = () => swordOut() || document.body.classList.contains('cutting'); // drawing: his sword is out, the page is about to open
  // wheel and trackpad: one push, one step. What is left of a trackpad's glide is ignored.
  let when = 0, peak = 0, low = 0, spent = false, aim = null, from = 0, vel = 0, stood = -1e9, base = 0, nudged = false, lock = null, touching = false, still = 0; // still: when the page last scrolled by itself.
  // stood: when he last finished a step. lock: a finger's fling may not carry him past this page
  addEventListener('wheel', e => {
    if (cutting() && !e.ctrlKey) return e.preventDefault();
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault();
    const d = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? S.h : 1), a = Math.abs(d), gap = e.timeStamp - when, going = jump || performance.now() - stood < 180, click = a >= 50 && (a % 100 === 0 || e.wheelDeltaY % 120 === 0), fresh = gap > (spent ? 260 : 160) || low < peak * .5 && a > low * 2 + 10; when = e.timeStamp; if (fresh) peak = low = a; else { if (a > peak) peak = low = a; low = Math.min(low, a); } // fresh: a new push, not the dying glide of the last one
    if (!moving) { if (fresh) { const to = page() + Math.sign(d); if (to >= 0 && to <= LAST) go(to); } return; }
    // the page follows the scroll: about 700 pixels on a trackpad for one step, one click of a mouse wheel starts one
    // while he is in a step nothing is saved up: he finishes it and stands, and only a new push (after a short pause) starts the next. A push the other way turns him round
    if (going) { spent = true; if (jump && fresh && d * (jump.to - at) < 0) finish(d > 0 ? Math.ceil(at) : Math.floor(at)); return; }
    if (fresh) spent = false; else if (spent) return; const by = click ? Math.sign(d) * .3 : d / 700;
    need(page() + Math.sign(d)); if (click && aim == null && at === Math.round(at)) { const to = at + Math.sign(d); if (to >= 0 && to <= LAST) travel(to, STEP); return; }
    if (aim == null) { aim = at; from = Math.round(at); } aim = Math.min(LAST, Math.max(0, from - 1, Math.min(from + 1, aim + by))); dir = Math.sign(d); touched = performance.now(); wake();
  }, { passive: false });
  addEventListener('keydown', e => {
    if (swordOut()) { if (/^(Arrow|Page|Home|End| )/.test(e.key)) e.preventDefault(); return; }
    if (cutting() || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key, on = document.activeElement?.matches('a, button'), by = k === 'ArrowDown' || k === 'PageDown' || k === ' ' && !on && !e.shiftKey ? 1 : k === 'ArrowUp' || k === 'PageUp' || k === ' ' && !on ? -1 : 0;
    if (by) { e.preventDefault(); if (!jump && !e.repeat) go(page() + by); } else if (k === 'Home' || k === 'End') { e.preventDefault(); go(k === 'End' ? LAST : 0); }
  });
  // depth: the page leans away from the pointer, he leans towards it, the petals in front move most
  let lx = 0, ly = 0, gx = 0, gy = 0, leaning = 0; const root = document.documentElement.style;
  const lean = () => { leaning = 0; if (cutting()) return; lx += (gx - lx) * .09; ly += (gy - ly) * .09; if (Math.abs(gx - lx) + Math.abs(gy - ly) < .004) { lx = gx; ly = gy; } root.setProperty('--mx', lx.toFixed(4)); root.setProperty('--my', ly.toFixed(4)); if (lx !== gx || ly !== gy) leaning = requestAnimationFrame(lean); };
  const leanTo = (x, y) => { gx = x; gy = y; if (!leaning) leaning = requestAnimationFrame(lean); };
  addEventListener('pointermove', e => { if (moving && e.pointerType === 'mouse' && S) leanTo(e.clientX / S.w * 2 - 1, e.clientY / S.h * 2 - 1); }, { passive: true }); document.addEventListener('pointerleave', () => leanTo(0, 0));
  const sw = $('#motion'), label = () => { sw.setAttribute('aria-pressed', moving); sw.textContent = 'Motion ' + (moving ? 'on' : 'off'); document.body.classList.toggle('moving', moving); $('#cue').textContent = moving ? 'Scroll to take a step' : 'Scroll to read'; };
  sw.onclick = () => { moving = !moving; localStorage.setItem('motion', moving ? 'on' : 'off'); if (!moving) leanTo(0, 0); jump = null; at = Math.round(want()); flying = false; calm = false; label(); need(at, true); wake(); breathe(); };
  sheets.forEach((el, i) => el.addEventListener('focusin', () => { if (!jump && Math.round(at) !== i + 1) go(i + 1); }));

  /* ---------- load, then start ---------- */
  const load = src => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = src; }), names = WIDE.map(v => v[0]);
  // the drawings come finished (outline, light and shadow are in the files); each is decoded once, off to the side, and then only stamped
  // opened straight from a folder, the browser forbids fetch: load them as plain pictures instead
  const ready = async (list, n, file) => { const src = 'art/him/' + file + '.webp'; if (location.protocol === 'file:') { list[n] = await createImageBitmap(await load(src)); return; } const q = await fetch(src); if (q.ok) list[n] = await createImageBitmap(await q.blob()); }, drawing = n => ready(walk, n, n % HALF ? 'm' + n : n);
  // Only what he is about to do is loaded. A group is a list of drawings, fetched four at a time, once, and never while he is on the move.
  const groups = {}, group = (name, jobs) => groups[name] ??= (async () => { await Promise.all([0, 1, 2, 3].map(async q => { for (let j = q; j < jobs.length; j += 4) { while (!holding && (jump || aim != null || pose != null)) await new Promise(r => setTimeout(r, 60)); await jobs[j]().catch(() => {}); } })); calm = false; wake(); })();
  // the walk is two steps of 48 drawings. rough: enough of one step to walk it. fine: the drawings in between (phones do with every second one)
  const some = (half, pick) => Array.from({ length: HALF - 1 }, (_, i) => i + 1).filter(pick).map(i => () => drawing(half * HALF + i)), rough = half => group('rough' + half, some(half, i => i % (S.small ? 4 : 3) === 0)), fine = half => group('fine' + half, some(half, i => S.small ? i % 4 === 2 : i % 3));
  let holding = false, facing = false; // facing: he can turn his head
  // he is on, or on his way to, page p: get the step out of it, the step back, then the slash. wait: hold him still until he can take that step
  async function need(p, wait) {
    p = Math.min(LAST, Math.max(0, p)); if (p >= LAST - (moving ? 1 : 0) && !groups.turn) group('turn', (moving ? Array.from({ length: LOOK }, (_, n) => n) : [LOOK - 1]).map(n => () => ready(turn, n, 'l' + n))).then(() => { facing = true; if (!moving) delete groups.turn; wake(); });
    if (!moving) return; const next = p % 2;
    if (wait && !groups['rough' + next]) { holding = true; const free = () => { if (holding) { holding = false; touched = performance.now(); calm = false; wake(); } }; setTimeout(free, 5000); await rough(next); free(); }
    await rough(next); await rough(1 - next); await fine(next); if (p) { await group('blade', BOX.map((_, n) => () => ready(blade, n, 's' + n))); await fine(1 - next); }
  }
  COMIC.moving = () => moving;
  COMIC.still = () => { if (busy) { calm = true; paint(Math.round(at), false, true); } }; // the sharp page, now: the cut is a copy of it
  // the slash: [drawing, milliseconds]. Hand out of the pocket, grip, draw, wind up, hold, cut (14 to 19), settle.
  // swing() runs as the blade starts to fall, split() as it reaches the bottom, both off the same clock as the drawings.
  // The last drawing stays until sheathe() puts the sword away. Only when the drawings are in and he is standing still.
  const span = (a, b, ms) => Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => [a + Math.sign(b - a) * i, ms]);
  const CUT_ON = [...span(0, 3, 32), [4, 60], ...span(5, 12, 30), [13, 110], ...span(14, 19, 26), [20, 34], [21, 40], [22, 0]], CUT_OFF = [[22, 60], ...span(23, 25, 34), ...span(8, 5, 30), [4, 60], ...span(3, 0, 32)];
  const play = (list, cues, then) => {
    const id = ++playing; let t0, shown = -1; const frame = now => {
      if (id !== playing) return; t0 ??= now; let t = now - t0, k = 0; while (k < list.length - 1 && t >= list[k][1]) t -= list[k++][1];
      if (k !== shown) { shown = k; pose = list[k][0]; figure(at, look); for (const c of cues) if (c.at <= k && !c.done) { c.done = true; c.run(); } COMIC.drawn?.(); }
      if (k < list.length - 1 || t < list[k][1]) requestAnimationFrame(frame); else then?.();
    }; requestAnimationFrame(frame);
  };
  COMIC.slash = (swing, split) => { if (!moving || BOX.some((_, n) => !blade[n]) || jump || Math.abs(at - Math.round(at)) > .004) return false; play(CUT_ON, [{ at: 14, run: swing }, { at: 19, run: split }]); return true; };
  COMIC.pose = n => { pose = n; figure(at, look); }; // to look at one drawing of the slash
  COMIC.sheathe = () => { if (pose != null) play(CUT_OFF, [], () => { pose = null; figure(at, look); }); };
  const type = document.fonts ? Promise.race([document.fonts.load('100px "Dela Gothic One"', 'ゴドン').catch(() => {}), new Promise(r => setTimeout(r, 3000))]) : 0;
  Promise.all([type, ...names.map(n => load(`art/panel-${n}.webp`))]).then(async ([, ...pics]) => {
    const most = Math.min(2400, Math.round(Math.max(1100, screen.width, screen.height * 1.4) * Math.min(1.5, devicePixelRatio || 1) * 1.1)); await Promise.all(names.map(async (n, i) => art[n] = await createImageBitmap(pics[i], { resizeWidth: most, resizeQuality: 'high' }))); setup(); await Promise.all([drawing(0), drawing(HALF)].map(q => q.catch(() => {}))); label(); if (moving) need(PAGES.findIndex((p, i) => '#' + slug(i + 1) === location.hash) + 1, true); const i = PAGES.findIndex((p, i) => '#' + slug(i + 1) === location.hash) + 1; if (i) go(i, true); else { at = Math.round(want()); wake(); } breathe();
    addEventListener('scroll', () => { const y = scrollY; if (cutting()) { if (y !== seen) scrollTo({ top: seen, behavior: 'instant' }); return; }
      const now = performance.now(), rested = now - still > 300; still = now; if (rested && !held && !jump) { lock = null; if (now - touched > 600) touching = false; } // the fling is over: the scrollbar is free again
      if (lock != null && !held && !jump) { if (Math.abs(y - stop(lock) * S.h) > 1.5) scrollFor(lock); seen = scrollY; return; } if (!jump && y !== seen) { dir = y > seen ? 1 : -1; nudged = moving; touched = performance.now(); wake(); } seen = y; }, { passive: true });
    addEventListener('touchstart', () => { if (!cutting()) { if (!jump) base = Math.round(at); held = touching = true; lock = null; jump = null; } }, { passive: true }); for (const e of ['touchend', 'touchcancel']) addEventListener(e, () => { held = false; touched = performance.now() - 90; wake(); }, { passive: true });
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (S.w === home.clientWidth && S.h === home.clientHeight) return; const p = page(); setup(); jump = null; at = p; scrollFor(p); wake(); }, 120); });
    // if the browser drops its picture memory (it may, on a busy computer), draw everything again
    const redraw = () => { clearTimeout(t); t = setTimeout(() => { setup(); wake(); breathe(); }, 60); }; for (const k of [cv, quick.canvas, him, air, paper, boom]) k.addEventListener('contextrestored', redraw);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { calm = false; wake(); breathe(); } }); addEventListener('pageshow', e => { if (e.persisted) redraw(); });
  });
})();
