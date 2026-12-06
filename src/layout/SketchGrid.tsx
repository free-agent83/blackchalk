/**
 * A responsive grid: up to `columns` across, dropping a column when the container gets narrow,
 * with no media queries. Not for a card-specific default, use SketchCardGrid; not for two named
 * panes, use SketchSplitLayout. Forwards its ref and passes native props through.
 */
import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { space } from "../tokens";

export interface SketchGridProps extends ComponentPropsWithoutRef<"div"> {
  /** The most columns the grid uses, at any width. It drops to fewer on narrow screens. */
  columns?: number;
  gap?: number | string;
  /** The narrowest a column may get (px) before the grid drops a column. */
  minColWidth?: number;
}

/* @__PURE__ */
export const SketchGrid = forwardRef<HTMLDivElement, SketchGridProps>(function SketchGrid(
  { children, columns = 3, gap = space[4], minColWidth, style, ...rest },
  ref,
) {
  // Responsive without media queries. Each column is at least the larger of two widths:
  //  - its share of the row when `columns` fit, (100% - the gaps) / columns, so a wide
  //    container never fits more than `columns` (auto-fill used to add tracks, so four
  //    columns became eight at 1280px and two items sat in four narrow tracks);
  //  - `minCol`, below which the grid drops a column on a narrower container.
  // `min(100%, …)` caps a column at the container width, so one column never overflows.
  // The default minCol puts `columns` across a typical ~880px content width; the gaps come
  // out of that width first (24px budgeted, the larger of Grid's and CardGrid's defaults).
  const minCol = minColWidth ?? Math.max(120, Math.floor((880 - 24 * (columns - 1)) / columns));
  const gapCss = typeof gap === "number" ? `${gap}px` : gap;
  const share = `calc((100% - ${columns - 1} * ${gapCss}) / ${columns})`;
  return (
    <div
      ref={ref}
      {...rest}
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, max(${minCol}px, ${share})), 1fr))`,
        gap,
        ...style,
      }}
    >
      {children}
    </div>
  );
});
