import { useRef, useEffect, useState } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, fills, strokes, roughness, typography } from "../tokens";

interface SketchPieChartProps {
  data: { label: string; value: number }[];
  /** Cap the pie diameter. Default 400 — pie grows to fill its container up to this limit. */
  maxWidth?: number;
  /** Cut a hole in the centre — turns the pie into a donut chart. */
  donut?: boolean;
}

export const SketchPieChart = ({ data, maxWidth = 400, donut = false }: SketchPieChartProps) => {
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

    const size = Math.min(containerW, maxWidth);
    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 30;

    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));

    let currentAngle = -Math.PI / 2;

    const total = data.reduce((sum, d) => sum + d.value, 0);
    if (total === 0) return;

    const sliceFills = [fills.strong, fills.mid, fills.light, fills.faint, fills.ghost];
    const sliceRoughness = [roughness.line, roughness.interactive, roughness.halo, roughness.surface, roughness.interactive, roughness.line, roughness.interactive, roughness.surface];

    data.forEach((d, i) => {
      const sliceAngle = (d.value / total) * Math.PI * 2;
      const startAngle = currentAngle;
      const endAngle = currentAngle + sliceAngle;

      svg.appendChild(
        rc.arc(cx, cy, radius * 2, radius * 2, startAngle, endAngle, true, {
          roughness: sliceRoughness[i % sliceRoughness.length],
          fill: sliceFills[i % sliceFills.length],
          fillStyle: "solid",
          stroke: colors.fg,
          strokeWidth: strokes.interactive,
        })
      );

      const midAngle = startAngle + sliceAngle / 2;
      const labelRadius = radius + 20;
      const lx = cx + Math.cos(midAngle) * labelRadius;
      const ly = cy + Math.sin(midAngle) * labelRadius;

      const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
      label.setAttribute("x", String(lx));
      label.setAttribute("y", String(ly));
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("dominant-baseline", "middle");
      label.style.fontSize = typography.size.sm;
      label.setAttribute("fill", colors.fg);
      label.setAttribute("font-family", "inherit");
      label.textContent = d.label;
      svg.appendChild(label);

      currentAngle = endAngle;
    });

    if (donut) {
      svg.appendChild(
        rc.circle(cx, cy, radius * 1.1, {
          roughness: roughness.surface,
          fill: colors.bg,
          fillStyle: "solid",
          stroke: colors.fg,
          strokeWidth: strokes.interactive,
        })
      );
    }
  }, [data, containerW, maxWidth, donut]);

  return (
    <div ref={containerRef} style={{ width: "100%" }}>
      <svg
        ref={svgRef}
        overflow="visible"
        style={{ display: "block", margin: "0 auto", fontFamily: "inherit" }}
      />
    </div>
  );
};
