import type { ReactNode } from "react";
import { space } from "../tokens";

interface SketchProductGridProps {
  children: ReactNode;
  /** The most columns the grid uses, at any width; it drops to fewer on narrow screens. */
  columns?: number;
  /** Minimum product-card width (px) for the responsive collapse. */
  minColWidth?: number;
}

export const SketchProductGrid = ({
  children,
  columns = 3,
  minColWidth,
}: SketchProductGridProps) => {
  // Responsive collapse, as in SketchGrid: a column is at least its share of the row when
  // `columns` fit (so a wide container never fits more) and at least `minCol` (below which a
  // column drops), capped at the container width so a phone reflows instead of overflowing.
  const minCol = minColWidth ?? Math.max(160, Math.round(840 / columns));
  const share = `calc((100% - ${columns - 1} * ${space[6]}) / ${columns})`;
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, max(${minCol}px, ${share})), 1fr))`,
        gap: space[6],
        width: "100%",
      }}
    >
      {children}
    </div>
  );
};
