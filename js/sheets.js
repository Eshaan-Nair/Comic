/* Writes the words from content.js into the four pages that the panels open into. */
{
  const D = window.CONTENT, el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
  document.querySelector('h1').textContent = D.name.join(' ');
  const sheet = (id, title, ...kids) => { const h = el('h2', '', title); h.tabIndex = -1; const s = el('section', 'sheet ' + id, h, el('p', 'story', D.story[id]), ...kids); s.setAttribute('aria-label', id); return s; };
  const link = (text, url) => { const a = el('a', 'box', text); a.href = url; return a; };
  document.getElementById('sheets').append(
    sheet('about', D.about.title, ...D.about.text.map((t, i) => el('p', 'box t' + (i + 1), t)), el('p', 'shout', D.about.shout)),
    sheet('work', D.workTitle, el('p', 'box note', D.workNote), ...D.work.map((w, i) => { const pic = el('i'); pic.style.backgroundImage = `url(art/panel-${w.art}.webp)`; const c = el('button', 'box card c' + (i + 1), pic, el('h3', '', w.title), el('b', '', w.kind), el('p', '', w.text)); c.type = 'button'; return c; })),
    sheet('skills', D.skillsTitle, ...D.skills.map((s, i) => el('div', 'box s' + (i + 1), el('span', '', String(i + 1)), el('h3', '', s.name), el('p', '', s.items)))),
    sheet('contact', D.contact.title, el('p', 'box text', D.contact.text), Object.assign(link(D.contact.email, 'mailto:' + D.contact.email), { className: 'box mail' }), ...D.contact.links.map((l, i) => Object.assign(link(l.label, l.url), { className: 'box l' + (i + 1) })))
  );
}
