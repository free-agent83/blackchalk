/**
 * A numeric field with − and + steppers, drawn as one box: a native text input with
 * `role="spinbutton"`. ArrowUp and ArrowDown move one `step`, PageUp and PageDown ten
 * (`largeStep`), Home and End go to `min` and `max`. The steppers stay out of the tab order
 * because the keys do their job.
 *
 * `value`/`defaultValue`/`onValueChange` take a number, or `null` for an empty field (controlled
 * when `value` is defined). Typing reports a number as soon as it is one within range; leaving the
 * field (or Enter) pulls an out-of-range number back to `min` or `max` and restores text that is
 * not a number. `.` or `,` starts the decimals. `name` submits the plain number.
 * The ref reaches the `<input>` and native props land on it; `className` and `style` go on the box.
 * Not for a code or a phone number (SketchInput, SketchOTPInput), a range (SketchRangeInput) or
 * picking by dragging (SketchSlider).
 */
import {
  forwardRef,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type KeyboardEvent,
} from "react";
import { TextFieldBox, fieldElementStyle } from "./_TextFieldBox";
import { SketchIcon } from "./SketchIcon";
import { BoxDivider } from "../_forms/BoxDivider";
import { useFormReset } from "../_forms/useFormReset";
import { useControllable } from "../_util/useControllable";
import { mergeRefs } from "../_rough/useSketchBox";
import { colors, space, type SketchControlSize } from "../tokens";

export type SketchNumberInputSize = SketchControlSize;

export interface SketchNumberInputProps
  extends Omit<ComponentPropsWithoutRef<"input">, "size" | "value" | "defaultValue" | "type" | "min" | "max" | "step"> {
  /** The number, or `null` for empty. Controlled when defined. */
  value?: number | null;
  defaultValue?: number | null;
  /** Called with the new number, or `null` when the field is cleared. */
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  /** What one press of an arrow or a stepper adds. Default 1. */
  step?: number;
  /** What PageUp and PageDown add. Default ten steps. */
  largeStep?: number;
  /** Default "md". Compact density steps every size down. */
  size?: SketchNumberInputSize;
  /** A field in error: a heavier dashed outline, `aria-invalid` and `data-invalid`. */
  invalid?: boolean;
  /** Accessible names of the stepper buttons. */
  decrementLabel?: string;
  incrementLabel?: string;
}

const ICON = { sm: 16, md: 20, lg: 24 } as const;
const NUMBER = /^-?(\d+(\.\d*)?|\.\d+)$/;

/** The number in `text`, `null` when it is empty, `undefined` when it is not a number. */
function read(text: string): number | null | undefined {
  const t = text.trim().replace(",", ".");
  if (t === "") return null;
  return NUMBER.test(t) ? Number(t) : undefined;
}

const decimals = (n: number) => {
  const [mantissa, exponent] = String(n).split("e");
  return Math.max(0, (mantissa.split(".")[1]?.length ?? 0) - Number(exponent ?? 0));
};

/** Text that is, or could become, a number while it is being typed. */
const NUMBERISH = /^[-+−]?[\d\s.,]*$/;

