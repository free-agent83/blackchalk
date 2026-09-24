import { useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { colors, space, typography } from "../tokens";
import { SketchCard, SketchIcon } from "../primitives";
import { sketchPanelSpring } from "../animations";
import { useDialogA11y } from "../_focus/useDialogA11y";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { PortalThemeScope } from "../theme/PortalThemeScope";
import { useResolvedPortalContainer } from "../_portal/PortalContainerContext";

type DrawerSide = "left" | "right" | "bottom";

interface SketchDrawerProps {
  open: boolean;
  onClose: () => void;
  /** Edge the drawer slides in from. Default "right". */
  side?: DrawerSide;
  /** Width (left/right) or height (bottom) in px. */
  size?: number;
  title?: string;
  children?: ReactNode;
  /**
   * Element the drawer portals into. Defaults to `document.body` (or the nearest
   * `SketchPortalProvider`). Pass an element inside a shadow root to keep the
   * drawer within an embed's stylesheet scope.
   */
  container?: Element | null;
  /**
   * Freeze `document.body` scroll while open (default `true`). Set `false` in an
   * embed so the drawer doesn't touch the host page's scroll.
   */
  lockScroll?: boolean;
  /** Accessible name when no `title` is shown. */
  "aria-label"?: string;
}

const slide = (side: DrawerSide) => {
  if (side === "left") return { initial: { x: "-100%" }, animate: { x: 0 }, exit: { x: "-100%" } };
  if (side === "bottom") return { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" } };
  return { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" } };
};

const panelPos = (side: DrawerSide, size: number): React.CSSProperties => {
  if (side === "left") return { top: 0, left: 0, bottom: 0, width: size, maxWidth: "90vw" };
  if (side === "bottom") return { left: 0, right: 0, bottom: 0, height: size, maxHeight: "85vh" };
  return { top: 0, right: 0, bottom: 0, width: size, maxWidth: "90vw" };
};

/** Slide-in side/bottom sheet for filters, detail panes or mobile nav. Portalled
 *  over a dimmed backdrop; closes on backdrop click or Escape. */
export const SketchDrawer = ({ open, onClose, side = "right", size = 360, title, children, container, lockScroll = true, "aria-label": ariaLabel }: SketchDrawerProps) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = `sketch-drawer-title-${useId().replace(/:/g, "")}`;
  useDialogA11y(panelRef, open, onClose, { lockScroll });
  const target = useResolvedPortalContainer(container);

  const anim = slide(side);

  if (!target) return null;

  return createPortal(
    <PortalThemeScope>
    <AnimatePresence>
      {open && (
        <motion.div
          key="drawer-backdrop"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{ position: "fixed", inset: 0, backgroundColor: colors.overlay, zIndex: 9999, fontFamily: "inherit" }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            aria-label={title ? undefined : ariaLabel}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            initial={anim.initial}
            animate={anim.animate}
            exit={anim.exit}
            transition={sketchPanelSpring}
            style={{ position: "absolute", outline: "none", ...panelPos(side, size) }}
          >
            <SketchCard surface block padding={space[5]} style={{ width: "100%", height: "100%", boxSizing: "border-box", overflow: "auto" }}>
              {title && (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: space[4] }}>
                  <span id={titleId} style={{ fontSize: typography.size.lg, fontWeight: 700, color: colors.fg }}>{title}</span>
                  {/* eslint-disable-next-line no-restricted-syntax */}
                  <button
                    className="sketch-interactive sketch-kb-focus"
                    onClick={onClose}
                    aria-label="Close"
                    style={{ position: "relative", display: "flex", alignItems: "center", cursor: "pointer", color: colors.muted, padding: space[1], border: "none", background: "none" }}
                  >
                    <SketchFocusHalo overhang={2} />
                    <SketchIcon name="close" size={18} />
                  </button>
                </div>
              )}
              {children}
            </SketchCard>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    </PortalThemeScope>,
    target,
  );
};
