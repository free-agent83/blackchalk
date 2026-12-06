/**
 * Multi-line text field with a drawn outline. Behaves like a native `<textarea>`: the ref reaches
 * the `<textarea>`, every native prop passes through, and `value`/`defaultValue`/`onChange(event)`
 * are the native ones (so `register()` from react-hook-form works). `onValueChange(value)` is
 * called alongside. `invalid` draws a heavier dashed outline and sets `aria-invalid`.
 * `className` and `style` go on the drawn box. Not for a single line (SketchInput).
 */
import { forwardRef, type ChangeEvent, type ComponentPropsWithoutRef } from "react";
import { TextFieldBox, fieldElementStyle } from "./_TextFieldBox";
import type { SketchControlSize } from "../tokens";

export type SketchTextareaSize = SketchControlSize;

export interface SketchTextareaProps extends ComponentPropsWithoutRef<"textarea"> {
  /** Default "md". Compact density steps every size down. */
  size?: SketchTextareaSize;
  /** A field in error: draws a heavier dashed outline and sets `aria-invalid` and `data-invalid`. */
  invalid?: boolean;
  /** Called with the new text alongside `onChange(event)`. */
  onValueChange?: (value: string) => void;
}

/* @__PURE__ */
export const SketchTextarea = forwardRef<HTMLTextAreaElement, SketchTextareaProps>(function SketchTextarea(
  { size = "md", invalid, rows = 4, onChange, onValueChange, className, style, disabled, ...rest },
  ref,
) {
  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    onChange?.(e);
    onValueChange?.(e.target.value);
  };
  return (
    <TextFieldBox size={size} invalid={invalid} disabled={disabled} className={className} style={style}>
      <textarea
        {...rest}
        ref={ref}
        rows={rows}
        disabled={disabled}
        onChange={handleChange}
        aria-invalid={invalid || rest["aria-invalid"] || undefined}
        data-size={size}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        style={{ ...fieldElementStyle(size, disabled), resize: "none" }}
      />
    </TextFieldBox>
  );
});
