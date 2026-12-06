/**
 * The name of a control, set in the hand font: a real `<label>`, so `htmlFor` (or wrapping the
 * control) names it and a click focuses it. `required` adds an asterisk that screen readers skip,
 * so put `required` on the control too. The ref reaches the `<label>`; native props pass through.
 * Not needed inside SketchFormField or SketchFormRow, which label their control themselves.
 * Not for a heading or the uppercase eyebrow style (SketchText).
 */
import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { colors, typography, type SketchControlSize } from "../tokens";

export type SketchLabelSize = SketchControlSize;

export interface SketchLabelProps extends ComponentPropsWithoutRef<"label"> {
  /** Default "md", the size SketchFormField's label uses. */
  size?: SketchLabelSize;
  /** Marks the label of a required control with an asterisk. */
  required?: boolean;
  /** Dims the label of a disabled control. */
  disabled?: boolean;
}

const TEXT = { sm: typography.size.xs, md: typography.size.md, lg: typography.size.lg } as const;

/* @__PURE__ */
export const SketchLabel = forwardRef<HTMLLabelElement, SketchLabelProps>(function SketchLabel(
  { size = "md", required, disabled, children, style, ...rest },
  ref,
) {
  return (
    <label
      {...rest}
      ref={ref}
      data-size={size}
      data-disabled={disabled ? "" : undefined}
      style={{
        display: "inline-block",
        fontFamily: "inherit",
        fontSize: TEXT[size],
        fontWeight: 600,
        color: colors.fg,
        ...(disabled ? { opacity: 0.5, cursor: "not-allowed" } : {}),
        ...style,
      }}
    >
      {children}
      {required && <span aria-hidden="true"> *</span>}
    </label>
  );
});
