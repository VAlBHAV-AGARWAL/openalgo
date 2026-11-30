# Design 2.0 - Rules

This folder is a design lab. It is **git-ignored on purpose** (see `/.gitignore`),
so it stays local while we grow it. Nothing here ships yet.

## The one rule

> **A component may never use a raw value. Every colour, font, size, spacing,
> radius, shadow, motion duration and z-index must come from a token in
> `tokens.css`.**

If a value you need does not exist, **add a token** - do not inline the value.

### Forbidden in a component (`components.css`)

```css
/* NO */
.card { background: #141416; padding: 16px; border-radius: 14px; }
.btn  { font-family: "Satoshi"; font-size: 13px; color: #0b0b0c; }
```

### Required

```css
/* YES */
.card { background: var(--well); padding: var(--space-4); border-radius: var(--radius-card); }
.btn  { font-family: var(--font-sans); font-size: var(--text-base); color: var(--fg); }
```

## Layers (only three)

1. **`tokens.css`** - every value lives here (colours, type, spacing, sizes,
   radii, borders, motion, z-index, shadows). The single source of truth.
2. **`components.css`** - reusable components. **Tokens only.** No raw values.
3. **`*.html`** - pages compose components + layout. A page may use layout
   utilities (grid/flex/gap via Tailwind) but must **not** hardcode a colour,
   font family, or a one-off component size. If a visual pattern repeats, it
   belongs in `components.css`.

`shell.js` + `sprite.js` provide the shared sidebar/topbar and the icon sprite.

## What counts as a token

| Category | Examples |
| --- | --- |
| Surfaces | `--canvas --panel --card --well --control --menu --line --line-strong` |
| Text | `--fg --fg-dim --fg-faint --accent --accent-fg` |
| Data | `--pos --neg --warn --info` (+ `-bg` / `-bd` tints) |
| Charts | `--series-1..6`, `--map-diverging`, `--map-sequential` |
| Type | `--font-sans --font-display --font-mono`, `--text-*`, `--fw-*`, `--lh-*`, `--ls-*` |
| Space | `--space-*` (4px base) |
| Sizes | `--size-control --size-nav-row --size-badge --size-sidebar --size-topbar ...` |
| Radii | `--radius-xs/sm/md/lg/xl/card/pill` |
| Motion | `--dur-* --ease-* --shift-* --edge-*` |
| Depth | `--shadow-sm --shadow-lift --shadow-modal --shadow-inset-hi --hi --depth` |
| Layering | `--z-*` |

## Layout & space (responsive, no dead space)

- **Maximise space.** Never leave redundant gaps or stranded whitespace. Cards pack into a responsive grid; use `align-items: start` so a short card does not stretch and leave a hole.
- **Flow, not fixed.** Avoid fixed pixel heights on containers so content defines height and items reflow to fill the available width.
- **Auto-placement.** Prefer CSS grid / auto-fit / multi-column so many items reflow across breakpoints instead of hand-tuned positions.
- **Group to fill.** Pair short panels into a stacked column (badges beside radii; tooltips/toasts/menus/multi-select/scrollbar beside inputs) so a tall card and a column of short cards share one row.
- **Responsive first.** Every page works from 360px up; the shell collapses (sidebar to drawer), grids drop columns, and nothing overflows horizontally except intentional table scroll.

## The only allowed exceptions

- SVG **data-visualisation geometry** (path `d`, `viewBox`, chart coordinates,
  a plotted line's stroke width) is *content*, not a component style, so it may
  live in the page. Its **colours** must still come from tokens
  (`stroke: var(--pos)`), never a literal hex.
- **Media-query breakpoints** (`@media (min-width: ...)`) cannot read CSS
  variables, so breakpoint pixel values are exempt. Keep them consistent
  (640px, 1024px) and documented here.

## Adding a component

1. Define it in `components.css` using `var(--...)` only.
2. If it needs a value that is missing, add the token to `tokens.css` first.
3. If it needs light/dark differences, add the override in the `.dark {}` block,
   not inside the component.
4. Use it from a page; demo it in `styleguide.html`.

## Review checklist (before calling a component done)

- [ ] No `#hex`, `rgb()`/`oklch()` literal inside `components.css` (except data-viz
      geometry, and even then colours are tokens).
- [ ] No `px`/`rem` literals for size/space/radius inside `components.css`.
- [ ] No font family / font size literals inside `components.css`.
- [ ] Light and dark both checked (toggle in the topbar).
- [ ] Colour is data, never chrome: sidebar, topbar, buttons, cards stay neutral.
- [ ] Meaning is consistent across pages (green = positive/filled, etc.).
