/**
 * Vertical wrapper that inserts a divider between each child; intended to hold SketchListItems.
 * A `role="list"` that forwards its ref and passes native props through (`docs/contract.md`).
 * Not for columnar, tabular data, use SketchTable instead.
 * A divider is placed between each item but not after the last.
 */
import { Children, forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { SketchDivider } from "../primitives/SketchDivider";

export interface SketchListProps extends ComponentPropsWithoutRef<"div"> {
  children?: ReactNode;
}

/* @__PURE__ */
export const SketchList = forwardRef<HTMLDivElement, SketchListProps>(function SketchList(
  { children, style, ...rest },
  ref,
) {
  const items = Children.toArray(children);

  return (
    <div
      ref={ref}
      role="list"
      {...rest}
      style={{ display: "flex", flexDirection: "column", fontFamily: "inherit", ...style }}
    >
      {items.map((child, i) => (
        <div key={i} role="listitem">
          {child}
          {i < items.length - 1 && <SketchDivider decorative style={{ margin: 0 }} />}
        </div>
      ))}
    </div>
  );
});
