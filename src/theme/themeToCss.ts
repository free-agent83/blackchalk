import { deriveTokens, type SketchTheme } from "./contract";

/**
 * Emit a theme as a static CSS rule. Defaults to `:root`; pass a scoped selector
 * (e.g. `[data-sketch-theme="chalkboard"]`) to register multiple themes a host
 * switches between by attribute — exactly the live-swap pattern hosts already use.
 */
export function themeToCss(theme: SketchTheme, selector = ":root"): string {
  const tokens = deriveTokens(theme);
  const body = Object.entries(tokens)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join("\n");
  return `${selector} {\n${body}\n}`;
}
