/**
 * Tabular data, columns and rows, inside a SketchCard with zebra-striped rows. Follows the component
 * contract (`docs/contract.md`): it is a `role="table"` that forwards its ref to the card and passes
 * native props through. Generic over the row type: a column's `render(row)` draws a cell, otherwise
 * the row's `key` field is shown. `rowKey` (a field name or a function) gives rows stable keys,
 * `onRowClick` makes rows keyboard-operable (Tab, Enter, Space), `caption` titles the table, `empty`
 * fills it when there are no rows and `stickyHeader` keeps the header in view while the body scrolls
 * (set `maxHeight`).
 *
 * Everything else is opt-in:
 *  - Sorting: a column with `sortable` gets a header button that cycles ascending, descending, off.
 *    Rows are ordered here, by the column's `compare` or else its `key` field; `manualSort` leaves the
 *    order to you (a server). `sort`/`defaultSort`/`onSortChange`.
 *  - Selection: `selectable` adds a checkbox per row and a select-all in the header, which is
 *    indeterminate while only some are selected. `selectedKeys`/`defaultSelectedKeys`/
 *    `onSelectedKeysChange` hold row keys; give `rowKey` so they survive sorting and reloading.
 *    Select-all covers the rows in `data` and keeps keys from elsewhere (another page).
 *  - Row actions: `rowActions(row)` fills a last column, usually a SketchDropdownMenu on a "more"
 *    button. Clicks there do not count as a row click.
 *  - `loading` shows skeleton rows and sets `aria-busy`.
 *
 * The `index` given to `render`, `rowKey`, `onRowClick` and `rowActions` is the row's place in
 * `data`, so it does not change when the table is sorted.
 * Not for a single-column list, use SketchList. Paging is SketchPagination beside it.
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
import { drawnRect } from "../_rough/drawnSurface";
import { colors, fills, roughness, space, strokes, typography } from "../tokens";
import { SketchCard } from "../primitives/SketchCard";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { SketchCheckbox } from "../primitives/SketchCheckbox";
import { SketchIcon } from "../primitives/SketchIcon";
import { useControllable } from "../_util/useControllable";
import { warnOnce } from "../_util/warnOnce";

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
  /** The header becomes a button that sorts by this column. */
  sortable?: boolean;
  /** Ascending order of two rows. Default: by the `key` field (numbers, dates, then text), blanks last. */
  compare?: (a: T, b: T) => number;
}

export type SketchTableRowKey = string | number;
export type SketchTableSortDirection = "asc" | "desc";
export interface SketchTableSort {
  /** The sorted column's `key`. */
  column: string;
  direction: SketchTableSortDirection;
}

