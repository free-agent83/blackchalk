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
      }}
    >
      {children}
    </div>
  );
};
