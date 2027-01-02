# Colin Johnstone — portfolio

Hand-written static site: HTML, CSS and a little JavaScript. No framework, no build step, no runtime dependencies.

- `index.html` — home, written for employers: experience, skills and recognition, three selected projects, outside work, contact
- `projects/index.html` — every project in full: Pipe Stats, then the side projects, with galleries
- `about/index.html` — About: career timeline, security, teaching, piping record, running and triathlon
- `404.html` — not-found page
- `assets/css/site.css` — the whole design system (tokens for light and dark, layout, components)
- `assets/css/styles.css` — the four alternative styles (Résumé, Poster, Manual, Highland), chosen with the Style button in the header or a link such as `?style=resume`
- `assets/js/ui.js` — theme, style picker, header, reveals, counters, hero grid, scroll-spy, timeline filters
- `assets/js/gallery.js` — screenshot tabs and the lightbox
- `assets/img/` — optimised WebP screenshots and the portrait
- `assets/fonts/` — Geist and Geist Mono, plus one family per alternative style: Source Serif 4, Archivo, IBM Plex, Bitter (SIL Open Font License, licences included)

## Preview locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy on GitHub Pages

The site is hosted directly from this repository; nothing is deployed anywhere else.

In **Settings → Pages** the source is **Deploy from a branch** (`main`, `/ (root)`). Every push to `main` is published to `https://colinjohnstone.github.io/portfolio/` by GitHub's own "pages build and deployment" run.

`.github/workflows/pages.yml` is a manual fallback only. Don't add a push trigger to it: two deployments at once make both fail.

All links are relative, so the site works at that sub-path or at the root of a custom domain.

## Editing content

After changing a CSS or JS file, raise the `?v=` number on its links in all three pages, so browsers don't mix new pages with old files.

Everything is plain HTML. Pipe Stats is the `<article class="project">` in `projects/index.html`; the smaller projects are `<article class="side-card">` elements under it. A side card shows one main screenshot, and any `<figure data-lb hidden>` inside it becomes another slide in the lightbox. Screenshots live in `assets/img/`. The home page shows three of them as `<a class="work-card">` links, and old `#project` links to the home page redirect. Experience and awards are the `<ul class="record">` lists, and the About timeline is the `<ol class="timeline">` in `about/index.html` (newest first).

## About the screenshots

- **Pipe Stats, PipeMaster, Pipedle, Pipenections, Connections, Flows, Phish or Legit?, SecTor 2026, CISSPrep**: captured from the live sites or from their source run locally (Pipe Stats pages, because the live site was behind a bot check).
- **Running and triathlon numbers** on the About page come from Colin's Strava recordings up to 30 December 2026 (889 runs, rides and swims, with one double-recorded run dropped). Update them by hand.
- **Fuel Quest and Training Dashboard** are private. Their screenshots come from the real, unmodified apps running locally on generated demo data (a "Demo Athlete"), never from personal logs. The pages say so.
- **NetWatch** is private too. It runs unmodified on a made-up household with documentation-only network addresses. No real devices appear.
- **Smarty Party** uses the screenshots from its own repository. **T3 Garmin Bridge** has no screenshots yet, so its card shows a diagram. So does the **Mission Control fork**, which has no screen of its own.
- **2026 across Canada** was captured from its live page, switched to kilometres.
- **Ascend the Highlands** (the BagpipeGame repository) was built and played locally for its screenshots.

The social preview image (`assets/og.png`) is 1200 × 630.
