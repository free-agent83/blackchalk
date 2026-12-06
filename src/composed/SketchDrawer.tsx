/**
 * A slide-in sheet from the left, right or bottom edge, over a dimmed backdrop: filters, a
 * detail pane, mobile navigation. Opens from `open` (controlled) or from a `trigger`; closes
 * on Escape, a click on the backdrop or its close button. Focus is trapped while open and
 * returns to what opened it. Built on a Radix Dialog.
 *
 * Name it with `title` (a header with a close button) or with the parts: `SketchDrawerTitle`,
 * `SketchDrawerDescription` and `SketchDrawerClose` work like the modal's. Inside a
 * SketchPhoneFrame it slides over the phone's screen. Embeds: pass `container`, or wrap in
 * SketchPortalProvider, and `lockScroll={false}`.
 * Not for a centred dialog (SketchModal) or a list of actions (SketchDropdown).
 */
import { forwardRef, type ComponentPropsWithoutRef, type CSSProperties, type ReactElement, type ReactNode } from "react";
import { SketchDialogLayer, type PanelMotion } from "../_behaviour/SketchDialogLayer";
import {
  SketchDialogTitle,
  SketchDialogDescription,
  SketchDialogClose,
  SketchDialogCloseButton,
} from "../_behaviour/SketchDialogParts";
import { SketchCard } from "../primitives";
import { colors, space } from "../tokens";

export type SketchDrawerSide = "left" | "right" | "bottom";

export interface SketchDrawerProps extends Omit<ComponentPropsWithoutRef<"div">, "title" | "dir"> {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Called when it closes. A convenience beside `onOpenChange`. */
  onClose?: () => void;
  /** One element that opens it, usually a SketchButton. */
  trigger?: ReactElement;
  /** Edge the drawer slides in from. Default "right". */
  side?: SketchDrawerSide;
  /** Width (left/right) or height (bottom) in px. Default 360. */
  size?: number;
  /** A header with this text and a close button. */
  title?: string;
  /**
   * Element the drawer portals into. Defaults to `document.body` (or the nearest
   * `SketchPortalProvider`). Pass an element inside a shadow root to keep the drawer within an
   * embed's stylesheet scope.
   */
  container?: Element | null;
  /** Freeze `document.body` scroll while open (default `true`). Set `false` in an embed. */
  lockScroll?: boolean;
  children?: ReactNode;
}

const slide = (side: SketchDrawerSide): PanelMotion => {
  if (side === "left") return { initial: { x: "-100%" }, animate: { x: 0 }, exit: { x: "-100%" } };
  if (side === "bottom") return { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" } };
  return { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" } };
};

const panelPos = (side: SketchDrawerSide, size: number): CSSProperties => {
  if (side === "left") return { top: 0, left: 0, bottom: 0, width: size, maxWidth: "90vw" };
  if (side === "bottom") return { left: 0, right: 0, bottom: 0, height: size, maxHeight: "85vh" };
  return { top: 0, right: 0, bottom: 0, width: size, maxWidth: "90vw" };
};

/* @__PURE__ */
export const SketchDrawer = forwardRef<HTMLDivElement, SketchDrawerProps>(function SketchDrawer(
  { side = "right", size = 360, title, children, ...rest },
  ref,
) {
  return (
    <SketchDialogLayer
      ref={ref}
      modal
      zIndex={9999}
      panelStyle={panelPos(side, size)}
      panelMotion={slide(side)}
      data-side={side}
      {...rest}
    >
      <SketchCard
        surface
        block
        padding={space[5]}
        style={{ width: "100%", height: "100%", boxSizing: "border-box", overflow: "auto" }}
      >
        {title && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: space[4] }}>
            <SketchDialogTitle>{title}</SketchDialogTitle>
            <SketchDialogCloseButton color={colors.muted} />
          </div>
        )}
        {children}
      </SketchCard>
    </SketchDialogLayer>
  );
});

export const SketchDrawerTitle = SketchDialogTitle;
export const SketchDrawerDescription = SketchDialogDescription;
export const SketchDrawerClose = SketchDialogClose;
