# Emir Ak – Portfolio

SvelteKit (Svelte 5) static site, deployed to GitHub Pages.
Design source: the Claude Design canvas "Portfolio Emir Ak".

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static output in /build
npm run preview    # serve the build locally
```

## Deploy (GitHub Pages)

1. Push this folder to a GitHub repo (branch `main`).
2. Repo → Settings → Pages → Source: **GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml` and publishes `/build`.

The repo is the user page `emir-arda-ak.github.io`, so the site sits at the domain root.
The workflow picks the base path from the repo name: none for `<user>.github.io`, `/<repo-name>` for a
project page (`https://<user>.github.io/<repo-name>/`). For a custom domain set `BASE_PATH` to `''`
in the workflow and add `static/CNAME`.
Link previews need absolute URLs: on GitHub Actions the build uses `https://<owner>.github.io` automatically;
for a custom domain add `ORIGIN: https://your.domain` to the build env in the workflow. The preview image is `static/og.png` (1200 × 630).

## Structure

```
src/
  app.css                 tokens (colours, fonts), light + dark theme, reduced motion
  lib/config.js           contact handles, nav, project list  ← fill in the [PLACEHOLDERS]
  lib/i18n/               en.js (default), de.js
  lib/components/         Header, MobileNav, LangToggle, LightSwitch (bulb), TicketOverlay, Footer, Stub
  lib/components/legacy-home/ Hero (logo knob), About, Posters (tear off), Tools (sticker laptop), OffTheWall, NextStop
  routes/                 / , /work/, /work/[slug]/, /career/, /manual/, /hobbies/, +error (404)
static/img/               portrait + tool logos
```

## Layout width

Backgrounds are full-bleed; content is capped at the design width (1344 px content, 1440 px with gutters)
and centred on large and ultrawide screens. Tokens in `src/app.css`:
`--content` (max content width), `--gutter` (side padding on small screens) and `--pad`
(= gutter, or more on wide screens so content stays centred). Use `padding-inline: var(--pad)` on full-width
sections; inside an element that already has its own `max-width`, use `var(--gutter)` instead.
For absolutely positioned layouts, wrap the content in `.stage` (centred, capped, positioned).

## Behaviour notes

- **Language:** EN default, DE toggle.
  Choice is stored in `localStorage` (`ak-lang`).
- **Light switch:** the bulb flickers, pops and the page goes dark; in dark mode a new bulb gets screwed in.
  Stored in `localStorage` (`ak-theme`). Sounds are generated with Web Audio, only after a click.
- **Ticket:** "Get a ticket" opens the machine (native `<dialog>`, Esc closes). Tear off → click the e-mail to copy → VALIDATED.
- **Posters:** click tears the poster off along the tape (with sound), then opens the case study.
- **Hero:** the AK logo is a rotary knob: click/tap/← → turns it in 62° detents, each turn swaps the line under the name (copy: `hero.lines` in en.js / de.js).
- Every animation is switched off or shortened with `prefers-reduced-motion`.

## Still open (round 2+)

- Pages: Work (poster wall), Career (departure board), Manual, Hobbies, 8 case studies – currently stubs.
- `[E-MAIL]`, `[LINKEDIN]`, `[GITHUB]` in `src/lib/config.js`.
