/**
 * A centred dialog over a dimmed backdrop that blocks the page: a confirmation, a short form, a
 * message that needs an answer. Opens from `open` (controlled) or from a `trigger`; closes on
 * Escape, a click on the backdrop or a close button. Focus moves in on open, stays inside while
 * open and returns to what opened it. Built on a Radix Dialog; the page behind is inert and
 * does not scroll.
 *
 *   <SketchModal open={open} onClose={() => setOpen(false)} title="Delete project?">…</SketchModal>
 *
 * For a richer header use the parts instead of `title`: `SketchModalTitle` names the dialog
 * (aria-labelledby) and `SketchModalDescription` describes it (aria-describedby); a
 * `SketchModalClose` around a button closes it. Embeds: pass `container`, or wrap the tree in
 * SketchPortalProvider, and `lockScroll={false}` to leave the host page's scroll alone.
 * Not for an edge-anchored panel (SketchDrawer) or a panel that leaves the page live
 * (SketchDialog).
 */
import { forwardRef, type ComponentPropsWithoutRef, type ReactElement, type ReactNode } from "react";
import { SketchDialogLayer } from "../_behaviour/SketchDialogLayer";
import { SketchDialogTitle, SketchDialogDescription, SketchDialogClose, SketchDialogCloseButton } from "../_behaviour/SketchDialogParts";
import { SketchCard } from "../primitives";
import { space } from "../tokens";

export interface SketchModalProps extends Omit<ComponentPropsWithoutRef<"div">, "title" | "dir"> {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Called when it closes. A convenience beside `onOpenChange`. */
  onClose?: () => void;
  /** One element that opens it, usually a SketchButton. */
  trigger?: ReactElement;
  /** A header with this text and a close button. Without it, name the modal with `aria-label` or a `SketchModalTitle`. */
  title?: string;
  /**
   * Element the modal portals into. Defaults to `document.body` (or the nearest
   * `SketchPortalProvider`). Pass an element inside a shadow root to keep the modal within an
   * embed's stylesheet scope.
   */
  container?: Element | null;
  /**
   * Freeze `document.body` scroll while open (default `true`). Set `false` in an embed so the
   * modal doesn't touch the host page's scroll.
   */
  lockScroll?: boolean;
  children?: ReactNode;
}

/* @__PURE__ */
export const SketchModal = forwardRef<HTMLDivElement, SketchModalProps>(function SketchModal(
  { title, children, ...rest },
  ref,
) {
  return (
    <SketchDialogLayer
      ref={ref}
      modal
      zIndex={9999}
      panelStyle={{ inset: 0, margin: "auto", width: "fit-content", height: "fit-content", maxWidth: "90vw" }}
      panelMotion={{
        initial: { opacity: 0, y: 20, scale: 0.92, rotate: -0.5 },
        animate: { opacity: 1, y: 0, scale: 1, rotate: 0 },
        exit: { opacity: 0, y: 12, scale: 0.96 },
      }}
      {...rest}
    >
      <SketchCard
        surface
        style={{ minWidth: 320, maxWidth: "90vw", maxHeight: "80vh", overflow: "auto", padding: space[6] }}
      >
        {title && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: space[4] }}>
            <SketchDialogTitle>{title}</SketchDialogTitle>
            <SketchDialogCloseButton />
          </div>
        )}
        {children}
      </SketchCard>
    </SketchDialogLayer>
  );
});

export const SketchModalTitle = SketchDialogTitle;
export const SketchModalDescription = SketchDialogDescription;
export const SketchModalClose = SketchDialogClose;
export type { SketchDialogTitleProps as SketchModalTitleProps, SketchDialogDescriptionProps as SketchModalDescriptionProps } from "../_behaviour/SketchDialogParts";
