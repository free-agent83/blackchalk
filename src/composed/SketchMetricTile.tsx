import { SketchCard } from "../primitives";
import { SketchSparkline } from "../charts";
import { colors, space, typography } from "../tokens";

interface SketchMetricTileProps {
  label: string;
  value: string;
  delta?: string;
  data?: number[];
  style?: React.CSSProperties;
}

export const SketchMetricTile = ({ label, value, delta, data, style }: SketchMetricTileProps) => (
  <SketchCard style={{ padding: space[6], fontFamily: "inherit", ...style }}>
    <div style={{ fontSize: typography.size.sm, color: colors.muted, marginBottom: space[2] }}>{label}</div>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <span style={{ fontSize: typography.size["2xl"], fontWeight: 700, color: colors.fg }}>{value}</span>
      {data && <SketchSparkline data={data} height={28} />}
    </div>
    {delta && (
      <div style={{ fontSize: typography.size.xs, color: colors.muted, marginTop: space[1.5] }}>{delta}</div>
    )}
  </SketchCard>
);
