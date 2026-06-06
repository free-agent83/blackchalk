import { useRef, useEffect } from "react";
import rough from "roughjs";
import { colors, fills, strokes } from "../tokens";

interface SketchStackedBarChartProps {
  /** Each bar is a label plus an array of stacked segment values. */
  data: { label: string; segments: number[] }[];
  width?: number;
  height?: number;
}

// Segments are differentiated by fill level (monochrome — no colour).
const SEGMENT_FILLS = [fills.strong, fills.mid, fills.light, fills.faint, fills.ghost];

export const SketchStackedBarChart = ({ data, width = 400, height = 250 }: SketchStackedBarChartProps) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || data.length === 0) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const rc = rough.svg(svg);

    const padding = { top: 20, right: 20, bottom: 40, left: 50 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;
    const totals = data.map((d) => d.segments.reduce((s, v) => s + v, 0));
    const maxValue = Math.max(...totals, 1);
    const barWidth = chartW / data.length - 8;

    const text = (x: number, y: number, anchor: string, fill: string, txt: string) => {
      const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
      t.setAttribute("x", String(x));
      t.setAttribute("y", String(y));
      t.setAttribute("text-anchor", anchor);
      t.setAttribute("font-size", "14");
      t.setAttribute("fill", fill);
      t.setAttribute("font-family", "inherit");
      t.textContent = txt;
      return t;
    };

    // Axes
    svg.appendChild(rc.line(padding.left, padding.top, padding.left, padding.top + chartH, { roughness: 1.2, stroke: colors.fg, strokeWidth: strokes.surface }));
    svg.appendChild(rc.line(padding.left, padding.top + chartH, padding.left + chartW, padding.top + chartH, { roughness: 1.2, stroke: colors.fg, strokeWidth: strokes.surface }));
    svg.appendChild(text(padding.left - 8, padding.top + 4, "end", colors.muted, String(maxValue)));
    svg.appendChild(text(padding.left - 8, padding.top + chartH + 4, "end", colors.muted, "0"));

    data.forEach((d, i) => {
      const x = padding.left + i * (chartW / data.length) + (chartW / data.length - barWidth) / 2;
      let yCursor = padding.top + chartH; // start at the baseline, stack upward
      d.segments.forEach((val, segIdx) => {
        const segH = (val / maxValue) * chartH;
        const y = yCursor - segH;
        svg.appendChild(
          rc.rectangle(x, y, barWidth, segH, {
            roughness: 1.5,
            fill: SEGMENT_FILLS[segIdx % SEGMENT_FILLS.length],
            fillStyle: "solid",
            stroke: colors.fg,
            strokeWidth: strokes.interactive,
          }),
        );
        yCursor = y;
      });
      svg.appendChild(text(x + barWidth / 2, padding.top + chartH + 20, "middle", colors.fg, d.label));
    });
  }, [data, width, height]);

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
