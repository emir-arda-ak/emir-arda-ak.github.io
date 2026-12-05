# CLAUDE.md – Emir Ak Portfolio

Read this first in every session. It is the short version of every decision made so far.
Technical setup (run, build, deploy) is in `README.md`. Hosting: GitHub Pages, user page repo `emir-arda-ak.github.io` (public).

## What this is

Emir Ak's personal portfolio. Goal: visibility and networking, not job hunting.
CTA is "Let's connect" (the ticket), there is no CV download.

- **Audience:** tech employers and agencies, plus the design and creative scene.
  A recruiter must find work, career and contact in under 30 seconds.
- **Core idea:** an introverted, perfectionist, serious person behind a loud website. The contrast is the joke.

## Look and feel

**Style:** Swiss Punk with a touch of Neo-Brutalism, built around the black AK monogram. The monogram is a circle, and the A and K diagonals break out of it.

- The logo diagonals drive the layout.
- Elements break out of their containers.
- The circle is the only round element.
- Hard offset shadows, 3px rules, no soft blur shadows, no gradients for decoration.
  - Hard shadows are written with a 0.6px blur (`6px 6px 0.6px var(--hard)`), never 0: Safari renders 0-blur shadows on tilted elements stair-stepped.
- **Affordance:** a solid hard offset shadow means "clickable" and presses in on `:active`. Static emphasis (grade, "my part", key figures) uses `.hatch` (hatched offset, `src/app.css`) instead. Avatars are stamps, not buttons.

**Colours:** tokens are in `src/app.css`. Always use the tokens, never new hex values.

| Token | Value | Rule |
|---|---|---|
| `--black` / `--ink` | #0A0A0A | text, borders |
| `--paper` | #F5F4EF | page background; `--card` is #fff (raised paper) |
| `--accent` | #D4FF00 Acid Lime | the ONLY signal colour; **never as text on white or paper** (fill, border, shadow are fine) |
| `--red` | #E30613 Swiss red | gags only (Zivilschutz train, 404, Evacuate) |

**Type:** Archivo Variable (display and text, uses the width axis via `font-stretch`), JetBrains Mono Variable (data, labels, mono microcopy).

**UI atoms** live in `src/app.css`. Use them instead of local font or button rules:

| Atom | Use |
|---|---|
| `.display.t-h1` | page title: uppercase, wide (`font-stretch` 125%), `--fs-page` |
| `.display.t-h2` | section title: same look, `--fs-section` |
| `.t-h3` | sub-heading, sentence case |
| `.sec-head` | start-page section head: h2 on the left, optional muted note on the right, no kicker, no rule |
| `.t-kicker` / `.label` | mono label above a heading or a block |
| `.t-meta` / `.small-label` | mono metadata, muted |
| `.t-caption` / `.cs-cap` | mono image caption, muted |
| `.t-body`, `.t-lead` | running text, intro text |
| `.btn-primary` | main CTA (lime, hard shadow) |
| `.btn-secondary` | secondary action (card, smaller shadow) |
| `.btn-ghost` | small control, e.g. arrows |

Deliberate exceptions keep their own type: the home hero name, the case H1 (condensed poster lettering), the manual, the career split-flap board, the in-world UIs (EmirPi-Boy, hobby modules) and the compact header ticket `.btn-accent`.

**Tone of copy:** dry, self-ironic, precise, short sentences.
- No emoji, no memes, no marketing speak, no critic floskeln.
- The pattern used in the reviews: one sentence on what it is, then one dry punchline.

**Dark mode** is an interaction: the light bulb in the header.
- It sets `<html data-theme="dark">`. Every page must work in both modes.
- Case pages are white in light mode. They may only be dark when dark mode is on.

## Content rules (non-negotiable)

- **Never invent content.** Missing facts (links, titles, numbers, handles) stay `[PLACEHOLDER]`.
- **No third-party brand assets:** no Fallout or Vault-Boy art, no SBB branding, no 16Personalities artwork.
  - Game covers and wallpapers on the hobbies page are credited (`credit`/`creditUrl` in `hobbies/data.js`).
- **AI visuals** only labelled "AI visualisation", and never watermarked images.
- **Wording:** say "AI-assisted development", never "vibecoded".
- **Credit teammates** by name and role on every case study.

## Languages

EN is the default; DE goes through the split-flap toggle.

- **Global copy:** `src/lib/i18n/en.js`, `de.js`.
- **Per-page copy:** `src/lib/i18n/pages/*.js`, with one object for `en` and one for `de`. Read it with `pick(copy)`.
- **Every text change needs EN and DE.** German uses Swiss spelling (ss, no ß).
- **Text shown on a device or game UI stays English in both languages,** e.g. the EmirPi-Boy screen.

## Stack and conventions

**Stack:** SvelteKit (Svelte 5 runes) with adapter-static, deployed on GitHub Pages.
- Paths must go through `base` from `$app/paths`.
- Motion priority: CSS and Svelte transitions first, GSAP only when needed, Three.js only for real 3D.

**Every interaction needs:**
- a touch equivalent (no hover-only features),
- a keyboard path,
- a `prefers-reduced-motion` variant (`reducedMotion()` from `$lib/theme.svelte.js`, plus a global CSS rule),
- WCAG contrast.

