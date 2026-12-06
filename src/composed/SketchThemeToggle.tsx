import { useEffect, useState } from "react";
import { SketchToggle } from "../primitives";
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

interface SketchThemeToggleProps {
  label?: string;
  style?: React.CSSProperties;
}

export const SketchThemeToggle = ({ label = "Dark mode", style }: SketchThemeToggleProps) => {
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
  };

  return (
    <SketchToggle
      checked={theme === "dark"}
      onCheckedChange={onChange}
      label={label}
      style={{
        fontSize: typography.size.sm,
        color: "var(--sketch-fg)",
        ...style,
      }}
    />
  );
};
