/**
 * Thin wrapper over SketchGrid defaulting to three columns, for arranging card-like children.
 * Not for a generic multi-column grid, use SketchGrid; not for product cards specifically, use SketchProductGrid.
 * `columns` (default 3) and `gap` pass straight through to SketchGrid.
 */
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
