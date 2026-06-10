import type { SketchTheme } from "./contract";

/**
 * The public default theme — a neutral pen-and-paper / greyscale look. Reproduces
 * `sketch.css`'s `:root` defaults exactly via derivation. Swappable, not privileged:
 * any host can pass its own theme instead.
 *
 * Deliberately carries NO `font` — the font lives in exactly one place,
 * `--sketch-font` (see `sketch.css` / `fonts.css`). If a theme set `font.family`
 * here, `deriveTokens` would write `--sketch-font` inline and shadow the host's
 * var inside the provider, so the host could no longer swap the font. Omitting it
 * lets `--sketch-font` always win.
 */
export const defaultTheme: SketchTheme = {
  id: "pen-paper",
  mode: "light",
  bg: "hsl(0, 0%, 97%)",
  fg: "hsl(0, 0%, 13%)",
  ink: "0, 0, 0",
  accent: "hsl(0, 0%, 35%)",
};

/** Built-in dark variant — reproduces the `[data-theme="dark"]` block. */
export const darkTheme: SketchTheme = {
  id: "dark",
  mode: "dark",
  bg: "hsl(0, 0%, 10%)",
  fg: "hsl(0, 0%, 93%)",
  ink: "255, 255, 255",
  accent: "hsl(0, 0%, 78%)",
  overlay: "rgba(0, 0, 0, 0.65)",
};
