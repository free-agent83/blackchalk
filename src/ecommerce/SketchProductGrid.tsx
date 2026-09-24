import type { ReactNode } from "react";
import { space } from "../tokens";

interface SketchProductGridProps {
  children: ReactNode;
  /** Target column count at a typical width; collapses to fewer on narrow screens. */
  columns?: number;
  /** Minimum product-card width (px) for the responsive collapse. */
  minColWidth?: number;
}

export const SketchProductGrid = ({
  children,
  columns = 3,
  minColWidth,
}: SketchProductGridProps) => {
  // Responsive collapse (see SketchGrid): never let a card column exceed the
  // container, so the grid reflows to 1–2 columns on mobile instead of overflowing.
  const minCol = minColWidth ?? Math.max(160, Math.round(840 / columns));
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${minCol}px), 1fr))`,
        gap: space[6],
        width: "100%",
      }}
    >
      {children}
    </div>
  );
};
