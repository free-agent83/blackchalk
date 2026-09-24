/**
 * Pairs a bold label, with an optional description, and a form control in a two-column row.
 * Not for the label above the control, use SketchFormField, which also supports an inline error.
 * `label` and `children` (the control) are required; `labelWidth` (default 200) sets the fixed left-column width.
 */
import type { ReactNode } from "react";
import { colors, space, typography } from "../tokens";

interface SketchFormRowProps {
  label: string;
  description?: string;
  children: ReactNode;
  labelWidth?: number;
}

export const SketchFormRow = ({
  label,
  description,
  children,
  labelWidth = 200,
}: SketchFormRowProps) => {
  return (
    <div
      style={{
        display: "flex",
        gap: space[6],
        alignItems: "flex-start",
      }}
    >
      <div style={{ width: labelWidth, flexShrink: 0, paddingTop: space[2] }}>
        <div
          style={{
            fontFamily: "inherit",
            fontSize: typography.size.md,
            fontWeight: 700,
            color: colors.fg,
          }}
        >
          {label}
        </div>
        {description && (
          <div
            style={{
              fontFamily: "inherit",
              fontSize: typography.size.sm,
              color: colors.muted,
              marginTop: space[1],
              lineHeight: 1.4,
            }}
          >
            {description}
          </div>
        )}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
    </div>
  );
};
