# OpenAlgo Design 2.0 - Lab

A local, **git-ignored** design lab for rebuilding the OpenAlgo UI on a strict
token system. Monochrome, layered "glassy but not glass" chrome with four
semantic data colours (green / red / amber / blue).

## View it

Open any page directly in a browser (no build, no server needed):

| Page | File | Shows |
| --- | --- | --- |
| Dashboard | `index.html` | funds, P&L, equity curve, recent orders, quick access |
| Order Book | `orderbook.html` | dense table, status badges, filters |
| Positions | `positions.html` | P&L colour, per-leg bars, risk summary |
| Option Chain | `optionchain.html` | CE/PE columns, ATM highlight, OI heat |
| Live Logs | `logs.html` | log-level colour, monospace stream |
| Settings | `settings.html` | grouped/nested settings rail + form cards |
| Style Guide | `styleguide.html` | every token + component in one place |

Start with **`styleguide.html`** to understand the system, then the surfaces.

## Files

```
design_2.0/
  tokens.css        # SINGLE SOURCE OF TRUTH - all tokens
  components.css     # component library - tokens only, no raw values
  shell.js           # shared sidebar + topbar + theme
  sprite.js          # inline icon sprite (bundled, no CDN)
  *.html             # pages (compose components + layout)
  RULES.md           # the rule + review checklist
  fonts/             # Satoshi, Clash Display, JetBrains Mono (.woff2)
```

## Stack

- **Tailwind v4** (browser build) for page layout utilities only.
- **Fonts** bundled locally: Clash Display (headings), Satoshi (UI), JetBrains
  Mono (figures). No system fallback, no font CDN.
- **Icons** are an inline SVG sprite (`sprite.js`). No emoji, ever.

## The rule (short version)

Components consume **tokens only**. No literal colours, fonts, sizes, spacing,
radii, shadows or z-index inside a component. Need a value? Add a token in
`tokens.css` first. Full rule + checklist: [`RULES.md`](./RULES.md).

## Status

Early. The token layer and core components (surfaces, buttons, badges, tables,
inputs, nav, shell) exist; pages exercise them. Colour scope so far: 4 semantic
data colours. Next candidates (see conversation): categorical chart palette,
diverging/sequential heatmaps, and a "simulation/analyzer" mode hue.
