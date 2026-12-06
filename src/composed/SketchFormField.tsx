/**
 * Labelled wrapper pairing one control with an optional description and an inline error, stacked
 * vertically. The control (the single child) is wired by `id`: the label names it, the description
 * and error describe it (`aria-describedby`), and an `error` sets `invalid` on it.
 * `className`, `style` and native `div` props go on the root; the ref reaches the root `<div>`.
 * Not for the label beside the control (SketchFormRow) or the whole form (SketchForm).
 */
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { colors, space, typography } from "../tokens";
import { useFieldIds, wireControl } from "../_forms/wireControl";

export interface SketchFormFieldProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  label: ReactNode;
  /** Helper text under the label's control; linked to it with `aria-describedby`. */
  description?: ReactNode;
  /** An error message, shown underlined below the control; sets `invalid` on the control. */
  error?: ReactNode;
  /** Marks the control `required` and adds an asterisk to the label. */
  required?: boolean;
  /** The control: one SketchInput, SketchTextarea, SketchCheckbox and so on. */
  children: ReactNode;
}

/* @__PURE__ */
export const SketchFormField = forwardRef<HTMLDivElement, SketchFormFieldProps>(function SketchFormField(
  { label, description, error, required, children, style, ...rest },
  ref,
) {
  const ids = useFieldIds();
  const hasError = error != null && error !== false && error !== "";
  const hasDescription = description != null && description !== "";
  const { node, controlId } = wireControl(children, {
    controlId: ids.controlId,
    labelId: ids.labelId,
    descriptionId: hasDescription ? ids.descriptionId : undefined,
    errorId: hasError ? ids.errorId : undefined,
    invalid: hasError,
    required,
  });
  return (
    <div
      {...rest}
      ref={ref}
      data-invalid={hasError ? "" : undefined}
      style={{ display: "flex", flexDirection: "column", gap: space[1], fontFamily: "inherit", ...style }}
    >
      <label
        id={ids.labelId}
        htmlFor={controlId}
        style={{ fontSize: typography.size.md, fontWeight: 600, color: colors.fg, fontFamily: "inherit" }}
      >
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {hasDescription && (
        <span id={ids.descriptionId} style={{ fontSize: typography.size.sm, color: colors.muted, fontFamily: "inherit" }}>
          {description}
        </span>
      )}
      {node}
      {hasError && (
        <span
          id={ids.errorId}
          style={{ fontSize: typography.size.sm, fontWeight: 700, color: colors.fg, textDecoration: "underline", fontFamily: "inherit" }}
        >
          {error}
        </span>
      )}
    </div>
  );
});
