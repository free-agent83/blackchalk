/**
 * Pick one number by dragging a hand-drawn thumb along a track, or with the keyboard: arrows move
 * one `step`, Shift+arrows or PageUp/PageDown ten, Home and End jump to the ends. `value`/
 * `defaultValue`/`onValueChange(value)` (controlled when `value` is defined), plus
 * `onValueCommit(value)` when a drag ends or a key is pressed, for the cost of a save you do not
 * want on every pixel. `name` adds a hidden input so a form submits the number.
 * The ref and every native prop (`id`, `aria-label`, `aria-valuetext`, `data-*`) land on the thumb,
 * the element that takes focus and carries `role="slider"`; `className` and `style` go on the track.
 * Not for a pair of ends (SketchRangeSlider) or typing a number (SketchInput).
 */
import { forwardRef, useMemo, useRef, type ComponentPropsWithoutRef } from "react";
import { mergeRefs } from "../_rough/useSketchBox";
import { SliderThumb, SliderTrack, snapToStep, valueForKey } from "./_SliderParts";
import { useControllable } from "../_util/useControllable";
import { warnOnce } from "../_util/warnOnce";
import type { SketchControlSize } from "../tokens";

export type SketchSliderSize = SketchControlSize;

export interface SketchSliderProps
  extends Omit<ComponentPropsWithoutRef<"div">, "onChange" | "defaultValue" | "role" | "children"> {
  /** The number. Controlled when defined. */
  value?: number;
  /** The starting number when uncontrolled. Default `min`. */
  defaultValue?: number;
  /** Called on every change while dragging or keying. */
  onValueChange?: (value: number) => void;
  /** Called once when a drag ends or a key moves the thumb. */
  onValueCommit?: (value: number) => void;
  /** Default 0. */
  min?: number;
  /** Default 100. */
  max?: number;
  /** The smallest move; values land on multiples of it from `min`. Default 1. */
  step?: number;
  /** Default "md". Compact density steps every size down. */
  size?: SketchSliderSize;
  disabled?: boolean;
  /** The native name: a hidden input submits the number with a form. */
  name?: string;
  /** @deprecated Use `onValueChange`. Still called with the value for 0.x; removed at 1.0. */
  onChange?: (value: number) => void;
}

/* @__PURE__ */
export const SketchSlider = forwardRef<HTMLDivElement, SketchSliderProps>(function SketchSlider(
  {
    value: valueProp,
    defaultValue,
    onValueChange,
    onValueCommit,
    min = 0,
    max = 100,
    step = 1,
    size = "md",
    disabled,
    name,
    onChange,
    className,
    style,
    ...rest
  },
  ref,
) {
  if (onChange) warnOnce("SketchSlider.onChange", "SketchSlider `onChange` is deprecated; use `onValueChange`.");
  const [raw, setValue] = useControllable<number>(valueProp, defaultValue ?? min, (next) => {
    onValueChange?.(next);
    onChange?.(next);
  });
  const value = snapToStep(raw, min, max, step);
  const span = Math.max(max - min, 1);
  const pct = ((value - min) / span) * 100;

  const thumb = useRef<HTMLDivElement | null>(null);
  const thumbRef = useMemo(() => mergeRefs(thumb, ref), [ref]);
  const latest = useRef(value);
  latest.current = value;
  const change = (next: number) => {
    const snapped = snapToStep(next, min, max, step);
    if (snapped !== latest.current) {
      latest.current = snapped;
      setValue(snapped);
    }
    return snapped;
  };

  return (
    <SliderTrack
      size={size}
      lowPct={0}
      highPct={pct}
      disabled={disabled}
      className={className}
      style={style}
      onScrub={(ratio, start) => {
        if (start) thumb.current?.focus();
        change(min + ratio * (max - min));
      }}
      onScrubEnd={() => onValueCommit?.(latest.current)}
    >
      <SliderThumb
        {...rest}
        ref={thumbRef}
        size={size}
        pct={pct}
        disabled={disabled}
        value={value}
        min={min}
        max={max}
        aria-orientation="horizontal"
        onKeyDown={(e) => {
          rest.onKeyDown?.(e);
          if (e.defaultPrevented || disabled) return;
          const next = valueForKey(e, latest.current, min, max, step);
          if (next === null) return;
          e.preventDefault();
          const committed = change(next);
          onValueCommit?.(committed);
        }}
      />
      {name && <input type="hidden" name={name} value={value} disabled={disabled} />}
    </SliderTrack>
  );
});
