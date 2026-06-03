import type { ReactNode } from "react";
import { colors } from "../tokens";

interface SketchListItemProps {
  children?: ReactNode;
  onClick?: () => void;
  active?: boolean;
}

export const SketchListItem = ({ children, onClick, active }: SketchListItemProps) => {
  return (
    <div
      className={onClick ? "sketch-interactive" : undefined}
      onClick={onClick}
      style={{
        padding: "10px 14px",
        cursor: onClick ? "pointer" : "default",
        backgroundColor: active ? colors.light : "transparent",
        color: colors.fg,
        fontFamily: "inherit",
        fontSize: "0.95rem",
        display: "flex",
        alignItems: "center",
      }}
    >
      {children}
    </div>
  );
};
