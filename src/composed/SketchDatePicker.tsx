import { forwardRef, useState, useEffect, useRef, type KeyboardEvent } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { SketchCard, SketchIcon } from "../primitives";
import { colors, fills, roughness, space, typography } from "../tokens";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";

interface SketchDatePickerProps {
  value?: Date;
  onChange?: (date: Date) => void;
  style?: React.CSSProperties;
}

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const SketchDayCell = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  {
    day: number;
    date: Date;
    selected: boolean;
    tabIndex: number;
    onPick: (date: Date) => void;
    onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void;
  }
>(({ day, date, selected, tabIndex, onPick, onKeyDown }, ref) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const innerRef = useRef<HTMLDivElement>(null);
  const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const measure = () => setSize({ w: Math.round(el.offsetWidth), h: Math.round(el.offsetHeight) });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !selected || size.w === 0 || size.h === 0) return;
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
  }, [size, selected]);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    revealFocus();
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onPick(date);
      return;
    }
    onKeyDown(e);
  };

  return (
    <div
      ref={(node) => {
        innerRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      role="button"
      aria-label={date.toDateString()}
      aria-pressed={selected}
      tabIndex={tabIndex}
      className="sketch-interactive"
      onClick={() => onPick(date)}
      onKeyDown={handleKeyDown}
      {...focusBind}
      style={{
        position: "relative",
        width: "100%",
        textAlign: "center",
        padding: `${space[1.5]} 0`,
        fontSize: typography.size.sm,
        cursor: "pointer",
        color: selected ? colors.fg : colors.muted,
        fontWeight: selected ? 700 : 400,
        outline: "none",
      }}
    >
      <SketchFocusHalo visible={keyboardFocus} overhang={1} />
      {selected && (
        <svg
          ref={svgRef}
          width={size.w}
          height={size.h}
          style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none", zIndex: 0 }}
        />
      )}
      <span style={{ position: "relative", zIndex: 1 }}>{day}</span>
    </div>
  );
});
SketchDayCell.displayName = "SketchDayCell";

const NavButton = ({
  icon,
  onClick,
  label,
}: {
  icon: "chevron-left" | "chevron-right";
  onClick: () => void;
  label: string;
}) => {
  const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();
  return (
    <span
      className="sketch-interactive"
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={onClick}
      onKeyDown={(e) => {
        revealFocus();
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      {...focusBind}
      style={{ position: "relative", cursor: "pointer", display: "inline-flex", padding: space[1], color: colors.fg, outline: "none" }}
    >
      <SketchFocusHalo visible={keyboardFocus} shape="circle" overhang={3} />
      <SketchIcon name={icon} size={18} />
    </span>
  );
};

/** Calendar month picker. Prev/next month nav, weekday header, day grid; the
 *  selected day gets a sketchy rough.js fill + bold ink (monochrome). Drop it in a
 *  SketchDrawer / popover for a full date field. */
export const SketchDatePicker = ({ value, onChange, style }: SketchDatePickerProps) => {
  const initial = value ?? new Date();
  const [view, setView] = useState({ year: initial.getFullYear(), month: initial.getMonth() });
  const [internalValue, setInternalValue] = useState(value);
  const [focusedDay, setFocusedDay] = useState<number | null>(null);
  const isControlled = value !== undefined && onChange !== undefined;
  const currentValue = isControlled ? value : internalValue;
  useEffect(() => {
    if (isControlled) setInternalValue(value);
  }, [value, isControlled]);
  const pick = (date: Date) => {
    if (!isControlled) setInternalValue(date);
    onChange?.(date);
  };

  const firstWeekday = new Date(view.year, view.month, 1).getDay();
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  // Pad to a whole number of weeks, then chunk into rows of 7 so the grid can
  // emit role="row" → role="gridcell" (a valid WAI-ARIA grid).
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  // Roving tabindex: the focused day, else the selected day in view, else day 1.
  const selectedDayInView =
    currentValue && currentValue.getFullYear() === view.year && currentValue.getMonth() === view.month
      ? currentValue.getDate()
      : null;
  const rovingDay = focusedDay ?? selectedDayInView ?? 1;

  const cellRefs = useRef<Map<number, HTMLDivElement | null>>(new Map());
  // When arrow nav crosses a month boundary we re-render the new month, then
  // focus the wrapped day once its cell exists.
  const pendingFocus = useRef<number | null>(null);
  useEffect(() => {
    if (pendingFocus.current == null) return;
    const d = pendingFocus.current;
    pendingFocus.current = null;
    setFocusedDay(d);
    cellRefs.current.get(d)?.focus();
  }, [view]);

  const step = (delta: number, focusDay?: number) => {
    const m = view.month + delta;
    const year = view.year + Math.floor(m / 12);
    const month = ((m % 12) + 12) % 12;
    if (focusDay != null) pendingFocus.current = focusDay;
    setView({ year, month });
  };

  const moveFocus = (fromDay: number, delta: number) => {
    const target = fromDay + delta;
    if (target >= 1 && target <= daysInMonth) {
      setFocusedDay(target);
      cellRefs.current.get(target)?.focus();
    } else {
      // Normalise into the neighbouring month and focus the wrapped day there.
      const d = new Date(view.year, view.month, target);
      pendingFocus.current = d.getDate();
      setView({ year: d.getFullYear(), month: d.getMonth() });
    }
  };

  const onCellKeyDown = (day: number) => (e: KeyboardEvent<HTMLDivElement>) => {
    switch (e.key) {
      case "ArrowLeft":
        e.preventDefault();
        moveFocus(day, -1);
        break;
      case "ArrowRight":
        e.preventDefault();
        moveFocus(day, 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        moveFocus(day, -7);
        break;
      case "ArrowDown":
        e.preventDefault();
        moveFocus(day, 7);
        break;
      case "Home":
        e.preventDefault();
        setFocusedDay(1);
        cellRefs.current.get(1)?.focus();
        break;
      case "End":
        e.preventDefault();
        setFocusedDay(daysInMonth);
        cellRefs.current.get(daysInMonth)?.focus();
        break;
      case "PageUp":
        e.preventDefault();
        step(-1, day);
        break;
      case "PageDown":
        e.preventDefault();
        step(1, day);
        break;
    }
  };

  return (
    <SketchCard surface style={{ width: 280, fontFamily: "inherit", ...style }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: space[2.5] }}>
        <NavButton icon="chevron-left" onClick={() => step(-1)} label="Previous month" />
        <span aria-live="polite" style={{ fontWeight: 700, color: colors.fg }}>
          {MONTHS[view.month]} {view.year}
        </span>
        <NavButton icon="chevron-right" onClick={() => step(1)} label="Next month" />
      </div>

      <div role="grid" style={{ display: "flex", flexDirection: "column", gap: space[0.5] }}>
        {/* Weekday header — a grid row of column headers (a grid's direct
            children must be rows; days live in gridcells inside rows). */}
        <div role="row" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: space[0.5] }}>
          {WEEKDAYS.map((d, i) => (
            <div
              key={`wd-${i}`}
              role="columnheader"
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
              const selected = currentValue ? sameDay(date, currentValue) : false;
              return (
                <div key={`d-${day}`} role="gridcell" style={{ display: "flex" }}>
                  <SketchDayCell
                    ref={(el) => {
                      cellRefs.current.set(day, el);
                    }}
                    day={day}
                    date={date}
                    selected={selected}
                    tabIndex={day === rovingDay ? 0 : -1}
                    onPick={pick}
                    onKeyDown={onCellKeyDown(day)}
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </SketchCard>
  );
};
