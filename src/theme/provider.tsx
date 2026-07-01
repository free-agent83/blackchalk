import { useMemo, type ReactNode, type CSSProperties } from "react";
import { deriveTokens, type SketchTheme, type SketchMode } from "./contract";
import { ThemeScopeContext, type ThemeScopeValue } from "./ThemeScopeContext";

interface SketchThemeProviderProps {
  theme: SketchTheme;
  /** Apply the `.sketch-paper` background (dotted grid + bg + font). Default true. */
  paper?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/**
 * Scope a theme to a subtree. Sets the derived `--sketch-*` variables as inline
 * custom properties on a wrapping element, so descendants re-skin without any
 * global mutation. Render multiple providers side by side to show themes together.
 */
export function SketchThemeProvider({ theme, paper = true, className, style, children }: SketchThemeProviderProps) {
  const vars = useMemo(() => deriveTokens(theme) as CSSProperties, [theme]);
  const mode: SketchMode = theme.mode === "dark" ? "dark" : "light";
  const scope = useMemo<ThemeScopeValue>(() => ({ vars, mode }), [vars, mode]);
  const cls = `${paper ? "sketch-paper" : ""}${className ? ` ${className}` : ""}`.trim();
  return (
    <ThemeScopeContext.Provider value={scope}>
      <div data-theme={mode === "dark" ? "dark" : undefined} className={cls || undefined} style={{ ...vars, ...style }}>
        {children}
      </div>
    </ThemeScopeContext.Provider>
  );
}
