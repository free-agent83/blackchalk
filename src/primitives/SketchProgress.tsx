/**
 * Determinate progress bar: rough.js fill proportional to a value between a minimum and maximum, with an optional label.
 * Not for indeterminate loading, use SketchSpinner instead.
 * `value`, `min` and `max` set the fill ratio; `percentage` switches the inline label from the raw value to a percentage.
 */
import { useRef, useEffect, useState } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, fills, strokes, roughness, typography } from "../tokens";

interface SketchProgressProps {
  value?: number;
  min?: number;
  max?: number;
  percentage?: boolean;
  width?: number | string;
  height?: number;
  className?: string;
  style?: React.CSSProperties;
}

export const SketchProgress = ({
  value = 0,
  min = 0,
  max = 100,
  percentage,
  width = "100%",
  height = 32,
  className,
  style,
}: SketchProgressProps) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [measuredWidth, setMeasuredWidth] = useState<number | null>(
    typeof width === "number" ? width : null
  );

  useEffect(() => {
    if (typeof width === "number") {
      setMeasuredWidth(width);
      return;
    }
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && Math.abs(w - (measuredWidth ?? 0)) > 0.5) {
        setMeasuredWidth(w);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, measuredWidth]);

  const ratio = Math.max(0, Math.min(1, (value - min) / (max - min || 1)));
  const pct = Math.round(ratio * 100);
  const displayLabel = percentage ? `${pct}%` : `${value}`;

  useEffect(() => {
    const svg = svgRef.current;
    const w = measuredWidth;
    if (!svg || !w) return;

    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const rc = sketchSvg(svg);

    const pad = 2;
    const innerW = w - pad * 2;
    const innerH = height - pad * 2;
    const fillW = Math.max(0, innerW * ratio);

    if (fillW > 1) {
      svg.appendChild(
        rc.rectangle(pad, pad, fillW, innerH, {
          roughness: roughness.interactive,
          stroke: "transparent",
          fill: fills.light,
          fillStyle: "solid",
        })
      );
    }

    svg.appendChild(
      rc.rectangle(pad, pad, innerW, innerH, {
        roughness: roughness.interactive,
        stroke: colors.fg,
        strokeWidth: strokes.surface,
        fill: undefined,
      })
    );
  }, [measuredWidth, height, ratio]);

  // Label placement: if the fill is wide enough, sit inside fill (`colors.bg` ink for contrast).
  const w = measuredWidth ?? (typeof width === "number" ? width : 240);
  const fillPx = (w - 4) * ratio;
  const approxLabelPx = displayLabel.length * 11 + 12;
  const labelInside = fillPx >= approxLabelPx + 8;
  const labelLeft = labelInside
    ? Math.max(8, fillPx - approxLabelPx)
    : Math.min(w - approxLabelPx - 4, fillPx + 8);
  const labelColor = colors.fg;

  return (
    <div
      ref={wrapRef}
      className={className}
      style={{
        position: "relative",
        display: "block",
        width: typeof width === "number" ? width : width,
        height,
        ...style,
      }}
    >
      <svg
        ref={svgRef}
        width={measuredWidth ?? 0}
        height={height}
        style={{ display: "block", overflow: "visible", position: "relative", zIndex: 0 }}
      />
      <span
        style={{
          position: "absolute",
          top: 0,
          left: labelLeft,
          zIndex: 1,
          height,
          display: "flex",
          alignItems: "center",
          fontFamily: "var(--sketch-font)",
          fontSize: typography.size.sm,
          color: labelColor,
          pointerEvents: "none",
          whiteSpace: "nowrap",
        }}
      >
        {displayLabel}
      </span>
    </div>
  );
};
