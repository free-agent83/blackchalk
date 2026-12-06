/**
 * A time of day in one drawn field: an hours and a minutes segment, plus AM/PM with
 * `hourCycle={12}`. Each segment is a `role="spinbutton"`: type the digits (focus moves on by
 * itself), or use ArrowUp and ArrowDown (`minuteStep`), PageUp and PageDown (ten minutes), Home
 * and End; ArrowLeft and ArrowRight move between segments, Backspace empties one, and `a` or `p`
 * sets AM or PM.
 *
 * `value`/`defaultValue`/`onValueChange` take a 24-hour `"HH:mm"` string whatever the display, or
 * `null` while any segment is empty (controlled when `value` is defined). `name` submits the same
 * string. The ref and `id` reach the hours input, so a label focuses it; `aria-label` or
 * `aria-labelledby` names the group, and other native props, `className` and `style` go on the
 * group's root. `onBlur` fires when focus leaves the whole field.
 * Not for a date (SketchDateField) or a duration (SketchNumberInput).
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
import { TextFieldBox } from "./_TextFieldBox";
import { useActiveWash } from "../_forms/optionParts";
import { useFormReset } from "../_forms/useFormReset";
import { useControllable } from "../_util/useControllable";
import { mergeRefs } from "../_rough/useSketchBox";
import { colors, control, space, type SketchControlSize } from "../tokens";

export type SketchTimeFieldSize = SketchControlSize;

export interface SketchTimeFieldProps
  extends Omit<ComponentPropsWithoutRef<"div">, "onChange" | "defaultValue" | "role"> {
  /** `"HH:mm"` on the 24-hour clock, or `null` for none. Controlled when defined. */
  value?: string | null;
  defaultValue?: string | null;
  /** Called with `"HH:mm"`, or `null` when a segment is emptied. */
  onValueChange?: (value: string | null) => void;
  /** How the time is shown. Default 24. */
  hourCycle?: 12 | 24;
  /** What an arrow press adds to the minutes. Default 1. */
  minuteStep?: number;
  /** Default "md". Compact density steps every size down. */
  size?: SketchTimeFieldSize;
  /** A field in error: a heavier dashed outline, `aria-invalid` and `data-invalid`. */
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** The native name: a hidden input submits the value as `HH:mm`. */
  name?: string;
  /** The id of a form this field belongs to but is not inside. */
  form?: string;
}

interface Parts {
  hour: number | null;
  minute: number | null;
  /** 0 is AM, 1 is PM; unused on the 24-hour clock. */
  period: number | null;
}
type Segment = keyof Parts;

const EMPTY: Parts = { hour: null, minute: null, period: null };
const TIME = /^([01]\d|2[0-3]):([0-5]\d)(:\d\d(\.\d+)?)?$/;
const pad = (n: number) => String(n).padStart(2, "0");

function toParts(value: string | null, cycle: 12 | 24): Parts {
  const m = value ? TIME.exec(value) : null;
  if (!m) return EMPTY;
  const hour = Number(m[1]);
  return { hour: cycle === 24 ? hour : hour % 12 || 12, minute: Number(m[2]), period: hour >= 12 ? 1 : 0 };
}

function toValue({ hour, minute, period }: Parts, cycle: 12 | 24): string | null {
  if (hour === null || minute === null || (cycle === 12 && period === null)) return null;
  return `${pad(cycle === 24 ? hour : (hour % 12) + (period as number) * 12)}:${pad(minute)}`;
}

function range(segment: Segment, cycle: 12 | 24): [number, number] {
  if (segment === "minute") return [0, 59];
  if (segment === "period") return [0, 1];
  return cycle === 24 ? [0, 23] : [1, 12];
}

const LABEL: Record<Segment, string> = { hour: "Hours", minute: "Minutes", period: "AM or PM" };

/** One segment's drawn wash, so the segment being edited shows inside the focused box. */
function SegmentWash({ active, children }: { active: boolean; children: React.ReactNode }) {
  const { boxRef, svgProps } = useActiveWash<HTMLSpanElement>(active);
  return (
    <span ref={boxRef} style={{ position: "relative", display: "inline-flex" }}>
      <svg {...svgProps} />
      {children}
    </span>
  );
}

