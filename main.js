// Draws the cards and the details window from projects.json. English first; the choice of language is remembered.
const TEXT = {
  en: { title: 'Projects', game: 'Play', site: 'Open', more: 'Details', close: 'Close', prev: 'Previous', next: 'Next', clip: 'Video', pic: 'Picture', data: 'What we collect', fail: 'The list did not load. Reload the page.' },
  ru: { title: 'Проекты', game: 'Играть', site: 'Открыть', more: 'Подробнее', close: 'Закрыть', prev: 'Назад', next: 'Дальше', clip: 'Видео', pic: 'Картинка', data: 'Что мы собираем', fail: 'Список не загрузился. Обнови страницу.' },
};
const ICON = { info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5.5M12 7.4v.1"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', prev: '<path d="M14.5 5.5L8 12l6.5 6.5"/>', next: '<path d="M9.5 5.5L16 12l-6.5 6.5"/>' };
const KEY = 'projects.lang', grid = document.getElementById('grid'), glow = document.getElementById('glow'), more = document.getElementById('more');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(hover: none)').matches;
let lang = 'en', projects = null, shown = null, slide = 0;
try { if (localStorage.getItem(KEY) in TEXT) lang = localStorage.getItem(KEY); } catch { /* storage is off: English */ }

const make = (tag, cls, ...inside) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...inside); return e; };
/** Statistics live in stats.js. The queue works before that file arrives and also when it is blocked. */
const stat = (...a) => (window.siteStats ??= []).push(a);
const picture = (src) => { const i = make('img'); i.src = src; i.alt = ''; return i; };
const round = (icon, label, cls = '') => { const b = make('button', `round ${cls}`); b.type = 'button'; b.title = label; b.setAttribute('aria-label', label); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[icon]}</svg>`; return b; };
const clip = (p) => { const v = make('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, src: p.media + p.clip }); return v; };

// ------------------------------------------------------------------- cards

const light = (n) => [...glow.children].forEach((e, i) => e.classList.toggle('on', i === n));
// On a phone the clip starts when the card is on screen.
const eye = new IntersectionObserver((list) => list.forEach((e) => e.target.play(e.isIntersecting)), { threshold: 0.75 });
function card(p, n) {
  const t = TEXT[lang], a = make('a', '', p.title), info = round('info', t.more), art = make('div', 'art', picture(p.media + 'cover.jpg'));
  a.href = p.url; a.addEventListener('click', () => stat('event', 'project_open', { project: p.id, from: 'card' })); info.onclick = () => { location.hash = p.id; };
  const c = make('article', 'card', art, make('div', 'info', make('div', '', make('h2', '', a), make('p', '', p.line[lang])), make('span', 'go', t[p.kind])), info); c.style.setProperty('--a', p.accent);
  let v = null;
  c.play = (on) => { if (!p.clip || calm) return; if (!on || more.open) { v?.pause(); c.classList.remove('live'); return; } if (!v) { v = clip(p); v.onplaying = () => c.classList.add('live'); art.prepend(v); } v.play().catch(() => {}); };
  const on = () => { light(n); c.play(true); }, off = () => c.play(false);
  if (touch) eye.observe(c); else { c.onpointerenter = on; c.onpointerleave = off; } a.onfocus = on; a.onblur = off;
  return c;
}

// ----------------------------------------------------------------- details

function show(n) {
  const p = shown, slides = more.slides; slide = (n + slides.length) % slides.length; const s = slides[slide], view = more.querySelector('.view'); view.querySelector('img, video')?.remove();
  if (s === 'clip') { const v = clip(p); v.controls = calm; view.prepend(v); if (!calm) v.play().catch(() => {}); } else view.prepend(picture(`${p.media}${s}.jpg`));
  [...more.querySelectorAll('.thumbs button')].forEach((b, i) => { b.setAttribute('aria-pressed', String(i === slide)); if (i === slide) b.parentNode.scrollTo({ left: b.offsetLeft - b.parentNode.clientWidth / 2 + b.clientWidth / 2, behavior: calm ? 'auto' : 'smooth' }); });
}
function details(p) {
  if (shown !== p) stat('event', 'details_open', { project: p.id });
  const t = TEXT[lang], close = round('close', t.close), prev = round('prev', t.prev, 'prev'), next = round('next', t.next, 'next'), go = make('a', 'go', t[p.kind]), name = make('h2', '', p.title); shown = p; name.id = 'more-title'; go.href = p.url; go.addEventListener('click', () => stat('event', 'project_open', { project: p.id, from: 'details' })); more.style.setProperty('--a', p.accent);
  more.slides = [...(p.clip ? ['clip'] : []), ...Array.from({ length: p.pictures }, (_, i) => i + 1)];
  const thumbs = make('div', 'thumbs', ...more.slides.map((s, i) => { const b = make('button', s === 'clip' ? 'film' : '', picture(p.media + (s === 'clip' ? 'clip-s.jpg' : `${s}-s.jpg`))); b.type = 'button'; b.setAttribute('aria-label', s === 'clip' ? t.clip : `${t.pic} ${s}`); b.onclick = () => show(i); return b; }));
  close.onclick = () => more.close(); prev.onclick = () => show(slide - 1); next.onclick = () => show(slide + 1);
  const view = make('div', 'view', prev, next); let x = null; view.onpointerdown = (e) => { x = e.clientX; }; view.onpointerup = (e) => { const d = e.clientX - (x ?? e.clientX); x = null; if (Math.abs(d) > 40) show(slide - Math.sign(d)); }; view.style.touchAction = 'pan-y';
  more.replaceChildren(make('div', 'top', name, close), make('div', 'page',
    make('div', '', view, thumbs),
    make('div', 'side', make('p', '', p.line[lang]), go, make('dl', '', ...p.facts[lang].map(([k, v]) => make('div', '', make('dt', '', k), make('dd', '', v))))),
    make('div', 'story', ...p.about[lang].map((s) => make('p', '', s))), make('ul', 'points', ...p.points[lang].map((s) => make('li', '', s)))));
  show(0);
}
/** The address carries the open project, so details can be sent as a link and the Back button closes them. */
function route() {
  const p = projects?.find((q) => '#' + q.id === location.hash);
  if (p) { details(p); if (!more.open) { more.showModal(); more.scrollTop = 0; } for (const c of grid.children) c.play?.(false); } else if (more.open) more.close();
}
more.onclose = () => { more.replaceChildren(); shown = null; if (location.hash) history.replaceState(null, '', location.pathname + location.search); };
more.onclick = (e) => { if (e.target === more) { const r = more.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) more.close(); } };
more.onkeydown = (e) => { if (e.key === 'ArrowRight') show(slide + 1); else if (e.key === 'ArrowLeft') show(slide - 1); };

// ------------------------------------------------------------------- start

function draw() {
  const t = TEXT[lang]; document.documentElement.lang = lang; document.title = `${t.title} · winter38`; document.querySelector('h1').textContent = t.title; document.getElementById('data').textContent = t.data; stat('lang', lang);
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  if (!projects) return; eye.disconnect();
  glow.replaceChildren(...projects.map((p) => picture(p.media + 'cover.jpg'))); light(0); grid.replaceChildren(...(projects.length ? projects.map(card) : [make('p', '', t.fail)]));
}
for (const b of document.querySelectorAll('[data-lang]')) b.onclick = () => { lang = b.dataset.lang; try { localStorage.setItem(KEY, lang); } catch { /* not remembered */ } draw(); };
draw();
try { const r = await fetch('projects.json'); if (!r.ok) throw new Error(String(r.status)); projects = await r.json(); } catch { projects = []; }
draw(); route(); addEventListener('hashchange', route);
