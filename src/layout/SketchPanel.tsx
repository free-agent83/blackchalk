/**
 * Titled rough.js-bordered card for grouping related content on a page; the title is optional.
 * Not for the outer viewport-level wrapper, use SketchFrame for that instead.
 * `children` is required; `title` renders above them when supplied (any node).
 * Forwards its ref to the card and passes native props through.
 */
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { SketchCard } from "../primitives";
import { space, typography } from "../tokens";

export interface SketchPanelProps extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
  title?: ReactNode;
}

/* @__PURE__ */
export const SketchPanel = forwardRef<HTMLElement, SketchPanelProps>(function SketchPanel(
  { title, children, style, ...rest },
  ref,
) {
  return (
    <SketchCard ref={ref} {...rest} style={{ padding: space[6], ...style }}>
      {title && (
        <div
          style={{
            fontSize: typography.size.lg,
            marginBottom: space[3],
          }}
        >
          {title}
        </div>
      )}
      {children}
    </SketchCard>
  );
});
