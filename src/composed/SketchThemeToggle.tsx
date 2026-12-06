/**
 * A switch that flips the page between light and dark (`data-theme` on the document root) and
 * remembers the choice in `localStorage`. It is a SketchToggle: the ref reaches its checkbox input,
 * and `size`, `label` and native props pass through (`docs/contract.md`). `onThemeChange` hears the
 * new theme.
 * Not for theming a subtree, set `data-theme` on it or use SketchThemeProvider.
 */
import { forwardRef, useEffect, useState } from "react";
import { SketchToggle, type SketchToggleProps } from "../primitives/SketchToggle";
import { typography } from "../tokens";

type Theme = "light" | "dark";

const STORAGE_KEY = "sketch-theme";

function readTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function applyTheme(t: Theme) {
  if (t === "dark") document.documentElement.setAttribute("data-theme", "dark");
  else document.documentElement.removeAttribute("data-theme");
  try {
    localStorage.setItem(STORAGE_KEY, t);
  } catch {
    /* ignore */
  }
}

export interface SketchThemeToggleProps
  extends Omit<SketchToggleProps, "checked" | "defaultChecked" | "onCheckedChange" | "onChange" | "value"> {
  /** Default "Dark mode". */
  label?: SketchToggleProps["label"];
  /** Called with the new theme after it is applied. */
  onThemeChange?: (theme: "light" | "dark") => void;
}

/* @__PURE__ */
export const SketchThemeToggle = forwardRef<HTMLInputElement, SketchThemeToggleProps>(function SketchThemeToggle(
  { label = "Dark mode", onThemeChange, style, ...rest },
  ref,
) {
  const [theme, setTheme] = useState<Theme>(readTheme);

  // Reconcile in case the pre-render script in index.html applied a theme
  // before React mounted.
  useEffect(() => {
    setTheme(readTheme());
  }, []);

  const onChange = (checked: boolean) => {
    const next: Theme = checked ? "dark" : "light";
    setTheme(next);
    applyTheme(next);
    onThemeChange?.(next);
  };

  return (
    <SketchToggle
      ref={ref}
      {...rest}
      checked={theme === "dark"}
      onCheckedChange={onChange}
      label={label}
      data-state={theme}
      style={{
        fontSize: typography.size.sm,
        color: "var(--sketch-fg)",
        ...style,
      }}
    />
  );
});
