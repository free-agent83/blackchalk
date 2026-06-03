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
