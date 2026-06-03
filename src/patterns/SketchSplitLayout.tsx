import type { ReactNode } from "react";

interface SketchSplitLayoutProps {
  left: ReactNode;
  right: ReactNode;
  ratio?: [number, number];
  gap?: number;
}

export const SketchSplitLayout = ({
  left,
  right,
  ratio = [1, 1],
  gap = 32,
}: SketchSplitLayoutProps) => {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `${ratio[0]}fr ${ratio[1]}fr`,
        gap,
        alignItems: "flex-start",
      }}
    >
      <div style={{ minWidth: 0 }}>{left}</div>
      <div style={{ minWidth: 0 }}>{right}</div>
    </div>
  );
};
