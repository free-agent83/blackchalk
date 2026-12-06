/**
 * Sketched stat card combining a label, a large value, an optional delta and an optional sparkline;
 * purely presentational. A SketchCard underneath: its ref, `as` and native props pass through
 * (`docs/contract.md`).
 * Not for a generic content panel, use SketchCard for that instead.
 * `label` and `value` are required; `data`, when supplied, draws a sparkline beside the value.
 */
import { forwardRef, type ReactNode } from "react";
import { SketchCard, type SketchCardProps } from "../primitives/SketchCard";
import { SketchSparkline } from "../charts";
import { colors, space, typography } from "../tokens";

export interface SketchMetricTileProps extends Omit<SketchCardProps, "children"> {
  label: ReactNode;
  value: ReactNode;
  delta?: ReactNode;
  /** Draws a sparkline beside the value. */
  data?: number[];
}

/* @__PURE__ */
export const SketchMetricTile = forwardRef<HTMLElement, SketchMetricTileProps>(function SketchMetricTile(
  { label, value, delta, data, style, ...rest },
  ref,
) {
  return (
    <SketchCard ref={ref} {...rest} style={{ padding: space[6], fontFamily: "inherit", ...style }}>
      <div style={{ fontSize: typography.size.sm, color: colors.muted, marginBottom: space[2] }}>{label}</div>
      <div style={{ display: "flex", alignItems: "center", gap: space[3] }}>
        <span style={{ flexShrink: 0, fontSize: typography.size["2xl"], fontWeight: 700, color: colors.fg }}>{value}</span>
        {/* The sparkline takes whatever width the value leaves, with a gap, so the
            line never runs into the number. */}
        {data && (
          <div style={{ flex: 1, minWidth: 0 }}>
            <SketchSparkline data={data} height={28} />
          </div>
        )}
      </div>
      {delta && <div style={{ fontSize: typography.size.xs, color: colors.muted, marginTop: space[1.5] }}>{delta}</div>}
    </SketchCard>
  );
});
