/**
 * Single-line text field with a drawn outline. Behaves like a native `<input>`: the ref reaches the
 * `<input>`, every native prop passes through, and `value`/`defaultValue`/`onChange(event)` are the
 * native ones, so `register()` from react-hook-form works as is. `onValueChange(value)` is called
 * alongside `onChange` for the common case. `invalid` draws a heavier dashed outline and sets
 * `aria-invalid`. `className` and `style` go on the drawn box (use them for width).
 * Not for multi-line text (SketchTextarea) or a search field with an icon (SketchSearchInput).
 */
import { forwardRef, type ChangeEvent, type ComponentPropsWithoutRef, type InputHTMLAttributes } from "react";
import { TextFieldBox, fieldElementStyle } from "./_TextFieldBox";
import type { SketchControlSize } from "../tokens";

export type SketchInputSize = SketchControlSize;

export interface SketchInputProps extends Omit<ComponentPropsWithoutRef<"input">, "size"> {
  /** Default "md". Compact density steps every size down. */
  size?: SketchInputSize;
  /** A field in error: draws a heavier dashed outline and sets `aria-invalid` and `data-invalid`. */
  invalid?: boolean;
  /** Called with the new text alongside `onChange(event)`. */
  onValueChange?: (value: string) => void;
  /** @deprecated Pass the attributes straight to SketchInput; they reach the `<input>`. */
  inputProps?: InputHTMLAttributes<HTMLInputElement>;
}

/* @__PURE__ */
export const SketchInput = forwardRef<HTMLInputElement, SketchInputProps>(function SketchInput(
  { size = "md", invalid, onChange, onValueChange, inputProps, className, style, disabled, ...rest },
  ref,
) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onChange?.(e);
    onValueChange?.(e.target.value);
  };
  return (
    <TextFieldBox size={size} invalid={invalid} disabled={disabled} className={className} style={style}>
      <input
        {...inputProps}
        {...rest}
        ref={ref}
        disabled={disabled}
        onChange={handleChange}
        aria-invalid={invalid || rest["aria-invalid"] || undefined}
        data-size={size}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        style={fieldElementStyle(size, disabled)}
      />
    </TextFieldBox>
  );
});
