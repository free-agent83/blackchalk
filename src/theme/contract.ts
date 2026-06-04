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
   * Optical-size compensation (e.g. Caveat renders small and needs ~175). Kept
   * here so it can't drift from `family`; applied by the host at the `@font-face`
   * level (`size-adjust`) — it can't be expressed as a runtime CSS variable.
   */
  sizeAdjust?: number;
  lineHeight?: number;
}

export interface SketchTexture {
  /** Grid-dot colour — may carry a single decorative accent hue. Default ink @ 5%. */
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
  texture?: SketchTexture;
  /** Escape hatch — override any derived `--sketch-*` var by its full name. */
  overrides?: Record<string, string>;
}

const withAlpha = (ink: string, a: number) => `rgba(${ink}, ${a})`;

/** Derive the full `--sketch-*` token set from a compact theme spec. */
export function deriveTokens(t: SketchTheme): Record<string, string> {
  const tex = t.texture ?? {};
  const tokens: Record<string, string> = {
    "--sketch-bg": t.bg,
    "--sketch-fg": t.fg,
    "--sketch-muted": withAlpha(t.ink, 0.4),
    "--sketch-border": withAlpha(t.ink, 0.2),
    "--sketch-light": withAlpha(t.ink, 0.07),
    "--sketch-accent": t.accent ?? withAlpha(t.ink, 0.65),
    "--sketch-overlay": t.overlay ?? "rgba(0, 0, 0, 0.42)",
    "--sketch-grid-dot": tex.on === false ? "transparent" : tex.dot ?? withAlpha(t.ink, 0.05),
    "--sketch-grid-size": `${tex.size ?? 16}px`,
    "--sketch-fill-strong": withAlpha(t.ink, 0.8),
    "--sketch-fill-mid": withAlpha(t.ink, 0.5),
    "--sketch-fill-light": withAlpha(t.ink, 0.25),
    "--sketch-fill-faint": withAlpha(t.ink, 0.1),
    "--sketch-fill-ghost": withAlpha(t.ink, 0.05),
  };
  if (t.font?.family) tokens["--sketch-font"] = t.font.family;
  return { ...tokens, ...(t.overrides ?? {}) };
}
