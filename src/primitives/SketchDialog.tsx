import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { SketchCard } from "./SketchCard";
import { sketchPanelSpring } from "../animations";
import { PortalThemeScope } from "../theme/PortalThemeScope";
import { useResolvedPortalContainer } from "../_portal/PortalContainerContext";

interface SketchDialogProps {
  open?: boolean;
  children?: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  /**
   * Element the dialog portals into. Defaults to `document.body` (or the nearest
   * `SketchPortalProvider`). Pass an element inside a shadow root to keep the
   * dialog within an embed's stylesheet scope.
   */
  container?: Element | null;
  /** Accessible name for the dialog (or use aria-labelledby). */
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

/**
 * Low-level non-modal dialog shell: a centred, click-through (pointer-events:none
 * backdrop) panel. It carries `role="dialog"` and a label, but does NOT trap focus
 * or lock scroll — for a true modal with focus management use SketchModal.
 */
export const SketchDialog = ({
  open,
  children,
  className,
  style,
  container,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: SketchDialogProps) => {
  const target = useResolvedPortalContainer(container);
  if (!target) return null;
  return createPortal(
    <PortalThemeScope>
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: "fixed",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9998,
            pointerEvents: "none",
            fontFamily: "inherit",
          }}
        >
          <motion.div
            role="dialog"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledby}
            initial={{ opacity: 0, y: 18, scale: 0.92, rotate: -0.4 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={sketchPanelSpring}
            className={className}
            style={{ pointerEvents: "auto", ...style }}
          >
            <SketchCard surface padding={0}>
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
