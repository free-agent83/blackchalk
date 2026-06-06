import { useRef, useEffect } from "react";
import rough from "roughjs";
import { colors, fills, strokes } from "../tokens";

interface SketchLineChartProps {
  data: { label: string; value: number }[];
  width?: number;
  height?: number;
  /** Fill the region under the line — turns this into an area chart. */
  area?: boolean;
}

export const SketchLineChart = ({
  data,
  width = 400,
  height = 250,
  area = false,
}: SketchLineChartProps) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || data.length === 0) return;

    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const rc = rough.svg(svg);

    const padding = { top: 20, right: 20, bottom: 40, left: 50 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    const maxValue = Math.max(...data.map((d) => d.value));
    const minValue = Math.min(...data.map((d) => d.value));
    const range = maxValue - minValue || 1;

    // Y-axis
    svg.appendChild(
      rc.line(padding.left, padding.top, padding.left, padding.top + chartH, {
        roughness: 1.2,
        stroke: colors.fg,
        strokeWidth: strokes.surface,
      })
    );

    // X-axis
    svg.appendChild(
      rc.line(
        padding.left,
        padding.top + chartH,
        padding.left + chartW,
        padding.top + chartH,
        { roughness: 1.2, stroke: colors.fg, strokeWidth: strokes.surface }
      )
    );

    // Y-axis labels
    const yMaxLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
    yMaxLabel.setAttribute("x", String(padding.left - 8));
    yMaxLabel.setAttribute("y", String(padding.top + 4));
    yMaxLabel.setAttribute("text-anchor", "end");
    yMaxLabel.setAttribute("font-size", "14");
    yMaxLabel.setAttribute("fill", colors.muted);
    yMaxLabel.setAttribute("font-family", "inherit");
    yMaxLabel.textContent = String(maxValue);
    svg.appendChild(yMaxLabel);

    const zeroLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
    zeroLabel.setAttribute("x", String(padding.left - 8));
    zeroLabel.setAttribute("y", String(padding.top + chartH + 4));
    zeroLabel.setAttribute("text-anchor", "end");
    zeroLabel.setAttribute("font-size", "14");
    zeroLabel.setAttribute("fill", colors.muted);
    zeroLabel.setAttribute("font-family", "inherit");
    zeroLabel.textContent = String(minValue);
    svg.appendChild(zeroLabel);

    // Compute points
    const points: [number, number][] = data.map((d, i) => {
      const x = padding.left + (i / (data.length - 1 || 1)) * chartW;
      const y = padding.top + chartH - ((d.value - minValue) / range) * chartH;
      return [x, y];
    });

    // Area fill under the line (drawn first so the line + points sit on top).
    if (area && points.length > 0) {
      const baseY = padding.top + chartH;
      const areaPoints: [number, number][] = [
        [points[0][0], baseY],
        ...points,
        [points[points.length - 1][0], baseY],
      ];
      svg.appendChild(
        rc.polygon(areaPoints, {
          roughness: 1.4,
          fill: fills.light,
          fillStyle: "solid",
          stroke: "none",
        })
      );
    }

    // Line
    svg.appendChild(
      rc.linearPath(points, {
        roughness: 1.2,
        stroke: colors.fg,
        strokeWidth: strokes.interactive,
      })
    );

    // Data points
    points.forEach(([x, y]) => {
      svg.appendChild(
        rc.circle(x, y, 8, {
          roughness: 1,
          fill: colors.bg,
          fillStyle: "solid",
          stroke: colors.fg,
          strokeWidth: strokes.interactive,
        })
      );
    });

    // X-axis labels
    data.forEach((d, i) => {
      const x = padding.left + (i / (data.length - 1 || 1)) * chartW;
      const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
      label.setAttribute("x", String(x));
      label.setAttribute("y", String(padding.top + chartH + 20));
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("font-size", "14");
      label.setAttribute("fill", colors.fg);
      label.setAttribute("font-family", "inherit");
      label.textContent = d.label;
      svg.appendChild(label);
    });
  }, [data, width, height, area]);

  // Fluid: fills container width, scales via viewBox (see SketchBarChart).
  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid meet"
      style={{ fontFamily: "inherit", display: "block", width: "100%", height: "auto" }}
    />
  );
};
