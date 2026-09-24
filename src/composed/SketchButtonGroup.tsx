import type { ReactNode } from "react";
import { space } from "../tokens";

interface SketchButtonGroupProps {
  children: ReactNode;
  /** Cap the group width. Default "100%" — group fills its container. Pass a number to cap. */
  maxWidth?: number | string;
  gap?: number | string;
  style?: React.CSSProperties;
}

export const SketchButtonGroup = ({
  children,
  maxWidth = "100%",
  gap = space[2],
  style,
}: SketchButtonGroupProps) => {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        width: "100%",
        maxWidth,
        margin: "0 auto",
        gap,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
