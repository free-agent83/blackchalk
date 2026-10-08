import { useRef, useEffect, useState, type ReactNode } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, fills, roughness, space, typography } from "../tokens";
import { SketchCard } from "../primitives";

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

const SketchStripedRow = ({
  children,
  className,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    const measure = () => setSize({ w: Math.round(el.offsetWidth), h: Math.round(el.offsetHeight) });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || size.w === 0 || size.h === 0) return;
    svg.innerHTML = "";
    const rc = sketchSvg(svg);
    svg.appendChild(
      rc.rectangle(2, 2, size.w - 4, size.h - 4, {
        roughness: roughness.loose,
        fill: fills.ghost,
        fillStyle: "solid",
        stroke: "none",
      })
    );
  }, [size]);

  return (
    <div ref={rowRef} className={className} onClick={onClick} style={{ position: "relative" }}>
      <svg
        ref={svgRef}
        width={size.w}
        height={size.h}
        style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none", zIndex: 0 }}
      />
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </div>
  );
};

export const SketchTable = ({ columns, data, onRowClick }: SketchTableProps) => {
  return (
    <SketchCard block padding={0} style={{ overflow: "hidden" }}>
      {/* Header row */}
      <div style={{ display: "flex", padding: `${space[2.5]} 0` }}>
        {columns.map((col) => (
          <div
            key={col.key}
            style={{
              flex: col.width ? `0 0 ${col.width}` : 1,
              padding: `0 ${space[3]}`,
              fontWeight: 700,
              fontSize: typography.size.md,
              color: colors.fg,
            }}
          >
            {col.label}
          </div>
        ))}
      </div>

      {data.map((row, rowIndex) => {
        const cells = (
          <div
            style={{
              display: "flex",
              padding: `${space[2]} 0`,
              cursor: onRowClick ? "pointer" : "default",
            }}
          >
            {columns.map((col) => (
              <div
                key={col.key}
                style={{
                  flex: col.width ? `0 0 ${col.width}` : 1,
                  padding: `0 ${space[3]}`,
                  fontSize: typography.size.md,
                  color: colors.fg,
                }}
              >
                {row[col.key] ?? ""}
              </div>
            ))}
          </div>
        );

        if (rowIndex % 2 === 0) {
          return (
            <SketchStripedRow
              key={rowIndex}
              className={onRowClick ? "sketch-interactive" : undefined}
              onClick={onRowClick ? () => onRowClick(row, rowIndex) : undefined}
            >
              {cells}
            </SketchStripedRow>
          );
        }

        return (
          <div
            key={rowIndex}
            className={onRowClick ? "sketch-interactive" : undefined}
            onClick={onRowClick ? () => onRowClick(row, rowIndex) : undefined}
          >
            {cells}
          </div>
        );
      })}
    </SketchCard>
  );
};
