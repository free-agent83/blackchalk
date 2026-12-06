/**
 * Low-level dialog shell: a centred, drawn panel over the page, with no dimmed backdrop. It is
 * non-modal by default (the page behind stays live and a click outside does not close it);
 * pass `modal` to block the page and close on an outside click. Escape closes it either way.
 * Open it with `open` (controlled), `defaultOpen` plus a `trigger`, and listen with
 * `onOpenChange`. Name it with `aria-label`, or with a `SketchModalTitle` inside.
 * Not for a blocking question with a dimmed backdrop (SketchModal) or an edge-anchored panel
 * (SketchDrawer).
 */
import { forwardRef, type ComponentPropsWithoutRef, type ReactElement, type ReactNode } from "react";
import { SketchDialogLayer } from "../_behaviour/SketchDialogLayer";
import { SketchCard } from "./SketchCard";

export interface SketchDialogProps extends Omit<ComponentPropsWithoutRef<"div">, "title" | "dir"> {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Called when it closes (Escape, an outside click when modal, a close button). */
  onClose?: () => void;
  /** One element that opens it, usually a SketchButton. */
  trigger?: ReactElement;
  /** Block the page behind and close on an outside click. Default false. */
  modal?: boolean;
  /**
   * Element the dialog portals into. Defaults to `document.body` (or the nearest
   * `SketchPortalProvider`). Pass an element inside a shadow root to keep the dialog within an
   * embed's stylesheet scope.
   */
  container?: Element | null;
  /** Freeze the page's scroll while open. Only matters with `modal`. Default true. */
  lockScroll?: boolean;
  children?: ReactNode;
}

/* @__PURE__ */
export const SketchDialog = forwardRef<HTMLDivElement, SketchDialogProps>(function SketchDialog(
  { modal = false, children, ...rest },
  ref,
) {
  return (
    <SketchDialogLayer
      ref={ref}
      modal={modal}
      backdrop={false}
      zIndex={9998}
      panelStyle={{ inset: 0, margin: "auto", width: "fit-content", height: "fit-content", maxWidth: "90vw" }}
      panelMotion={{
        initial: { opacity: 0, y: 18, scale: 0.92, rotate: -0.4 },
        animate: { opacity: 1, y: 0, scale: 1, rotate: 0 },
        exit: { opacity: 0, y: 10, scale: 0.96 },
      }}
      {...rest}
    >
      <SketchCard surface padding={0}>
        {children}
      </SketchCard>
    </SketchDialogLayer>
  );
});
