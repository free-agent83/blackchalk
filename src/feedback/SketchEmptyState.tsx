/**
 * Centred "nothing here yet" placeholder: an icon, a message and an optional call to action. Great
 * for low-fidelity wireframes of empty screens and for a table's `empty` slot. Forwards its ref and
 * passes native props through (`docs/contract.md`).
 * Not for an error or a warning, use SketchAlert.
 */
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { SketchIcon } from "../primitives/SketchIcon";
import type { IconName } from "../primitives/icon-paths";
import { colors, space, typography } from "../tokens";

export interface SketchEmptyStateProps extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
  /** Leading icon (defaults to an inbox). */
  icon?: IconName;
  title: ReactNode;
  description?: ReactNode;
  /** Optional action(s), e.g. a <SketchButton>. */
  action?: ReactNode;
}

/* @__PURE__ */
export const SketchEmptyState = forwardRef<HTMLDivElement, SketchEmptyStateProps>(function SketchEmptyState(
  { icon = "inbox", title, description, action, style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      {...rest}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        gap: space[2],
        padding: `${space[10]} ${space[6]}`,
        fontFamily: "inherit",
        width: "100%",
        boxSizing: "border-box",
        ...style,
      }}
    >
      <SketchIcon name={icon} size={56} strokeWidth={3} style={{ color: colors.fg, marginBottom: space[1] }} />
      <div style={{ fontWeight: 700, fontSize: typography.size.md, color: colors.fg }}>{title}</div>
      {description && (
        <div style={{ color: colors.muted, fontSize: typography.size.md, maxWidth: 360, lineHeight: typography.leading.normal }}>
          {description}
        </div>
      )}
      {action && <div style={{ marginTop: space[2] }}>{action}</div>}
    </div>
  );
});
