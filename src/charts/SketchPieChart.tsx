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
import { ChartFrame, ChartLegend, ChartPoint, PIE_FILLS, SVG_FONT, minDrawable, summarise, svgText, useDataKey, type ChartBaseProps } from "./_chart";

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

/** Share of the hole in a donut, as a fraction of the pie radius. */
const HOLE = 0.55;

/** Estimated width of the widest label, so the pie leaves room for it on either side. */
const labelRoom = (data: SketchPieChartDatum[], size: number) =>
  Math.min(size * 0.3, Math.max(0, ...data.map((d) => d.label.length)) * 9 + 8);

function layout(data: SketchPieChartDatum[], size: number) {
  const cx = size / 2;
  const room = labelRoom(data, size);
  const radius = Math.max(16, size / 2 - room - 16);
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
      const inner = radius * HOLE;
      const pt = (r: number, a: number) => `${cx + Math.cos(a) * r} ${cx + Math.sin(a) * r}`;
      data.forEach((d, i) => {
        const s = slices[i];
        const opts = {
          roughness: SLICE_ROUGHNESS[i % SLICE_ROUGHNESS.length],
          fill: PIE_FILLS[i % PIE_FILLS.length],
          fillStyle: "solid" as const,
          stroke: colors.fg,
          strokeWidth: strokes.interactive,
        };
        if (donut && s.end - s.start < Math.PI * 2 - 0.01) {
          // A ring segment: the hole is simply not drawn, so the paper shows through it.
          const big = s.end - s.start > Math.PI ? 1 : 0;
          out.push(
            rc.path(
              `M ${pt(radius, s.start)} A ${radius} ${radius} 0 ${big} 1 ${pt(radius, s.end)} L ${pt(inner, s.end)} A ${inner} ${inner} 0 ${big} 0 ${pt(inner, s.start)} Z`,
              { ...opts, preserveVertices: true },
            ),
          );
        } else {
          out.push(rc.arc(cx, cx, radius * 2, radius * 2, s.start, s.end, true, opts));
        }
        // The label sits outside the pie, on the side it points to, so it never runs off the canvas.
        const c = Math.cos(s.mid);
        const sn = Math.sin(s.mid);
        const anchor = c > 0.3 ? "start" : c < -0.3 ? "end" : "middle";
        const t = svgText(cx + c * (radius + 12), cx + sn * (radius + 14) + (anchor === "middle" ? sn * 8 : 0), anchor, colors.fg, d.label, typography.size.sm);
        t.setAttribute("dominant-baseline", "middle");
        out.push(t);
      });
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
      {legend && data.length > 0 && <ChartLegend items={data.map((d, i) => ({ label: d.label, fill: PIE_FILLS[i % PIE_FILLS.length] }))} />}
    </ChartFrame>
  );
});
