import { type ReactNode } from "react";
import { SketchDivider } from "../primitives";
import { colors } from "../tokens";

interface SketchNavBarProps {
  title?: string;
  children?: ReactNode;
}

export const SketchNavBar = ({ title, children }: SketchNavBarProps) => {
  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 20px",
          backgroundColor: colors.bg,
          fontFamily: "inherit",
        }}
      >
        {title && (
          <span style={{ fontSize: "1.25rem", fontWeight: 700, color: colors.fg }}>
            {title}
          </span>
        )}
        {children && (
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {children}
          </div>
        )}
      </div>
      <SketchDivider />
    </div>
  );
};
