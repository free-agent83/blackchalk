import { createContext, useContext } from "react";

/**
 * The portal target every Sketch overlay (Dialog / Modal / Drawer) mounts into.
 *
 * `undefined` means "no provider in the tree" — overlays fall back to their own
 * `document.body` default, so existing consumers are unaffected. A
 * `SketchPortalProvider` sets this once (e.g. to a `Element` inside a shadow root)
 * and every overlay beneath it inherits the target without threading a prop through.
 *
 * An explicit `container` prop on an overlay always wins over this context.
 */
export const PortalContainerContext = createContext<Element | null | undefined>(undefined);

/** Read the inherited portal container (from the nearest SketchPortalProvider). */
export const useSketchPortalContainer = () => useContext(PortalContainerContext);

/**
 * Resolve the portal target for one overlay: an explicit `container` prop wins,
 * then the nearest `SketchPortalProvider`, then `document.body` (the historical
 * default — zero change for consumers who set neither). Returns `null` only in a
 * non-DOM environment (SSR) with no container supplied, in which case the caller
 * should skip portalling.
 */
export function useResolvedPortalContainer(container?: Element | null): Element | null {
  const inherited = useSketchPortalContainer();
  if (container != null) return container;
  if (inherited != null) return inherited;
  return typeof document !== "undefined" ? document.body : null;
}
