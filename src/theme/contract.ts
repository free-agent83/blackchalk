/**
 * Theme contract. A theme is authored SMALL — `bg`, `fg`, an `ink` ramp base, a
 * font, and optional texture — and the full `--sketch-*` token set is DERIVED.
 *
 * The derivation encodes the monochrome rule: every `muted / border / fill / …`
 * token is the single `ink` colour at a fixed opacity stop, so a well-formed
 * theme cannot drift off-hue. Only `texture.dot` may carry a decorative accent.
 */

export type SketchMode = "light" | "dark";

export interface SketchFont {
  /** CSS font-family applied to `--sketch-font`. */
  family: string;
  /**
   * Optional optical-size compensation, in percent, for a face whose glyphs draw
   * unusually small or large. Applied by the host at the `@font-face` level
   * (`size-adjust`); it can't be a runtime CSS variable. The bundled Caveat does
   * not use it: the type scale is set in its real sizes instead.
   */
  sizeAdjust?: number;
  lineHeight?: number;
}

export interface SketchTexture {
  /** Grid-dot colour — may carry a single decorative accent hue. Default ink @ 5% (6% dark). */
  dot?: string;
  /** Grid cell size in px. Default 16. */
  size?: number;
  /** Whether the dotted paper grid is shown. Default true. */
  on?: boolean;
}

export interface SketchTheme {
  /** Stable id (used as the `[data-sketch-theme]` value when emitted as CSS). */
  id: string;
  mode?: SketchMode;
  /** Page / paper background. */
  bg: string;
  /** Solid primary ink (text colour). */
  fg: string;
  /**
   * Base monochrome colour for the alpha ramp, as an `"R, G, B"` triple
   * (e.g. `"0, 0, 0"` light, `"255, 255, 255"` dark, `"60, 42, 33"` dark-brown).
   */
  ink: string;
  /** Stronger foreground emphasis. Default ink @ 65%. */
  accent?: string;
  /** Modal/dialog scrim. Default `rgba(0, 0, 0, 0.42)`. */
  overlay?: string;
  font?: SketchFont;
  /**
   * A second face for running text: `SketchText`'s lead, body, label and caption
   * styles. Derived to `--sketch-font-body`; left unset, they use `font`.
   */
  bodyFont?: SketchFont;
  texture?: SketchTexture;
  /**
   * How far every drawn line wanders, as a multiple of the system's own values:
   * 1 is the default, 0.5 calm, 1.5 scrappy (capped at 3). Derived to
   * `--sketch-roughness`, which every component reads when it draws.
   */
  roughness?: number;
  /** Escape hatch — override any derived `--sketch-*` var by its full name. */
  overrides?: Record<string, string>;
}

const withAlpha = (ink: string, a: number) => `rgba(${ink}, ${a})`;

/** Derive the full `--sketch-*` token set from a compact theme spec. */
export function deriveTokens(t: SketchTheme): Record<string, string> {
  const tex = t.texture ?? {};
  // Light ink on a dark ground reads fainter at the same alpha, so the structural
  // stops (border, light wash, grid dot) are one notch stronger in dark mode.
  const dark = t.mode === "dark";
  const tokens: Record<string, string> = {
    "--sketch-bg": t.bg,
    "--sketch-fg": t.fg,
    // 0.55, not lower: muted text must meet WCAG AA (4.5:1) on the paper bg.
    "--sketch-muted": withAlpha(t.ink, 0.55),
    "--sketch-border": withAlpha(t.ink, dark ? 0.3 : 0.2),
    "--sketch-light": withAlpha(t.ink, dark ? 0.08 : 0.07),
    "--sketch-accent": t.accent ?? withAlpha(t.ink, 0.65),
    "--sketch-overlay": t.overlay ?? "rgba(0, 0, 0, 0.42)",
    "--sketch-grid-dot": tex.on === false ? "transparent" : tex.dot ?? withAlpha(t.ink, dark ? 0.06 : 0.05),
    "--sketch-grid-size": `${tex.size ?? 16}px`,
    "--sketch-fill-strong": withAlpha(t.ink, 0.8),
    "--sketch-fill-mid": withAlpha(t.ink, 0.5),
    "--sketch-fill-light": withAlpha(t.ink, 0.25),
    "--sketch-fill-faint": withAlpha(t.ink, 0.1),
    "--sketch-fill-ghost": withAlpha(t.ink, 0.05),
    "--sketch-roughness": String(t.roughness ?? 1),
  };
  if (t.font?.family) tokens["--sketch-font"] = t.font.family;
  if (t.bodyFont?.family) tokens["--sketch-font-body"] = t.bodyFont.family;
  return { ...tokens, ...(t.overrides ?? {}) };
}
