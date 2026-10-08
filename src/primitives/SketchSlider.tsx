import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { motion } from "motion/react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, fills, strokes, roughness } from "../tokens";
import { sketchSpring } from "../animations";

interface SketchSliderProps {
  value?: number;
  min?: number;
  max?: number;
  onChange?: (value: number) => void;
  className?: string;
  style?: React.CSSProperties;
  /** Accessible name for the slider — sliders rarely have a visible label. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

const TRACK_Y = 14;
const TRACK_H = 10;

export const SketchSlider = ({ value, min, max, onChange, className, style, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby }: SketchSliderProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackSvgRef = useRef<SVGSVGElement>(null);
  const fillSvgRef = useRef<SVGSVGElement>(null);
  const thumbSvgRef = useRef<SVGSVGElement>(null);
  const [trackWidth, setTrackWidth] = useState(0);
  const [internalValue, setInternalValue] = useState(value ?? min ?? 0);

  const minValue = min ?? 0;
  const maxValue = max ?? 100;
  // Controlled only when BOTH value and onChange are supplied. A `value` with no
  // onChange (how a static sketch sets a position) stays interactive — seeded
  // from value, then driven by internal state.
  const isControlled = value !== undefined && onChange !== undefined;
  const currentValue = isControlled ? value! : internalValue;
  const range = Math.max(maxValue - minValue, 1);
  const clamped = Math.min(maxValue, Math.max(minValue, currentValue));
  const percent = ((clamped - minValue) / range) * 100;

  useEffect(() => {
    if (isControlled) setInternalValue(value!);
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

  // Fill texture — drawn at full trackWidth; the motion.div wrapper clips it.
  // Only needs to redraw on resize, not on value change.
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

  // Thumb shape — static, draw once
  useEffect(() => {
    const svg = thumbSvgRef.current;
    if (!svg) return;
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
  }, []);

  const commitValue = useCallback((next: number) => {
    const rounded = Math.round(Math.min(maxValue, Math.max(minValue, next)));
    if (!isControlled) setInternalValue(rounded);
    onChange?.(rounded);
  }, [maxValue, minValue, onChange, isControlled]);

  const valueFromClientX = useCallback((clientX: number) => {
    const el = rootRef.current;
    if (!el) return clamped;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return minValue + ratio * range;
  }, [clamped, minValue, range]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    commitValue(valueFromClientX(e.clientX));

    const onPointerMove = (moveEvent: globalThis.PointerEvent) => {
      commitValue(valueFromClientX(moveEvent.clientX));
    };
    const onPointerUp = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp, { once: true });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 1;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      commitValue(clamped + step);
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      commitValue(clamped - step);
    }
  };

  return (
    <div className={`sketch-interactive${className ? ` ${className}` : ""}`} style={{ width: "100%", ...style }}>
      <div
        ref={rootRef}
        role="slider"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-valuemin={minValue}
        aria-valuemax={maxValue}
        aria-valuenow={Math.round(clamped)}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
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

        {/* Fill — the SVG is drawn at full trackWidth; this motion.div clips it by
            spring-animating its width in lock-step with the thumb below. Same target,
            same sketchSpring config → identical physics → they stay perfectly in sync. */}
        <motion.div
          initial={false}
          animate={{ width: `${percent}%` }}
          transition={sketchSpring}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            height: 28,
            overflow: "hidden",
            pointerEvents: "none",
          }}
        >
          <svg
            ref={fillSvgRef}
            width={trackWidth}
            height={28}
            style={{ display: "block" }}
            focusable="false"
          />
        </motion.div>

        {/* Thumb */}
        <motion.div
          initial={false}
          animate={{ left: `${percent}%` }}
          transition={sketchSpring}
          style={{
            position: "absolute",
            top: 0,
            width: 28,
            height: 28,
            transform: "translateX(-50%)",
            pointerEvents: "none",
          }}
        >
          <svg
            ref={thumbSvgRef}
            width={28}
            height={28}
            style={{ display: "block" }}
            focusable="false"
          />
        </motion.div>
      </div>
    </div>
  );
};
