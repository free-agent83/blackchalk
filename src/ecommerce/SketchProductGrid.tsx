import type { ReactNode } from "react";

interface SketchProductGridProps {
  children: ReactNode;
  columns?: number;
}

export const SketchProductGrid = ({
  children,
  columns = 3,
}: SketchProductGridProps) => {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gap: 24,
        width: "100%",
      }}
    >
      {children}
    </div>
  );
};
