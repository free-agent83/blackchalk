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
  surface:     1,
  interactive: 2,
} as const;

export const typography = {
  /** Hand-drawn font — resolves via `--sketch-font` in index.css so the whole
   *  design system swaps with one variable. Falls back to `cursive` if the
   *  variable is missing or the linked font hasn't loaded. */
  fontFamily: "var(--sketch-font)",
} as const;
