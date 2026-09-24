/**
 * Stacks an optional header above a body region; meant to sit inside a SketchFrame.
 * Not for the outer viewport-level card, use SketchFrame for that instead.
 * `header` is optional; `children` render below it with bottom padding, no scroll handling of its own.
 */
import type { ReactNode } from "react";
import { space } from "../tokens";

interface SketchPageLayoutProps {
  header?: ReactNode;
  children: ReactNode;
}

export const SketchPageLayout = ({ header, children }: SketchPageLayoutProps) => {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {header && <div>{header}</div>}
      <div style={{ paddingBottom: space[20] }}>
        {children}
      </div>
    </div>
  );
};
