/**
 * Tabular data, columns and rows, inside a SketchCard with zebra-striped rows. Follows the component
 * contract (`docs/contract.md`): it is a `role="table"` that forwards its ref to the card and passes
 * native props through. Generic over the row type: a column's `render(row)` draws a cell, otherwise
 * the row's `key` field is shown. `getRowId` gives rows stable keys, `onRowClick` makes rows
 * keyboard-operable (Tab, Enter, Space), `caption` titles the table, `empty` fills it when there are
 * no rows and `stickyHeader` keeps the header in view while the body scrolls (set `maxHeight`).
 * This is the display table; sorting, selection and paging come with the data table.
 * Not for a single-column list, use SketchList.
 */
import {
  forwardRef,
  useId,
  useMemo,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { colors, fills, roughness, space, typography } from "../tokens";
import { SketchCard } from "../primitives/SketchCard";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";

export interface SketchTableColumn<T = Record<string, unknown>> {
  /** The row field to show, unless `render` is given. Also the column's React key. */
  key: string;
  /** The header. */
  label: ReactNode;
  /** A CSS width such as "120px". Columns without one share the rest equally. */
  width?: string;
  align?: "start" | "center" | "end";
  /** Draws this column's cell for a row. */
  render?: (row: T, index: number) => ReactNode;
}

export interface SketchTableProps<T = Record<string, unknown>>
  extends Omit<ComponentPropsWithoutRef<"div">, "children" | "onClick"> {
  columns: SketchTableColumn<T>[];
  data: T[];
  /** A stable key for a row. Default: its index. */
  getRowId?: (row: T, index: number) => string | number;
  /** Makes rows clickable by mouse and keyboard. */
  onRowClick?: (row: T, index: number) => void;
  /** A visible title for the table; it also names it for assistive tech. */
  caption?: ReactNode;
  /** Shown in place of the rows when `data` is empty (a SketchEmptyState, say). */
  empty?: ReactNode;
  /** Keep the header row in view while the body scrolls. Pair with `maxHeight`. */
  stickyHeader?: boolean;
  /** Cap the table's height; the rows scroll inside it. */
  maxHeight?: number | string;
}

const HIDDEN = {
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
} as const;

const alignOf = { start: "flex-start", center: "center", end: "flex-end" } as const;

function Row({
  striped,
  clickable,
  onActivate,
  children,
}: {
  striped: boolean;
  clickable: boolean;
  onActivate: () => void;
  children: ReactNode;
}) {
  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    (rc, { w, h }) =>
      striped
        ? [rc.rectangle(2, 2, w - 4, h - 4, { roughness: roughness.loose, fill: fills.ghost, fillStyle: "solid", stroke: "none" })]
        : null,
    [striped],
  );
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      onActivate();
    }
  };
  return (
    <div
      ref={boxRef}
      role="row"
      className={clickable ? "sketch-interactive sketch-kb-focus" : undefined}
      tabIndex={clickable ? 0 : undefined}
      onClick={clickable ? onActivate : undefined}
      onKeyDown={clickable ? onKeyDown : undefined}
      style={{ position: "relative", display: "flex", padding: `${space[2]} 0`, cursor: clickable ? "pointer" : "default", outline: "none" }}
    >
      {striped && <svg {...svgProps} style={{ ...svgProps.style, zIndex: 0 }} />}
      {clickable && <SketchFocusHalo overhang={0} />}
      {children}
    </div>
  );
}

function SketchTableInner<T>(
  {
    columns,
    data,
    getRowId,
    onRowClick,
    caption,
    empty,
    stickyHeader,
    maxHeight,
    style,
    "aria-labelledby": labelledBy,
    ...rest
  }: SketchTableProps<T>,
  ref: Ref<HTMLDivElement>,
) {
  const captionId = useId();
  const cell = (col: SketchTableColumn<T>, extra: object, content: ReactNode, role: string) => (
    <div
      key={col.key}
      role={role}
      style={{
        position: "relative",
        zIndex: 1,
        flex: col.width ? `0 0 ${col.width}` : 1,
        minWidth: 0,
        padding: `0 ${space[3]}`,
        display: "flex",
        alignItems: "center",
        justifyContent: alignOf[col.align ?? "start"],
        color: colors.fg,
        ...extra,
      }}
    >
      {role === "columnheader" && !content ? (
        // A header with no text (an actions column) still needs a name for assistive tech.
        <span style={HIDDEN}>{col.key}</span>
      ) : (
        content
      )}
    </div>
  );

  return (
    <SketchCard
      ref={ref as Ref<HTMLElement>}
      block
      padding={0}
      role="table"
      aria-labelledby={labelledBy ?? (caption ? captionId : undefined)}
      aria-rowcount={data.length + 1}
      style={style}
      {...rest}
    >
      {caption && (
        <div
          id={captionId}
          style={{ padding: `${space[2.5]} ${space[3]} 0`, fontWeight: 700, fontSize: typography.size.md, color: colors.fg }}
        >
          {caption}
        </div>
      )}
      <div style={{ maxHeight, overflowY: maxHeight ? "auto" : undefined }}>
        <div
          role="rowgroup"
          style={
            stickyHeader
              ? { position: "sticky", top: 0, zIndex: 2, background: colors.bg }
              : undefined
          }
        >
          <div role="row" style={{ display: "flex", padding: `${space[2.5]} 0` }}>
            {columns.map((col) =>
              cell(col, { fontWeight: 700, fontSize: typography.size.md }, col.label, "columnheader"),
            )}
          </div>
        </div>
        <div role="rowgroup">
          {data.map((row, rowIndex) => (
            <Row
              key={getRowId ? getRowId(row, rowIndex) : rowIndex}
              striped={rowIndex % 2 === 0}
              clickable={!!onRowClick}
              onActivate={() => onRowClick?.(row, rowIndex)}
            >
              {columns.map((col) =>
                cell(
                  col,
                  { fontSize: typography.size.md },
                  col.render ? col.render(row, rowIndex) : ((row as Record<string, ReactNode>)[col.key] ?? ""),
                  "cell",
                ),
              )}
            </Row>
          ))}
          {data.length === 0 && empty && (
            <div role="row">
              <div role="cell" aria-colspan={columns.length}>
                {empty}
              </div>
            </div>
          )}
        </div>
      </div>
    </SketchCard>
  );
}

/* @__PURE__ */
export const SketchTable = forwardRef(SketchTableInner) as <T = Record<string, unknown>>(
  props: SketchTableProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReactElement | null;
