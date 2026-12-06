/**
 * Stacks an optional header above a body region; meant to sit inside a SketchFrame.
 * Not for the outer viewport-level card, use SketchFrame for that instead.
 * `header` is optional; `children` render below it with bottom padding, no scroll handling of its own.
 * Forwards its ref to the root `<div>` and passes native props through.
 */
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { space } from "../tokens";

export interface SketchPageLayoutProps extends ComponentPropsWithoutRef<"div"> {
  header?: ReactNode;
}

/* @__PURE__ */
export const SketchPageLayout = forwardRef<HTMLDivElement, SketchPageLayoutProps>(function SketchPageLayout(
  { header, children, style, ...rest },
  ref,
) {
  return (
    <div ref={ref} {...rest} style={{ display: "flex", flexDirection: "column", ...style }}>
      {header && <div>{header}</div>}
      <div style={{ paddingBottom: space[20] }}>{children}</div>
    </div>
  );
});