/* @__PURE__ */
export const SketchTimeField = forwardRef<HTMLInputElement, SketchTimeFieldProps>(function SketchTimeField(
  {
    value,
    defaultValue,
    onValueChange,
    hourCycle = 24,
    minuteStep = 1,
    size = "md",
    invalid,
    disabled,
    readOnly,
    required,
    name,
    form,
    id,
    "aria-describedby": describedby,
    "aria-invalid": ariaInvalid,
    className,
    style,
    onBlur,
    ...rest
  },
  ref,
) {
  const [time, setTime] = useControllable<string | null>(value, defaultValue ?? null, onValueChange);
  // Segments typed so far while they do not yet make a whole time.
  const [draft, setDraft] = useState<Parts | null>(null);
  const [seen, setSeen] = useState(time);
  if (time !== seen) {
    setSeen(time);
    if (time !== null) setDraft(null);
  }
  const parts = draft ?? toParts(time, hourCycle);
  const segments: Segment[] = hourCycle === 12 ? ["hour", "minute", "period"] : ["hour", "minute"];

  const [focused, setFocused] = useState<Segment | null>(null);
  const typed = useRef("");
  const inputs = useRef<Partial<Record<Segment, HTMLInputElement | null>>>({});
  const root = useRef<HTMLDivElement>(null);
  const hourRef = useMemo(
    () => mergeRefs<HTMLInputElement>((el) => void (inputs.current.hour = el), ref),
    [ref],
  );
  const initial = useRef(defaultValue ?? null);
  useFormReset(root, () => {
    setDraft(null);
    if (value === undefined) setTime(initial.current);
  });

  const apply = (segment: Segment, next: number | null) => {
    if (disabled || readOnly) return;
    const updated = { ...parts, [segment]: next };
    const out = toValue(updated, hourCycle);
    setDraft(out === null ? updated : null);
    if (out !== time) setTime(out);
  };

  const go = (segment: Segment, by: 1 | -1) => {
    const to = segments[segments.indexOf(segment) + by];
    if (to) inputs.current[to]?.focus();
  };

  const type = (segment: Segment, char: string) => {
    if (disabled || readOnly) return;
    if (segment === "period") {
      const p = { a: 0, p: 1 }[char.toLowerCase()];
      if (p !== undefined) apply("period", p);
      return;
    }
    if (char === ":" || char === ".") return go(segment, 1);
    if (!/\d/.test(char)) return;
    const [low, high] = range(segment, hourCycle);
    let text = typed.current + char;
    if (Number(text) > high) text = char;
    const n = Number(text);
    // "0" on the 12-hour clock is only the start of "09".
    if (n >= low) apply(segment, n);
    const full = text.length === 2 || n * 10 > high;
    typed.current = full ? "" : text;
    if (full) go(segment, 1);
  };

  const step = (segment: Segment, by: number) => {
    const [low, high] = range(segment, hourCycle);
    const now = parts[segment];
    const count = high - low + 1;
    apply(segment, now === null ? (by > 0 ? low : high) : low + ((((now - low + by) % count) + count) % count));
  };

  const handleKeyDown = (segment: Segment) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const one = segment === "minute" ? minuteStep : 1;
    const ten = segment === "minute" ? Math.max(10, minuteStep) : 1;
    const [low, high] = range(segment, hourCycle);
    const action = {
      ArrowUp: () => step(segment, one),
      ArrowDown: () => step(segment, -one),
      PageUp: () => step(segment, ten),
      PageDown: () => step(segment, -ten),
      Home: () => apply(segment, low),
      End: () => apply(segment, high),
      ArrowLeft: () => go(segment, -1),
      ArrowRight: () => go(segment, 1),
      Backspace: () => apply(segment, null),
      Delete: () => apply(segment, null),
    }[e.key];
    if (!action) return;
    e.preventDefault();
    typed.current = "";
    action();
  };

  const sizing = control[size];

  const segmentInput = (segment: Segment) => {
    const n = parts[segment];
    const [low, high] = range(segment, hourCycle);
    const text = n === null ? "" : segment === "period" ? (n ? "PM" : "AM") : pad(n);
    return (
      <SegmentWash active={focused === segment}>
        <input
          ref={segment === "hour" ? hourRef : (el) => void (inputs.current[segment] = el)}
          id={segment === "hour" ? id : undefined}
          type="text"
          role="spinbutton"
          inputMode={segment === "period" ? "text" : "numeric"}
          autoComplete="off"
          aria-label={LABEL[segment]}
          aria-valuenow={n ?? undefined}
          aria-valuemin={low}
          aria-valuemax={high}
          aria-valuetext={text || "Empty"}
          aria-describedby={describedby}
          aria-invalid={invalid || ariaInvalid || undefined}
          data-segment={segment}
          data-invalid={invalid ? "" : undefined}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          form={form}
          placeholder={segment === "period" ? "AM" : segment === "hour" ? "hh" : "mm"}
          value={text}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            // Reads the typed character rather than keys, so on-screen keyboards work too.
            if (e.target.value === "") return apply(segment, null);
            type(segment, (e.nativeEvent as InputEvent).data?.slice(-1) ?? e.target.value.slice(-1));
          }}
          onKeyDown={handleKeyDown(segment)}
          onFocus={(e) => {
            typed.current = "";
            setFocused(segment);
            e.target.select();
          }}
          onBlur={() => setFocused(null)}
          // A click would otherwise drop the selection the focus just made.
          onMouseUp={(e) => e.preventDefault()}
          style={{
            position: "relative",
            width: "2.4em",
            boxSizing: "border-box",
            padding: `${sizing.paddingY} 0`,
            border: "none",
            outline: "none",
            background: "transparent",
            caretColor: "transparent",
            textAlign: "center",
            fontFamily: "inherit",
            fontSize: sizing.text,
            color: colors.fg,
            cursor: disabled ? "not-allowed" : "text",
          }}
        />
      </SegmentWash>
    );
  };

  return (
    <div
      role="group"
      {...rest}
      ref={root}
      data-size={size}
      data-invalid={invalid ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      className={className}
      onBlur={(e: FocusEvent<HTMLDivElement>) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onBlur?.(e);
      }}
      style={{ display: "inline-block", ...style }}
    >
      <TextFieldBox size={size} invalid={invalid} disabled={disabled}>
        <div style={{ position: "relative", display: "flex", alignItems: "center", paddingInline: sizing.paddingX }}>
          {segmentInput("hour")}
          <span aria-hidden="true" style={{ position: "relative", fontSize: sizing.text, color: colors.muted }}>
            :
          </span>
          {segmentInput("minute")}
          {hourCycle === 12 && <span style={{ display: "inline-flex", marginLeft: space[2] }}>{segmentInput("period")}</span>}
        </div>
      </TextFieldBox>
      {name && <input type="hidden" name={name} form={form} value={time ?? ""} disabled={disabled} />}
    </div>
  );
});
