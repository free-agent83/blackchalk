import type { ReactNode } from "react";
import { colors } from "../tokens";
import { SketchDivider } from "../primitives";

interface SketchPageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export const SketchPageHeader = ({ title, description, actions }: SketchPageHeaderProps) => {
  return (
    <div style={{ marginBottom: 32 }}>
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 24,
          marginBottom: 16,
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1
            style={{
              margin: 0,
              fontFamily: "inherit",
              fontSize: 28,
              fontWeight: 700,
              color: colors.fg,
              lineHeight: 1.15,
            }}
          >
            {title}
          </h1>
          {description && (
            <p
              style={{
                margin: "8px 0 0 0",
                fontFamily: "inherit",
                fontSize: 16,
                color: colors.muted,
                lineHeight: 1.4,
              }}
            >
              {description}
            </p>
          )}
        </div>
        {actions && <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>{actions}</div>}
      </div>
      <SketchDivider />
    </div>
  );
};
