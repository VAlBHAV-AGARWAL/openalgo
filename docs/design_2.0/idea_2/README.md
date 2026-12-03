# OpenAlgo Design 2.0 - Idea 2 (header-first shell)

A second, independent lab in the same token system as `Idea_1`. Local and
git-ignored; nothing here ships.

Idea 1 put navigation in a 244px left sidebar and nested a card inside a card.
Idea 2 does the opposite: **the header is the whole product**, the page uses the
whole viewport, and there is **one border per object**.

## The four decisions

1. **Two pieces of chrome, not three.**
   A single 46px top bar carries the brand, every destination and every setting
   as a dropdown menu (`Workspace`, `Markets`, `Trade`, `Settings`). The only
   other chrome is a 54px icon rail on the right: quick destinations, the
   primary action in the accent, and status at the bottom. No left sidebar, so
   the viewport starts at the first pixel.

2. **Settings live in the header.**
   The `Settings` menu is a three-column panel (Account / Trading / System) with
   the theme and density switches inline, and `All settings` for the full page.
   Search is the same affordance everywhere: `Ctrl K` or `/` opens a command
   palette built from the same navigation model.

3. **One border per object.**
   Idea 1 nested `.card > .well`, so every block had a frame inside a frame.
   A trading screen is read all day, so a panel is now a single surface with one
   hairline. Groups inside a panel are separated by a hairline or spacing, never
   by a second box. Tables sit flush on the panel edge.

4. **Density is a product decision, not a taste.**
   Row height, header height and control height are tokens. The header's
   `Compact rows` switch swaps one set for a tighter one, and nothing else in
   the design changes.

## View it

Open any page directly. No build, no server, no CDN.

| Page | File | Shows |
| --- | --- | --- |
| Dashboard | `index.html` | funds strip, positions, intraday curve, risk, states |
| Order Book | `orderbook.html` | full-height dense table, sticky head, filters |
| Positions | `positions.html` | exposure strip, per-leg bars, exit plan |
| Option Chain | `optionchain.html` | CE/PE split, ATM row, OI heat, sticky two-row head |
| Live Logs | `logs.html` | tailing stream, level filters |
| Settings | `settings.html` | section rail plus forms, header-mirrored switches |
| Style Guide | `styleguide.html` | every token and component in one place |

Start with **`styleguide.html`**, then the dashboard.

Things to try: resize the window (the menubar folds into a drawer below 1100px,
the rail hides below 900px), press `Ctrl K`, toggle `Compact rows` and compare
row height, then toggle `Analyze` mode and both themes.

## Files

```
idea_2/
  tokens.css       # SINGLE SOURCE OF TRUTH - all tokens
  components.css   # component library - tokens only, no raw values
  shell.js         # top bar, menus, rail, drawer, palette, toasts
  sprite.js        # inline icon sprite (bundled, no CDN)
  *.html           # pages (compose components + layout)
  RULES.md         # the rule + review checklist
  fonts/           # General Sans, Satoshi, JetBrains Mono (.woff2)
```

## What is deliberately the same as Idea 1

Fonts, the four data colours, the Live / Analyze token swap, the neutral chrome,
mono figures, and the "colour is data" rule. The token file is the same library
with shell geometry and density added, so the two ideas can be compared on
layout alone.

## Status

Prototype. Pages model real OpenAlgo screens but every number is sample data.
