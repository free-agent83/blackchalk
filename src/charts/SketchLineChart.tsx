/**
 * Plots a labelled value series as a rough.js line, optionally filled as an area, with axes and
 * point markers. Drawn through `useSketchBox` and seeded, so an inline `data` array does not
 * re-scribble. Named for assistive tech (`aria-label` plus a generated summary) and every point is
 * reachable by Tab, showing its value in a tooltip on hover and on focus. Forwards its ref to the
 * root `<div>` and passes native props through (`docs/contract.md`).
 * Axis labels that would collide when the chart is narrow are thinned to every 2nd, 3rd… label.
 * Not for a compact inline trend with no axes, use SketchSparkline.
 */
import { forwardRef } from "react";
import { useSketchBox } from "../_rough/useSketchBox";
import { fillUnder } from "../_rough/drawnSurface";
import { colors, fills, strokes, roughness } from "../tokens";
import { ChartFrame, ChartPoint, PAD, SVG_FONT, minDrawable, summarise, svgOf, svgText, useDataKey, visibleLabels, measureLabels, type ChartBaseProps } from "./_chart";

export interface SketchLineChartDatum {
  label: string;
  value: number;
}

export interface SketchLineChartProps extends ChartBaseProps {
  data: SketchLineChartDatum[];
  /** Exact pixel height of the chart. Width fills the container. */
  height?: number;
  /** Fill the region under the line, turning this into an area chart. */
  area?: boolean;
}

function layout(data: SketchLineChartDatum[], w: number, height: number) {
  const chartW = w - PAD.left - PAD.right;
  const chartH = height - PAD.top - PAD.bottom;
  const values = data.map((d) => d.value);
  const maxValue = Math.max(...values);
  const minValue = Math.min(...values);
  const range = maxValue - minValue || 1;
  const points: [number, number][] = data.map((d, i) => [
    PAD.left + (i / (data.length - 1 || 1)) * chartW,
    PAD.top + chartH - ((d.value - minValue) / range) * chartH,
  ]);
  return { chartW, chartH, maxValue, minValue, points };
}

const HIT = 24;

/* @__PURE__ */
export const SketchLineChart = forwardRef<HTMLDivElement, SketchLineChartProps>(function SketchLineChart(
  { data, height = 250, area = false, summary, tooltip = true, formatValue = String, ...rest },
  ref,
) {
  const key = useDataKey(data);
  const { boxRef, svgProps, size } = useSketchBox<HTMLDivElement>(
    (rc, { w }) => {
      if (data.length === 0 || w < minDrawable) return null;
      const { chartW, chartH, maxValue, minValue, points } = layout(data, w, height);
      const line = (x1: number, y1: number, x2: number, y2: number) =>
        rc.line(x1, y1, x2, y2, { roughness: roughness.surface, stroke: colors.fg, strokeWidth: strokes.surface });
      const out = [
        line(PAD.left, PAD.top, PAD.left, PAD.top + chartH),
        line(PAD.left, PAD.top + chartH, PAD.left + chartW, PAD.top + chartH),
        svgText(PAD.left - 16, PAD.top + 4, "end", colors.muted, formatValue(maxValue)),
        svgText(PAD.left - 16, PAD.top + chartH + 4, "end", colors.muted, formatValue(minValue)),
      ];
      if (area) {
        const baseY = PAD.top + chartH;
        // The area has no outline, so its closing edges are walked in short, nudged steps: the
        // baseline and the two sides wander like a hand-drawn edge instead of running dead straight.
        const first = points[0];
        const last = points[points.length - 1];
        const nudge = (i: number) => Math.sin(i * 12.9898 + 4.1) * 3.2;
        const walk = (x1: number, y1: number, x2: number, y2: number): [number, number][] => {
          const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 18));
          return Array.from({ length: n }, (_, k) => {
            const t = (k + 1) / n;
            const j = k + Math.round(x1 + y1);
            return [x1 + (x2 - x1) * t + nudge(j + 7), y1 + (y2 - y1) * t + nudge(j)] as [number, number];
          });
        };
        const ring: [number, number][] = [
          ...points,
          ...walk(last[0], last[1], last[0], baseY),
          ...walk(last[0], baseY, first[0], baseY),
          ...walk(first[0], baseY, first[0], first[1]),
        ];
        out.push(rc.polygon(ring, { ...fillUnder(fills.faint, roughness.line), preserveVertices: true }));
      }
      out.push(rc.linearPath(points, { roughness: roughness.surface, stroke: colors.fg, strokeWidth: strokes.interactive }));
      for (const [x, y] of points) {
        out.push(
          rc.circle(x, y, 7, { roughness: roughness.line, fill: colors.bg, fillStyle: "solid", stroke: colors.fg, strokeWidth: strokes.interactive }),
        );
      }
      const slot = data.length > 1 ? chartW / (data.length - 1) : chartW;
      const shown = visibleLabels(measureLabels(svgOf(rc), data.map((d) => d.label)), slot);
      data.forEach((d, i) => shown[i] && out.push(svgText(points[i][0], PAD.top + chartH + 30, "middle", colors.fg, d.label)));
      return out;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key, height, area],
  );

  const { points } = data.length ? layout(data, size.w, height) : { points: [] as [number, number][] };
  const text = summary ?? `${data.length} points: ${summarise(data.map((d) => `${d.label} ${formatValue(d.value)}`))}`;

  return (
    <ChartFrame ref={ref} kind={area ? "Area chart" : "Line chart"} summary={text} interactive={tooltip && data.length > 0} {...rest}>
      <div ref={boxRef} style={{ position: "relative", width: "100%", height }}>
        <svg {...svgProps} style={{ ...svgProps.style, ...SVG_FONT, position: "absolute" }} />
        {tooltip &&
          data.map((d, i) => (
            <ChartPoint
              key={`${d.label}-${i}`}
              x={points[i][0] - HIT / 2}
              y={points[i][1] - HIT / 2}
              w={HIT}
              h={HIT}
              label={`${d.label}: ${formatValue(d.value)}`}
            />
          ))}
      </div>
    </ChartFrame>
  );
});
