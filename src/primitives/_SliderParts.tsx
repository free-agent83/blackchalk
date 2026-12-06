/**
 * What SketchSlider and SketchRangeSlider share: the drawn track with its filled band, the drawn
 * thumb with its keyboard halo, the step arithmetic and the key map. Internal: not exported from
 * the barrel.
 */
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { motion } from "motion/react";
import { mergeRefs, useSketchBox } from "../_rough/useSketchBox";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { colors, fills, roughness, strokes, type SketchControlSize } from "../tokens";
import { sketchSpring } from "../animations";

/** Box = the thumb's square; the drawn thumb and track are a little smaller. Layout geometry. */
export const SLIDER_DIM = {
  sm: { box: 22, thumb: 16, track: 8 },
  md: { box: 28, thumb: 22, track: 10 },
  lg: { box: 34, thumb: 28, track: 12 },
} as const;

const decimals = (n: number) => (String(n).split(".")[1] ?? "").length;

/** Clamp into [min, max] and land on a multiple of `step` from `min`. */
export function snapToStep(raw: number, min: number, max: number, step: number): number {
  const s = step > 0 ? step : 1;
  const snapped = min + Math.round((raw - min) / s) * s;
  const fixed = Number(snapped.toFixed(Math.max(decimals(s), decimals(min))));
  return Math.min(max, Math.max(min, fixed));
}

/** The value a key moves to, or null when the key is not one a slider uses. */
export function valueForKey(e: KeyboardEvent, at: number, min: number, max: number, step: number): number | null {
  const big = step * 10;
  switch (e.key) {
    case "ArrowRight":
    case "ArrowUp":
      return at + (e.shiftKey ? big : step);
    case "ArrowLeft":
    case "ArrowDown":
      return at - (e.shiftKey ? big : step);
    case "PageUp":
      return at + big;
    case "PageDown":
      return at - big;
    case "Home":
      return min;
    case "End":
      return max;
    default:
      return null;
  }
}

const TrackContext = createContext<{ pointer: { current: boolean } }>({ pointer: { current: false } });

export interface SliderTrackProps extends Omit<ComponentPropsWithoutRef<"div">, "onPointerDown"> {
  size: SketchControlSize;
  /** Where the filled band starts and ends, 0 to 100. */
  lowPct: number;
  highPct: number;
  disabled?: boolean;
  /** A press or drag at `ratio` (0 to 1 along the track); `start` is true for the first of a drag. */
  onScrub: (ratio: number, start: boolean) => void;
  onScrubEnd: () => void;
  children: ReactNode;
}

/* @__PURE__ */
export const SliderTrack = forwardRef<HTMLDivElement, SliderTrackProps>(function SliderTrack(
  { size, lowPct, highPct, disabled, onScrub, onScrubEnd, children, style, ...rest },
  ref,
) {
  const dim = SLIDER_DIM[size];
  const rootRef = useRef<HTMLDivElement | null>(null);
  const pointer = useRef(false);
  const outline = useSketchBox<HTMLDivElement>(
    (rc, { w, h }) =>
      rc.rectangle(2, (h - dim.track) / 2, w - 4, dim.track, {
        roughness: roughness.interactive,
        fill: "none",
        stroke: disabled ? colors.border : colors.fg,
        strokeWidth: strokes.surface,
      }),
    [disabled, dim.track],
  );
  const fill = useSketchBox<HTMLDivElement>(
    (rc, { w, h }) =>
      rc.rectangle(2, (h - dim.track) / 2, w - 4, dim.track, {
        roughness: roughness.interactive,
        fill: fills.light,
        fillStyle: "solid",
        stroke: "none",
      }),
    [dim.track],
  );
  const setRef = useMemo(() => mergeRefs(outline.boxRef, rootRef, ref), [outline.boxRef, ref]);

  const handlers = useRef({ onScrub, onScrubEnd });
  handlers.current = { onScrub, onScrubEnd };

  const ratioAt = useCallback((clientX: number) => {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return 0;
    return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  }, []);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled || e.button > 0) return;
    e.preventDefault();
    pointer.current = true;
    handlers.current.onScrub(ratioAt(e.clientX), true);
    const move = (ev: globalThis.PointerEvent) => handlers.current.onScrub(ratioAt(ev.clientX), false);
    const up = () => {
      pointer.current = false;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      handlers.current.onScrubEnd();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <TrackContext.Provider value={{ pointer }}>
      <div
        ref={setRef}
        {...rest}
        onPointerDown={onPointerDown}
        data-size={size}
        data-disabled={disabled ? "" : undefined}
        className={`sketch-interactive${rest.className ? ` ${rest.className}` : ""}`}
        style={{
          position: "relative",
          width: "100%",
          height: dim.box,
          cursor: disabled ? "not-allowed" : "pointer",
          touchAction: "none",
          ...(disabled ? { opacity: 0.5 } : {}),
          ...style,
        }}
      >
        <svg {...outline.svgProps} />
        {/* The band: a full-width drawing clipped to [low, high], so the texture stays pinned
            to the track while its edges spring along with the thumbs. */}
        <motion.div
          ref={fill.boxRef}
          initial={false}
          animate={{ clipPath: `inset(0px ${100 - highPct}% 0px ${lowPct}%)` }}
          transition={sketchSpring}
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <svg {...fill.svgProps} />
        </motion.div>
        {children}
      </div>
    </TrackContext.Provider>
  );
});

export interface SliderThumbProps extends Omit<ComponentPropsWithoutRef<"div">, "role"> {
  size: SketchControlSize;
  /** Position along the track, 0 to 100. */
  pct: number;
  disabled?: boolean;
  value: number;
  min: number;
  max: number;
}

/* @__PURE__ */
export const SliderThumb = forwardRef<HTMLDivElement, SliderThumbProps>(function SliderThumb(
  { size, pct, disabled, value, min, max, onFocus, onBlur, onKeyDown, style, ...rest },
  ref,
) {
  const dim = SLIDER_DIM[size];
  const track = useContext(TrackContext);
  const [keyboard, setKeyboard] = useState(false);
  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    (rc, { w, h }) =>
      rc.circle(w / 2, h / 2, dim.thumb, {
        roughness: roughness.interactive,
        fill: fills.strong,
        fillStyle: "solid",
        stroke: disabled ? colors.border : colors.fg,
        strokeWidth: strokes.interactive,
      }),
    [disabled, dim.thumb],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);
  useEffect(() => {
    if (disabled) setKeyboard(false);
  }, [disabled]);
  return (
    <motion.div
      initial={false}
      animate={{ left: `${pct}%` }}
      transition={sketchSpring}
      style={{ position: "absolute", top: 0, width: dim.box, height: dim.box, transform: "translateX(-50%)", pointerEvents: "none" }}
    >
      <div
        ref={setRef}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-disabled={disabled || undefined}
        {...rest}
        data-disabled={disabled ? "" : undefined}
        onFocus={(e) => {
          if (!track.pointer.current) setKeyboard(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setKeyboard(false);
          onBlur?.(e);
        }}
        onKeyDown={(e) => {
          setKeyboard(true);
          onKeyDown?.(e);
        }}
        style={{ position: "relative", width: "100%", height: "100%", outline: "none", ...style }}
      >
        <svg {...svgProps} />
        {!disabled && <SketchFocusHalo visible={keyboard} shape="circle" overhang={1} />}
      </div>
    </motion.div>
  );
});
