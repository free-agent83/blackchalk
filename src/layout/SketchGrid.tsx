import type { ReactNode } from "react";
import { space } from "../tokens";

interface SketchGridProps {
  children: ReactNode;
  /** Target column count at a typical content width. Collapses on narrow screens. */
  columns?: number;
  gap?: number | string;
  /** Override the minimum column width (px) used for the responsive collapse. */
  minColWidth?: number;
}

export const SketchGrid = ({ children, columns = 3, gap = space[4], minColWidth }: SketchGridProps) => {
  // Responsive without media queries: `minmax(min(100%, Npx), 1fr)`. The
  // `min(100%, …)` caps a column at the container width, so the grid drops to
  // fewer columns on narrow screens instead of overflowing. `columns` sets the
  // target count at a typical (~880px) content width. The gaps come out of that
  // width first: without them, `columns={3}` in an 896px container needed 927px
  // and silently dropped to two columns. 24px is the default gap (space[4] is
  // 16px, CardGrid's space[6] is 24px); budgeting the larger keeps both on target.
  const minCol = minColWidth ?? Math.max(120, Math.floor((880 - 24 * (columns - 1)) / columns));
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${minCol}px), 1fr))`,
        gap,
      }}
    >
      {children}
    </div>
  );
};
