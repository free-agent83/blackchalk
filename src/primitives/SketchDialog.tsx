import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { SketchCard } from "./SketchCard";
import { sketchPanelSpring } from "../animations";

interface SketchDialogProps {
  open?: boolean;
  children?: ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export const SketchDialog = ({ open, children, className, style }: SketchDialogProps) => {
  return createPortal(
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
    </AnimatePresence>,
    document.body,
  );
};
