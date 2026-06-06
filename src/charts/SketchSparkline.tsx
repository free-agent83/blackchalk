import { useRef, useEffect } from "react";
import rough from "roughjs";
import { colors, strokes } from "../tokens";

interface SketchSparklineProps {
  data: number[];
  width?: number;
  height?: number;
}

export const SketchSparkline = ({
  data,
  width = 100,
  height = 30,
}: SketchSparklineProps) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || data.length === 0) return;

    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const rc = rough.svg(svg);

    const pad = 2;
    const maxVal = Math.max(...data);
    const minVal = Math.min(...data);
    const range = maxVal - minVal || 1;

    const points: [number, number][] = data.map((v, i) => {
      const x = pad + (i / (data.length - 1 || 1)) * (width - pad * 2);
      const y = pad + (1 - (v - minVal) / range) * (height - pad * 2);
      return [x, y];
    });

    svg.appendChild(
      rc.linearPath(points, {
        roughness: 0.8,
        stroke: colors.fg,
        strokeWidth: strokes.interactive,
      })
    );
  }, [data, width, height]);

  // Fluid width, fixed short height: a sparkline should span its container but
  // stay short, so we stretch the viewBox horizontally (preserveAspectRatio none)
  // instead of locking the aspect ratio (which would make it tall when wide).
  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      style={{ display: "block", width: "100%", height, fontFamily: "inherit" }}
    />
  );
};
