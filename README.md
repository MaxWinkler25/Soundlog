# Max's Soundlog

A shareable listening-history site for Max. Friends can browse tracks, artists, albums, shows, and daily listening history without an account. Everything is built from the date-keyed JSON in `data.json`; visitors cannot upload their own data.

> **Before sharing:** the current `data.json` is a reconstructed excerpt of the example from the request, not the full original history. Its artist and album entries were reconstructed from tracks. Replace it with the original JSON for exact, complete results.

## What is on the site

The site is a single page with four archive views and a home overview:

- **Overview** — a hero, listening totals, a month-by-month calendar shaded by daily playback, highlight facts (loudest day, longest streak, most-played track, top artist), ranked artists and tracks, an album shelf, and the latest logged days.
- **Tracks** — a sortable, searchable table with cover art, album, play counts, and per-item listening time.
- **Artists** — a cover grid with plays, tracked days, and time.
- **Albums** — a cover grid with the record's artist and plays.
- **History** — the full log as a month-grouped timeline with daily playback bars, play counts, and track counts.

Every view can be filtered by range (**all**, **last 7 days**, **last 30 days**, or **latest month**), measured back from the newest date in the file. Day cards, calendar days, ranks, and grid items open a detail dialog; each dialog links to Spotify when the original JSON contains a usable URI.

### Share a view

The address bar reflects what is open, so a link can point at a view, a day, or an item:

- `#/`, `#/tracks`, `#/artists`, `#/albums`, `#/history`
- `#/day/2026-11-05`
- `#/track/<encoded key>`, `#/artist/<encoded key>`, `#/album/<encoded key>`

## Update your music

1. Replace the contents of **`data.json`** with your original JSON object, using the same format as `example-data.json`.
2. Preview the site with a local web server:
   ```bash
   python3 -m http.server 8000
   ```
3. Open `http://localhost:8000` and refresh after changing `data.json`.

When the site is served over HTTP it reads `data.json` on each load and updates the page. The copy embedded in `index.html` is shown first, so the archive is visible even before the fetch finishes (or when the file is opened directly). If the published JSON cannot be read, the embedded copy stays and a dismissible notice explains what happened.

`python3 build.py` embeds the current `data.json` and **fails** when the file is missing, is not a JSON object, contains no valid `YYYY-MM-DD` dates, or has malformed days. A broken file is never published as an empty archive.

## Share with friends

Publishing uses GitHub Pages and two branches:

- `main` is the public site at the Pages root.
- `wip` is the next-version preview, deployed under `/wip/`. It is the same site plus a password gate (client-side only) and a six-slide **Story** mode. The gate is a preview convenience, not security: `data.json` and the page source are public.

The workflow at `.github/workflows/deploy-pages.yml` checks out both branches, rebuilds each `index.html`, and uploads `index.html` plus `data.json` for both. A push to `main` deploys directly; a push to `wip` triggers `dispatch-pages-deploy.yml`, which asks for the same deployment from `main`. In **Settings → Pages**, choose **GitHub Actions** as the publishing source if it is not already selected.

The published JSON, including every original field and the listening history, is readable by anyone with the link. Remove anything you do not want to share before publishing. Cover art may load from Spotify or from image URLs in the JSON.

### Share a single HTML file instead

`index.html` includes an embedded copy of the data for direct file opening. After changing `data.json`, run:

```bash
python3 build.py
```

The builder packages the current data, styles, code, fonts, and cached cover thumbnails into one file. A directly opened HTML file cannot read the neighbouring JSON because of browser security rules; the embedded copy is what it shows. When hosted, changing `data.json` does not require a rebuild, but rebuilding keeps the fallback current.

## Language and appearance

English is the default; visitors can switch to **Deutsch** with the language menu. The choice is stored in their browser when storage is available. Track names and original JSON fields are shown unchanged.

The theme follows the device setting by default. **System / Light / Dark** is stored per browser. The date range, theme, and language controls are native styled selects, so they work with mouse, touch, and keyboard.

## About the numbers

- **Playback** is the sum of the daily `playbackMs` values. A reported zero stays zero.
- **Plays** are summed from each track or episode's `count`. Unknown counts are left out of the total and marked with an asterisk where they make it partial.
- **Item time** is summed from an item's `ms`, separately from playback. Negative or missing durations are treated as unknown but remain visible in the original JSON.
- Items are grouped by their original JSON keys, not only by display name. Podcasts, non-Spotify keys, missing artist URIs, Spotify image URIs, and standard image URLs are supported.
- Date ranges count back from the latest recorded date, not from today.

The **How the numbers work** link in the overview and the footer explains these rules on the site itself, and every detail dialog exposes the underlying JSON.

## Editing the design

`app.js`, `site.css`, and `index.template.html` are the readable sources; `build.py` inlines them into `index.html`. Fonts and cached cover thumbnails live in `.buildassets/`. Run `python3 build.py` after changing any of them.

Sections that only belong to the WIP preview are wrapped in `/* @wip-start */` … `/* @wip-end */` markers, so the main branch can keep the same readable sources with the preview code removed.
