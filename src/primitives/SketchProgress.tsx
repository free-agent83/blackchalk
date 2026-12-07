/**
 * Progress bar: a drawn track with a drawn fill proportional to a value between a minimum and
 * maximum, and its value written after the bar. `value={null}` is indeterminate: a block sweeps
 * back and forth and no value is announced. Follows the component contract (`docs/contract.md`):
 * it is a `role="progressbar"` (named "Progress" unless you give it an `aria-label` or
 * `aria-labelledby`), forwards its ref to that root, passes native props through (name it with
 * `aria-label`), takes `size`, and shows `data-state` ("loading", "indeterminate" or "complete").
 * Drawn through `useSketchBox`, seeded. The fill always sits inside the outline.
 * Not for a short wait with no known length where a bar is too much, use SketchSpinner.
 * `value`, `min` and `max` set the fill ratio; `percentage` writes the value as a percentage
 * ("42%") instead of the raw value.
 */
import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { useSketchBox } from "../_rough/useSketchBox";
import { drawnRect } from "../_rough/drawnSurface";
import { colors, fills, strokes, roughness, space, typography, type SketchControlSize } from "../tokens";

export type SketchProgressSize = SketchControlSize;

export interface SketchProgressProps extends ComponentPropsWithoutRef<"div"> {
  /** The current value, or `null` for indeterminate. Default 0. */
  value?: number | null;
  min?: number;
  max?: number;
  /** Write the value as a percentage ("42%") instead of the raw value. */
  percentage?: boolean;
  /** Default "md". Sets the bar's height unless `height` is given. */
  size?: SketchProgressSize;
  width?: number | string;
  /** Overrides the height `size` gives, in px. */
  height?: number;
}

const HEIGHT: Record<SketchProgressSize, number> = { sm: 20, md: 32, lg: 44 };
const PAD = 2;
/** Gap between the outline and the fill inside it, so the fill never reaches the line. */
const INSET = 5;
/** The indeterminate segment's share of the track. */
const SEGMENT = 0.3;

/* @__PURE__ */
export const SketchProgress = forwardRef<HTMLDivElement, SketchProgressProps>(function SketchProgress(
  { value = 0, min = 0, max = 100, percentage, size = "md", width = "100%", height, style, ...rest },
  ref,
) {
  const h = height ?? HEIGHT[size];
  const indeterminate = value === null;
  const ratio = indeterminate ? 0 : Math.max(0, Math.min(1, (value - min) / (max - min || 1)));
  const pct = Math.round(ratio * 100);

  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    (rc, { w, h: bh }) => {
      const innerW = Math.max(0, w - (PAD + INSET) * 2);
      const innerH = Math.max(0, bh - (PAD + INSET) * 2);
      const fillOpts = { roughness: 0.25, stroke: "none", fill: fills.strong, fillStyle: "solid" as const };
      // The track: a drawn, washed rectangle. The fill sits inside it with room all round.
      const out: (SVGElement | null | false)[] = [
        ...drawnRect(rc, w, bh, {
          fill: fills.ghost,
          line: { roughness: roughness.interactive, stroke: colors.fg, strokeWidth: strokes.surface },
        }),
      ];
      if (indeterminate) {
        const segW = Math.max(1, innerW * SEGMENT);
        const seg = rc.rectangle(PAD + INSET, PAD + INSET, segW, innerH, fillOpts);
        const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!reduce && typeof seg.animate === "function") {
          seg.animate(
            [{ transform: "translateX(0px)" }, { transform: `translateX(${innerW - segW}px)` }],
            { duration: 1200, iterations: Infinity, direction: "alternate", easing: "ease-in-out" },
          );
        }
        out.push(seg);
      } else {
        const fillW = innerW * ratio;
        if (fillW > 2) out.push(rc.rectangle(PAD + INSET, PAD + INSET, fillW, innerH, fillOpts));
      }
      return out;
    },
    [ratio, indeterminate],
  );

  const displayLabel = percentage ? `${pct}%` : `${value}`;
  // The widest label this bar can show. It sits invisibly under the real one, so the label slot
  // keeps one width and the track does not shrink as the value grows ("0%" to "100%").
  const widestLabel = percentage ? "100%" : [String(min), String(max)].sort((a, b) => b.length - a.length)[0];

  return (
    <div
      ref={ref}
      role="progressbar"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={indeterminate ? undefined : value}
      // A progressbar needs a name; this is the fallback when the caller gives none.
      aria-label={rest["aria-labelledby"] ? undefined : "Progress"}
      data-size={size}
      data-state={indeterminate ? "indeterminate" : ratio >= 1 ? "complete" : "loading"}
      {...rest}
      style={{ display: "flex", alignItems: "center", gap: space[2.5], width, height: h, ...style }}
    >
      <div ref={boxRef} style={{ position: "relative", flex: 1, minWidth: 0, height: "100%" }}>
        <svg {...svgProps} />
      </div>
      {!indeterminate && (
        <span
          aria-hidden="true"
          style={{
            display: "inline-grid",
            flexShrink: 0,
            justifyItems: "end",
            fontFamily: typography.fontFamily,
            fontSize: typography.size.sm,
            color: colors.fg,
            whiteSpace: "nowrap",
          }}
        >
          <span data-progress-sizer="" style={{ gridArea: "1 / 1", visibility: "hidden" }}>{widestLabel}</span>
          <span data-progress-value="" style={{ gridArea: "1 / 1" }}>{displayLabel}</span>
        </span>
      )}
    </div>
  );
});
