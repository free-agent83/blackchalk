/**
 * Two named panes, `left` and `right`, side by side, weighted by a ratio; stacks on narrow screens.
 * Not for a generic multi-column grid, use SketchGrid; not for the nav-and-content specialisation, use SketchSettingsLayout.
 * `left` and `right` are both required; `ratio` (default [1, 1]) weights their widths. Forwards
 * its ref to the root `<div>` and passes native props through.
 */
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { space } from "../tokens";

export interface SketchSplitLayoutProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  left: ReactNode;
  right: ReactNode;
  ratio?: [number, number];
  gap?: number | string;
}

/* @__PURE__ */
export const SketchSplitLayout = forwardRef<HTMLDivElement, SketchSplitLayoutProps>(function SketchSplitLayout(
  { left, right, ratio = [1, 1], gap = space[8], style, ...rest },
  ref,
) {
  // flex-wrap so the two panes sit side-by-side (respecting `ratio` via
  // flex-grow) on wide screens and STACK on narrow ones — the ~280px flex-basis
  // means they wrap once the container can't fit both.
  return (
    <div
      ref={ref}
      {...rest}
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap,
        alignItems: "flex-start",
        ...style,
      }}
    >
      <div style={{ flex: `${ratio[0]} 1 280px`, minWidth: 0 }}>{left}</div>
      <div style={{ flex: `${ratio[1]} 1 280px`, minWidth: 0 }}>{right}</div>
    </div>
  );
});
