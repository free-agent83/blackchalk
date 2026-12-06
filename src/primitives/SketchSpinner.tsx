/**
 * Hand-drawn loading spinner (rough.js), stroke only: an open arc of a circle that turns, over a
 * faint full ring so the turn is easy to follow. A `role="status"` named "Loading" (override with
 * `aria-label`); forwards its ref and passes native props through (`docs/contract.md`). `size` is a
 * pixel number or a control size ("sm", "md", "lg" = 16, 24, 40px). `spinning={false}` holds the arc
 * still. Not for a known amount of progress, use SketchProgress.
 */
import { forwardRef, useRef, useEffect, type ComponentPropsWithoutRef } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { useSketchSeed } from "../_rough/useSketchBox";
import { colors, strokes, roughness, type SketchControlSize } from "../tokens";

const CONTROL_PX: Record<SketchControlSize, number> = { sm: 16, md: 24, lg: 40 };
/** How much of the circle the arc covers. */
const ARC = Math.PI * 1.15;

export interface SketchSpinnerProps extends ComponentPropsWithoutRef<"span"> {
  spinning?: boolean;
  /** Milliseconds per turn. Default 1100. */
  duration?: number;
  /** Outer box size in CSS pixels, or a control size. Default 56. */
  size?: number | SketchControlSize;
}

/* @__PURE__ */
export const SketchSpinner = forwardRef<HTMLSpanElement, SketchSpinnerProps>(function SketchSpinner(
  { spinning = true, duration = 1100, size: sizeProp = 56, style, ...rest },
  ref,
) {
  const size = typeof sizeProp === "number" ? sizeProp : CONTROL_PX[sizeProp];
  const seed = useSketchSeed();
  const svgRef = useRef<SVGSVGElement>(null);

  const c = size / 2;
  // Leave room for the pen: the line is about 2px wide and wobbles a little.
  const d = Math.max(10, size - 6);
  // On a very small spinner a wobbly line would read as a mistake.
  const wobble = size < 28 ? roughness.fine : roughness.line;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const rc = sketchSvg(svg, seed);

    // The track: the whole ring, faint.
    svg.appendChild(rc.circle(c, c, d, { roughness: wobble, stroke: colors.border, strokeWidth: strokes.surface }));

    // The arm: an open arc that turns about the centre.
    const arm = document.createElementNS("http://www.w3.org/2000/svg", "g");
    svg.appendChild(arm);
    arm.appendChild(rc.arc(c, c, d, d, 0, ARC, false, { roughness: wobble, stroke: colors.fg, strokeWidth: strokes.bold }));

    const turn = (deg: number) => arm.setAttribute("transform", `rotate(${deg.toFixed(1)} ${c} ${c})`);
    turn(-30);

    if (!spinning) return;

    let frame = 0;
    let start = 0;
    const tick = (t: number) => {
      if (!start) start = t;
      turn(-30 + (((t - start) % duration) / duration) * 360);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [spinning, duration, c, d, wobble, seed]);

  return (
    <span
      ref={ref}
      role="status"
      aria-label="Loading"
      data-size={typeof sizeProp === "string" ? sizeProp : undefined}
      data-state={spinning ? "spinning" : "stopped"}
      {...rest}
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
      <svg ref={svgRef} width={size} height={size} style={{ display: "block", overflow: "visible" }} />
    </span>
  );
});
