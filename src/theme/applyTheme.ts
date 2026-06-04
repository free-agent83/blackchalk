import { deriveTokens, type SketchTheme } from "./contract";

/**
 * Apply a theme imperatively by setting the derived `--sketch-*` variables (as
 * inline custom properties) on an element. Inline custom properties win over any
 * stylesheet defaults, so this overrides `sketch.css` on the target subtree.
 */
export function applyTheme(theme: SketchTheme, el: HTMLElement = document.documentElement): void {
  const tokens = deriveTokens(theme);
  for (const [k, v] of Object.entries(tokens)) el.style.setProperty(k, v);
  if (theme.mode === "dark") el.setAttribute("data-theme", "dark");
  else el.removeAttribute("data-theme");
}
