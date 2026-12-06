/**
 * Plots part-to-whole data as rough.js arc slices with outer labels and a legend; an optional
 * `donut` hole. Drawn through `useSketchBox` and seeded, so an inline `data` array does not
 * re-scribble. Named for assistive tech (`aria-label` plus a generated summary with percentages)
 * and each slice is reachable by Tab, showing its value in a tooltip on hover and on focus.
 * Forwards its ref to the root `<div>` and passes native props through (`docs/contract.md`).
 * Not for comparing categories, use SketchBarChart.
 */
import { forwardRef } from "react";
import { useSketchBox } from "../_rough/useSketchBox";
import { colors, strokes, roughness, typography } from "../tokens";
import { ChartFrame, ChartLegend, ChartPoint, SERIES_FILLS, SVG_FONT, minDrawable, summarise, svgText, useDataKey, type ChartBaseProps } from "./_chart";

export interface SketchPieChartDatum {
  label: string;
  value: number;
}

export interface SketchPieChartProps extends ChartBaseProps {
  data: SketchPieChartDatum[];
  /** Cap the pie diameter. Default 400; the pie grows to fill its container up to this limit. */
  maxWidth?: number;
  /** Cut a hole in the centre, turning the pie into a donut chart. */
  donut?: boolean;
  /** Show the legend. Default true. */
  legend?: boolean;
}

const SLICE_ROUGHNESS = [roughness.line, roughness.interactive, roughness.halo, roughness.surface, roughness.interactive, roughness.line, roughness.interactive, roughness.surface];

function layout(data: SketchPieChartDatum[], size: number) {
  const cx = size / 2;
  const radius = size / 2 - 30;
  const total = data.reduce((sum, d) => sum + d.value, 0);
  let angle = -Math.PI / 2;
  const slices = data.map((d) => {
    const sweep = total === 0 ? 0 : (d.value / total) * Math.PI * 2;
    const start = angle;
    angle += sweep;
    return { start, end: angle, mid: start + sweep / 2, share: total === 0 ? 0 : d.value / total };
  });
  return { cx, radius, total, slices };
}

/* @__PURE__ */
export const SketchPieChart = forwardRef<HTMLDivElement, SketchPieChartProps>(function SketchPieChart(
  { data, maxWidth = 400, donut = false, legend = true, summary, tooltip = true, formatValue = String, ...rest },
  ref,
) {
  const key = useDataKey(data);
  const { boxRef, svgProps, size } = useSketchBox<HTMLDivElement>(
    (rc, { w }) => {
      if (data.length === 0 || w < minDrawable) return null;
      const { cx, radius, total, slices } = layout(data, w);
      if (total === 0) return null;
      const out: SVGElement[] = [];
      data.forEach((d, i) => {
        const s = slices[i];
        out.push(
          rc.arc(cx, cx, radius * 2, radius * 2, s.start, s.end, true, {
            roughness: SLICE_ROUGHNESS[i % SLICE_ROUGHNESS.length],
            fill: SERIES_FILLS[i % SERIES_FILLS.length],
            fillStyle: "solid",
            stroke: colors.fg,
            strokeWidth: strokes.interactive,
          }),
        );
        const t = svgText(cx + Math.cos(s.mid) * (radius + 20), cx + Math.sin(s.mid) * (radius + 20), "middle", colors.fg, d.label, typography.size.sm);
        t.setAttribute("dominant-baseline", "middle");
        out.push(t);
      });
      if (donut) {
        out.push(
          rc.circle(cx, cx, radius * 1.1, { roughness: roughness.surface, fill: colors.bg, fillStyle: "solid", stroke: colors.fg, strokeWidth: strokes.interactive }),
        );
      }
      return out;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key, donut],
  );

  const { cx, radius, slices } = layout(data, size.w);
  const pct = (share: number) => `${Math.round(share * 100)}%`;
  const describe = (d: SketchPieChartDatum, i: number) => `${d.label}: ${formatValue(d.value)} (${pct(slices[i].share)})`;
  const text = summary ?? `${data.length} slices: ${summarise(data.map(describe))}`;
  const HIT = 28;

  return (
    <ChartFrame ref={ref} kind={donut ? "Donut chart" : "Pie chart"} summary={text} interactive={tooltip && data.length > 0} {...rest}>
      <div ref={boxRef} style={{ position: "relative", width: `min(100%, ${maxWidth}px)`, aspectRatio: "1 / 1", margin: "0 auto" }}>
        <svg {...svgProps} style={{ ...svgProps.style, ...SVG_FONT, position: "absolute" }} />
        {tooltip &&
          data.map((d, i) => {
            const r = radius * (donut ? 0.8 : 0.6);
            return (
              <ChartPoint
                key={`${d.label}-${i}`}
                x={cx + Math.cos(slices[i].mid) * r - HIT / 2}
                y={cx + Math.sin(slices[i].mid) * r - HIT / 2}
                w={HIT}
                h={HIT}
                label={describe(d, i)}
              />
            );
          })}
      </div>
      {legend && data.length > 0 && <ChartLegend items={data.map((d, i) => ({ label: d.label, fill: SERIES_FILLS[i % SERIES_FILLS.length] }))} />}
    </ChartFrame>
  );
});
