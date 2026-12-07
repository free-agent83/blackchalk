/**
 * Two text fields, a minimum and a maximum, joined by a dash, for typed numeric range entry (a
 * price filter, an age band). Each is a drawn field that behaves like a native `<input>`:
 * `value`/`defaultValue` are a `[min, max]` pair of strings and `onValueChange([min, max])` fires
 * on every edit (controlled when `value` is defined). `minName`/`maxName` make a form submit the
 * two fields; `required`, `disabled`, `invalid`, `size` and `unit` apply to both.
 * The ref reaches the minimum input (`maxRef` the maximum); `inputMode`, `placeholder` and the
 * other input attributes go to both through `inputProps`, or to one through `minInputProps` and
 * `maxInputProps`. Native `div` props (`id`, `aria-labelledby`, `data-*`) land on the
 * `role="group"` wrapper, which a label can name.
 * Not for a draggable pair (SketchRangeSlider) or a single value (SketchInput).
 */
import { forwardRef, type ComponentPropsWithoutRef, type InputHTMLAttributes, type Ref } from "react";
import { TextFieldBox, fieldElementStyle } from "../primitives/_TextFieldBox";
import { useControllable } from "../_util/useControllable";
import { warnOnce } from "../_util/warnOnce";
import { colors, control, space, typography, type SketchControlSize } from "../tokens";

export type SketchRangeInputSize = SketchControlSize;
export type SketchRangeInputValue = [string, string];

type CellInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "size" | "name" | "disabled" | "required">;

export interface SketchRangeInputProps
  extends Omit<ComponentPropsWithoutRef<"div">, "onChange" | "defaultValue" | "role"> {
  /** The `[min, max]` pair of typed text. Controlled when defined. */
  value?: SketchRangeInputValue;
  /** The starting pair when uncontrolled. */
  defaultValue?: SketchRangeInputValue;
  /** Called with the new pair on every edit of either field. */
  onValueChange?: (value: SketchRangeInputValue) => void;
  /** Default "md". Compact density steps every size down. */
  size?: SketchRangeInputSize;
  /** Both fields are in error: a heavier dashed outline and `aria-invalid`. */
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  /** Shown after the text in both fields, e.g. "kg". */
  unit?: string;
  minPlaceholder?: string;
  maxPlaceholder?: string;
  /** Native names of the two inputs, so a form submits them. */
  minName?: string;
  maxName?: string;
  /** Attributes for both inputs (`inputMode`, `autoComplete`, `onBlur`…). */
  inputProps?: CellInputProps;
  minInputProps?: CellInputProps;
  maxInputProps?: CellInputProps;
  /** The ref of the maximum input; `ref` is the minimum's. */
  maxRef?: Ref<HTMLInputElement>;
  /** @deprecated Use `value`/`defaultValue`. The minimum text, for 0.x; removed at 1.0. */
  min?: string;
  /** @deprecated Use `value`/`defaultValue`. The maximum text, for 0.x; removed at 1.0. */
  max?: string;
  /** @deprecated Use `onValueChange`. Still called with the text for 0.x; removed at 1.0. */
  onMinChange?: (value: string) => void;
  /** @deprecated Use `onValueChange`. Still called with the text for 0.x; removed at 1.0. */
  onMaxChange?: (value: string) => void;
}

const EMPTY: SketchRangeInputValue = ["", ""];

