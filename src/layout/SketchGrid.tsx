import type { ReactNode } from "react";

interface SketchGridProps {
  children: ReactNode;
  columns?: number;
  gap?: number;
}

export const SketchGrid = ({ children, columns = 3, gap = 16 }: SketchGridProps) => {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gap,
      }}
    >
      {children}
    </div>
  );
};
