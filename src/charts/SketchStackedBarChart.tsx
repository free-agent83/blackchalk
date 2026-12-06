/**
 * Plots bars built from stacked segment values per category, with a legend that names each
 * segment (`series`). Each column is one drawn outline with its segments as shades inside it, no
 * dividing lines; the y axis runs from 0 to the tallest column's total, so a column's top sits
 * at its total on the axis. Drawn through `useSketchBox` and seeded, so an inline `data` array does not
 * re-scribble. Named for assistive tech (`aria-label` plus a generated summary) and each bar is
 * reachable by Tab, with a tooltip listing its segments. Forwards its ref to the root `<div>` and
 * passes native props through (`docs/contract.md`).
 * Not for one value per bar, use SketchBarChart.
 */
import { forwardRef } from "react";
import { useSketchBox } from "../_rough/useSketchBox";
import { fillUnder } from "../_rough/drawnSurface";
import { colors, space, strokes, roughness } from "../tokens";
import { ChartFrame, ChartLegend, ChartPoint, PAD, SERIES_FILLS, SVG_FONT, axisTicks, measureLabels, minDrawable, summarise, svgOf, svgText, useDataKey, valueToY, visibleLabels, type ChartBaseProps } from "./_chart";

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

/** Where each column sits and how tall it is, from the shared scale (`valueToY`). Exported for tests. */
export function layout(data: SketchStackedBarDatum[], w: number, height: number) {
  const chartW = w - PAD.left - PAD.right;
  const chartH = height - PAD.top - PAD.bottom;
  const totals = data.map((d) => d.segments.reduce((s, v) => s + v, 0));
  const maxValue = Math.max(...totals, 1);
  const slotW = chartW / Math.max(data.length, 1);
  const barWidth = Math.max(4, slotW - 16);
  const top = (v: number) => valueToY(v, maxValue, chartH);
  return { chartW, chartH, totals, maxValue, slotW, barWidth, top };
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
      const { chartW, chartH, totals, maxValue, slotW, barWidth, top } = layout(data, w, height);
      const line = (x1: number, y1: number, x2: number, y2: number) =>
        rc.line(x1, y1, x2, y2, { roughness: roughness.surface, stroke: colors.fg, strokeWidth: strokes.surface });
      const base = PAD.top + chartH;
      const out = [
        line(PAD.left, PAD.top, PAD.left, base),
        line(PAD.left, base, PAD.left + chartW, base),
        svgText(PAD.left - 8, PAD.top + 4, "end", colors.muted, formatValue(maxValue)),
        svgText(PAD.left - 8, base + 4, "end", colors.muted, formatValue(0)),
      ];
      // Round values between 0 and the top, marked on the axis so a column can be read against it.
      const unit = maxValue / chartH;
      for (const v of axisTicks(maxValue, 4, unit * 16)) {
        out.push(
          line(PAD.left - 4, top(v), PAD.left, top(v)),
          svgText(PAD.left - 8, top(v) + 4, "end", colors.muted, formatValue(v)),
        );
      }
      data.forEach((d, i) => {
        const x = PAD.left + i * slotW + (slotW - barWidth) / 2;
        // The segments: shades, each filled a hair into the one below so no gap shows between them.
        let from = 0;
        d.segments.forEach((val, segIdx) => {
          if (val <= 0) return;
          const yTop = top(from + val);
          const yBottom = top(from);
          out.push(
            rc.rectangle(x, yTop, barWidth, yBottom - yTop + (segIdx > 0 ? 1.5 : 0), fillUnder(SERIES_FILLS[segIdx % SERIES_FILLS.length], roughness.interactive)),
          );
          from += val;
        });
        // One outline for the whole column.
        if (totals[i] > 0) {
          out.push(
            rc.rectangle(x, top(totals[i]), barWidth, base - top(totals[i]), {
              roughness: roughness.surface,
              fill: "none",
              stroke: colors.fg,
              strokeWidth: strokes.interactive,
            }),
          );
        }
      });
      const shown = visibleLabels(measureLabels(svgOf(rc), data.map((d) => d.label)), slotW);
      data.forEach((d, i) => {
        if (shown[i]) out.push(svgText(PAD.left + i * slotW + slotW / 2, base + 30, "middle", colors.fg, d.label));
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
            <ChartPoint
              key={`${d.label}-${i}`}
              x={PAD.left + i * slotW}
              y={PAD.top}
              w={slotW}
              h={chartH}
              side="right"
              label={describe(d, totals[i])}
              content={
                <span style={{ display: "grid", gap: space[1] }}>
                  <strong>
                    {d.label}: {formatValue(totals[i])}
                  </strong>
                  {d.segments.map((v, j) => (
                    <span key={j}>
                      {names[j]} {formatValue(v)}
                    </span>
                  ))}
                </span>
              }
            />
          ))}
      </div>
      {showLegend && count > 0 && <ChartLegend items={names.map((label, i) => ({ label, fill: SERIES_FILLS[i % SERIES_FILLS.length] }))} />}
    </ChartFrame>
  );
});
