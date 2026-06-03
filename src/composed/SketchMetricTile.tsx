import { SketchCard } from "../primitives";
import { SketchSparkline } from "../charts";
import { colors } from "../tokens";

interface SketchMetricTileProps {
  label: string;
  value: string;
  delta?: string;
  data?: number[];
  style?: React.CSSProperties;
}

export const SketchMetricTile = ({ label, value, delta, data, style }: SketchMetricTileProps) => (
  <SketchCard style={{ padding: 24, fontFamily: "inherit", ...style }}>
    <div style={{ fontSize: "0.8rem", color: colors.muted, marginBottom: 8 }}>{label}</div>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <span style={{ fontSize: "1.5rem", fontWeight: 700, color: colors.fg }}>{value}</span>
      {data && <SketchSparkline data={data} width={80} height={28} />}
    </div>
    {delta && (
      <div style={{ fontSize: "0.75rem", color: colors.muted, marginTop: 6 }}>{delta}</div>
    )}
  </SketchCard>
);
