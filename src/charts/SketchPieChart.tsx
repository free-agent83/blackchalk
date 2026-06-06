import { useRef, useEffect } from "react";
import rough from "roughjs";
import { colors, fills, strokes } from "../tokens";

interface SketchPieChartProps {
  data: { label: string; value: number }[];
  size?: number;
  /** Cut a hole in the centre — turns the pie into a donut chart. */
  donut?: boolean;
}

export const SketchPieChart = ({
  data,
  size = 200,
  donut = false,
}: SketchPieChartProps) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || data.length === 0) return;

    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const rc = rough.svg(svg);

    const total = data.reduce((sum, d) => sum + d.value, 0);
    if (total === 0) return;

    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 30;

    let currentAngle = -Math.PI / 2; // Start at top

    // Differentiate slices via fill level + roughness variation (no colour, no hachure)
    const sliceFills = [fills.strong, fills.mid, fills.light, fills.faint, fills.ghost];
    const sliceRoughness = [1.0, 1.4, 1.8, 1.2, 1.6, 1.0, 1.5, 1.3];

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

      // Label position at midpoint of arc, pushed outward
      const midAngle = startAngle + sliceAngle / 2;
      const labelRadius = radius + 20;
      const lx = cx + Math.cos(midAngle) * labelRadius;
      const ly = cy + Math.sin(midAngle) * labelRadius;

      const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
      label.setAttribute("x", String(lx));
      label.setAttribute("y", String(ly));
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("dominant-baseline", "middle");
      label.setAttribute("font-size", "14");
      label.setAttribute("fill", colors.fg);
      label.setAttribute("font-family", "inherit");
      label.textContent = d.label;
      svg.appendChild(label);

      currentAngle = endAngle;
    });

    // Donut: punch a paper-coloured hole in the centre, ringed with a rough stroke.
    if (donut) {
      svg.appendChild(
        rc.circle(cx, cy, radius * 1.1, {
          roughness: 1.3,
          fill: colors.bg,
          fillStyle: "solid",
          stroke: colors.fg,
          strokeWidth: strokes.interactive,
        })
      );
    }
  }, [data, size, donut]);

  // Fluid: fills container width and stays square via viewBox.
  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${size} ${size}`}
      preserveAspectRatio="xMidYMid meet"
      style={{ fontFamily: "inherit", display: "block", width: "100%", height: "auto" }}
    />
  );
};
