import { useMemo, type ReactNode, type CSSProperties } from "react";
import { deriveTokens, type SketchTheme } from "./contract";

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
  const cls = `${paper ? "sketch-paper" : ""}${className ? ` ${className}` : ""}`.trim();
  return (
    <div data-theme={theme.mode === "dark" ? "dark" : undefined} className={cls || undefined} style={{ ...vars, ...style }}>
      {children}
    </div>
  );
}
