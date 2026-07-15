import { forwardRef, type KeyboardEvent, type ReactNode } from "react";
import { motion } from "motion/react";
import { sketchSpring } from "../animations";
import { colors } from "../tokens";
import { SketchDivider } from "./SketchDivider";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";

interface SketchTabProps {
  active?: boolean;
  children?: ReactNode;
  onClick?: () => void;
  style?: React.CSSProperties;
  /** Roving tabindex — the active tab is 0, the rest -1 (set by SketchTabs). */
  tabIndex?: number;
  id?: string;
  /** id of the tabpanel this tab controls. */
  "aria-controls"?: string;
  /** Arrow-key navigation handler supplied by SketchTabs. */
  onKeyDown?: (e: KeyboardEvent<HTMLDivElement>) => void;
}

export const SketchTab = /* @__PURE__ */ forwardRef<HTMLDivElement, SketchTabProps>(
  ({ active, children, onClick, style, tabIndex, id, "aria-controls": ariaControls, onKeyDown }, ref) => {
    const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();

    const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      revealFocus();
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onClick?.();
        return;
      }
      onKeyDown?.(e);
    };

    return (
      <div
        ref={ref}
        role="tab"
        id={id}
        aria-selected={active}
        aria-controls={ariaControls}
        tabIndex={tabIndex}
        className="sketch-interactive"
        onClick={onClick}
        onKeyDown={handleKeyDown}
        {...focusBind}
        style={{
          flex: 1,
          textAlign: "center",
          cursor: "pointer",
          padding: "0.5rem 0.875rem",
          fontSize: "1.3rem",
          fontFamily: "inherit",
          fontWeight: active ? 700 : 400,
          color: active ? colors.fg : colors.muted,
          position: "relative",
          outline: "none",
          ...style,
        }}
      >
        <SketchFocusHalo visible={keyboardFocus} overhang={2} />
        <motion.span
          initial={false}
          animate={{ y: active ? -1 : 0, scale: active ? 1.03 : 1 }}
          transition={sketchSpring}
          style={{ display: "inline-block" }}
        >
          {children}
        </motion.span>
        {active && (
          <motion.div
            layoutId="sketch-tab-indicator"
            transition={sketchSpring}
            style={{
              position: "absolute",
              bottom: 0,
              left: "10%",
              width: "80%",
            }}
          >
            <SketchDivider style={{ display: "block", width: "100%" }} />
          </motion.div>
        )}
      </div>
    );
  },
);

SketchTab.displayName = "SketchTab";