export interface SketchTableProps<T = Record<string, unknown>>
  extends Omit<ComponentPropsWithoutRef<"div">, "children" | "onClick"> {
  columns: SketchTableColumn<T>[];
  data: T[];
  /** A stable key for a row: a field name or a function. Default: `getRowId`, then the index. */
  rowKey?: keyof T | ((row: T, index: number) => SketchTableRowKey);
  /** The function form of `rowKey`; `rowKey` wins when both are given. */
  getRowId?: (row: T, index: number) => SketchTableRowKey;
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
  /** The sorted column, or null for the order of `data`. Controlled when defined. */
  sort?: SketchTableSort | null;
  defaultSort?: SketchTableSort | null;
  onSortChange?: (sort: SketchTableSort | null) => void;
  /** The rows already arrive in order (sorted by a server): show the sort state, don't reorder. */
  manualSort?: boolean;
  /** Add a checkbox to every row and a select-all to the header. */
  selectable?: boolean;
  /** The selected rows' keys. Controlled when defined. */
  selectedKeys?: SketchTableRowKey[];
  defaultSelectedKeys?: SketchTableRowKey[];
  onSelectedKeysChange?: (keys: SketchTableRowKey[]) => void;
  /** Names a row for its checkbox ("Select Ada"). Default: its first column's text, else its number. */
  getRowLabel?: (row: T, index: number) => string;
  /** Fills a last column for each row, usually a SketchDropdownMenu on an icon button. */
  rowActions?: (row: T, index: number) => ReactNode;
  /** Show skeleton rows in place of the data. */
  loading?: boolean;
  /** How many skeleton rows. Default 3. */
  loadingRows?: number;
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

const ACTIONS_WIDTH = "72px";
const NO_KEYS: SketchTableRowKey[] = [];

const isBlank = (v: unknown) => v === null || v === undefined || v === "";

function compareValues(a: unknown, b: unknown) {
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

/** The rows in the order to show them, each with its place in `data`. */
function ordered<T>(data: T[], column: SketchTableColumn<T> | undefined, direction: SketchTableSortDirection) {
  const rows = data.map((row, index) => ({ row, index }));
  if (!column) return rows;
  const sign = direction === "asc" ? 1 : -1;
  return rows.sort((a, b) => {
    if (column.compare) return sign * column.compare(a.row, b.row);
    const x = (a.row as Record<string, unknown>)[column.key];
    const y = (b.row as Record<string, unknown>)[column.key];
    // Blanks go last whichever way the column runs.
    if (isBlank(x) || isBlank(y)) return Number(isBlank(x)) - Number(isBlank(y));
    return sign * compareValues(x, y);
  });
}

function SortHeader({
  direction,
  onToggle,
  children,
}: {
  direction: SketchTableSortDirection | undefined;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className="sketch-interactive sketch-kb-focus"
      onClick={onToggle}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        gap: space[2],
        padding: 0,
        border: "none",
        background: "none",
        cursor: "pointer",
        font: "inherit",
        color: "inherit",
        textAlign: "inherit",
      }}
    >
      <SketchFocusHalo overhang={2} />
      {children}
      <span aria-hidden="true" style={{ display: "inline-flex", color: colors.fg }}>
        <SketchIcon name={direction === "asc" ? "chevron-up" : direction === "desc" ? "chevron-down" : "sort"} size={20} />
      </span>
    </button>
  );
}

/** A placeholder bar for a loading row: drawn, with a firm outline so it reads on the card. */
function LoadBar({ width, height }: { width: number | string; height: number }) {
  const { boxRef, svgProps } = useSketchBox<HTMLSpanElement>(
    (rc, { w, h }) =>
      drawnRect(rc, w, h, {
        fill: fills.light,
        line: { roughness: roughness.surface, stroke: colors.muted, strokeWidth: strokes.surface },
      }),
    [],
  );
  return (
    <span ref={boxRef} aria-hidden="true" style={{ position: "relative", display: "block", width, height }}>
      <svg {...svgProps} />
    </span>
  );
}

function Row({
  striped,
  selected,
  clickable,
  onActivate,
  children,
}: {
  striped: boolean;
  selected?: boolean;
  clickable: boolean;
  onActivate: () => void;
  children: ReactNode;
}) {
  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    (rc, { w, h }) =>
      striped || selected
        ? [rc.rectangle(2, 2, w - 4, h - 4, { roughness: roughness.loose, fill: selected ? fills.faint : fills.ghost, fillStyle: "solid", stroke: "none" })]
        : null,
    [striped, selected],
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
      data-state={selected ? "selected" : undefined}
      className={clickable ? "sketch-interactive sketch-kb-focus" : undefined}
      tabIndex={clickable ? 0 : undefined}
      onClick={clickable ? onActivate : undefined}
      onKeyDown={clickable ? onKeyDown : undefined}
      style={{ position: "relative", display: "flex", padding: `${space[2]} 0`, cursor: clickable ? "pointer" : "default", outline: "none" }}
    >
      {(striped || selected) && <svg {...svgProps} style={{ ...svgProps.style, zIndex: 0 }} />}
      {clickable && <SketchFocusHalo overhang={0} />}
      {children}
    </div>
  );
}

