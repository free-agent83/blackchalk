/**
 * Pick a `[low, high]` pair by dragging two hand-drawn thumbs along one track; the band between
 * them is filled and the thumbs never cross. Each thumb has the SketchSlider keys (arrows, Shift or
 * PageUp/PageDown for ten steps, Home and End). `value`/`defaultValue`/`onValueChange([low, high])`
 * (controlled when `value` is defined) and `onValueCommit` when a drag ends or a key is pressed.
 * `name` adds two hidden inputs under that name (low, then high), read back with `getAll(name)`.
 * The ref reaches the low thumb; native props (`id`, `aria-label`, `aria-labelledby`, `data-*`)
 * land on the `role="group"` wrapper, which is what a label names; the thumbs are named "Minimum"
 * and "Maximum" (override with `minLabel`/`maxLabel`). `className` and `style` go on the track.
 * Not for a single number (SketchSlider) or typed bounds (SketchRangeInput).
 */
import { forwardRef, useMemo, useRef, type ComponentPropsWithoutRef } from "react";
import { SliderThumb, SliderTrack, snapToStep, valueForKey } from "./_SliderParts";
import { mergeRefs } from "../_rough/useSketchBox";
import { useControllable } from "../_util/useControllable";
import { warnOnce } from "../_util/warnOnce";
import type { SketchControlSize } from "../tokens";

export type SketchRangeSliderSize = SketchControlSize;
export type SketchRangeValue = [number, number];

export interface SketchRangeSliderProps
  extends Omit<ComponentPropsWithoutRef<"div">, "onChange" | "defaultValue" | "role" | "children"> {
  /** The `[low, high]` pair. Controlled when defined. Reversed pairs are put in order. */
  value?: SketchRangeValue;
  /** The starting pair when uncontrolled. Default `[min, max]`. */
  defaultValue?: SketchRangeValue;
  onValueChange?: (value: SketchRangeValue) => void;
  /** Called once when a drag ends or a key moves a thumb. */
  onValueCommit?: (value: SketchRangeValue) => void;
  /** Default 0. */
  min?: number;
  /** Default 100. */
  max?: number;
  /** The smallest move; values land on multiples of it from `min`. Default 1. */
  step?: number;
  /** Default "md". Compact density steps every size down. */
  size?: SketchRangeSliderSize;
  disabled?: boolean;
  /** The native name: two hidden inputs (low, high) submit the pair with a form. */
  name?: string;
  /** Accessible names of the two thumbs. Default "Minimum" and "Maximum". */
  minLabel?: string;
  maxLabel?: string;
  /** @deprecated Use `onValueChange`. Still called with the pair for 0.x; removed at 1.0. */
  onChange?: (value: SketchRangeValue) => void;
}

/* @__PURE__ */
export const SketchRangeSlider = forwardRef<HTMLDivElement, SketchRangeSliderProps>(function SketchRangeSlider(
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
    minLabel = "Minimum",
    maxLabel = "Maximum",
    onChange,
    className,
    style,
    ...rest
  },
  ref,
) {
  if (onChange) warnOnce("SketchRangeSlider.onChange", "SketchRangeSlider `onChange` is deprecated; use `onValueChange`.");
  const [raw, setPair] = useControllable<SketchRangeValue>(valueProp, defaultValue ?? [min, max], (next) => {
    onValueChange?.(next);
    onChange?.(next);
  });
  const norm = (pair: SketchRangeValue): SketchRangeValue => {
    const a = snapToStep(pair[0], min, max, step);
    const b = snapToStep(pair[1], min, max, step);
    return a <= b ? [a, b] : [b, a];
  };
  const [low, high] = norm(raw);
  const span = Math.max(max - min, 1);
  const lowPct = ((low - min) / span) * 100;
  const highPct = ((high - min) / span) * 100;

  const lowThumb = useRef<HTMLDivElement | null>(null);
  const highThumb = useRef<HTMLDivElement | null>(null);
  const lowRef = useMemo(() => mergeRefs(lowThumb, ref), [ref]);
  const latest = useRef<SketchRangeValue>([low, high]);
  latest.current = [low, high];
  const active = useRef<"low" | "high">("low");

  // Move one thumb, held against the other so they never cross.
  const move = (which: "low" | "high", next: number): SketchRangeValue => {
    const [lo, hi] = latest.current;
    const pair: SketchRangeValue =
      which === "low" ? [Math.min(snapToStep(next, min, max, step), hi), hi] : [lo, Math.max(snapToStep(next, min, max, step), lo)];
    if (pair[0] !== lo || pair[1] !== hi) {
      latest.current = pair;
      setPair(pair);
    }
    return pair;
  };

  const keys = (which: "low" | "high") => (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const at = which === "low" ? latest.current[0] : latest.current[1];
    const next = valueForKey(e, at, min, max, step);
    if (next === null) return;
    e.preventDefault();
    const committed = move(which, next);
    onValueCommit?.(committed);
  };

  return (
    <div role="group" {...rest} data-size={size} data-disabled={disabled ? "" : undefined} style={{ width: "100%" }}>
      <SliderTrack
        size={size}
        lowPct={lowPct}
        highPct={highPct}
        disabled={disabled}
        className={className}
        style={style}
        onScrub={(ratio, start) => {
          const v = min + ratio * (max - min);
          const [lo, hi] = latest.current;
          if (start) {
            // Outside the band grabs the near edge; inside, the nearest thumb.
            active.current = v <= lo ? "low" : v >= hi ? "high" : v - lo <= hi - v ? "low" : "high";
            (active.current === "low" ? lowThumb : highThumb).current?.focus();
          }
          move(active.current, v);
        }}
        onScrubEnd={() => onValueCommit?.([...latest.current] as SketchRangeValue)}
      >
        <SliderThumb
          ref={lowRef}
          size={size}
          pct={lowPct}
          disabled={disabled}
          value={low}
          min={min}
          max={high}
          aria-label={minLabel}
          onKeyDown={keys("low")}
        />
        <SliderThumb
          ref={highThumb}
          size={size}
          pct={highPct}
          disabled={disabled}
          value={high}
          min={low}
          max={max}
          aria-label={maxLabel}
          onKeyDown={keys("high")}
        />
        {name && (
          <>
            <input type="hidden" name={name} value={low} disabled={disabled} />
            <input type="hidden" name={name} value={high} disabled={disabled} />
          </>
        )}
      </SliderTrack>
    </div>
  );
});
