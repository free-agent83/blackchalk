import { createContext, useContext, type CSSProperties } from "react";
import type { SketchMode } from "./contract";

/** The nearest provider's resolved theme, carried across portal boundaries. */
export interface ThemeScopeValue {
  /** Derived `--sketch-*` custom properties from the nearest SketchThemeProvider. */
  vars: CSSProperties;
  mode: SketchMode;
}

/**
 * Carries the active SketchThemeProvider scope so portalled surfaces can re-apply
 * it on `document.body`, where the provider's wrapper `<div>` no longer reaches.
 * `null` when no provider is in the tree (global `<html data-theme>` / `:root`
 * defaults already cascade everywhere, portals included).
 */
export const ThemeScopeContext = createContext<ThemeScopeValue | null>(null);

export const useThemeScope = () => useContext(ThemeScopeContext);
