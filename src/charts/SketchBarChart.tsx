import { useRef, useEffect } from "react";
import rough from "roughjs";
import { colors, fills, strokes } from "../tokens";

interface SketchBarChartProps {
  data: { label: string; value: number }[];
  width?: number;
  height?: number;
}

export const SketchBarChart = ({
  data,
  width = 400,
  height = 250,
}: SketchBarChartProps) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || data.length === 0) return;

    // Clear previous render
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const rc = rough.svg(svg);

    const padding = { top: 20, right: 20, bottom: 40, left: 50 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    const maxValue = Math.max(...data.map((d) => d.value));
    const barWidth = chartW / data.length - 8;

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

    // Y-axis max label
    const yLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
    yLabel.setAttribute("x", String(padding.left - 8));
    yLabel.setAttribute("y", String(padding.top + 4));
    yLabel.setAttribute("text-anchor", "end");
    yLabel.setAttribute("font-size", "14");
    yLabel.setAttribute("fill", colors.muted);
    yLabel.setAttribute("font-family", "inherit");
    yLabel.textContent = String(maxValue);
    svg.appendChild(yLabel);

    // Zero label
    const zeroLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
    zeroLabel.setAttribute("x", String(padding.left - 8));
    zeroLabel.setAttribute("y", String(padding.top + chartH + 4));
    zeroLabel.setAttribute("text-anchor", "end");
    zeroLabel.setAttribute("font-size", "14");
    zeroLabel.setAttribute("fill", colors.muted);
    zeroLabel.setAttribute("font-family", "inherit");
    zeroLabel.textContent = "0";
    svg.appendChild(zeroLabel);

    // Bars and labels
    data.forEach((d, i) => {
      const barH = maxValue === 0 ? 0 : (d.value / maxValue) * chartH;
      const x = padding.left + i * (chartW / data.length) + (chartW / data.length - barWidth) / 2;
      const y = padding.top + chartH - barH;

      svg.appendChild(
        rc.rectangle(x, y, barWidth, barH, {
          roughness: 1.5,
          fill: fills.light,
          fillStyle: "solid",
          stroke: colors.fg,
          strokeWidth: strokes.interactive,
        })
      );

      // X-axis label
      const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
      label.setAttribute("x", String(x + barWidth / 2));
      label.setAttribute("y", String(padding.top + chartH + 20));
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("font-size", "14");
      label.setAttribute("fill", colors.fg);
      label.setAttribute("font-family", "inherit");
      label.textContent = d.label;
      svg.appendChild(label);
    });
  }, [data, width, height]);

  // Fluid: the SVG fills its container's width and scales the (width × height)
  // coordinate space via viewBox, so the rough.js drawing never overflows and
  // adapts from mobile to desktop. `width`/`height` props set the aspect ratio.
  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid meet"
      style={{ fontFamily: "inherit", display: "block", width: "100%", height: "auto" }}
    />
  );
};
