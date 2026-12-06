/**
 * Plots bars built from stacked segment values per category, with a legend that names each
 * segment (`series`). Drawn through `useSketchBox` and seeded, so an inline `data` array does not
 * re-scribble. Named for assistive tech (`aria-label` plus a generated summary) and each bar is
 * reachable by Tab, with a tooltip listing its segments. Forwards its ref to the root `<div>` and
 * passes native props through (`docs/contract.md`).
 * Not for one value per bar, use SketchBarChart.
 */
import { forwardRef } from "react";
import { useSketchBox } from "../_rough/useSketchBox";
import { colors, strokes, roughness } from "../tokens";
import { ChartFrame, ChartLegend, ChartPoint, PAD, SERIES_FILLS, SVG_FONT, minDrawable, summarise, svgText, useDataKey, type ChartBaseProps } from "./_chart";

export interface SketchStackedBarDatum {
  label: string;
  /** One value per series, bottom to top. */
  segments: number[];
}

export interface SketchStackedBarChartProps extends ChartBaseProps {
  /** Each bar is a label plus an array of stacked segment values. */
  data: SketchStackedBarDatum[];
  /** Exact pixel height of the chart. Width fills the container. */
  height?: number;
  /** Names of the segments, in order: "Series 1", "Series 2"… when left out. */
  series?: string[];
  /** Show the legend. Default true when a bar has more than one segment. */
  legend?: boolean;
}

function layout(data: SketchStackedBarDatum[], w: number, height: number) {
  const chartW = w - PAD.left - PAD.right;
  const chartH = height - PAD.top - PAD.bottom;
  const totals = data.map((d) => d.segments.reduce((s, v) => s + v, 0));
  const maxValue = Math.max(...totals, 1);
  const slotW = chartW / Math.max(data.length, 1);
  const barWidth = Math.max(4, slotW - 8);
  return { chartW, chartH, totals, maxValue, slotW, barWidth };
}

/* @__PURE__ */
export const SketchStackedBarChart = forwardRef<HTMLDivElement, SketchStackedBarChartProps>(function SketchStackedBarChart(
  { data, height = 250, series, legend, summary, tooltip = true, formatValue = String, ...rest },
  ref,
) {
  const key = useDataKey(data);
  const count = Math.max(0, ...data.map((d) => d.segments.length));
  const names = Array.from({ length: count }, (_, i) => series?.[i] ?? `Series ${i + 1}`);

  const { boxRef, svgProps, size } = useSketchBox<HTMLDivElement>(
    (rc, { w }) => {
      if (data.length === 0 || w < minDrawable) return null;
      const { chartW, chartH, maxValue, slotW, barWidth } = layout(data, w, height);
      const line = (x1: number, y1: number, x2: number, y2: number) =>
        rc.line(x1, y1, x2, y2, { roughness: roughness.surface, stroke: colors.fg, strokeWidth: strokes.surface });
      const out = [
        line(PAD.left, PAD.top, PAD.left, PAD.top + chartH),
        line(PAD.left, PAD.top + chartH, PAD.left + chartW, PAD.top + chartH),
        svgText(PAD.left - 8, PAD.top + 4, "end", colors.muted, formatValue(maxValue)),
        svgText(PAD.left - 8, PAD.top + chartH + 4, "end", colors.muted, formatValue(0)),
      ];
      data.forEach((d, i) => {
        const x = PAD.left + i * slotW + (slotW - barWidth) / 2;
        let yCursor = PAD.top + chartH;
        d.segments.forEach((val, segIdx) => {
          const segH = (val / maxValue) * chartH;
          const y = yCursor - segH;
          out.push(
            rc.rectangle(x, y, barWidth, segH, {
              roughness: roughness.interactive,
              fill: SERIES_FILLS[segIdx % SERIES_FILLS.length],
              fillStyle: "solid",
              stroke: colors.fg,
              strokeWidth: strokes.interactive,
            }),
          );
          yCursor = y;
        });
        out.push(svgText(x + barWidth / 2, PAD.top + chartH + 18, "middle", colors.fg, d.label));
      });
      return out;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key, height],
  );

  const { slotW, chartH, totals } = layout(data, size.w, height);
  const describe = (d: SketchStackedBarDatum, total: number) =>
    `${d.label}: ${d.segments.map((v, i) => `${names[i]} ${formatValue(v)}`).join(", ")} (total ${formatValue(total)})`;
  const text = summary ?? `${data.length} stacked bars of ${count} series (${names.join(", ")}). ${summarise(data.map((d, i) => describe(d, totals[i])), 8)}`;
  const showLegend = legend ?? count > 1;

  return (
    <ChartFrame ref={ref} kind="Stacked bar chart" summary={text} interactive={tooltip && data.length > 0} {...rest}>
      <div ref={boxRef} style={{ position: "relative", width: "100%", height }}>
        <svg {...svgProps} style={{ ...svgProps.style, ...SVG_FONT, position: "absolute" }} />
        {tooltip &&
          data.map((d, i) => (
            <ChartPoint key={`${d.label}-${i}`} x={PAD.left + i * slotW} y={PAD.top} w={slotW} h={chartH} label={describe(d, totals[i])} />
          ))}
      </div>
      {showLegend && count > 0 && <ChartLegend items={names.map((label, i) => ({ label, fill: SERIES_FILLS[i % SERIES_FILLS.length] }))} />}
    </ChartFrame>
  );
});
