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

interface SketchModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children?: ReactNode;
  /**
   * Element the modal portals into. Defaults to `document.body` (or the nearest
   * `SketchPortalProvider`). Pass an element inside a shadow root to keep the modal
   * within an embed's stylesheet scope.
   */
  container?: Element | null;
  /**
   * Freeze `document.body` scroll while open (default `true`). Set `false` in an
   * embed so the modal doesn't touch the host page's scroll.
   */
  lockScroll?: boolean;
  /** Accessible name when no `title` is shown. */
  "aria-label"?: string;
}

export const SketchModal = ({ open, onClose, title, children, container, lockScroll = true, "aria-label": ariaLabel }: SketchModalProps) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = `sketch-modal-title-${useId().replace(/:/g, "")}`;
  useDialogA11y(panelRef, open, onClose, { lockScroll });
  const target = useResolvedPortalContainer(container);
  if (!target) return null;

  return createPortal(
    <PortalThemeScope>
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
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            aria-label={title ? undefined : ariaLabel}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 20, scale: 0.92, rotate: -0.5 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={sketchPanelSpring}
            style={{ outline: "none" }}
          >
            <SketchCard
              surface
              style={{
                minWidth: 320,
                maxWidth: "90vw",
                maxHeight: "80vh",
                overflow: "auto",
                padding: space[6],
              }}
            >
              {title && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: space[4],
                  }}
                >
                  <span id={titleId} style={{ fontSize: typography.size.lg, fontWeight: 700, color: colors.fg }}>
                    {title}
                  </span>
                  {/* eslint-disable-next-line no-restricted-syntax */}
                  <button
                    className="sketch-interactive sketch-kb-focus"
                    onClick={onClose}
                    aria-label="Close"
                    style={{
                      position: "relative",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      padding: space[1],
                      border: "none",
                      background: "none",
                      color: "inherit",
                    }}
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
