/**
 * A "Sort by:" label paired with a SketchSelect dropdown, for reordering a product listing.
 * Takes the select's conventions: `value`/`defaultValue`/`onValueChange`, `name`, `size`, `disabled`.
 * The ref reaches the select's trigger; `className`, `style` and other native props go on the
 * wrapping `<div>`. `selected` and `onChange(value)` are deprecated aliases for 0.x.
 * Not for the generic dropdown, use SketchSelect directly instead.
 */
import { forwardRef, useId, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { SketchSelect, type SketchSelectProps } from "../primitives";
import { warnOnce } from "../_util/warnOnce";
import { colors, space, typography } from "../tokens";

export interface SketchSortOption {
  value: string;
  label: string;
}

export interface SketchSortSelectProps extends Omit<ComponentPropsWithoutRef<"div">, "onChange" | "defaultValue"> {
  options: SketchSortOption[];
  /** The chosen option's value. Controlled when defined. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** The label before the select. Default "Sort by:". */
  label?: ReactNode;
  name?: string;
  size?: SketchSelectProps["size"];
  disabled?: boolean;
  /** @deprecated Use `value` (or `defaultValue`). Removed at 1.0. */
  selected?: string;
  /** @deprecated Use `onValueChange`. Removed at 1.0. */
  onChange?: (value: string) => void;
}

/* @__PURE__ */
export const SketchSortSelect = forwardRef<HTMLButtonElement, SketchSortSelectProps>(function SketchSortSelect(
  { options, value, defaultValue, onValueChange, label = "Sort by:", name, size, disabled, selected, onChange, style, ...rest },
  ref,
) {
  if (selected !== undefined || onChange) {
    warnOnce("SketchSortSelect.selected", "SketchSortSelect `selected` and `onChange` are deprecated; use `value`/`defaultValue` and `onValueChange`.");
  }
  const labelId = `sketch-sort-label-${useId().replace(/:/g, "")}`;
  // The old pair: `selected` with a change handler is controlled; without one it only seeds.
  const legacyValue = selected !== undefined && onChange ? selected : undefined;
  const legacyDefault = selected !== undefined && !onChange ? selected : undefined;
  return (
    <div
      {...rest}
      style={{
        display: "inline-flex",
        // Baseline, so the label and the select's own text sit on one line.
        alignItems: "baseline",
        gap: space[2],
        fontFamily: "inherit",
        ...style,
      }}
    >
      <span id={labelId} style={{ fontSize: typography.size.md, color: colors.muted, whiteSpace: "nowrap", lineHeight: typography.leading.snug }}>
        {label}
      </span>
      <SketchSelect
        ref={ref}
        options={options}
        value={value ?? legacyValue}
        defaultValue={defaultValue ?? legacyDefault}
        onValueChange={(v) => {
          onValueChange?.(v);
          onChange?.(v);
        }}
        name={name}
        size={size}
        disabled={disabled}
        aria-labelledby={labelId}
        style={{ minWidth: "10em" }}
      />
    </div>
  );
});