function SketchTableInner<T>(
  {
    columns,
    data,
    rowKey,
    getRowId,
    onRowClick,
    caption,
    empty,
    stickyHeader,
    maxHeight,
    sort: sortProp,
    defaultSort = null,
    onSortChange,
    manualSort,
    selectable,
    selectedKeys: selectedProp,
    defaultSelectedKeys = NO_KEYS,
    onSelectedKeysChange,
    getRowLabel,
    rowActions,
    loading,
    loadingRows = 3,
    style,
    "aria-labelledby": labelledBy,
    ...rest
  }: SketchTableProps<T>,
  ref: Ref<HTMLDivElement>,
) {
  const captionId = useId();
  // A sticky header covers the rows scrolling beneath it with a drawn backing, not a CSS rectangle.
  const head = useSketchBox<HTMLDivElement>(
    (rc, { w, h }) => stickyHeader && drawnRect(rc, w, h, { fill: colors.bg, inset: 0 }),
    [stickyHeader],
  );
  const [sort, setSort] = useControllable<SketchTableSort | null>(sortProp, defaultSort, onSortChange);
  const [selectedKeys, setSelectedKeys] = useControllable(selectedProp, defaultSelectedKeys, onSelectedKeysChange);
  if (selectable && !rowKey && !getRowId) {
    warnOnce("SketchTable.rowKey", "SketchTable `selectable` needs `rowKey`, or the selection follows row positions.");
  }

  const keyOf = (row: T, index: number): SketchTableRowKey => {
    if (typeof rowKey === "function") return rowKey(row, index);
    if (rowKey !== undefined) return row[rowKey] as SketchTableRowKey;
    return getRowId ? getRowId(row, index) : index;
  };

  const sortColumn = sort ? columns.find((c) => c.key === sort.column) : undefined;
  const rows = useMemo(
    () => ordered(data, manualSort ? undefined : sortColumn, sort?.direction ?? "asc"),
    [data, manualSort, sortColumn, sort?.direction],
  );
  const toggleSort = (column: string) =>
    setSort(
      sort?.column !== column
        ? { column, direction: "asc" }
        : sort.direction === "asc"
          ? { column, direction: "desc" }
          : null,
    );

  const selected = new Set(selectedKeys);
  const allKeys = selectable ? data.map(keyOf) : NO_KEYS;
  const selectedHere = allKeys.filter((k) => selected.has(k)).length;
  const allSelected = allKeys.length > 0 && selectedHere === allKeys.length;
  const selectAll = (on: boolean) => {
    const here = new Set(allKeys);
    const elsewhere = selectedKeys.filter((k) => !here.has(k));
    setSelectedKeys(on ? [...elsewhere, ...allKeys] : elsewhere);
  };
  const selectRow = (key: SketchTableRowKey, on: boolean) =>
    setSelectedKeys(on ? [...selectedKeys, key] : selectedKeys.filter((k) => k !== key));

  const labelOf = (row: T, index: number) => {
    if (getRowLabel) return getRowLabel(row, index);
    const first = columns[0] && (row as Record<string, unknown>)[columns[0].key];
    return typeof first === "string" || typeof first === "number" ? String(first) : `row ${index + 1}`;
  };

  const cellStyle = (flex: string | number, align: "start" | "center" | "end" = "start") =>
    ({
      position: "relative",
      zIndex: 1,
      flex,
      minWidth: 0,
      padding: `0 ${space[3]}`,
      display: "flex",
      alignItems: "center",
      justifyContent: alignOf[align],
      color: colors.fg,
      fontSize: typography.size.md,
    }) as const;
  const flexOf = (col: SketchTableColumn<T>) => (col.width ? `0 0 ${col.width}` : 1);
  // The selection and actions cells sit inside a clickable row without clicking it.
  const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();
  const columnCount = columns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0);

  return (
    <SketchCard
      ref={ref as Ref<HTMLElement>}
      block
      // A little room inside the frame, so stripes, the sticky header's backing and the rows stay
      // within the drawn line instead of covering it.
      padding={space[1.5]}
      role="table"
      aria-labelledby={labelledBy ?? (caption ? captionId : undefined)}
      aria-rowcount={loading ? undefined : data.length + 1}
      aria-busy={loading || undefined}
      data-loading={loading ? "" : undefined}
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
          ref={head.boxRef}
          role="rowgroup"
          style={stickyHeader ? { position: "sticky", top: 0, zIndex: 2 } : undefined}
        >
          {stickyHeader && <svg {...head.svgProps} />}
          <div role="row" style={{ display: "flex", position: "relative", padding: `${space[2.5]} 0` }}>
            {selectable && (
              <div role="columnheader" style={cellStyle("0 0 auto")}>
                <SketchCheckbox
                  label="Select all rows"
                  checked={allSelected}
                  indeterminate={!allSelected && selectedHere > 0}
                  disabled={loading || data.length === 0}
                  onCheckedChange={selectAll}
                />
              </div>
            )}
            {columns.map((col) => {
              // A header with no text (an actions column) still needs a name for assistive tech.
              const label = col.label || <span style={HIDDEN}>{col.key}</span>;
              const direction = sort?.column === col.key ? sort.direction : undefined;
              return (
                <div
                  key={col.key}
                  role="columnheader"
                  aria-sort={direction ? (direction === "asc" ? "ascending" : "descending") : undefined}
                  style={{ ...cellStyle(flexOf(col), col.align), fontWeight: 700 }}
                >
                  {col.sortable ? (
                    <SortHeader direction={direction} onToggle={() => toggleSort(col.key)}>
                      {label}
                    </SortHeader>
                  ) : (
                    label
                  )}
                </div>
              );
            })}
            {rowActions && (
              <div role="columnheader" style={cellStyle(`0 0 ${ACTIONS_WIDTH}`, "end")}>
                <span style={HIDDEN}>Actions</span>
              </div>
            )}
          </div>
        </div>
        <div role="rowgroup">
          {loading &&
            Array.from({ length: loadingRows }, (_, i) => (
              // Unstriped: the skeleton wash all but disappears on a stripe.
              <Row key={i} striped={false} clickable={false} onActivate={() => {}}>
                {selectable && (
                  <div role="cell" style={cellStyle("0 0 auto")}>
                    <LoadBar width={24} height={24} />
                  </div>
                )}
                {columns.map((col, c) => (
                  <div key={col.key} role="cell" style={cellStyle(flexOf(col), col.align)}>
                    {i === 0 && c === 0 && <span style={HIDDEN}>Loading</span>}
                    <LoadBar width="70%" height={16} />
                  </div>
                ))}
                {rowActions && <div role="cell" style={cellStyle(`0 0 ${ACTIONS_WIDTH}`, "end")} />}
              </Row>
            ))}
          {!loading &&
            rows.map(({ row, index }, position) => {
              const key = keyOf(row, index);
              const isSelected = selectable && selected.has(key);
              return (
                <Row
                  key={key}
                  striped={position % 2 === 0}
                  selected={isSelected}
                  clickable={!!onRowClick}
                  onActivate={() => onRowClick?.(row, index)}
                >
                  {selectable && (
                    <div role="cell" style={cellStyle("0 0 auto")} onClick={stop}>
                      <SketchCheckbox
                        label={`Select ${labelOf(row, index)}`}
                        checked={isSelected}
                        onCheckedChange={(on) => selectRow(key, on)}
                      />
                    </div>
                  )}
                  {columns.map((col) => (
                    <div key={col.key} role="cell" style={cellStyle(flexOf(col), col.align)}>
                      {col.render ? col.render(row, index) : ((row as Record<string, ReactNode>)[col.key] ?? "")}
                    </div>
                  ))}
                  {rowActions && (
                    <div role="cell" style={cellStyle(`0 0 ${ACTIONS_WIDTH}`, "end")} onClick={stop}>
                      {rowActions(row, index)}
                    </div>
                  )}
                </Row>
              );
            })}
          {!loading && data.length === 0 && empty && (
            <div role="row">
              <div role="cell" aria-colspan={columnCount}>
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
