/**
 * A single padded row, standalone or inside SketchList. `active` highlights it; `onClick` makes it a
 * keyboard-operable control (Enter or Space). Forwards its ref and passes native props through
 * (`docs/contract.md`); shows `data-state` ("active" or "inactive").
 * Not for the wrapping container, use SketchList; not for columnar row data, use SketchTable.
 */
import { forwardRef, type ComponentPropsWithoutRef, type KeyboardEvent, type ReactNode } from "react";
import { colors, fills, space, typography } from "../tokens";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { SketchRoughFill } from "../_focus/SketchRoughFill";

export interface SketchListItemProps extends ComponentPropsWithoutRef<"div"> {
  children?: ReactNode;
  /** Highlights the row as the current one. */
  active?: boolean;
}

/* @__PURE__ */
export const SketchListItem = forwardRef<HTMLDivElement, SketchListItemProps>(function SketchListItem(
  { children, onClick, active, className, style, onKeyDown, onBlur, onFocus, onPointerDown, ...rest },
  ref,
) {
  const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();
  const interactive = !!onClick;

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (!interactive || e.defaultPrevented) return;
    revealFocus();
    if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      e.currentTarget.click();
    }
  };

  return (
    <div
      ref={ref}
      // Keyboard affordances only when the row actually does something.
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-current={interactive && active ? true : undefined}
      data-state={active ? "active" : "inactive"}
      {...rest}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      {...(interactive
        ? {
            onFocus: (e) => {
              focusBind.onFocus();
              onFocus?.(e);
            },
            onBlur: (e) => {
              focusBind.onBlur();
              onBlur?.(e);
            },
            onPointerDown: (e) => {
              focusBind.onPointerDown();
              onPointerDown?.(e);
            },
          }
        : { onFocus, onBlur, onPointerDown })}
      className={[interactive && "sketch-interactive", className].filter(Boolean).join(" ") || undefined}
      style={{
        position: "relative",
        padding: `${space[2.5]} ${space[3.5]}`,
        cursor: interactive ? "pointer" : "default",
        color: colors.fg,
        fontFamily: "inherit",
        fontSize: typography.size.md,
        fontWeight: active ? 700 : 400,
        outline: "none",
        ...style,
      }}
    >
      {/* Active row highlight: rough-edged fill, never a flat CSS rectangle. */}
      <SketchRoughFill active={!!active} fill={fills.ghost} />
      {interactive && <SketchFocusHalo visible={keyboardFocus} overhang={2} />}
      <span style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", width: "100%" }}>
        {children}
      </span>
    </div>
  );
});
