import type { ReactNode } from "react";
import { SketchIcon } from "../primitives";
import type { IconName } from "../primitives/icon-paths";
import { colors } from "../tokens";

interface SketchEmptyStateProps {
  /** Leading icon (defaults to an inbox). */
  icon?: IconName;
  title: string;
  description?: string;
  /** Optional action(s) — e.g. a <SketchButton>. */
  action?: ReactNode;
  style?: React.CSSProperties;
}

/** Centered "no data / nothing here yet" placeholder with an icon, message and
 *  optional call to action. Great for low-fidelity wireframes of empty screens. */
export const SketchEmptyState = ({ icon = "inbox", title, description, action, style }: SketchEmptyStateProps) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      textAlign: "center",
      gap: 8,
      padding: "40px 24px",
      fontFamily: "inherit",
      width: "100%",
      boxSizing: "border-box",
      ...style,
    }}
  >
    <SketchIcon name={icon} size={40} style={{ color: colors.muted, marginBottom: 4 }} aria-hidden />
    <div style={{ fontWeight: 700, fontSize: "1.05rem", color: colors.fg }}>{title}</div>
    {description && (
      <div style={{ color: colors.muted, fontSize: "0.9rem", maxWidth: 360, lineHeight: 1.4 }}>{description}</div>
    )}
    {action && <div style={{ marginTop: 8 }}>{action}</div>}
  </div>
);
