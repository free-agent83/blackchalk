/**
 * A responsive grid for product cards: up to `columns` across, dropping a column when the
 * container gets narrow.
 * Not for other content, use SketchGrid or SketchCardGrid. Forwards its ref to the root `<div>`
 * and passes native props through (`docs/contract.md`).
 */
import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { space } from "../tokens";

export interface SketchProductGridProps extends ComponentPropsWithoutRef<"div"> {
  /** The most columns the grid uses, at any width; it drops to fewer on narrow screens. */
  columns?: number;
  /** Minimum product-card width (px) for the responsive collapse. */
  minColWidth?: number;
}

/* @__PURE__ */
export const SketchProductGrid = forwardRef<HTMLDivElement, SketchProductGridProps>(function SketchProductGrid(
  { children, columns = 3, minColWidth, style, ...rest },
  ref,
) {
  // Responsive collapse, as in SketchGrid: a column is at least its share of the row when
  // `columns` fit (so a wide container never fits more) and at least `minCol` (below which a
  // column drops), capped at the container width so a phone reflows instead of overflowing.
  const minCol = minColWidth ?? Math.max(160, Math.round(840 / columns));
  const share = `calc((100% - ${columns - 1} * ${space[6]}) / ${columns})`;
  return (
    <div
      ref={ref}
      {...rest}
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, max(${minCol}px, ${share})), 1fr))`,
        gap: space[6],
        width: "100%",
        ...style,
      }}
    >
      {children}
    </div>
  );
});
