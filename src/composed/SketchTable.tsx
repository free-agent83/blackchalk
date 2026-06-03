import { colors, fills } from "../tokens";
import { SketchCard, SketchDivider } from "../primitives";

interface SketchTableColumn {
  key: string;
  label: string;
  width?: string;
}

interface SketchTableProps {
  columns: SketchTableColumn[];
  data: Record<string, any>[];
  onRowClick?: (row: Record<string, any>, index: number) => void;
}

export const SketchTable = ({ columns, data, onRowClick }: SketchTableProps) => {
  return (
    <SketchCard block padding={0} style={{ overflow: "hidden" }}>
      {/* Header row */}
      <div
        style={{
          display: "flex",
          padding: "10px 0",
        }}
      >
        {columns.map((col) => (
          <div
            key={col.key}
            style={{
              flex: col.width ? `0 0 ${col.width}` : 1,
              padding: "0 12px",
              fontWeight: 700,
              fontSize: "0.95rem",
              color: colors.fg,
            }}
          >
            {col.label}
          </div>
        ))}
      </div>

      {/* Data rows with SketchDivider between each */}
      {data.map((row, rowIndex) => (
        <div key={rowIndex}>
          <SketchDivider />
          <div
            className={onRowClick ? "sketch-interactive" : undefined}
            onClick={onRowClick ? () => onRowClick(row, rowIndex) : undefined}
            style={{
              display: "flex",
              padding: "8px 0",
              cursor: onRowClick ? "pointer" : "default",
              backgroundColor: rowIndex % 2 === 0 ? fills.ghost : "transparent",
            }}
          >
            {columns.map((col) => (
              <div
                key={col.key}
                style={{
                  flex: col.width ? `0 0 ${col.width}` : 1,
                  padding: "0 12px",
                  fontSize: "0.95rem",
                  color: colors.fg,
                }}
              >
                {row[col.key] ?? ""}
              </div>
            ))}
          </div>
        </div>
      ))}
    </SketchCard>
  );
};
