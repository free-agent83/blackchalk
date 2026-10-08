import { useRef, useEffect, useState } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, strokes, roughness } from "../tokens";

interface SketchDividerProps {
  /** Accepted for API compatibility; has no effect (rough.js has no elevation). */
  elevation?: number;
  className?: string;
  style?: React.CSSProperties;
}

// Vertical room for the rough line's wobble (the line sits at the visual centre
// while the wrapper keeps a 1px layout footprint, like a CSS divider).
const DRAW_H = 8;

export const SketchDivider = ({ className, style }: SketchDividerProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [w, setW] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setW(Math.round(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || w === 0) return;
    svg.innerHTML = "";
    const rc = sketchSvg(svg);
    svg.appendChild(
      rc.line(2, DRAW_H / 2, w - 2, DRAW_H / 2, {
        roughness: roughness.line,
        stroke: colors.border,
        strokeWidth: strokes.surface,
      }),
    );
  }, [w]);

  return (
    <div ref={ref} className={className} style={{ position: "relative", width: "100%", height: 1, ...style }}>
      <svg
        ref={svgRef}
        width={w || 0}
        height={DRAW_H}
        style={{ position: "absolute", left: 0, top: -(DRAW_H / 2), pointerEvents: "none", overflow: "visible" }}
      />
    </div>
  );
};
