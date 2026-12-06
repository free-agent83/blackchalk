/** Design tokens for the blackchalk design system. Monochrome only — no color.
 *
 * Tokens are bound to CSS variables defined in `src/index.css` so that the
 * light/dark theme switcher (which toggles `data-theme` on <html>) flows
 * through every component that uses these constants for inline `style={...}`.
 */

/** Fill tokens — exactly 5 opacity levels permitted for rough.js solid fills.
 *  Never use raw rgba() values — always reference fills.strong / mid / light / faint / ghost.
 *  Dark mode flips to white-based opacity automatically via CSS variables.
 */
export const fills = {
  /** 80% — interactive fills: buttons, toggle-on track, checkbox-checked */
  strong: "var(--sketch-fill-strong)",
  /** 50% — card accent fills, highlighted regions */
  mid:    "var(--sketch-fill-mid)",
  /** 25% — data indicator fills: progress bars, chart bars */
  light:  "var(--sketch-fill-light)",
  /** 10% — object fills: chart bars/areas, progress track, image placeholder */
  faint:  "var(--sketch-fill-faint)",
  /** 5%  — state fills: hover backgrounds, selected items, zebra stripes, skeleton */
  ghost:  "var(--sketch-fill-ghost)",
} as const;

export const colors = {
  bg: "var(--sketch-bg)",
  fg: "var(--sketch-fg)",
  muted: "var(--sketch-muted)",
  border: "var(--sketch-border)",
  light: "var(--sketch-light)",
  /** Stronger foreground emphasis (still greyscale, theme-aware) */
  accent: "var(--sketch-accent)",
  /** Modal/dialog scrims */
  overlay: "var(--sketch-overlay)",
} as const;

/** Stroke width tokens for rough.js strokeWidth. Never use raw numbers.
 *  surface: containers, dividers, decorative, data axis lines
 *  interactive: controls, buttons, chart data elements, content drawn on a surface
 */
export const strokes = {
  surface:     1.5,
  interactive: 2,
  /** The secondary button's outline: a firmer ink line than a field's. */
  bold:        2.5,
} as const;

/** Roughness tokens for rough.js `roughness`. Never use raw numbers.
 *  How far a drawn line wanders from the true path is the signature of the
 *  system, so it lives here once, like stroke width.
 *  fine:        tiny marks where wobble would read as a mistake (stepper dots)
 *  line:        dividers, data lines, sparklines
 *  surface:     cards, badges, containers, chart bars
 *  interactive: controls a person operates (buttons, inputs, sliders, checkboxes)
 *  halo:        the keyboard focus halo drawn around a control (also one of the
 *               pie chart's slice variations)
 *  wash:        the solid hover and selection wash laid behind a row or option
 *  loose:       deliberately loose outer frames (table, sidebar, date picker panel)
 */
export const roughness = {
  fine:        0.5,
  line:        1,
  surface:     1.2,
  interactive: 1.5,
  halo:        1.8,
  wash:        2.2,
  loose:       2.5,
} as const;

/** Spacing tokens for padding, margin and gap. Never use raw px.
 *  A 4px scale (keys are multiples of 4px, with the half steps a hand-drawn
 *  control needs), bound to `--sketch-space-*` in sketch.css so a host can
 *  retune density in one place. `space[2]` is 8px, `space[3.5]` is 14px.
 */
export const space = {
  0.5: "var(--sketch-space-0-5)", // 2px
  1:   "var(--sketch-space-1)",   // 4px
  1.5: "var(--sketch-space-1-5)", // 6px
  2:   "var(--sketch-space-2)",   // 8px
  2.5: "var(--sketch-space-2-5)", // 10px
  3:   "var(--sketch-space-3)",   // 12px
  3.5: "var(--sketch-space-3-5)", // 14px
  4:   "var(--sketch-space-4)",   // 16px
  5:   "var(--sketch-space-5)",   // 20px
  6:   "var(--sketch-space-6)",   // 24px
  8:   "var(--sketch-space-8)",   // 32px
  10:  "var(--sketch-space-10)",  // 40px
  20:  "var(--sketch-space-20)",  // 80px: clearance below the last section of a page
} as const;

export const typography = {
  /** Hand-drawn font — resolves via `--sketch-font` in index.css so the whole
   *  design system swaps with one variable. Falls back to `cursive` if the
   *  variable is missing or the linked font hasn't loaded. */
  fontFamily: "var(--sketch-font)",
  /** Running-text font (SketchText's lead, body, label and caption styles).
   *  `--sketch-font-body` when a host or theme sets one, otherwise the hand font,
   *  resolved in the element's own scope so a scoped `--sketch-font` still wins. */
  fontFamilyBody: "var(--sketch-font-body, var(--sketch-font))",
  /** Type scale, bound to `--sketch-text-*`. Never use a raw font size.
   *  Real sizes for the bundled hand font, with no size-adjust behind them.
   *  2xs: uppercase labels (capitals run large in the hand font)
   *  xs: captions, axis labels, meta  ·  sm: secondary text, table cells
   *  md: body and control labels  ·  lg: card titles  ·  xl: section titles, brand, tab labels
   *  2xl: display numbers and large icons  ·  3xl: page titles
   *  4xl, 5xl: display headlines on a wide screen (a section opener)  ·  6xl: a hero headline
   */
  size: {
    "2xs": "var(--sketch-text-2xs)", // 1rem, 16px
    xs: "var(--sketch-text-xs)", // 1.25rem, 20px
    sm: "var(--sketch-text-sm)", // 1.375rem, 22px
    md: "var(--sketch-text-md)", // 1.5rem, 24px
    lg: "var(--sketch-text-lg)", // 1.875rem, 30px
    xl: "var(--sketch-text-xl)", // 2.25rem, 36px
    "2xl": "var(--sketch-text-2xl)", // 2.625rem, 42px
    "3xl": "var(--sketch-text-3xl)", // 3rem, 48px
    "4xl": "var(--sketch-text-4xl)", // 3.75rem, 60px
    "5xl": "var(--sketch-text-5xl)", // 4.5rem, 72px
    "6xl": "var(--sketch-text-6xl)", // 5.75rem, 92px
  },
  /** Line height, for the hand font at its real sizes (its letters sit small in the
   *  em, so it sets tighter than a UI face). tight: headlines · snug: titles and
   *  notes · normal: running text. */
  leading: {
    tight: 1,
    snug: 1.15,
    normal: 1.35,
  },
  /** Letter spacing for the uppercase label (eyebrow) style. */
  tracking: {
    label: "0.12em",
  },
} as const;

/** Control size tokens: the label size and inner padding of a control's box, for the
 *  `size` prop ("sm" | "md" | "lg") every boxed control takes. Bound to
 *  `--sketch-control-*`, which `data-density="compact"` steps down. */
export const control = {
  sm: { text: "var(--sketch-control-sm-text)", paddingY: "var(--sketch-control-sm-py)", paddingX: "var(--sketch-control-sm-px)" },
  md: { text: "var(--sketch-control-md-text)", paddingY: "var(--sketch-control-md-py)", paddingX: "var(--sketch-control-md-px)" },
  lg: { text: "var(--sketch-control-lg-text)", paddingY: "var(--sketch-control-lg-py)", paddingX: "var(--sketch-control-lg-px)" },
} as const;

export type SketchControlSize = keyof typeof control;
