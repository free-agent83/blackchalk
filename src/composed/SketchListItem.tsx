import type { KeyboardEvent, ReactNode } from "react";
import { colors, fills, space, typography } from "../tokens";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { SketchRoughFill } from "../_focus/SketchRoughFill";

interface SketchListItemProps {
  children?: ReactNode;
  onClick?: () => void;
  active?: boolean;
}

export const SketchListItem = ({ children, onClick, active }: SketchListItemProps) => {
  const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();
  const interactive = !!onClick;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    revealFocus();
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick!();
    }
  };

  return (
    <div
      className={interactive ? "sketch-interactive" : undefined}
      onClick={onClick}
      // Keyboard affordances only when the row actually does something.
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-current={interactive && active ? true : undefined}
      onKeyDown={interactive ? onKeyDown : undefined}
      {...(interactive ? focusBind : {})}
      style={{
        position: "relative",
        padding: `${space[2.5]} ${space[3.5]}`,
        cursor: interactive ? "pointer" : "default",
        color: colors.fg,
        fontFamily: "inherit",
        fontSize: typography.size.md,
        outline: "none",
      }}
    >
      {/* Active row highlight — rough-edged fill, never a flat CSS rectangle. */}
      <SketchRoughFill active={!!active} fill={fills.light} />
      {interactive && <SketchFocusHalo visible={keyboardFocus} overhang={2} />}
      <span style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", width: "100%" }}>
        {children}
      </span>
    </div>
  );
};
