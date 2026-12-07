/**
 * A month calendar for choosing a day, or with `mode="range"` a stretch of days. Previous and next
 * buttons change the month; the grid is one tab stop and the arrow keys move by day and week,
 * Home and End jump to the first and last of the month, PageUp and PageDown change the month
 * (Shift: the year), Enter or Space chooses. `value`/`defaultValue`/`onValueChange` hold a `Date`
 * (or `null`), or in range mode a `{ from, to }` pair (controlled when `value` is defined). A range
 * is picked in two presses: the first sets `from`, the second `to`, the next one starts over.
 * `min`, `max` and `disabledDates` (a list, or a function) grey days out; they stay focusable so
 * the keyboard does not skip across a gap, but cannot be chosen.
 * The ref and native props (`id`, `aria-*`, `data-*`) go on the root; `bare` drops the drawn frame
 * for a grid that sits inside a popover. For a text field that opens it, see SketchDateField.
 * Not for a time of day, or a year picker for far-off dates.
 */
import {
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
} from "react";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { SketchFloatingPanel } from "../_behaviour/SketchFloatingPanel";
import { SketchIcon } from "../primitives/SketchIcon";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { useControllable } from "../_util/useControllable";
import { warnOnce } from "../_util/warnOnce";
import {
  compareDays,
  isDateBlocked,
  sameDay,
  startOfDay,
  type DisabledDates,
  type SketchDateRange,
} from "../_forms/dates";
import { colors, control, fills, roughness, space, strokes, typography, type SketchControlSize } from "../tokens";

export type { SketchDateRange } from "../_forms/dates";
export type SketchDatePickerSize = SketchControlSize;

interface BaseProps extends Omit<ComponentPropsWithoutRef<"div">, "onChange" | "defaultValue" | "role"> {
  /** The earliest day that can be chosen. */
  min?: Date;
  /** The latest day that can be chosen. */
  max?: Date;
  /** Days that cannot be chosen: a list of dates, or a function that says so for a date. */
  disabledDates?: DisabledDates;
  /** Default "md". Compact density steps every size down. */
  size?: SketchDatePickerSize;
  /** Which month to show first when there is no value. Default: this month. */
  defaultMonth?: Date;
  /** Drop the drawn frame, for a grid that sits inside a popover or another panel. */
  bare?: boolean;
}

export interface SketchDatePickerSingleProps extends BaseProps {
  mode?: "single";
  /** The chosen day, or `null` for none. Controlled when defined. */
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (value: Date | null) => void;
  /** @deprecated Use `onValueChange`. Still called with the date for 0.x; removed at 1.0. */
  onChange?: (value: Date) => void;
}

export interface SketchDatePickerRangeProps extends BaseProps {
  mode: "range";
  /** The chosen stretch. Controlled when defined. */
  value?: SketchDateRange;
  defaultValue?: SketchDateRange;
  onValueChange?: (value: SketchDateRange) => void;
}

export type SketchDatePickerProps = SketchDatePickerSingleProps | SketchDatePickerRangeProps;

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WIDTH = { sm: 252, md: 280, lg: 320 } as const;
/** Padding of the panel round the calendar, standalone or in a field. */
const PANEL_PADDING = space[2];
const EMPTY_RANGE: SketchDateRange = { from: null, to: null };

type CellState = "none" | "edge" | "inside";

function DayCell({
  day,
  date,
  state,
  today,
  blocked,
  tabIndex,
  size,
  onPick,
  onKeyDown,
  cellRef,
}: {
  day: number;
  date: Date;
  state: CellState;
  today: boolean;
  blocked: boolean;
  tabIndex: number;
  size: SketchControlSize;
  onPick: (date: Date) => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
  cellRef: (el: HTMLButtonElement | null) => void;
}) {
  // A plain day shows the same ghost wash as a menu item while the pointer is on it.
  const [hover, setHover] = useState(false);
  const wash = state === "none" && hover && !blocked;
  const { boxRef, svgProps } = useSketchBox<HTMLButtonElement>(
    (rc, { w, h }) =>
      (state !== "none" || wash) &&
      rc.rectangle(2, 2, w - 4, h - 4, {
        roughness: state === "edge" ? roughness.interactive : roughness.loose,
        fill: state === "edge" ? fills.light : fills.ghost,
        fillStyle: "solid",
        stroke: state === "edge" ? colors.fg : "none",
        strokeWidth: strokes.surface,
      }),
    [state, wash],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, cellRef), [boxRef, cellRef]);
  return (
    <button
      ref={setRef}
      type="button"
      tabIndex={tabIndex}
      aria-label={date.toDateString()}
      aria-current={today ? "date" : undefined}
      aria-disabled={blocked || undefined}
      data-state={state === "none" ? undefined : state === "edge" ? "selected" : "in-range"}
      data-disabled={blocked ? "" : undefined}
      data-today={today ? "" : undefined}
      className="sketch-interactive sketch-kb-focus"
      onClick={() => !blocked && onPick(date)}
      onKeyDown={onKeyDown}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      style={{
        position: "relative",
        width: "100%",
        padding: `${space[1.5]} 0`,
        border: "none",
        background: "none",
        textAlign: "center",
        fontFamily: "inherit",
        fontSize: control[size].text,
        color: state === "none" ? colors.muted : colors.fg,
        fontWeight: state === "edge" ? 700 : 400,
        textDecoration: today ? "underline" : "none",
        cursor: blocked ? "default" : "pointer",
        opacity: blocked ? 0.35 : 1,
        outline: "none",
      }}
    >
      <svg {...svgProps} />
      <SketchFocusHalo overhang={1} />
      <span style={{ position: "relative" }}>{day}</span>
    </button>
  );
}

