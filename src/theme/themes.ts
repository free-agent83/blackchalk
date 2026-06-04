import type { SketchTheme } from "./contract";

/**
 * The public default theme — a neutral pen-and-paper / greyscale look. Reproduces
 * `sketch.css`'s `:root` defaults exactly via derivation. Swappable, not privileged:
 * any host can pass its own theme instead.
 */
export const defaultTheme: SketchTheme = {
  id: "pen-paper",
  mode: "light",
  bg: "hsl(0, 0%, 97%)",
  fg: "hsl(0, 0%, 13%)",
  ink: "0, 0, 0",
  accent: "hsl(0, 0%, 35%)",
  font: { family: "'Gloria Hallelujah', cursive" },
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
  font: { family: "'Gloria Hallelujah', cursive" },
};
