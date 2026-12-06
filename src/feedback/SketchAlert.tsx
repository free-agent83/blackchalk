/**
 * Inline, persistent status banner: a SketchCard with a severity icon (info, success, warning or
 * error: monochrome, so the icon carries it, not colour), a `title`, a `description` (or `children`),
 * an `action` slot and an optional dismiss button. Follows the component contract
 * (`docs/contract.md`): forwards its ref, passes native props through, shows `data-variant`, and
 * announces itself (`role="alert"` for warning and error, `role="status"` otherwise).
 * Compose by hand with the parts `SketchAlertTitle` and `SketchAlertDescription` when the props are
 * not enough.
 * Not for a transient overlay notification, use SketchToast.
 */
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { SketchCard } from "../primitives/SketchCard";
import { SketchIcon } from "../primitives/SketchIcon";
import type { IconName } from "../primitives/icon-paths";
import { colors, fills, space, typography } from "../tokens";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";

export type SketchAlertVariant = "info" | "success" | "warning" | "error";

// Monochrome system: variants are distinguished by ICON, not colour.
const VARIANT_ICON: Record<SketchAlertVariant, IconName> = {
  info: "info",
  success: "check-circle",
  // Error is the warning triangle (a circled X reads as a second close button); the warning
  // variant takes the circled "!" so the two still differ.
  warning: "alert-circle",
  error: "warning",
};

export interface SketchAlertProps extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
  variant?: SketchAlertVariant;
  title?: ReactNode;
  /** The supporting text under the title. `children` render after it. */
  description?: ReactNode;
  children?: ReactNode;
  /** Override the leading icon (defaults to the variant's icon). */
  icon?: IconName;
  /** A control for the alert's next step, e.g. a `<SketchButton size="sm">`. */
  action?: ReactNode;
  /** Show a dismiss control. */
  onClose?: () => void;
}

/** The alert's heading line. */
/* @__PURE__ */
export const SketchAlertTitle = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<"div">>(
  function SketchAlertTitle({ style, ...rest }, ref) {
    return <div ref={ref} {...rest} style={{ fontWeight: 700, color: colors.fg, ...style }} />;
  },
);

/** The alert's supporting text. */
/* @__PURE__ */
export const SketchAlertDescription = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<"div">>(
  function SketchAlertDescription({ style, ...rest }, ref) {
    return (
      <div
        ref={ref}
        {...rest}
        style={{ color: colors.muted, fontSize: typography.size.md, lineHeight: typography.leading.normal, ...style }}
      />
    );
  },
);

/* @__PURE__ */
export const SketchAlert = forwardRef<HTMLElement, SketchAlertProps>(function SketchAlert(
  { variant = "info", title, description, children, icon, action, onClose, style, ...rest },
  ref,
) {
  return (
    <SketchCard
      ref={ref}
      block
      role={variant === "error" || variant === "warning" ? "alert" : "status"}
      fill={variant === "info" ? undefined : fills.ghost}
      data-variant={variant}
      {...rest}
      style={{ width: "100%", ...style }}
    >
      <div style={{ display: "flex", gap: space[3], alignItems: "flex-start", fontFamily: "inherit" }}>
        <SketchIcon
          name={icon ?? VARIANT_ICON[variant]}
          size={20}
          style={{ flexShrink: 0, marginTop: space[0.5] }}
          aria-label={variant}
        />
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: space[1] }}>
          {title && <SketchAlertTitle>{title}</SketchAlertTitle>}
          {description && <SketchAlertDescription>{description}</SketchAlertDescription>}
          {children &&
            (typeof children === "string" ? <SketchAlertDescription>{children}</SketchAlertDescription> : children)}
          {action && <div style={{ marginTop: space[2] }}>{action}</div>}
        </div>
        {onClose && (
          // eslint-disable-next-line no-restricted-syntax
          <button
            type="button"
            className="sketch-interactive sketch-kb-focus"
            onClick={onClose}
            aria-label="Dismiss"
            style={{
              position: "relative",
              display: "inline-flex",
              alignItems: "center",
              border: "none",
              background: "none",
              padding: 0,
              margin: 0,
              cursor: "pointer",
              color: colors.muted,
              lineHeight: 1,
              flexShrink: 0,
              outline: "none",
            }}
          >
            <SketchFocusHalo overhang={3} />
            <SketchIcon name="close" size={16} />
          </button>
        )}
      </div>
    </SketchCard>
  );
});
