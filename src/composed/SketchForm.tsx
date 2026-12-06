/**
 * Form container: a real `<form>` inside a SketchCard, laid out vertically. The ref reaches the
 * `<form>`, native form props (`id`, `name`, `action`, `noValidate`, `onReset`, `data-*`) pass
 * through, and `className`/`style` merge onto it. `onSubmit` is called after `preventDefault`,
 * unless an `action` is given (then the browser submits as usual).
 * Not for a single labelled field, use SketchFormField within the form.
 */
import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { SketchCard } from "../primitives";
import { space } from "../tokens";

export interface SketchFormProps extends ComponentPropsWithoutRef<"form"> {}

/* @__PURE__ */
export const SketchForm = forwardRef<HTMLFormElement, SketchFormProps>(function SketchForm(
  { children, onSubmit, action, style, ...rest },
  ref,
) {
  const handleSubmit = (e: Parameters<NonNullable<SketchFormProps["onSubmit"]>>[0]) => {
    if (action === undefined) e.preventDefault();
    onSubmit?.(e);
  };
  return (
    <SketchCard block>
      <form
        {...rest}
        ref={ref}
        action={action}
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: space[4],
          padding: space[8],
          fontFamily: "inherit",
          color: "var(--sketch-fg)",
          ...style,
        }}
      >
        {children}
      </form>
    </SketchCard>
  );
});
