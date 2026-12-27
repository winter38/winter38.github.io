// Draws the cards from projects.json. English first; the visitor's choice of language is remembered.
const TEXT = {
  en: { title: 'Projects', game: 'Play', site: 'Open', fail: 'The list did not load. Reload the page.' },
  ru: { title: 'Проекты', game: 'Играть', site: 'Открыть', fail: 'Список не загрузился. Обнови страницу.' },
};
const KEY = 'projects.lang', list = document.getElementById('list');
let lang = 'en', projects = null;
try { if (localStorage.getItem(KEY) in TEXT) lang = localStorage.getItem(KEY); } catch { /* storage is off: English */ }

const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

function card(p, i) {
  const a = make('a', 'card'), cover = make('div', 'cover'), img = make('img'), info = make('div', 'info');
  a.href = p.url; img.src = p.cover; img.alt = ''; img.width = 1600; img.height = 900; if (i > 1) img.loading = 'lazy';
  info.append(make('h2', '', p.title), make('p', '', p.text[lang]));
  if (p.note) info.append(make('p', 'note', p.note[lang]));
  info.append(make('span', 'go', TEXT[lang][p.kind])); cover.append(img); a.append(cover, info);
  return a;
}
function draw() {
  document.documentElement.lang = lang; document.title = `${TEXT[lang].title} · winter38`;
  document.querySelector('[data-t=title]').textContent = TEXT[lang].title;
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  if (projects) list.replaceChildren(...(projects.length ? projects.map(card) : [make('p', 'msg', TEXT[lang].fail)]));
}
for (const b of document.querySelectorAll('[data-lang]')) b.onclick = () => { lang = b.dataset.lang; try { localStorage.setItem(KEY, lang); } catch { /* not remembered */ } draw(); };
draw();
try { const r = await fetch('projects.json'); if (!r.ok) throw new Error(String(r.status)); projects = await r.json(); } catch { projects = []; }
draw();
