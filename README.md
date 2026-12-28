# winter38.github.io

One page with links to my projects: https://winter38.github.io/

Each project lives in its own repository with its own GitHub Pages site. This page only links to them.

## Add a project

1. Make `media/<id>/`:
   - `cover.jpg`, 5:4, with the name of the game on it (1000x800).
   - `1.jpg`, `2.jpg` and so on, 16:9 (1600x900), and their thumbnails `1-s.jpg`, `2-s.jpg` (256x144).
   - `clip.webm`, 5:4, six seconds, no sound, and its thumbnail `clip-s.jpg` (256x144). Optional: leave `clip` out of the entry if there is none.
2. Add an entry to `projects.json`, the newest first. Every text needs English and Russian.
   - `kind`: `game` shows "Play", `site` shows "Open". `pictures` is the number of 16:9 pictures.
   - `line` is for the card; `about`, `points` and `facts` fill the details window.
3. Push to `main`. The page updates in about a minute.

A link to the details of one project: `https://winter38.github.io/#<id>`.

All projects under `winter38.github.io` share one `localStorage`, so every project must start its keys with its own name.

## Statistics

`stats.js` sends events to Google Analytics, only on winter38.github.io. While the statistics are being tested it runs without asking (`ASK = false`, `ON = true` in `stats.js`); people can turn it off on `privacy.html` or in the settings of a game. Visitors from the EU have to be asked first, so before sharing the site set `ASK = true` and `ON = false` and update `privacy.html`. It also counts every visit with Cloudflare Web Analytics, which sets no cookies. The Cloudflare token is the one MoneyTracker uses, because both live on the same host; the report splits visits by path. `privacy.html` says what is collected; update it when that changes.

A game adds it with one script tag and sends events through a queue:

```html
<script src="/stats.js" data-game="my-game" defer></script>
<script>(window.siteStats ??= []).push(['event', 'run_start', { world: 'moon' }]);</script>
```

`data-ask="wait"` keeps the question hidden until the game sends `['ask', true]`. `data-lang` is `en` or `ru`.

## Run locally

```
python -m http.server 8123
```

The font is Sofia Sans Semi Condensed, SIL Open Font License (`fonts/LICENSE.txt`).
