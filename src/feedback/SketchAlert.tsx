import type { ReactNode } from "react";
import { SketchCard, SketchIcon } from "../primitives";
import type { IconName } from "../primitives/icon-paths";
import { colors, fills, space, typography } from "../tokens";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";

export type SketchAlertVariant = "info" | "success" | "warning" | "error";

// Monochrome system: variants are distinguished by ICON, not colour.
const VARIANT_ICON: Record<SketchAlertVariant, IconName> = {
  info: "info",
  success: "check-circle",
  warning: "warning",
  error: "x-circle",
};

interface SketchAlertProps {
  variant?: SketchAlertVariant;
  title?: string;
  children?: ReactNode;
  /** Override the leading icon (defaults to the variant's icon). */
  icon?: IconName;
  /** Show a dismiss control. */
  onClose?: () => void;
  style?: React.CSSProperties;
}

/** Inline status / info banner. Hand-drawn border via SketchCard, faint fill for
 *  emphasis variants, leading icon to convey severity (no colour — monochrome). */
export const SketchAlert = ({ variant = "info", title, children, icon, onClose, style }: SketchAlertProps) => (
  <SketchCard block fill={variant === "info" ? undefined : fills.ghost} style={{ width: "100%", ...style }}>
    <div style={{ display: "flex", gap: space[3], alignItems: "flex-start", fontFamily: "inherit" }}>
      <SketchIcon
        name={icon ?? VARIANT_ICON[variant]}
        size={20}
        style={{ flexShrink: 0, marginTop: space[0.5] }}
        aria-label={variant}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        {title && (
          <div style={{ fontWeight: 700, color: colors.fg, marginBottom: children ? space[1] : 0 }}>{title}</div>
        )}
        {children && <div style={{ color: colors.muted, fontSize: typography.size.md, lineHeight: 1.4 }}>{children}</div>}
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