/* @__PURE__ */
export const SketchRangeInput = forwardRef<HTMLInputElement, SketchRangeInputProps>(function SketchRangeInput(
  {
    value,
    defaultValue,
    onValueChange,
    size = "md",
    invalid,
    disabled,
    required,
    unit,
    minPlaceholder = "Min",
    maxPlaceholder = "Max",
    minName,
    maxName,
    inputProps,
    minInputProps,
    maxInputProps,
    maxRef,
    min,
    max,
    onMinChange,
    onMaxChange,
    style,
    onBlur,
    ...rest
  },
  ref,
) {
  const legacy = min !== undefined || max !== undefined || onMinChange || onMaxChange;
  if (legacy) warnOnce("SketchRangeInput.legacy", "SketchRangeInput `min`, `max`, `onMinChange` and `onMaxChange` are deprecated; use `value`/`defaultValue` and `onValueChange`.");
  // The old API was controlled by `min`/`max` together with a change handler, and only seeded without one.
  const oldControlled = (min !== undefined && onMinChange) || (max !== undefined && onMaxChange);
  const legacyPair: SketchRangeInputValue | undefined = legacy ? [min ?? "", max ?? ""] : undefined;
  const [pair, setPair] = useControllable<SketchRangeInputValue>(
    value ?? (oldControlled ? legacyPair : undefined),
    defaultValue ?? (oldControlled ? undefined : legacyPair) ?? EMPTY,
    onValueChange,
  );
  const sizing = control[size];

  const edit = (which: 0 | 1) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const next: SketchRangeInputValue = which === 0 ? [e.target.value, pair[1]] : [pair[0], e.target.value];
    setPair(next);
    (which === 0 ? onMinChange : onMaxChange)?.(e.target.value);
  };

  // Leaving the pair with the minimum above the maximum puts them in order (swapped), so the
  // range never stays backwards. Moving from one field to the other waits.
  const settle = (e: React.FocusEvent<HTMLDivElement>) => {
    onBlur?.(e);
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    const [lo, hi] = pair;
    if (lo.trim() === "" || hi.trim() === "") return;
    const a = Number(lo);
    const b = Number(hi);
    if (Number.isFinite(a) && Number.isFinite(b) && a > b) {
      const next: SketchRangeInputValue = [hi, lo];
      setPair(next);
      onMinChange?.(hi);
      onMaxChange?.(lo);
    }
  };

  const cell = (which: 0 | 1) => {
    const own = which === 0 ? minInputProps : maxInputProps;
    const isMin = which === 0;
    return (
      <TextFieldBox size={size} invalid={invalid} disabled={disabled} style={{ flex: 1, minWidth: 0, width: "auto" }}>
        <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
          <input
            type="text"
            inputMode="numeric"
            aria-label={isMin ? "Minimum" : "Maximum"}
            placeholder={isMin ? minPlaceholder : maxPlaceholder}
            {...inputProps}
            {...own}
            ref={isMin ? ref : maxRef}
            name={isMin ? minName : maxName}
            value={pair[which]}
            disabled={disabled}
            required={required}
            aria-invalid={invalid || undefined}
            onChange={(e) => {
              inputProps?.onChange?.(e);
              own?.onChange?.(e);
              edit(which)(e);
            }}
            data-size={size}
            data-invalid={invalid ? "" : undefined}
            data-disabled={disabled ? "" : undefined}
            style={{
              ...fieldElementStyle(size, disabled),
              minWidth: 0,
              ...(unit ? { paddingRight: space[1] } : {}),
            }}
          />
          {unit && (
            <span
              style={{
                position: "relative",
                // Clear of the field's drawn edge at every density.
                paddingRight: `calc(${sizing.paddingX} + ${space[1]})`,
                fontSize: control[size].text,
                color: colors.muted,
                whiteSpace: "nowrap",
                userSelect: "none",
                pointerEvents: "none",
              }}
            >
              {unit}
            </span>
          )}
        </div>
      </TextFieldBox>
    );
  };

  return (
    <div
      role="group"
      {...rest}
      onBlur={settle}
      data-size={size}
      data-invalid={invalid ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      style={{ display: "flex", alignItems: "center", gap: space[2], width: "100%", ...style }}
    >
      {cell(0)}
      <span aria-hidden="true" style={{ fontSize: typography.size.md, color: colors.muted, flexShrink: 0, userSelect: "none" }}>
        –
      </span>
      {cell(1)}
    </div>
  );
});
