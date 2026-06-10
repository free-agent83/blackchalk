import { useState, useEffect, useRef } from "react";
import rough from "roughjs";
import { SketchCard, SketchIcon } from "../primitives";
import { colors, fills } from "../tokens";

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

const SketchDayCell = ({
  day,
  date,
  selected,
  onPick,
}: {
  day: number;
  date: Date;
  selected: boolean;
  onPick: (date: Date) => void;
}) => {
  const cellRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = cellRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setSize({ w: Math.round(entry.contentRect.width), h: Math.round(entry.contentRect.height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !selected || size.w === 0 || size.h === 0) return;
    svg.innerHTML = "";
    const rc = rough.svg(svg);
    svg.appendChild(
      rc.rectangle(1, 1, size.w - 2, size.h - 2, {
        roughness: 1.8,
        fill: fills.mid,
        fillStyle: "solid",
        stroke: colors.fg,
        strokeWidth: 1.5,
      })
    );
  }, [size, selected]);

  return (
    <div
      ref={cellRef}
      role="button"
      aria-label={date.toDateString()}
      aria-pressed={selected}
      className="sketch-interactive"
      onClick={() => onPick(date)}
      style={{
        position: "relative",
        textAlign: "center",
        padding: "6px 0",
        fontSize: 13,
        cursor: "pointer",
        color: selected ? colors.fg : colors.muted,
        fontWeight: selected ? 700 : 400,
      }}
    >
      {selected && (
        <svg
          ref={svgRef}
          width={size.w}
          height={size.h}
          style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
        />
      )}
      <span style={{ position: "relative" }}>{day}</span>
    </div>
  );
};

/** Calendar month picker. Prev/next month nav, weekday header, day grid; the
 *  selected day gets a sketchy rough.js fill + bold ink (monochrome). Drop it in a
 *  SketchDrawer / popover for a full date field. */
export const SketchDatePicker = ({ value, onChange, style }: SketchDatePickerProps) => {
  const initial = value ?? new Date();
  const [view, setView] = useState({ year: initial.getFullYear(), month: initial.getMonth() });
  const [internalValue, setInternalValue] = useState(value);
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

  const step = (delta: number) => {
    const m = view.month + delta;
    setView({ year: view.year + Math.floor(m / 12), month: ((m % 12) + 12) % 12 });
  };

  const navBtn = (icon: "chevron-left" | "chevron-right", onClick: () => void, label: string) => (
    <span
      className="sketch-interactive"
      role="button"
      aria-label={label}
      onClick={onClick}
      style={{ cursor: "pointer", display: "inline-flex", padding: 4, color: colors.fg }}
    >
      <SketchIcon name={icon} size={18} />
    </span>
  );

  return (
    <SketchCard surface style={{ width: 280, fontFamily: "inherit", ...style }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        {navBtn("chevron-left", () => step(-1), "Previous month")}
        <span style={{ fontWeight: 700, color: colors.fg }}>
          {MONTHS[view.month]} {view.year}
        </span>
        {navBtn("chevron-right", () => step(1), "Next month")}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2 }}>
        {WEEKDAYS.map((d, i) => (
          <div key={`wd-${i}`} style={{ textAlign: "center", fontSize: 11, color: colors.muted, padding: "2px 0" }}>
            {d}
          </div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`b-${i}`} />;
          const date = new Date(view.year, view.month, day);
          const selected = currentValue ? sameDay(date, currentValue) : false;
          return (
            <SketchDayCell
              key={`d-${day}`}
              day={day}
              date={date}
              selected={selected}
              onPick={pick}
            />
          );
        })}
      </div>
    </SketchCard>
  );
};
