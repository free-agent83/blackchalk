/**
 * Thin wrapper over SketchGrid defaulting to three columns, for arranging card-like children.
 * Not for a generic multi-column grid, use SketchGrid; not for product cards specifically, use SketchProductGrid.
 * `columns` (default 3) and `gap` pass straight through to SketchGrid, and so do its ref and native props.
 */
import { forwardRef } from "react";
import { SketchGrid, type SketchGridProps } from "../layout/SketchGrid";
import { space } from "../tokens";

export type SketchCardGridProps = SketchGridProps;

/* @__PURE__ */
export const SketchCardGrid = forwardRef<HTMLDivElement, SketchCardGridProps>(function SketchCardGrid(
  { columns = 3, gap = space[6], children, ...rest },
  ref,
) {
  return (
    <SketchGrid ref={ref} columns={columns} gap={gap} {...rest}>
      {children}
    </SketchGrid>
  );
});
