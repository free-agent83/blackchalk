/**
 * Full-width product search: SketchSearchInput stretched to its container. It is that input, so
 * the ref reaches the `<input>`, native props pass through, and `value`/`defaultValue` plus
 * `onValueChange(value)` work as they do there.
 * Not for the underlying generic input, use SketchSearchInput directly instead.
 */
import { forwardRef } from "react";
import { SketchSearchInput, type SketchSearchInputProps } from "../primitives";
import { warnOnce } from "../_util/warnOnce";

export interface SketchSearchBarProps extends Omit<SketchSearchInputProps, "onChange"> {
  /** @deprecated Use `onValueChange`. Still called with the text for 0.x; removed at 1.0. */
  onChange?: (value: string) => void;
}

/* @__PURE__ */
export const SketchSearchBar = forwardRef<HTMLInputElement, SketchSearchBarProps>(function SketchSearchBar(
  { placeholder = "Search...", onChange, onValueChange, style, ...rest },
  ref,
) {
  if (onChange) warnOnce("SketchSearchBar.onChange", "SketchSearchBar `onChange(value)` is deprecated; use `onValueChange(value)`.");
  return (
    <SketchSearchInput
      ref={ref}
      {...rest}
      placeholder={placeholder}
      onValueChange={(v) => {
        onValueChange?.(v);
        onChange?.(v);
      }}
      style={{ width: "100%", display: "block", ...style }}
    />
  );
});
