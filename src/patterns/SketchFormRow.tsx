import type { ReactNode } from "react";
import { colors } from "../tokens";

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
        gap: 24,
        alignItems: "flex-start",
      }}
    >
      <div style={{ width: labelWidth, flexShrink: 0, paddingTop: 8 }}>
        <div
          style={{
            fontFamily: "inherit",
            fontSize: 15,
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
              fontSize: 14,
              color: colors.muted,
              marginTop: 4,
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