function NavButton({ icon, onClick, label }: { icon: "chevron-left" | "chevron-right"; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      className="sketch-interactive sketch-kb-focus"
      aria-label={label}
      onClick={onClick}
      style={{ position: "relative", display: "inline-flex", padding: space[1], border: "none", background: "none", color: colors.fg, cursor: "pointer", outline: "none" }}
    >
      <SketchFocusHalo shape="circle" overhang={3} />
      <SketchIcon name={icon} size={18} />
    </button>
  );
}

/* @__PURE__ */
export const SketchDatePicker = forwardRef<HTMLDivElement, SketchDatePickerProps>(function SketchDatePicker(props, ref) {
  const {
    min,
    max,
    disabledDates,
    size = "md",
    defaultMonth,
    bare,
    style,
    mode: _mode,
    value: _value,
    defaultValue: _defaultValue,
    onValueChange: _onValueChange,
    onChange: _onChange,
    ...rest
  } = props as SketchDatePickerSingleProps & { value?: unknown; defaultValue?: unknown };
  const range = props.mode === "range";
  if (!range && (props as SketchDatePickerSingleProps).onChange) {
    warnOnce("SketchDatePicker.onChange", "SketchDatePicker `onChange` is deprecated; use `onValueChange`. It is removed at 1.0.");
  }

  const [single, setSingle] = useControllable<Date | null>(
    range ? undefined : ((props as SketchDatePickerSingleProps).value as Date | null | undefined),
    range ? null : (((props as SketchDatePickerSingleProps).defaultValue as Date | null | undefined) ?? null),
    (d) => {
      if (range) return;
      const p = props as SketchDatePickerSingleProps;
      p.onValueChange?.(d);
      if (d) p.onChange?.(d);
    },
  );
  const [pair, setPair] = useControllable<SketchDateRange>(
    range ? (props as SketchDatePickerRangeProps).value : undefined,
    range ? ((props as SketchDatePickerRangeProps).defaultValue ?? EMPTY_RANGE) : EMPTY_RANGE,
    (r) => range && (props as SketchDatePickerRangeProps).onValueChange?.(r),
  );

  const anchorDate = range ? pair.from : single;
  const today = useMemo(() => startOfDay(new Date()), []);
  const initial = anchorDate ?? defaultMonth ?? today;
  const [view, setView] = useState({ year: initial.getFullYear(), month: initial.getMonth() });
  const [focusedDay, setFocusedDay] = useState<number | null>(null);

  // Follow the value when it changes from outside (a typed date in a field), not on our own picks.
  const anchorTime = anchorDate ? startOfDay(anchorDate).getTime() : null;
  useEffect(() => {
    if (anchorTime === null) return;
    const d = new Date(anchorTime);
    setView((v) => (v.year === d.getFullYear() && v.month === d.getMonth() ? v : { year: d.getFullYear(), month: d.getMonth() }));
  }, [anchorTime]);

  const pick = (date: Date) => {
    if (!range) return setSingle(date);
    if (!pair.from || pair.to) setPair({ from: date, to: null });
    else if (compareDays(date, pair.from) < 0) setPair({ from: date, to: pair.from });
    else setPair({ from: pair.from, to: date });
  };

  const firstWeekday = new Date(view.year, view.month, 1).getDay();
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  const inView = (d: Date | null) => !!d && d.getFullYear() === view.year && d.getMonth() === view.month;
  const rovingDay = Math.min(
    daysInMonth,
    focusedDay ?? (inView(anchorDate) ? anchorDate!.getDate() : inView(today) ? today.getDate() : 1),
  );

  const cellRefs = useRef<Map<number, HTMLButtonElement | null>>(new Map());
  const pendingFocus = useRef<number | null>(null);
  useEffect(() => {
    if (pendingFocus.current == null) return;
    const d = Math.min(pendingFocus.current, daysInMonth);
    pendingFocus.current = null;
    setFocusedDay(d);
    cellRefs.current.get(d)?.focus();
  }, [view, daysInMonth]);

  const step = (months: number, focusDay?: number) => {
    const m = view.month + months;
    if (focusDay != null) pendingFocus.current = focusDay;
    setView({ year: view.year + Math.floor(m / 12), month: ((m % 12) + 12) % 12 });
  };

  const moveFocus = (fromDay: number, delta: number) => {
    const target = fromDay + delta;
    if (target >= 1 && target <= daysInMonth) {
      setFocusedDay(target);
      cellRefs.current.get(target)?.focus();
    } else {
      const d = new Date(view.year, view.month, target);
      pendingFocus.current = d.getDate();
      setView({ year: d.getFullYear(), month: d.getMonth() });
    }
  };

  const onCellKeyDown = (day: number) => (e: KeyboardEvent<HTMLButtonElement>) => {
    const go = (fn: () => void) => {
      e.preventDefault();
      fn();
    };
    switch (e.key) {
      case "ArrowLeft": return go(() => moveFocus(day, -1));
      case "ArrowRight": return go(() => moveFocus(day, 1));
      case "ArrowUp": return go(() => moveFocus(day, -7));
      case "ArrowDown": return go(() => moveFocus(day, 7));
      case "Home": return go(() => (setFocusedDay(1), cellRefs.current.get(1)?.focus()));
      case "End": return go(() => (setFocusedDay(daysInMonth), cellRefs.current.get(daysInMonth)?.focus()));
      case "PageUp": return go(() => step(e.shiftKey ? -12 : -1, day));
      case "PageDown": return go(() => step(e.shiftKey ? 12 : 1, day));
    }
  };

  const stateOf = (date: Date): CellState => {
    if (!range) return sameDay(date, single) ? "edge" : "none";
    const { from, to } = pair;
    if (sameDay(date, from) || sameDay(date, to)) return "edge";
    return from && to && compareDays(date, from) > 0 && compareDays(date, to) < 0 ? "inside" : "none";
  };

  const titleId = useId();

  // The same panel the calendar of a date field floats in (SketchFloatingPanel, same padding),
  // so a standalone calendar and a field's calendar look alike; `bare` leaves the panel to the caller.
  const Root = bare ? "div" : SketchFloatingPanel;
  return (
    <Root
      ref={ref}
      {...rest}
      {...(bare ? {} : { padding: PANEL_PADDING })}
      data-size={size}
      data-mode={range ? "range" : "single"}
      style={{
        position: "relative",
        boxSizing: "border-box",
        width: bare ? WIDTH[size] : `calc(${WIDTH[size]}px + 2 * ${PANEL_PADDING})`,
        maxWidth: "100%",
        color: colors.fg,
        fontFamily: "inherit",
        ...style,
      }}
    >
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: space[2.5] }}>
          <NavButton icon="chevron-left" onClick={() => step(-1)} label="Previous month" />
          <span id={titleId} aria-live="polite" style={{ fontWeight: 700, color: colors.fg, fontSize: control[size].text }}>
            {MONTHS[view.month]} {view.year}
          </span>
          <NavButton icon="chevron-right" onClick={() => step(1)} label="Next month" />
        </div>

        <div role="grid" aria-labelledby={titleId} style={{ display: "flex", flexDirection: "column", gap: space[0.5] }}>
          <div role="row" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: space[0.5] }}>
            {WEEKDAYS.map((d, i) => (
              <div
                key={`wd-${i}`}
                role="columnheader"
                aria-label={WEEKDAY_NAMES[i]}
                style={{ textAlign: "center", fontSize: typography.size.xs, color: colors.muted, padding: `${space[0.5]} 0` }}
              >
                {d}
              </div>
            ))}
          </div>
          {weeks.map((week, wi) => (
            <div key={`w-${wi}`} role="row" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: space[0.5] }}>
              {week.map((day, di) => {
                if (day === null) return <div key={`b-${wi}-${di}`} role="gridcell" />;
                const date = new Date(view.year, view.month, day);
                const state = stateOf(date);
                return (
                  <div key={`d-${day}`} role="gridcell" aria-selected={state !== "none"} style={{ display: "flex" }}>
                    <DayCell
                      cellRef={(el) => void cellRefs.current.set(day, el)}
                      day={day}
                      date={date}
                      state={state}
                      today={sameDay(date, today)}
                      blocked={isDateBlocked(date, min, max, disabledDates)}
                      tabIndex={day === rovingDay ? 0 : -1}
                      size={size}
                      onPick={pick}
                      onKeyDown={onCellKeyDown(day)}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </Root>
  );
});
