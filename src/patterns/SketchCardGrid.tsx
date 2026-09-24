import type { ReactNode } from "react";
import { SketchGrid } from "../layout";
import { space } from "../tokens";

interface SketchCardGridProps {
  columns?: number;
  gap?: number | string;
  children: ReactNode;
}

export const SketchCardGrid = ({
  columns = 3,
  gap = space[6],
  children,
}: SketchCardGridProps) => {
  return (
    <SketchGrid columns={columns} gap={gap}>
      {children}
    </SketchGrid>
  );
};
