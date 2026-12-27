# winter38.github.io

One page with links to my projects: https://winter38.github.io/

Each project lives in its own repository with its own GitHub Pages site. This page only links to them.

## Add a project

1. Put a 16:9 cover (1600x900 JPEG) into `covers/`.
2. Add an entry to the top of `projects.json`. The first one gets the wide card.
   - `kind`: `game` shows "Play", `site` shows "Open".
   - `text`, and `note` if there is one: English and Russian. `note` is optional.
3. Push to `main`. The page updates in about a minute.

All projects under `winter38.github.io` share one `localStorage`, so every project must start its keys with its own name.

## Run locally

```
python -m http.server 8123
```

The font is Sofia Sans Semi Condensed, SIL Open Font License (`fonts/LICENSE.txt`).
