import { forwardRef, type KeyboardEvent, type ReactNode } from "react";
import { motion } from "motion/react";
import { sketchSpring } from "../animations";
import { colors, space, typography } from "../tokens";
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
          // No horizontal padding: the tab box hugs its label so the active
          // underline (80% of the box) sits under the text. Spacing between tabs
          // is the row's job — SketchTabs gaps its strip — so a hand-built gapped
          // row of SketchTab doesn't get double spacing.
          padding: `${space[2]} 0`,
          // One-line labels. Without this, flex:1 in a max-content row shares the
          // spare width out evenly and multi-word labels wrap into equal columns.
          whiteSpace: "nowrap",
          fontSize: typography.size.xl,
          fontFamily: "inherit",
          fontWeight: active ? 700 : 400,
          color: active ? colors.fg : colors.muted,
          position: "relative",
          outline: "none",
          ...style,
        }}
      >
        {/* The box hugs the label, so give the halo side room; vertical overhang
            stays at 2 so SketchTabs' scrolling strip doesn't crop it. */}
        <SketchFocusHalo visible={keyboardFocus} overhang={2} overhangX={8} />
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
