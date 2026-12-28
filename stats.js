/**
 * Statistics and the cookie question for every page and game on winter38.github.io.
 *
 * Google Analytics starts by itself for now (ON below) and stops for good after "No". With ON = false it loads only after "Allow":
 * until then nothing goes to Google, events wait in memory and are dropped on "No".
 * Cloudflare Web Analytics counts every visit. It writes nothing into the browser, so it needs no question.
 * A page includes it with <script src="/stats.js" data-game="name" defer></script>. Commands go through a queue that works before this file arrives:
 *   (window.siteStats ??= []).push(['event', 'run_start', { world: 'moon' }]);
 * Commands: event(name, params), lang('en' | 'ru'), ask(true | false): may the question be on screen now, consent(true | false).
 */
(() => {
  const ID = 'G-PJTDQ35WXL', HOST = 'winter38.github.io', KEY = 'site.stats', VISITS = '901e597c61f64bdcaee1c45a3a0683fb', DAY = 86400;
  /** ASK: show the cookie question. ON: count without an answer, while the statistics are being tested. For visitors from the EU this must become ASK = true, ON = false; then privacy.html has to change too. */
  const ASK = false, ON = true;
  if (location.hostname !== HOST) return;
  const tag = document.currentScript, game = tag?.dataset.game ?? 'projects', high = tag?.dataset.place === 'top';
  const TEXT = {
    en: { text: 'May we count visits and game steps with Google Analytics? It uses cookies.', yes: 'Allow', no: 'No thanks', more: 'What we collect' },
    ru: { text: 'Можно считать посещения и шаги в игре через Google Analytics? Он использует куки.', yes: 'Разрешить', no: 'Нет, спасибо', more: 'Что мы собираем' },
  };
  let lang = tag?.dataset.lang ?? 'en', answer = null, may = tag?.dataset.ask !== 'wait', loaded = false, waiting = [], box = null;
  try { answer = localStorage.getItem(KEY); } catch { /* storage is off: ask on every visit */ }
  if (ON && answer === null) answer = 'yes';

  window.dataLayer ??= [];
  function gtag() { window.dataLayer.push(arguments); }
  function load() {
    window[`ga-disable-${ID}`] = false; if (loaded) return; loaded = true;
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    gtag('config', ID, { game, allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 390 * DAY, cookie_flags: 'SameSite=Lax;Secure' });
    const s = document.createElement('script'); s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`; document.head.append(s);
  }
  function unload() {
    window[`ga-disable-${ID}`] = true;
    for (const c of document.cookie.split(';')) { const n = c.split('=')[0].trim(); if (/^_ga/.test(n)) for (const d of ['', `;domain=${HOST}`, `;domain=.${HOST}`]) document.cookie = `${n}=;path=/;max-age=0${d}`; }
  }

  const run = {
    event(name, params = {}) { const e = [name, { game, ...params }]; if (answer === 'yes') gtag('event', ...e); else if (answer === null && waiting.length < 100) waiting.push(e); },
    lang(l) { if (!(l in TEXT) || l === lang) return; lang = l; box?.remove(); box = null; show(); },
    ask(on) { may = on; show(); },
    consent(on) {
      answer = on ? 'yes' : 'no'; try { localStorage.setItem(KEY, answer); } catch { /* lasts until the page closes */ }
      if (on) { load(); for (const e of waiting) gtag('event', ...e); } else unload();
      waiting = []; show(); dispatchEvent(new CustomEvent('site-stats', { detail: answer }));
    },
  };

  /** The question. Both answers look the same on purpose. A shadow root keeps it apart from the styles of the page. */
  function show() {
    const on = ASK && may && answer === null; if (!on) { box?.remove(); box = null; return; } if (box) return;
    const t = TEXT[lang]; box = document.createElement('div'); box.lang = lang; const r = box.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>
      section { position: fixed; z-index: 40; right: max(16px, env(safe-area-inset-right)); bottom: max(16px, env(safe-area-inset-bottom)); width: min(400px, calc(100vw - 32px)); box-sizing: border-box; padding: 14px 16px 16px; border-radius: 14px; background: #161d27f5; color: #f5f4ef; box-shadow: 0 0 0 1px #ffffff26, 0 16px 44px #000a; font: 400 17px/1.35 Sofia, 'Sofia Sans Semi Condensed Variable', system-ui, sans-serif; pointer-events: auto; animation: in .3s cubic-bezier(.2, .8, .2, 1); }
      @keyframes in { from { opacity: 0; transform: translateY(10px); } } p { margin: 0 0 12px; text-wrap: pretty; } a { color: #c9d3df; } div { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      button { min-height: 44px; border: 0; border-radius: 10px; background: #ffffff1f; color: inherit; font: inherit; font-weight: 650; cursor: pointer; } button:hover { background: #ffffff33; } :focus-visible { outline: 3px solid #ffb03a; outline-offset: 2px; }
      @media (orientation: portrait) { section.high { bottom: auto; top: max(16px, env(safe-area-inset-top)); } } @media (prefers-reduced-motion: reduce) { section { animation: none; } }
    </style><section role="region" aria-label="Google Analytics"><p></p><div><button type="button"></button><button type="button"></button></div></section>`;
    const p = r.querySelector('p'), a = document.createElement('a'), [yes, no] = r.querySelectorAll('button'); if (high) r.querySelector('section').className = 'high';
    a.href = '/privacy.html'; a.textContent = t.more; if (game !== 'projects') a.target = '_blank'; p.append(t.text + ' ', a); yes.textContent = t.yes; no.textContent = t.no; yes.onclick = () => run.consent(true); no.onclick = () => run.consent(false);
    // The keys of a game must not react to what is pressed here.
    for (const e of ['keydown', 'pointerdown']) box.addEventListener(e, (x) => x.stopPropagation());
    document.body.append(box);
  }

  /** The same public Cloudflare token as in MoneyTracker: it belongs to this host, and the report splits visits by path. */
  function countVisit() {
    const s = document.createElement('script'); s.type = 'module'; s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.dataset.cfBeacon = JSON.stringify({ token: VISITS, spa: false }); document.head.append(s);
  }

  countVisit();
  const old = window.siteStats ?? []; window.siteStats = { ready: true, get answer() { return answer; }, push: ([name, ...args]) => run[name]?.(...args) };
  if (answer === 'yes') load();
  for (const c of old) window.siteStats.push(c);
  show();
})();
