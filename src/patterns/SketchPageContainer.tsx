import type { ReactNode } from "react";
import { space } from "../tokens";

interface SketchPageContainerProps {
  maxWidth?: number;
  padding?: number | string;
  children: ReactNode;
}

export const SketchPageContainer = ({
  maxWidth = 960,
  padding = space[8],
  children,
}: SketchPageContainerProps) => {
  return (
    <div
      style={{
        width: "100%",
        maxWidth,
        marginLeft: "auto",
        marginRight: "auto",
        padding,
        paddingBottom: space[20],
        // border-box so horizontal padding doesn't add to the 100% width
        // (was overflowing its parent by 2×padding on narrow screens).
        boxSizing: "border-box",
      }}
    >
      {children}
    </div>
  );
};
