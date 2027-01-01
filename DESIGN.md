---
name: hyoseo.dev
description: A cream page set in Iosevka, the motto, and a slime.
colors:
  ground: "#f7f3ec"
  plate: "#ede7dc"
  ink: "#161616"
  ink-muted: "#4d4943"
  ink-dim: "#696359"
  rule: "#e5ddd0"
  rule-strong: "#c5baa9"
  mark: "#17734f"
  mark-deep: "#136347"
  mark-soft: "#dcefe6"
  code-bg: "#14131c"
  code-line: "rgba(246, 245, 241, 0.09)"
  piece-0: "#3d3d3d"
  piece-1: "#6e6e6e"
  piece-2: "#545454"
  piece-3: "#9c9c9c"
  piece-4: "#616161"
  piece-5: "#898989"
  piece-6: "#4a4a4a"
  piece-7: "#7c7c7c"
  vermilion: "#d8232a"
  on-vermilion: "#ffffff"
  chrome: "#f2b705"
  on-chrome: "#161616"
  felt: "#015032"
  card-face: "#f6f5f1"
  card-edge: "rgba(23, 21, 28, 0.55)"
  board: "#a09889"
  stone-black: "#17151c"
  stone-white: "#f6f5f1"
typography:
  display:
    fontFamily: "Iosevka, ui-monospace, monospace"
    fontSize: "clamp(3rem, min(13vw, 12dvh), 6rem)"
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Iosevka, ui-monospace, monospace"
    fontSize: "2.5rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  headline-post:
    fontFamily: "Iosevka, ui-monospace, monospace"
    fontSize: "2.75rem"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.03em"
  headline-sm:
    fontFamily: "Iosevka, ui-monospace, monospace"
    fontSize: "2rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Iosevka, ui-monospace, monospace"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Iosevka, ui-monospace, monospace"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  body-long:
    fontFamily: "Iosevka Aile, Iosevka, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.78
  small:
    fontFamily: "Iosevka, ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  small-sm:
    fontFamily: "Iosevka, ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.5
  code:
    fontFamily: "Iosevka, ui-monospace, monospace"
    fontSize: "0.85em"
    fontWeight: 400
rounded:
  none: "0px"
components:
  link:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
  link-hover:
    textColor: "{colors.mark}"
  tab:
    textColor: "{colors.ink-dim}"
    typography: "{typography.body}"
  tab-current:
    textColor: "{colors.ink}"
  button-action:
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    rounded: "{rounded.none}"
    padding: "0.4rem 0.85rem"
  board-target:
    backgroundColor: "{colors.mark}"
    textColor: "{colors.ground}"
---

# Design System: hyoseo.dev

## Overview

**Creative North Star: "Just the motto"**

The home page is the motto, very large, one sentence about who Hyoseo is, and
a green slime Hyoseo drew in MS Paint in grade 10 (the same drawing is the
site icon). No hero photo, no lists, no board. Everything around it is
deliberately plain: a cream page, one typeface family, words for links, and hierarchy
carried by type size alone. (A self-solving calendar board was tried on the
home page and removed by the owner; the puzzle lives at `/games/calendar`.)

The home page fits one screen and never scrolls. Every other page is a title,
one line, and a list, and scrolls like an ordinary document.

**Refused:** the developer-portfolio hero with a grid of cards; tiny
uppercase tracked monospace labels; eyebrows above headings; section
numerals; icon tiles; coloured status badges; chips and pills; boxed
sections. The previous "Standing Proof" (Byrne's Euclid) world is retired.

## Colors

- **Ground** (`{colors.ground}`): the page. Warm cream. Pure white was too bright to read on.
- **Ink** (`{colors.ink}`): titles and primary text.
- **Ink Muted** (`{colors.ink-muted}`): running prose and descriptions.
- **Ink Dim** (`{colors.ink-dim}`): dates, counts, secondary labels, inactive
  nav. 5.1:1 on the ground.
- **Rule** (`{colors.rule}`) / **Rule Strong** (`{colors.rule-strong}`): the
  hairline between list rows, and link underlines.
- **Mark** (`{colors.mark}`): the only colour. Link hover, focus ring,
  selection (as `mark-soft`), and the target date in the calendar game.
- **Pieces** (`piece-0` to `piece-7`): eight greys, one per puzzle piece, cut
  apart by 1.5px white seams.

### Named Rules

**The One Green Rule.** Green means "this is interactive" (and, in the calendar
game, the date being solved). It is never a background block, a badge, or
decoration.

**The Physical Object Rule.** The solitaire felt and cards, and the Yin-Yang
board and stones, are objects and keep their own fixed colours
(`felt`, `card-face`, `board`, `stone-black`, `stone-white`). `vermilion` and
`chrome` survive only because those games read them; nothing new uses them.
The calendar game is not exempt: its board uses the page greys and green.

**Light only.** There is no dark theme and no theme toggle.

## Typography

**One family:** Iosevka, the owner's own coding font, for everything,
including code. Post bodies use **Iosevka Aile**, its proportional sibling, so
long reading keeps word shapes (`.prose` gets `font-serif`, which maps to Aile).
Both are self-hosted from `public/fonts/` (@fontsource 5.2.5, subset to Latin
with `pyftsubset`, about 16KB a file) and the two Iosevka weights are preloaded.
Weights shipped: Iosevka 400/600, Aile 400/400 italic/600; anything asking for
500 falls back to 400.

- **Display** (600, fluid up to 6rem, 0.98, -0.035em): the motto on the home
  page, and nothing else (`.proposition`).
- **Headline** (600, 2rem → 2.5rem, -0.03em): a page title (`Sheet`). Posts
  go to 2.75rem.
- **Title** (600, 1.125rem): an item name in a list.
- **Body** (400, 1rem, 1.6): prose, measured to about 60ch.
- **Small** (0.875rem) / **Small-sm** (0.8125rem): dates, counts, stacks,
  footer (`.apparatus`, `.apparatus-sm`). Sentence case, never uppercase,
  never tracked.

## Layout

One column utility, `.plate-col`: centred, max 60rem, 1.25rem gutter rising
to 2rem. Header and footer share it on every page so their edges line up.

- **Header:** name left, five lowercase words right (`writing work notes
  games about`). The current page is underlined. On phones the nav wraps under
  the name; there is no menu button.
- **Footer:** external links as words, and the CS UWatering webring.
- **Lists:** rows divided by a single hairline (`border-t border-rule`).
  Date in a fixed left column, title, optional dim tag right.
- **Home:** motto and intro left, the slime right (above the motto on
  phones, at 10–13rem wide), vertically centred between header and footer. The
  motto's size is derived from both viewport width and height (`dvh`) so the
  page fits one screen on phones and laptops alike.

## Elevation & Motion

No shadows, no radii, no gradients. The only depth is the drag ghost in the
calendar game, which carries a soft drop shadow while lifted.

The one authored motion: the home-page slime breathes, a 3.2s squash and
stretch from its base (`scale(1.025, 0.965)`, ease-in-out, alternating).
`prefers-reduced-motion` stops it. Links and tabs change colour over 0.15s.

## Components

- **Link** (`.link`): text with a 1px underline in `rule-strong`, offset 3px;
  hover turns text and underline green.
- **Tab** (`.tab`): a filter or nav word. Dim until current, then ink and
  underlined. Used by the header nav and the Writing, Notes and Archive
  filters (`aria-current` / `aria-pressed`).
- **Board** (`calendar.css`): the calendar game. Pieces are SVG built by
  `pieceSVG()` in `src/utils/calendar.ts`.
