/**
 * Thin vertical rough.js rule, stretched to fill a flex row.
 * Not for horizontal layouts, use SketchDivider instead.
 * Takes no required props; `style` is the only override.
 */
import { useRef, useEffect, useState } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, strokes, roughness, space } from "../tokens";

interface SketchVerticalDividerProps {
  style?: React.CSSProperties;
}

// Horizontal room for the rough line's wobble; the line sits at the centre.
const DRAW_W = 8;

export const SketchVerticalDivider = ({ style }: SketchVerticalDividerProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [h, setH] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setH(Math.round(entry.contentRect.height)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || h === 0) return;
    svg.innerHTML = "";
    const rc = sketchSvg(svg);
    svg.appendChild(
      rc.line(DRAW_W / 2, 2, DRAW_W / 2, h - 2, {
        roughness: roughness.line,
        stroke: colors.border,
        strokeWidth: strokes.surface,
      }),
    );
  }, [h]);

  return (
    <div
      ref={ref}
      style={{ alignSelf: "stretch", flexShrink: 0, width: DRAW_W, margin: `0 ${space[1]}`, position: "relative", ...style }}
    >
      <svg
        ref={svgRef}
        width={DRAW_W}
        height={h || 0}
        style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none", overflow: "visible" }}
      />
    </div>
  );
};