**Sounds** are Web Audio, generated in code, and only play after a user gesture.
- Site-wide hover tick: `installHoverSounds()` in `src/lib/sfx.js`. Add `data-sfx="off"` to silence an element, or `data-sfx="own"` if it plays its own sound.
- Hobby sounds: `src/lib/components/hobbies/sound.js`. Keep them quiet; around 0.05 gain is the reference level.
- Loudness: every sound has a trim in `src/lib/sound-levels.js` (three tiers: EVENT, RUN, TICK). A new sound gets measured and a line there.

**Cursors:** custom cursors in `src/lib/cursors.css`.
- Use the vars: `var(--cur-pointer, pointer)`, `--cur-grab`, `--cur-grabbing`, `--cur-rotate`, `--cur-hand`, `--cur-fist`, `--cur-text`, `--cur-pencil`, `--cur-no`.

**Game themes:** picking a game on the hobbies page sets `<html data-game="…">` for the visit.
- The theme maps `--gt-*` onto the normal tokens (see `src/lib/game-themes.css`).
- Use tokens and pages follow automatically. Hardcoded colours break the themes.

**External links** open in a new tab automatically (`src/lib/externalLinks.js`). Don't add `target="_blank"` by hand.

**Layout width:** `--content` 1344px, `--pad`, `--gutter`, `--pad-r`. See the README section "Layout width".

**Global CSS gotcha:** `app.css` sets `svg { max-width: 100% }`. Inline SVGs sized in container units need `max-width: none`.

## Structure

```
src/app.css                    tokens, light/dark, scrollbar, base
src/lib/config.js              contact handles, nav, project list
src/lib/i18n/                  en/de + pages/*
src/lib/components/legacy-home/ the start page: Hero (AK knob), About, Posters, Tools, OffTheWall, NextStop (copy: i18n/pages/legacy-home.js)
src/lib/components/work/       PosterWall, ProjectList, projects.js, poster art
src/lib/components/case/       CasePlateHead (title, hero, type plate), CaseEnd (previous / next poster on the cut; on upright screens NextPoster, the plain card), case.css (shared case styling)
src/lib/components/career/     split-flap departure board
src/lib/components/manual/     "Operating manual Emir" (INTJ-A)
src/lib/components/hobbies/    Books, Tv, Games, Chess, Strength, Football, PcBuild, Keyboard, data.js, sound.js
src/routes/                    /, /work, /work/<slug> (one route per case study), /career, /manual, /hobbies, 404
static/img/                    images per page or case (e.g. static/img/case-emirpi-boy/)
```

### Pages and signature interactions

| Page | Interaction |
|---|---|
| Mode menu (first visit of `/`) | Game-style select screen: the two halves are the buttons (cut at the logo's 62°), ← → pick a side. Portrait in the middle: the eyes follow the pointer, the mood follows the distance to the two answers (Fun = smile, TL;DR = sad). `components/face/`, drawn in VectorCraft: `design/ak-face/` (`draw.py` → `face.svg` → `build.py` → `art.js`). |
| Home | Hero: the AK logo is a rotary knob. Click or tap turns it one 62° detent, click-and-hold or hold-and-drag turns it by hand, ← → turn it with the keyboard. |
| Home: two backgrounds | `legacy-home/Split.svelte`: "I build it." AND "I question it." on the menu's diagonal cut (shared `Cut.svelte`), portrait with two own moods (concentrated, one brow up). Nothing is clickable, so no keys and no hard shadows. |
| Work | Poster wall: click tears a poster off, then opens the case study. "Clean up" toggle switches to a list. |
| Career | Split-flap departure board, generic (no SBB look). |
| Manual | Operating manual, INTJ-A. |
| Hobbies | Bookshelf, TV zapper, game shelf (switches the site theme), chess mate-in-2, gym machine, football keeper, PC build, keyboard. |

The contact ticket ("Get a ticket") is reachable from every page.

### Case studies

Live routes under `src/routes/work/`:
- emirpi-boy
- material-array
- digikick
- chessica
- linkedindigestion
- bewerbmich
- kampf-um-granada
- tells-armory

Each case uses `CasePlateHead` (title, hero, project data on one type plate) and ends with `CaseEnd` (`slug` only; order and art come from `work/projects.js`). Its copy lives in `i18n/pages/case-<slug>.js` and its images in `static/img/case-<slug>/`.

All cases follow the Chessica pattern:
- `<article class="case editorial …">`: the shared rules for it live in `case.css` under `.case.editorial` (wrapped in `:where()`, so page and component styles always win).
- `CasePlateHead`: the title breaks into the top edge of the hero; `heroWidth` narrows a portrait, screen or video (right-aligned). Then the type plate: role + contribution, year, spec cells, team one below the other (everyone with their role; Material Array only: `teamInline`, one running line, names without roles), partners.
- Sections use visually hidden numbered `cs-label`s (for the section index) and `h2.display.t-h2` headings (uppercase, like every H2).

## Working rules

- **Small, targeted edits.** Don't rewrite files you were not asked to touch, and keep existing comments.
- **After a change:**
  1. Run `npm run build` (it must pass).
  2. Look at the page in a browser at 1440, 1024 and 390 px, in light and dark mode, in EN and DE where copy changed.
- **Deletions:** don't delete files from the user's folder. Move them to `_to_delete/` (git-ignored).
- **Images:** compress them (JPEG q≈80, progressive, or WebP), and check the source size first.
- **Replies:** short and direct, in the language the user writes in.

## Open items

- No e-mail address on the site, on purpose (decided 2026-12-04): contact is LinkedIn and GitHub only (`src/lib/config.js`).
- PR values, the real chess puzzle position, and real project photos and videos where placeholders remain.
