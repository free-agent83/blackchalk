import type { ReactNode } from "react";
import { useThemeScope } from "./ThemeScopeContext";

/**
 * Re-apply the nearest SketchThemeProvider's theme inside a portal. Portalled
 * surfaces (modal, dialog, drawer) mount on `document.body` — OUTSIDE the provider's
 * wrapper `<div>` — so its scoped `--sketch-*` vars never reach them and they fall
 * back to the light `:root` defaults. Wrapping the portal content here re-establishes
 * those vars (and `data-theme`) at the portal root. With no provider in the tree it
 * renders children untouched, so a global `<html data-theme="dark">` still cascades.
 *
 * The wrapper uses `display: contents` — it generates no box, so it can't disturb the
 * fixed-position backdrop's layout, but its inherited custom properties still flow to
 * the portalled children.
 */
export function PortalThemeScope({ children }: { children: ReactNode }) {
  const scope = useThemeScope();
  if (!scope) return <>{children}</>;
  return (
    <div data-theme={scope.mode === "dark" ? "dark" : undefined} style={{ display: "contents", ...scope.vars }}>
      {children}
    </div>
  );
}
