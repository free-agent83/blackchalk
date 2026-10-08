import { useRef, useEffect, useState } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, strokes, roughness } from "../tokens";

interface SketchSparklineProps {
  data: number[];
  /** Exact pixel height of the sparkline. Width fills the container. */
  height?: number;
}

export const SketchSparkline = ({ data, height = 30 }: SketchSparklineProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [containerW, setContainerW] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      if (w > 0) setContainerW(w);
    });
    ro.observe(el);
    requestAnimationFrame(() => {
      if (el) setContainerW(Math.round(el.getBoundingClientRect().width));
    });
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || data.length === 0 || containerW < 8) return;

    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const rc = sketchSvg(svg);

    const pad = 2;
    const maxVal = Math.max(...data);
    const minVal = Math.min(...data);
    const range = maxVal - minVal || 1;

    const points: [number, number][] = data.map((v, i) => [
      pad + (i / (data.length - 1 || 1)) * (containerW - pad * 2),
      pad + (1 - (v - minVal) / range) * (height - pad * 2),
    ]);

    svg.appendChild(
      rc.linearPath(points, {
        roughness: roughness.line,
        stroke: colors.fg,
        strokeWidth: strokes.interactive,
      })
    );
  }, [data, containerW, height]);

  return (
    <div ref={containerRef} style={{ width: "100%" }}>
      <svg ref={svgRef} width={containerW} height={height} style={{ display: "block", fontFamily: "inherit" }} />
    </div>
  );
};