/* @__PURE__ */
export const SketchNumberInput = forwardRef<HTMLInputElement, SketchNumberInputProps>(function SketchNumberInput(
  {
    value,
    defaultValue,
    onValueChange,
    min,
    max,
    step = 1,
    largeStep,
    size = "md",
    invalid,
    decrementLabel = "Decrease",
    incrementLabel = "Increase",
    name,
    form,
    disabled,
    readOnly,
    className,
    style,
    onChange,
    onKeyDown,
    onBlur,
    ...rest
  },
  ref,
) {
  const [number, setNumber] = useControllable<number | null>(value, defaultValue ?? null, onValueChange);
  const [typed, setTyped] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const setRef = useMemo(() => mergeRefs(inputRef, ref), [ref]);
  const initial = useRef(defaultValue ?? null);
  useFormReset(inputRef, () => {
    setTyped(null);
    if (value === undefined) setNumber(initial.current);
  });

  const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
  const inRange = (n: number) => clamp(n) === n;
  const commit = (next: number | null) => {
    if (next !== number) setNumber(next);
  };
  const draft = typed === null ? undefined : read(typed);
  const current = draft === undefined ? number : draft;

  /** Ends a stretch of typing: clamp what was typed, or drop text that is not a number. */
  const settle = () => {
    if (typed === null) return;
    if (draft !== undefined) commit(draft === null ? null : clamp(draft));
    setTyped(null);
  };

  const set = (next: number) => {
    if (disabled || readOnly) return;
    setTyped(null);
    commit(clamp(next));
  };
  const move = (by: number) => {
    // From empty the first press lands on the bottom of the range, or zero.
    if (current === null) return set(min ?? 0);
    const places = Math.max(decimals(by), decimals(current));
    set(Number((current + by).toFixed(Math.min(places, 20))));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const big = largeStep ?? step * 10;
    const action: (() => void) | undefined = {
      ArrowUp: () => move(step),
      ArrowDown: () => move(-step),
      PageUp: () => move(big),
      PageDown: () => move(-big),
      Home: min === undefined ? undefined : () => set(min),
      End: max === undefined ? undefined : () => set(max),
    }[e.key];
    if (action) {
      e.preventDefault();
      action();
    } else if (e.key === "Enter") settle();
  };

  const text = typed ?? (number === null ? "" : String(number));

  const stepper = (dir: -1 | 1) => {
    const stopped = disabled || readOnly || (current !== null && (dir < 0 ? current <= (min ?? -Infinity) : current >= (max ?? Infinity)));
    return (
      <button
        type="button"
        tabIndex={-1}
        aria-label={dir < 0 ? decrementLabel : incrementLabel}
        aria-controls={rest.id}
        disabled={stopped}
        data-step={dir < 0 ? "down" : "up"}
        className="sketch-interactive"
        // Keeps focus where it was, so a press on a stepper does not blur the input.
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => move(dir * step)}
        style={{
          position: "relative",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          alignSelf: "stretch",
          paddingInline: space[2.5],
          border: "none",
          background: "none",
          color: colors.fg,
          opacity: stopped && !disabled ? 0.35 : undefined,
          cursor: stopped ? "default" : "pointer",
        }}
      >
        <BoxDivider edge={dir < 0 ? "right" : "left"} />
        <SketchIcon name={dir < 0 ? "minus" : "plus"} size={ICON[size]} />
      </button>
    );
  };

  return (
    <TextFieldBox size={size} invalid={invalid} disabled={disabled} className={className} style={style}>
      <div style={{ position: "relative", display: "flex", alignItems: "center", paddingInline: space[1] }}>
        {stepper(-1)}
        <input
          inputMode="decimal"
          autoComplete="off"
          {...rest}
          ref={setRef}
          type="text"
          role="spinbutton"
          form={form}
          disabled={disabled}
          readOnly={readOnly}
          value={text}
          aria-valuenow={current ?? undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-invalid={invalid || rest["aria-invalid"] || undefined}
          data-size={size}
          data-invalid={invalid ? "" : undefined}
          data-disabled={disabled ? "" : undefined}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            const next = e.target.value;
            // Only what could become a number gets in: digits, one sign, separators.
            if (!NUMBERISH.test(next)) return;
            onChange?.(e);
            setTyped(next);
            const parsed = read(next);
            if (parsed === null || (parsed !== undefined && inRange(parsed))) commit(parsed);
          }}
          onBlur={(e: FocusEvent<HTMLInputElement>) => {
            settle();
            onBlur?.(e);
          }}
          onKeyDown={handleKeyDown}
          style={{ ...fieldElementStyle(size, disabled), flex: 1, minWidth: 0, textAlign: "center", paddingInline: space[1] }}
        />
        {stepper(1)}
        {name && <input type="hidden" name={name} form={form} value={number ?? ""} disabled={disabled} />}
      </div>
    </TextFieldBox>
  );
});
