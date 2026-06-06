import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { colors } from "../tokens";
import { SketchCard } from "../primitives";
import { sketchPanelSpring } from "../animations";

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
export const SketchDrawer = ({ open, onClose, side = "right", size = 360, title, children }: SketchDrawerProps) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const anim = slide(side);

  return createPortal(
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
            onClick={(e) => e.stopPropagation()}
            initial={anim.initial}
            animate={anim.animate}
            exit={anim.exit}
            transition={sketchPanelSpring}
            style={{ position: "absolute", ...panelPos(side, size) }}
          >
            <SketchCard surface block padding={20} style={{ width: "100%", height: "100%", boxSizing: "border-box", overflow: "auto" }}>
              {title && (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                  <span style={{ fontSize: "1.15rem", fontWeight: 700, color: colors.fg }}>{title}</span>
                  <span
                    className="sketch-interactive"
                    onClick={onClose}
                    role="button"
                    aria-label="Close"
                    style={{ cursor: "pointer", fontSize: "1.3rem", color: colors.muted, lineHeight: 1, padding: "0 4px" }}
                  >
                    &times;
                  </span>
                </div>
              )}
              {children}
            </SketchCard>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
