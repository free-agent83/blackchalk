import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { colors } from "../tokens";
import { SketchCard, SketchIcon } from "../primitives";
import { sketchPanelSpring } from "../animations";

interface SketchModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children?: ReactNode;
}

export const SketchModal = ({ open, onClose, title, children }: SketchModalProps) => {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="sketch-modal-backdrop"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: colors.overlay,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            fontFamily: "inherit",
          }}
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 20, scale: 0.92, rotate: -0.5 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={sketchPanelSpring}
          >
            <SketchCard
              surface
              style={{
                minWidth: 320,
                maxWidth: "90vw",
                maxHeight: "80vh",
                overflow: "auto",
                padding: 24,
              }}
            >
              {title && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 16,
                  }}
                >
                  <span style={{ fontSize: "1.15rem", fontWeight: 700, color: colors.fg }}>
                    {title}
                  </span>
                  <span
                    className="sketch-interactive"
                    onClick={onClose}
                    role="button"
                    aria-label="Close"
                    style={{
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      padding: 4,
                    }}
                  >
                    <SketchIcon name="close" size={18} />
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
