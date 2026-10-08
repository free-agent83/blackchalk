import { useRef, useEffect, useState } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, fills, strokes, roughness, typography } from "../tokens";

interface SketchBarChartProps {
  data: { label: string; value: number }[];
  /** Exact pixel height of the chart. Width fills the container. */
  height?: number;
}

export const SketchBarChart = ({ data, height = 250 }: SketchBarChartProps) => {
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
    if (!svg || data.length === 0 || containerW < 60) return;

    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const rc = sketchSvg(svg);

    const padding = { top: 20, right: 20, bottom: 40, left: 50 };
    const chartW = containerW - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;
    const maxValue = Math.max(...data.map((d) => d.value));
    const barWidth = Math.max(4, chartW / data.length - 8);

    const mkText = (x: number, y: number, anchor: string, fill: string, content: string, size = typography.size.xs) => {
      const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
      t.setAttribute("x", String(x));
      t.setAttribute("y", String(y));
      t.setAttribute("text-anchor", anchor);
      t.style.fontSize = size;
      t.setAttribute("fill", fill);
      t.setAttribute("font-family", "inherit");
      t.textContent = content;
      return t;
    };

    // Axes
    svg.appendChild(rc.line(padding.left, padding.top, padding.left, padding.top + chartH, { roughness: roughness.surface, stroke: colors.fg, strokeWidth: strokes.surface }));
    svg.appendChild(rc.line(padding.left, padding.top + chartH, padding.left + chartW, padding.top + chartH, { roughness: roughness.surface, stroke: colors.fg, strokeWidth: strokes.surface }));
    svg.appendChild(mkText(padding.left - 8, padding.top + 4, "end", colors.muted, String(maxValue)));
    svg.appendChild(mkText(padding.left - 8, padding.top + chartH + 4, "end", colors.muted, "0"));

    data.forEach((d, i) => {
      const barH = maxValue === 0 ? 0 : (d.value / maxValue) * chartH;
      const slotW = chartW / data.length;
      const x = padding.left + i * slotW + (slotW - barWidth) / 2;
      const y = padding.top + chartH - barH;

      svg.appendChild(rc.rectangle(x, y, barWidth, barH, {
        roughness: roughness.interactive,
        fill: fills.faint,
        fillStyle: "solid",
        stroke: colors.fg,
        strokeWidth: strokes.interactive,
      }));

      svg.appendChild(mkText(x + barWidth / 2, padding.top + chartH + 18, "middle", colors.fg, d.label));
    });
  }, [data, containerW, height]);

  return (
    <div ref={containerRef} style={{ width: "100%" }}>
      <svg ref={svgRef} width={containerW} height={height} style={{ display: "block", fontFamily: "inherit" }} />
    </div>
  );
};
