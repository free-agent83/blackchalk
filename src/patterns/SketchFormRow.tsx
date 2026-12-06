/**
 * Pairs a bold label, with an optional description, and a form control in a two-column row. The
 * control (the single child) is wired by `id` like SketchFormField: the label names it, the
 * description and an optional `error` describe it, and `error` sets `invalid` on it.
 * `labelWidth` (default 200) sets the fixed left-column width. The ref and native `div` props
 * reach the root. Not for the label above the control (SketchFormField).
 */
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { colors, space, typography } from "../tokens";
import { useFieldIds, wireControl } from "../_forms/wireControl";

export interface SketchFormRowProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  label: ReactNode;
  description?: ReactNode;
  /** An error message, shown underlined below the control; sets `invalid` on it. */
  error?: ReactNode;
  required?: boolean;
  children: ReactNode;
  labelWidth?: number;
}

/* @__PURE__ */
export const SketchFormRow = forwardRef<HTMLDivElement, SketchFormRowProps>(function SketchFormRow(
  { label, description, error, required, children, labelWidth = 200, style, ...rest },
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
      style={{ display: "flex", gap: space[6], alignItems: "flex-start", ...style }}
    >
      <div style={{ width: labelWidth, flexShrink: 0, paddingTop: space[2] }}>
        <label
          id={ids.labelId}
          htmlFor={controlId}
          style={{ display: "block", fontFamily: "inherit", fontSize: typography.size.md, fontWeight: 700, color: colors.fg }}
        >
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </label>
        {hasDescription && (
          <div
            id={ids.descriptionId}
            style={{ fontFamily: "inherit", fontSize: typography.size.sm, color: colors.muted, marginTop: space[1], lineHeight: 1.4 }}
          >
            {description}
          </div>
        )}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        {node}
        {hasError && (
          <span
            id={ids.errorId}
            style={{ display: "block", marginTop: space[1], fontSize: typography.size.sm, fontWeight: 700, color: colors.fg, textDecoration: "underline", fontFamily: "inherit" }}
          >
            {error}
          </span>
        )}
      </div>
    </div>
  );
});
