import type { ReactNode } from "react";
import { PortalContainerContext } from "./PortalContainerContext";

interface SketchPortalProviderProps {
  /**
   * The element every descendant overlay portals into instead of `document.body`.
   * Typically an element inside an (open) shadow root, so overlays stay within the
   * embed's stylesheet scope. `null` is allowed (e.g. before a shadow root has
   * mounted) — overlays then fall back to `document.body` until it's set.
   */
  container: Element | null;
  children: ReactNode;
}

/**
 * Set the portal target for every Sketch overlay (Dialog / Modal / Drawer) in a
 * subtree at once, so an embed configures it in one place rather than passing
 * `container` to each overlay. Overlays with an explicit `container` prop still
 * override this. With no provider in the tree, overlays keep their `document.body`
 * default — this is purely additive.
 */
export function SketchPortalProvider({ container, children }: SketchPortalProviderProps) {
  return <PortalContainerContext.Provider value={container}>{children}</PortalContainerContext.Provider>;
}
