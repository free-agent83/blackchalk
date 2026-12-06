/**
 * A wrapping row of buttons with even gaps, centred. A `role="group"`; name it with `aria-label`.
 * Forwards its ref and passes native props through (`docs/contract.md`).
 * Not for joined or segmented controls, use SketchTabs or SketchIconRadioGroup.
 */
import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { space } from "../tokens";

export interface SketchButtonGroupProps extends ComponentPropsWithoutRef<"div"> {
  /** Cap the group width. Default "100%": the group fills its container. Pass a number to cap. */
  maxWidth?: number | string;
  gap?: number | string;
}

/* @__PURE__ */
export const SketchButtonGroup = forwardRef<HTMLDivElement, SketchButtonGroupProps>(function SketchButtonGroup(
  { maxWidth = "100%", gap = space[2], style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      role="group"
      {...rest}
      style={{
        display: "flex",
        flexWrap: "wrap",
        width: "100%",
        maxWidth,
        margin: "0 auto",
        gap,
        ...style,
      }}
    />
  );
});
