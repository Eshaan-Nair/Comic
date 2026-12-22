/* The blade. Opening a project cuts the whole page along one stroke; the two halves slide apart and the work is behind them. */
(() => {
  const D = window.CONTENT, box = document.getElementById('cut'), halves = [...box.querySelectorAll('.half')], body = box.querySelector('.behind'), line = box.querySelector('.stroke'), moves = () => COMIC.moving?.();
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  let from, busy = false, hims = [];
  // each half is a still copy of the page he is on, words and all. The samurai in it stays live, so he can finish his swing
  function snap() {
    const $ = id => document.getElementById(id), wall = $('wall'), him = $('him'), sheet = document.querySelector('.sheet.on'); hims = [];
    for (const h of halves) {
      const page = document.createElement('canvas'), man = document.createElement('canvas'), c = page.getContext('2d'), words = sheet.cloneNode(true); page.width = wall.width; page.height = wall.height; page.className = 'wide'; man.className = 'man'; man.width = him.width; man.height = him.height; man.style.width = him.style.width;
      c.drawImage(wall, 0, 0); const e = 10 * page.width / (innerWidth + 20); c.drawImage($('air'), e, e, page.width - 2 * e, page.height - 2 * e); c.drawImage($('paper'), 0, 0, page.width, page.height); // the page runs 10 pixels past the screen man.getContext('2d').drawImage(him, 0, 0); hims.push(man); words.querySelectorAll('.page').forEach(e => e.remove());
      h.replaceChildren(page, $('pool').cloneNode(), words, man, $('tools').cloneNode(true));
    }
  }
  COMIC.drawn = () => { if (box.open && !box.classList.contains('ready')) { const a = document.getElementById('him'); for (const b of hims) { b.width = a.width; b.style.width = a.style.width; b.getContext('2d').drawImage(a, 0, 0); } } };
  function fill(w) {
    const pic = el('i'), text = el('div', 'box'), kind = el('b', '', w.kind), close = el('button', 'close', 'Close'); pic.style.backgroundImage = `url(art/panel-${w.art}.webp)`; close.type = 'button'; close.onclick = shut;
    const h = el('h3', '', w.title); h.id = 'cut-title'; text.append(h, kind, el('p', '', w.text), el('small', '', w.tools)); if (w.note) text.append(el('p', 'margin', w.note)); if (w.link && w.link !== '#') { const a = el('a', 'visit', 'See it live'); a.href = w.link; text.append(a); }
    body.replaceChildren(pic, text, close);
  }
  // ready: everything is laid out, unseen, before he moves, so that nothing has to be built in the middle of the swing
  function lay() { box.className = moves() ? 'ready' : 'ready still'; document.body.classList.add('cutting'); box.showModal(); }
  // swing: the white line follows the blade over the page. split: the blade is through, and the page comes apart
  function swing() { if (moves()) box.classList.add('strike'); }
  function split() { box.classList.remove('ready'); COMIC.drawn(); line.getBoundingClientRect(); box.classList.add('open'); body.querySelector('.close').focus({ preventScroll: true }); document.body.classList.remove('drawing'); busy = false; }
  function ask(w, b) {
    if (busy || box.open) return; busy = true; from = b; b.blur(); COMIC.still?.(); snap(); fill(w); document.body.classList.add('drawing'); lay();
    let a = 0, z = 0; const one = () => { if (!a++) swing(); }, two = () => { one(); if (!z++) split(); };
    if (COMIC.slash?.(one, two)) setTimeout(two, 2000); else if (moves()) { one(); setTimeout(two, 130); } else two(); // no drawings yet: the page just splits
  }
  function shut() {
    if (busy || !box.open || box.classList.contains('closing')) return; box.classList.remove('open', 'strike'); box.classList.add('closing');
    setTimeout(() => { box.close(); box.className = ''; halves.forEach(h => h.replaceChildren()); hims = []; document.body.classList.remove('cutting'); from?.focus({ preventScroll: true }); COMIC.sheathe?.(); }, moves() ? 330 : 0);
  }
  box.addEventListener('cancel', e => { e.preventDefault(); shut(); }); box.addEventListener('click', e => { if (e.target === box) shut(); });
  document.querySelectorAll('.card').forEach((b, i) => b.onclick = () => ask(D.work[i], b));
})();
