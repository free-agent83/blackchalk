import type { KeyboardEvent, ReactNode } from "react";
import { colors } from "../tokens";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";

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
        padding: "10px 14px",
        cursor: interactive ? "pointer" : "default",
        backgroundColor: active ? colors.light : "transparent",
        color: colors.fg,
        fontFamily: "inherit",
        fontSize: "0.95rem",
        display: "flex",
        alignItems: "center",
        outline: "none",
      }}
    >
      {interactive && <SketchFocusHalo visible={keyboardFocus} overhang={2} />}
      {children}
    </div>
  );
};
