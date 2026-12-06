/**
 * Plots labelled numeric values as rough.js bars with sketched axes. Drawn through `useSketchBox`
 * and seeded, so an inline `data` array does not make the bars re-scribble on every render. It is
 * named for assistive tech (`aria-label` plus a generated summary of the values) and each bar can
 * be reached by Tab, showing its value in a tooltip on hover and on focus. Forwards its ref to the
 * root `<div>` and passes native props through (`docs/contract.md`).
 * Axis labels that would collide when the chart is narrow are thinned to every 2nd, 3rd… label.
 * Not for bars made of stacked segments, use SketchStackedBarChart.
 */
import { forwardRef } from "react";
import { useSketchBox } from "../_rough/useSketchBox";
import { fillUnder } from "../_rough/drawnSurface";
import { colors, fills, strokes, roughness } from "../tokens";
import { ChartFrame, ChartPoint, PAD, SVG_FONT, minDrawable, summarise, svgOf, svgText, useDataKey, visibleLabels, measureLabels, type ChartBaseProps } from "./_chart";

export interface SketchBarChartDatum {
  label: string;
  value: number;
}

export interface SketchBarChartProps extends ChartBaseProps {
  data: SketchBarChartDatum[];
  /** Exact pixel height of the chart. Width fills the container. */
  height?: number;
}

function layout(data: SketchBarChartDatum[], w: number, height: number) {
  const chartW = w - PAD.left - PAD.right;
  const chartH = height - PAD.top - PAD.bottom;
  const maxValue = Math.max(...data.map((d) => d.value), 0);
  const slotW = chartW / Math.max(data.length, 1);
  const barWidth = Math.max(4, slotW - 16);
  const bars = data.map((d, i) => {
    const barH = maxValue === 0 ? 0 : (Math.max(d.value, 0) / maxValue) * chartH;
    return { x: PAD.left + i * slotW + (slotW - barWidth) / 2, y: PAD.top + chartH - barH, w: barWidth, h: barH, slotX: PAD.left + i * slotW };
  });
  return { chartW, chartH, maxValue, slotW, bars };
}

/* @__PURE__ */
export const SketchBarChart = forwardRef<HTMLDivElement, SketchBarChartProps>(function SketchBarChart(
  { data, height = 250, summary, tooltip = true, formatValue = String, ...rest },
  ref,
) {
  const key = useDataKey(data);
  const { boxRef, svgProps, size } = useSketchBox<HTMLDivElement>(
    (rc, { w }) => {
      if (data.length === 0 || w < minDrawable) return null;
      const { chartW, chartH, maxValue, slotW, bars } = layout(data, w, height);
      const shown = visibleLabels(measureLabels(svgOf(rc), data.map((d) => d.label)), slotW);
      const line = (x1: number, y1: number, x2: number, y2: number) =>
        rc.line(x1, y1, x2, y2, { roughness: roughness.surface, stroke: colors.fg, strokeWidth: strokes.surface });
      return [
        line(PAD.left, PAD.top, PAD.left, PAD.top + chartH),
        line(PAD.left, PAD.top + chartH, PAD.left + chartW, PAD.top + chartH),
        svgText(PAD.left - 8, PAD.top + 4, "end", colors.muted, formatValue(maxValue)),
        svgText(PAD.left - 8, PAD.top + chartH + 4, "end", colors.muted, formatValue(0)),
        ...data.flatMap((d, i) => [
          rc.rectangle(bars[i].x, bars[i].y, bars[i].w, bars[i].h, fillUnder(fills.light, roughness.surface)),
          rc.rectangle(bars[i].x, bars[i].y, bars[i].w, bars[i].h, {
            roughness: roughness.surface,
            fill: "none",
            stroke: colors.fg,
            strokeWidth: strokes.interactive,
          }),
          shown[i] && svgText(bars[i].slotX + slotW / 2, PAD.top + chartH + 30, "middle", colors.fg, d.label),
        ]),
      ];
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key, height],
  );

  const { bars, slotW, chartH } = layout(data, size.w, height);
  const text = summary ?? `${data.length} bars: ${summarise(data.map((d) => `${d.label} ${formatValue(d.value)}`))}`;

  return (
    <ChartFrame ref={ref} kind="Bar chart" summary={text} interactive={tooltip && data.length > 0} {...rest}>
      <div ref={boxRef} style={{ position: "relative", width: "100%", height }}>
        <svg {...svgProps} style={{ ...svgProps.style, ...SVG_FONT, position: "absolute" }} />
        {tooltip &&
          data.map((d, i) => (
            <ChartPoint key={`${d.label}-${i}`} x={bars[i].slotX} y={PAD.top} w={slotW} h={chartH} label={`${d.label}: ${formatValue(d.value)}`} />
          ))}
      </div>
    </ChartFrame>
  );
});
