/**
 * Dotted-grid paper texture. Apply to the element that scrolls page content
 * so that background-attachment:local keeps dots in sync with the scroll.
 * Fills its container, so give the parent explicit height/flex. Forwards its ref and passes native
 * props through (`docs/contract.md`).
 * Not for a bordered content panel, use SketchCard.
 */
import { forwardRef, type ComponentPropsWithoutRef } from "react";

export type SketchPaperProps = ComponentPropsWithoutRef<"div">;

/* @__PURE__ */
export const SketchPaper = forwardRef<HTMLDivElement, SketchPaperProps>(function SketchPaper(
  { className, style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      {...rest}
      className={["sketch-paper", className].filter(Boolean).join(" ")}
      style={{ width: "100%", height: "100%", ...style }}
    />
  );
});
