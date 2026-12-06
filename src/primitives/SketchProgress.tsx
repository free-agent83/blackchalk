/**
 * Progress bar: a rough.js fill proportional to a value between a minimum and maximum, with an
 * optional label. `value={null}` is indeterminate: a bar sweeps back and forth and no value is
 * announced. Follows the component contract (`docs/contract.md`): it is a `role="progressbar"` (named
 * "Progress" unless you give it an `aria-label` or `aria-labelledby`),
 * forwards its ref, passes native props through (name it with `aria-label`), takes `size`, and shows
 * `data-state` ("loading", "indeterminate" or "complete"). Drawn through `useSketchBox`, seeded.
 * Not for a short wait with no known length where a bar is too much, use SketchSpinner.
 * `value`, `min` and `max` set the fill ratio; `percentage` switches the inline label from the raw value to a percentage.
 */
import { forwardRef, useMemo, type ComponentPropsWithoutRef } from "react";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { colors, fills, strokes, roughness, typography, type SketchControlSize } from "../tokens";

export type SketchProgressSize = SketchControlSize;

export interface SketchProgressProps extends ComponentPropsWithoutRef<"div"> {
  /** The current value, or `null` for indeterminate. Default 0. */
  value?: number | null;
  min?: number;
  max?: number;
  /** Label the fill as a percentage instead of the raw value. */
  percentage?: boolean;
  /** Default "md". Sets the bar's height unless `height` is given. */
  size?: SketchProgressSize;
  width?: number | string;
  /** Overrides the height `size` gives, in px. */
  height?: number;
}

const HEIGHT: Record<SketchProgressSize, number> = { sm: 20, md: 32, lg: 44 };
const PAD = 2;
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

  const { boxRef, svgProps, size: box } = useSketchBox<HTMLDivElement>(
    (rc, { w, h: bh }) => {
      const innerW = w - PAD * 2;
      const innerH = bh - PAD * 2;
      const fillOpts = { roughness: roughness.interactive, stroke: "transparent", fill: fills.light, fillStyle: "solid" as const };
      const out: (SVGElement | false)[] = [];
      if (indeterminate) {
        const segW = Math.max(1, innerW * SEGMENT);
        const seg = rc.rectangle(PAD, PAD, segW, innerH, fillOpts);
        const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!reduce && typeof seg.animate === "function") {
          seg.animate(
            [{ transform: "translateX(0px)" }, { transform: `translateX(${innerW - segW}px)` }],
            { duration: 1200, iterations: Infinity, direction: "alternate", easing: "ease-in-out" },
          );
        }
        out.push(seg);
      } else {
        const fillW = Math.max(0, innerW * ratio);
        if (fillW > 1) out.push(rc.rectangle(PAD, PAD, fillW, innerH, fillOpts));
      }
      out.push(
        rc.rectangle(PAD, PAD, innerW, innerH, {
          roughness: roughness.interactive,
          stroke: colors.fg,
          strokeWidth: strokes.surface,
          fill: undefined,
        }),
      );
      return out;
    },
    [ratio, indeterminate],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);

  const displayLabel = percentage ? `${pct}%` : `${value}`;
  // Label placement: inside the fill when it is wide enough, otherwise just past its end.
  const w = box.w || (typeof width === "number" ? width : 240);
  const fillPx = (w - 4) * ratio;
  const approxLabelPx = displayLabel.length * 11 + 12;
  const labelInside = fillPx >= approxLabelPx + 8;
  const labelLeft = labelInside ? Math.max(8, fillPx - approxLabelPx) : Math.min(w - approxLabelPx - 4, fillPx + 8);

  return (
    <div
      ref={setRef}
      role="progressbar"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={indeterminate ? undefined : value}
      // A progressbar needs a name; this is the fallback when the caller gives none.
      aria-label={rest["aria-labelledby"] ? undefined : "Progress"}
      data-size={size}
      data-state={indeterminate ? "indeterminate" : ratio >= 1 ? "complete" : "loading"}
      {...rest}
      style={{ position: "relative", display: "block", width, height: h, ...style }}
    >
      <svg {...svgProps} />
      {!indeterminate && (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 0,
            left: labelLeft,
            height: h,
            display: "flex",
            alignItems: "center",
            fontFamily: typography.fontFamily,
            fontSize: typography.size.sm,
            color: colors.fg,
            pointerEvents: "none",
            whiteSpace: "nowrap",
          }}
        >
          {displayLabel}
        </span>
      )}
    </div>
  );
});
