import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { motion } from "motion/react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, fills, strokes, roughness } from "../tokens";
import { sketchSpring } from "../animations";

type Range = [number, number];

interface SketchRangeSliderProps {
  /** Current [low, high] pair. Reversed pairs are normalised low ≤ high. */
  value?: Range;
  min?: number;
  max?: number;
  onChange?: (value: Range) => void;
  className?: string;
  style?: React.CSSProperties;
}

const TRACK_Y = 14;
const TRACK_H = 10;

export const SketchRangeSlider = ({ value, min, max, onChange, className, style }: SketchRangeSliderProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackSvgRef = useRef<SVGSVGElement>(null);
  const fillSvgRef = useRef<SVGSVGElement>(null);
  const lowThumbSvgRef = useRef<SVGSVGElement>(null);
  const highThumbSvgRef = useRef<SVGSVGElement>(null);
  const lowFocusSvgRef = useRef<SVGSVGElement>(null);
  const highFocusSvgRef = useRef<SVGSVGElement>(null);
  const lowHandleRef = useRef<HTMLDivElement>(null);
  const highHandleRef = useRef<HTMLDivElement>(null);
  const [trackWidth, setTrackWidth] = useState(0);

  const minValue = min ?? 0;
  const maxValue = max ?? 100;

  const [internalValue, setInternalValue] = useState<Range>(value ?? [minValue, maxValue]);

  // Controlled only when BOTH value and onChange are supplied (mirrors SketchSlider).
  // A `value` with no onChange seeds position but stays interactive via internal state.
  const isControlled = value !== undefined && onChange !== undefined;
  const currentValue = isControlled ? value! : internalValue;

  const range = Math.max(maxValue - minValue, 1);
  // Normalise: clamp into [min,max] and guarantee low ≤ high regardless of input order.
  const rawLow = Math.min(currentValue[0], currentValue[1]);
  const rawHigh = Math.max(currentValue[0], currentValue[1]);
  const low = Math.min(maxValue, Math.max(minValue, rawLow));
  const high = Math.min(maxValue, Math.max(minValue, rawHigh));
  const lowPercent = ((low - minValue) / range) * 100;
  const highPercent = ((high - minValue) / range) * 100;

  // Latest committed pair, read by the imperative pointer-move handler.
  const valuesRef = useRef<Range>([low, high]);
  valuesRef.current = [low, high];
  // Which thumb the active drag controls.
  const activeRef = useRef<"low" | "high">("low");

  // Keyboard-only focus halo. We track input modality ourselves rather than via
  // CSS :focus-visible — Chromium counts a *mouse* click on a tabindex <div> as
  // focus-visible, which would leave the halo lingering after a mouse release.
  // A pointer press flags the focus that immediately follows as mouse-driven.
  const [keyboardFocus, setKeyboardFocus] = useState<"low" | "high" | null>(null);
  const pointerFocusRef = useRef(false);

  useEffect(() => {
    if (isControlled) setInternalValue([value![0], value![1]]);
  }, [value, isControlled]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const resize = () => setTrackWidth(Math.round(el.getBoundingClientRect().width));
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Track background — redraws only on resize, not on value change
  useEffect(() => {
    const svg = trackSvgRef.current;
    if (!svg || trackWidth <= 0) return;
    svg.replaceChildren();
    const rc = sketchSvg(svg);
    svg.appendChild(
      rc.rectangle(2, TRACK_Y - TRACK_H / 2, trackWidth - 4, TRACK_H, {
        roughness: roughness.interactive,
        fill: "none",
        stroke: colors.fg,
        strokeWidth: strokes.surface,
      }),
    );
  }, [trackWidth]);

  // Fill texture — drawn full-width; the motion.div wrapper clips it to the band
  // between the two thumbs via an animated clip-path inset. Only redraws on resize.
  useEffect(() => {
    const svg = fillSvgRef.current;
    if (!svg || trackWidth <= 0) return;
    svg.replaceChildren();
    const rc = sketchSvg(svg);
    svg.appendChild(
      rc.rectangle(2, TRACK_Y - TRACK_H / 2, trackWidth - 4, TRACK_H, {
        roughness: roughness.interactive,
        fill: fills.light,
        fillStyle: "solid",
        stroke: "none",
      }),
    );
  }, [trackWidth]);

  // Thumb shape — static, draw once into each handle
  useEffect(() => {
    for (const svg of [lowThumbSvgRef.current, highThumbSvgRef.current]) {
      if (!svg) continue;
      svg.replaceChildren();
      const rc = sketchSvg(svg);
      svg.appendChild(
        rc.circle(14, 14, 22, {
          roughness: roughness.interactive,
          fill: fills.strong,
          fillStyle: "solid",
          stroke: colors.fg,
          strokeWidth: strokes.interactive,
        }),
      );
    }
  }, []);

  // Focus halo — a hand-drawn monochrome ring, drawn once into a 40×40 box that
  // overhangs the 28×28 thumb. Hidden by default; CSS reveals it only on
  // :focus-visible (keyboard), so mouse/touch drags stay clean.
  useEffect(() => {
    for (const svg of [lowFocusSvgRef.current, highFocusSvgRef.current]) {
      if (!svg) continue;
      svg.replaceChildren();
      const rc = sketchSvg(svg);
      svg.appendChild(
        rc.circle(20, 20, 34, {
          roughness: roughness.loose,
          fill: "none",
          stroke: colors.fg,
          strokeWidth: strokes.surface,
        }),
      );
    }
  }, []);

  const commit = useCallback(
    (next: Range) => {
      const lo = Math.round(Math.min(maxValue, Math.max(minValue, next[0])));
      const hi = Math.round(Math.min(maxValue, Math.max(minValue, next[1])));
      const ordered: Range = lo <= hi ? [lo, hi] : [hi, lo];
      if (!isControlled) setInternalValue(ordered);
      onChange?.(ordered);
    },
    [maxValue, minValue, onChange, isControlled],
  );

  // Move one thumb, clamping it against the other so they never cross.
  const setThumb = useCallback(
    (which: "low" | "high", raw: number) => {
      const [lo, hi] = valuesRef.current;
      if (which === "low") commit([Math.min(raw, hi), hi]);
      else commit([lo, Math.max(raw, lo)]);
    },
    [commit],
  );

  const valueFromClientX = useCallback(
    (clientX: number) => {
      const el = rootRef.current;
      if (!el) return minValue;
      const rect = el.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      return minValue + ratio * range;
    },
    [minValue, range],
  );

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    // Flag the focus() below as mouse-driven so onFocus won't show the halo.
    pointerFocusRef.current = true;
    const v = valueFromClientX(e.clientX);
    const [lo, hi] = valuesRef.current;
    // Pick a thumb: outside the band grabs the near edge; inside, the nearest.
    const which: "low" | "high" =
      v <= lo ? "low" : v >= hi ? "high" : v - lo <= hi - v ? "low" : "high";
    activeRef.current = which;
    (which === "low" ? lowHandleRef : highHandleRef).current?.focus();
    setThumb(which, v);

    const onPointerMove = (moveEvent: globalThis.PointerEvent) => {
      setThumb(activeRef.current, valueFromClientX(moveEvent.clientX));
    };
    const onPointerUp = () => {
      pointerFocusRef.current = false;
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp, { once: true });
  };

  // Tab-focus shows the halo; a focus that follows a pointer press does not.
  const handleFocus = (which: "low" | "high") => () => {
    if (!pointerFocusRef.current) setKeyboardFocus(which);
  };
  const handleBlur = (which: "low" | "high") => () => {
    setKeyboardFocus((prev) => (prev === which ? null : prev));
  };

  const handleKeyDown = (which: "low" | "high") => (e: KeyboardEvent<HTMLDivElement>) => {
    // Any keyboard interaction reveals the halo, even after a mouse grab.
    setKeyboardFocus(which);
    const step = e.shiftKey ? 10 : 1;
    const [lo, hi] = valuesRef.current;
    const at = which === "low" ? lo : hi;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      setThumb(which, at + step);
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      setThumb(which, at - step);
    }
    if (e.key === "Home") {
      e.preventDefault();
      setThumb(which, minValue);
    }
    if (e.key === "End") {
      e.preventDefault();
      setThumb(which, maxValue);
    }
  };

  const thumbStyle: React.CSSProperties = {
    position: "absolute",
    top: 0,
    width: 28,
    height: 28,
    transform: "translateX(-50%)",
    pointerEvents: "none",
  };
  const handleStyle: React.CSSProperties = {
    position: "relative",
    width: 28,
    height: 28,
    pointerEvents: "auto",
    cursor: "grab",
    borderRadius: "50%",
    outline: "none",
    WebkitTapHighlightColor: "transparent",
  };
  // Focus halo: 40×40, centred over the 28×28 thumb (overhang 6px each side).
  const focusRingStyle: React.CSSProperties = {
    position: "absolute",
    top: -6,
    left: -6,
    width: 40,
    height: 40,
    display: "block",
    pointerEvents: "none",
  };

  return (
    <div className={`sketch-interactive${className ? ` ${className}` : ""}`} style={{ width: "100%", ...style }}>
      <div
        ref={rootRef}
        onPointerDown={onPointerDown}
        style={{
          position: "relative",
          height: 28,
          width: "100%",
          cursor: "pointer",
          touchAction: "none",
        }}
      >
        {/* Track background */}
        <svg
          ref={trackSvgRef}
          width={trackWidth}
          height={28}
          style={{ display: "block", width: "100%", height: 28, pointerEvents: "none" }}
        />

        {/* Fill — full-width SVG clipped to the [low, high] band. clip-path inset
            percentages are relative to the SVG's own box (the full track), so the
            texture stays pinned to the track while both edges spring in lock-step
            with the thumbs (same sketchSpring → identical physics). */}
        <motion.div
          initial={false}
          animate={{ clipPath: `inset(0px ${100 - highPercent}% 0px ${lowPercent}%)` }}
          transition={sketchSpring}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: 28,
            pointerEvents: "none",
          }}
        >
          <svg ref={fillSvgRef} width={trackWidth} height={28} style={{ display: "block" }} focusable="false" />
        </motion.div>

        {/* Low thumb */}
        <motion.div initial={false} animate={{ left: `${lowPercent}%` }} transition={sketchSpring} style={thumbStyle}>
          <div
            ref={lowHandleRef}
            className="sketch-range-handle"
            role="slider"
            aria-label="Minimum"
            aria-valuemin={minValue}
            aria-valuemax={high}
            aria-valuenow={Math.round(low)}
            tabIndex={0}
            onKeyDown={handleKeyDown("low")}
            onFocus={handleFocus("low")}
            onBlur={handleBlur("low")}
            style={handleStyle}
          >
            <svg
              ref={lowFocusSvgRef}
              className="sketch-range-focus-ring"
              width={40}
              height={40}
              style={{ ...focusRingStyle, opacity: keyboardFocus === "low" ? 1 : 0 }}
              focusable="false"
              aria-hidden="true"
            />
            <svg ref={lowThumbSvgRef} width={28} height={28} style={{ display: "block" }} focusable="false" />
          </div>
        </motion.div>

        {/* High thumb */}
        <motion.div initial={false} animate={{ left: `${highPercent}%` }} transition={sketchSpring} style={thumbStyle}>
          <div
            ref={highHandleRef}
            className="sketch-range-handle"
            role="slider"
            aria-label="Maximum"
            aria-valuemin={low}
            aria-valuemax={maxValue}
            aria-valuenow={Math.round(high)}
            tabIndex={0}
            onKeyDown={handleKeyDown("high")}
            onFocus={handleFocus("high")}
            onBlur={handleBlur("high")}
            style={handleStyle}
          >
            <svg
              ref={highFocusSvgRef}
              className="sketch-range-focus-ring"
              width={40}
              height={40}
              style={{ ...focusRingStyle, opacity: keyboardFocus === "high" ? 1 : 0 }}
              focusable="false"
              aria-hidden="true"
            />
            <svg ref={highThumbSvgRef} width={28} height={28} style={{ display: "block" }} focusable="false" />
          </div>
        </motion.div>
      </div>
    </div>
  );
};
