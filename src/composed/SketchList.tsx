/**
 * Vertical wrapper that inserts a divider between each child; intended to hold SketchListItems.
 * Not for columnar, tabular data, use SketchTable instead.
 * Takes only `children`; a divider is placed between each item but not after the last.
 */
import { Children, type ReactNode } from "react";
import { SketchDivider } from "../primitives";

interface SketchListProps {
  children: ReactNode;
}

export const SketchList = ({ children }: SketchListProps) => {
  const items = Children.toArray(children);

  return (
    <div style={{ display: "flex", flexDirection: "column", fontFamily: "inherit" }}>
      {items.map((child, i) => (
        <div key={i}>
          {child}
          {i < items.length - 1 && <SketchDivider style={{ margin: 0 }} />}
        </div>
      ))}
    </div>
  );
};
