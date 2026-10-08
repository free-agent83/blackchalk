import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { motion } from "motion/react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, fills, strokes, roughness, space } from "../tokens";
import { sketchSpring } from "../animations";

export interface SketchToggleProps {
  checked?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  className?: string;
  style?: React.CSSProperties;
  /** When set, text appears after the track; the whole row is one click target and tab stop. */
  label?: ReactNode;
  id?: string;
  /** Use when `label` is omitted (otherwise the visible label names the control). */
  "aria-label"?: string;
}

const W = 52;
const H = 26;
const KNOB_R = 9;
const PAD = 3;

export const SketchToggle = ({
  checked = false,
  disabled,
  onChange,
  className,
  style,
  label,
  id,
  "aria-label": ariaLabel,
}: SketchToggleProps) => {
  const trackRef = useRef<SVGGElement>(null);
  const knobSvgRef = useRef<SVGSVGElement>(null);
  // `checked` is defaulted, so we treat the toggle as controlled only when an
  // onChange is supplied; otherwise it flips its own internal state (stays live
  // in a static sketch). Seeded from the initial `checked`.
  const [internalChecked, setInternalChecked] = useState(checked);
  const isControlled = onChange !== undefined;
  const isChecked = isControlled ? checked : internalChecked;

  useEffect(() => {
    if (isControlled) setInternalChecked(checked);
  }, [checked, isControlled]);

  const knobX0 = PAD + KNOB_R + 1;
  const knobX1 = W - PAD - KNOB_R - 1;
  const knobTravel = knobX1 - knobX0;
  const knobY = H / 2;
  /** Mini-SVG width for the knob; extra room so Rough.js stroke isn’t clipped. */
  const knobSvgW = KNOB_R * 2 + 8;
  const knobSvgCx = knobSvgW / 2;

  useEffect(() => {
    const trackG = trackRef.current;
    const knobSvg = knobSvgRef.current;
    if (!trackG || !knobSvg) return;

    trackG.replaceChildren();
    const trackSvg = trackG.ownerSVGElement;
    if (!trackSvg) return;
    const rcTrack = sketchSvg(trackSvg);

    // Pill / stadium path — R = (H-4)/2 = 11, inset 2px from each edge.
    // M(R+2,2) top-left start → top edge → right arc → bottom arc → bottom edge → left arc → Z
    const R = (H - 4) / 2;
    const pillPath = [
      `M ${2 + R},2`,
      `h ${W - 4 - R * 2}`,
      `a ${R},${R} 0 0,1 ${R},${R}`,
      `a ${R},${R} 0 0,1 -${R},${R}`,
      `h -${W - 4 - R * 2}`,
      `a ${R},${R} 0 0,1 -${R},-${R}`,
      `a ${R},${R} 0 0,1 ${R},-${R}`,
      "Z",
    ].join(" ");
    const track = rcTrack.path(pillPath, {
      roughness: roughness.surface,
      fill: isChecked ? fills.strong : fills.ghost,
      fillStyle: "solid",
      stroke: colors.fg,
      strokeWidth: strokes.interactive,
    });
    trackG.appendChild(track);

    knobSvg.replaceChildren();
    const rcKnob = sketchSvg(knobSvg);
    const knob = rcKnob.circle(knobSvgCx, knobY, KNOB_R * 2, {
      roughness: roughness.surface,
      fill: colors.bg,
      fillStyle: "solid",
      stroke: colors.fg,
      strokeWidth: strokes.interactive,
    });
    knobSvg.appendChild(knob);
  }, [isChecked, knobSvgCx, knobY]);

  const flip = useCallback(() => {
    if (disabled) return;
    const next = !isChecked;
    if (!isControlled) setInternalChecked(next);
    onChange?.(next);
  }, [disabled, onChange, isControlled, isChecked]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      flip();
    }
  };

  const hasLabel = label != null && label !== "";

  return (
    <div
      id={id}
      role="switch"
      aria-checked={isChecked}
      aria-disabled={disabled || undefined}
      aria-label={hasLabel ? undefined : ariaLabel}
      tabIndex={disabled ? -1 : 0}
      onClick={() => flip()}
      onKeyDown={onKeyDown}
      className={`sketch-interactive${className ? ` ${className}` : ""}`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: hasLabel ? space[2.5] : 0,
        cursor: disabled ? "default" : "pointer",
        ...(disabled ? { opacity: 0.45 } : {}),
        maxWidth: "100%",
        ...style,
      }}
    >
      <div
        className="sketch-toggle-track"
        style={{
          position: "relative",
          width: W,
          height: H,
          flexShrink: 0,
        }}
        aria-hidden
      >
        <svg
          width={W}
          height={H}
          style={{ display: "block" }}
          focusable="false"
        >
          <g ref={trackRef} />
        </svg>
        {/* Let Motion own `x` only. Mixing manual `transform` with Motion leaves internal x at 0;
            motion-dom then skips tweens when target is also 0 (first click from checked=true → off). */}
        <motion.div
          initial={false}
          animate={{ x: isChecked ? knobTravel : 0 }}
          transition={sketchSpring}
          style={{
            position: "absolute",
            top: 0,
            left: knobX0 - knobSvgCx,
            width: knobSvgW,
            height: H,
            pointerEvents: "none",
          }}
        >
          <svg
            ref={knobSvgRef}
            width={knobSvgW}
            height={H}
            style={{ display: "block" }}
            focusable="false"
          />
        </motion.div>
      </div>
      {hasLabel ? (
        <span style={{ fontSize: "inherit", color: "inherit", lineHeight: 1.25, userSelect: "none" }}>{label}</span>
      ) : null}
    </div>
  );
};
