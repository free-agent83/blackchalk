/**
 * Draws a compact, axis-less rough.js polyline trend from a plain number array. Drawn through
 * `useSketchBox` and seeded, so an inline `data` array does not re-scribble. It is an image named
 * by `aria-label` (default "Trend") with a generated summary of the first, last, lowest and highest
 * value; it has no points to focus. Forwards its ref to the root `<div>` and passes native props
 * through (`docs/contract.md`).
 * Not for a chart with axes, labels and value tooltips, use SketchLineChart.
 */
import { forwardRef, useMemo } from "react";
import { mergeRefs, useSketchBox } from "../_rough/useSketchBox";
import { colors, strokes, roughness } from "../tokens";
import { SVG_FONT, useDataKey, type ChartBaseProps } from "./_chart";

export interface SketchSparklineProps extends Omit<ChartBaseProps, "tooltip"> {
  data: number[];
  /** Exact pixel height of the sparkline. Width fills the container. */
  height?: number;
}

/* @__PURE__ */
export const SketchSparkline = forwardRef<HTMLDivElement, SketchSparklineProps>(function SketchSparkline(
  { data, height = 30, summary, formatValue = String, style, "aria-label": label = "Trend", ...rest },
  ref,
) {
  const key = useDataKey(data);
  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    (rc, { w }) => {
      if (data.length === 0 || w < 8) return null;
      const pad = 2;
      const maxVal = Math.max(...data);
      const minVal = Math.min(...data);
      const range = maxVal - minVal || 1;
      const points: [number, number][] = data.map((v, i) => [
        pad + (i / (data.length - 1 || 1)) * (w - pad * 2),
        pad + (1 - (v - minVal) / range) * (height - pad * 2),
      ]);
      return rc.linearPath(points, { roughness: roughness.line, stroke: colors.fg, strokeWidth: strokes.interactive });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key, height],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);
  const text =
    summary ??
    (data.length === 0
      ? "No data."
      : `${data.length} values, from ${formatValue(data[0])} to ${formatValue(data[data.length - 1])}, low ${formatValue(Math.min(...data))}, high ${formatValue(Math.max(...data))}.`);

  return (
    <div
      ref={setRef}
      role="img"
      aria-label={`${label}. ${text}`}
      {...rest}
      style={{ position: "relative", width: "100%", height, ...style }}
    >
      <svg {...svgProps} style={{ ...svgProps.style, ...SVG_FONT, position: "absolute" }} />
    </div>
  );
});
