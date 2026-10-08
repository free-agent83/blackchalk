import { useRef, useEffect } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, strokes, roughness } from "../tokens";

interface SketchSpinnerProps {
  spinning?: boolean;
  duration?: number;
  /** Outer box size in CSS pixels. */
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Hand-drawn loading ring + orbiting knob (rough.js). Stroke-only — no fills.
 */
export const SketchSpinner = ({
  spinning = true,
  duration = 1500,
  size = 56,
  className,
  style,
}: SketchSpinnerProps) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const knobGroupRef = useRef<SVGGElement | null>(null);

  const cx = size / 2;
  const cy = size / 2;
  const orbit = Math.floor(size * 0.33);
  const ringW = Math.max(12, Math.floor(size * 0.76));
  const ringH = Math.max(12, Math.floor(size * 0.76));
  const knobD = Math.max(8, Math.floor(size * 0.26));

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const paintKnob = (v: number) => {
      const g = knobGroupRef.current;
      if (!g) return;
      const angle = v * Math.PI * 2;
      const x = cx + orbit * Math.cos(angle);
      const y = cy + orbit * Math.sin(angle);
      const rot = v * 360 * 2;
      g.setAttribute(
        "transform",
        `translate(${Math.round(x)}, ${Math.round(y)}) rotate(${Math.round(rot)})`
      );
    };

    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const rc = sketchSvg(svg);

    svg.appendChild(
      rc.ellipse(cx, cy, ringW, ringH, {
        roughness: roughness.interactive,
        stroke: colors.fg,
        strokeWidth: strokes.interactive,
      })
    );

    const knobG = document.createElementNS("http://www.w3.org/2000/svg", "g");
    svg.appendChild(knobG);
    knobGroupRef.current = knobG;

    knobG.appendChild(
      rc.circle(0, 0, knobD, {
        roughness: roughness.surface,
        stroke: colors.fg,
        strokeWidth: Math.max(strokes.interactive, Math.floor(size * 0.26) * 0.42),
      })
    );

    paintKnob(0);

    let frame = 0;
    let timerStart = 0;

    const cancel = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    if (!spinning) {
      return cancel;
    }

    const tick = (t: number) => {
      if (!timerStart) timerStart = t;
      const v = Math.min(1, (t - timerStart) / duration);
      paintKnob(v);
      if (v >= 1) {
        timerStart = 0;
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return cancel;
  }, [spinning, duration, cx, cy, orbit, ringW, ringH, knobD]);

  return (
    <span
      className={className}
      role="status"
      aria-label="Loading"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        verticalAlign: "middle",
        color: colors.fg,
        minWidth: size,
        minHeight: size,
        ...style,
      }}
    >
      <svg
        ref={svgRef}
        width={size}
        height={size}
        style={{ display: "block", overflow: "visible" }}
      />
    </span>
  );
};
