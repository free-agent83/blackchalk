import type { ReactNode } from "react";
import { SketchGrid } from "../layout";

interface SketchCardGridProps {
  columns?: number;
  gap?: number;
  children: ReactNode;
}

export const SketchCardGrid = ({
  columns = 3,
  gap = 24,
  children,
}: SketchCardGridProps) => {
  return (
    <SketchGrid columns={columns} gap={gap}>
      {children}
    </SketchGrid>
  );
};
