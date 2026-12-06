/**
 * Centres children horizontally within a configurable max width and applies consistent page padding.
 * Not for header/sidebar chrome, use SketchPageLayout or SketchAppShell instead.
 * `maxWidth` (default 960) and `padding` (default space[8]) are both optional. Forwards its ref
 * to the root `<div>` and passes native props through.
 */
import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { space } from "../tokens";

export interface SketchPageContainerProps extends ComponentPropsWithoutRef<"div"> {
  maxWidth?: number;
  padding?: number | string;
}

/* @__PURE__ */
export const SketchPageContainer = forwardRef<HTMLDivElement, SketchPageContainerProps>(function SketchPageContainer(
  { maxWidth = 960, padding = space[8], children, style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      {...rest}
      style={{
        width: "100%",
        maxWidth,
        marginLeft: "auto",
        marginRight: "auto",
        padding,
        paddingBottom: space[20],
        // border-box so horizontal padding doesn't add to the 100% width
        // (was overflowing its parent by 2×padding on narrow screens).
        boxSizing: "border-box",
        ...style,
      }}
    >
      {children}
    </div>
  );
});
