# Design 2.0 / Idea 2 - Rules

A local design lab, git-ignored on purpose. Nothing here ships.

## The one value rule

> **A component may never use a raw value. Every colour, font, size, spacing,
> radius, shadow, motion duration and z-index must come from a token in
> `tokens.css`.**

If a value you need does not exist, **add a token** - do not inline the value.

```css
/* NO  */
.card { background: #141416; padding: 16px; border-radius: 14px; }

/* YES */
.panel { background: var(--well); padding: var(--space-4); border-radius: var(--radius-panel); }
```

## The four shape rules (specific to Idea 2)

### 1. One border per object

A panel is a single surface with a single hairline. **Never** wrap one bordered
box inside another bordered box. Separate groups with `--line` hairlines or
spacing. This is the rule Idea 1 broke:

```html
<!-- NO: frame inside a frame -->
<section class="card"><div class="well">...</div></section>

<!-- YES: one surface, hairline groups -->
<section class="panel"><div class="panel-head">...</div><div class="panel-body">...</div></section>
```

Tables, forms and lists sit **flush** on their panel (`.panel-body.flush`), not
inset inside a second frame.

### 2. Two pieces of chrome only

The shell is a top bar and a right icon rail. There is no left sidebar, no inner
header, no page-level tab bar competing with the header. Anything that would be
a new navigation surface becomes a menu in the header.

### 3. The viewport is the page

No centred max-width column. Content fills the width, and grids use `auto-fit`
so panels reflow rather than leaving stranded space. A page that must not scroll
as a whole uses `.page.fill` and one `.panel.fill`, so chrome and filters stay
put while the body scrolls.

### 4. Density is tokens

Row, header and control heights are tokens (`--size-row`, `--size-row-head`,
`--size-control`). A denser view is a different set of those tokens, never a
second stylesheet and never a per-page override.

## Layers (only three)

1. **`tokens.css`** - every value: colours, type, spacing, sizes, radii,
   borders, motion, z-index, elevation, shell geometry, density.
2. **`components.css`** - reusable components. **Tokens only.**
3. **`*.html`** - pages compose components and layout utilities. A page may use
   `grid`/`row`/`between`/`stack` and inline token references (`var(--space-3)`)
   but must not hardcode a colour, a font family or a one-off component size.

`shell.js` builds the top bar, the rail, the drawer and the command palette from
one navigation model. `sprite.js` is the icon set.

## No framework, no CDN

Pages load two local stylesheets and two local scripts. No Tailwind build, no
icon CDN, no font CDN. The files must work from `file://` with no network.

## Layout rules

- **Maximise space.** No redundant gaps; panels pack into a responsive grid with
  `align-items: start`.
- **Flow, not fixed heights.** Containers are sized by content; the only fixed
  dimensions are chrome (top bar, rail) and row rhythm.
- **Responsive first.** 360px up. Below 1100px the menubar becomes a drawer;
  below 900px the rail is hidden. Tables scroll horizontally inside their panel,
  never the page.

## Allowed exceptions

- **SVG data-visualisation geometry** (`path d`, `viewBox`, plotted stroke
  width) is content, not component style, so it lives in the page. Its colours
  must still be tokens (`stroke="var(--pos)"`).
- **Media-query breakpoints** cannot read variables, so breakpoint pixel values
  are exempt. Keep them consistent: 640, 900, 1024, 1100, 1180.

## Adding a component

1. Define it in `components.css` with `var(--...)` only.
2. If a value is missing, add the token first.
3. A light/dark difference goes in the `.dark {}` block (and `.analyzer` /
   `.dark.analyzer` if it is a mode colour), never inside the component.
4. Use it from a page and demo it in `styleguide.html`.

## Review checklist

- [ ] No `#hex`, `rgb()` or `oklch()` literal inside `components.css`.
- [ ] No `px`/`rem` literals for size, space or radius inside `components.css`.
- [ ] No font family or font size literals inside `components.css`.
- [ ] No bordered element inside a bordered element.
- [ ] No new navigation surface outside the top bar and the rail.
- [ ] Light, dark and Analyze all checked.
- [ ] Compact density checked (no clipping at the tighter row height).
- [ ] Colour is data; chrome stays neutral.
- [ ] Meaning is consistent across pages (green = positive or filled, etc.).
- [ ] Keyboard: Escape closes menus and the palette; `Ctrl K` and `/` open it.
