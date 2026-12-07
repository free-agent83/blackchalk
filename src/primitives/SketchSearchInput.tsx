/**
 * Text field pre-fitted with a search icon and a "Search…" placeholder. Behaves like SketchInput:
 * the ref reaches the `<input>`, native props pass through, `value`/`defaultValue`/`onChange(event)`
 * are native and `onValueChange(value)` is called alongside. `className` and `style` go on the box.
 * Not for a generic field with no icon, use SketchInput instead.
 */
import { forwardRef, type ChangeEvent, type ComponentPropsWithoutRef } from "react";
import { TextFieldBox, fieldElementStyle } from "./_TextFieldBox";
import { SketchIcon } from "./SketchIcon";
import { control, space, type SketchControlSize } from "../tokens";

export type SketchSearchInputSize = SketchControlSize;

export interface SketchSearchInputProps extends Omit<ComponentPropsWithoutRef<"input">, "size"> {
  /** Default "md". Compact density steps every size down. */
  size?: SketchSearchInputSize;
  /** A field in error: draws a heavier dashed outline and sets `aria-invalid` and `data-invalid`. */
  invalid?: boolean;
  /** Called with the new text alongside `onChange(event)`. */
  onValueChange?: (value: string) => void;
}

const ICON = { sm: 16, md: 18, lg: 22 } as const;

/* @__PURE__ */
export const SketchSearchInput = forwardRef<HTMLInputElement, SketchSearchInputProps>(function SketchSearchInput(
  { size = "md", invalid, placeholder, type = "text", onChange, onValueChange, className, style, disabled, ...rest },
  ref,
) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onChange?.(e);
    onValueChange?.(e.target.value);
  };
  const sizing = control[size];
  return (
    <TextFieldBox size={size} invalid={invalid} disabled={disabled} className={className} style={style}>
      <div style={{ position: "relative", display: "flex", alignItems: "center", paddingLeft: sizing.paddingX, gap: space[2] }}>
        <span aria-hidden="true" style={{ display: "inline-flex" }}>
          <SketchIcon name="search" size={ICON[size]} />
        </span>
        <input
          {...rest}
          ref={ref}
          type={type}
          placeholder={placeholder ?? "Search…"}
          disabled={disabled}
          onChange={handleChange}
          aria-invalid={invalid || rest["aria-invalid"] || undefined}
          data-size={size}
          data-invalid={invalid ? "" : undefined}
          data-disabled={disabled ? "" : undefined}
          style={{ ...fieldElementStyle(size, disabled), flex: 1, minWidth: 0, paddingLeft: 0 }}
        />
      </div>
    </TextFieldBox>
  );
});
