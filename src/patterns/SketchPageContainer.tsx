import type { ReactNode } from "react";

interface SketchPageContainerProps {
  maxWidth?: number;
  padding?: number;
  children: ReactNode;
}

export const SketchPageContainer = ({
  maxWidth = 960,
  padding = 32,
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
        paddingBottom: 80,
        // border-box so horizontal padding doesn't add to the 100% width
        // (was overflowing its parent by 2×padding on narrow screens).
        boxSizing: "border-box",
      }}
    >
      {children}
    </div>
  );
};
