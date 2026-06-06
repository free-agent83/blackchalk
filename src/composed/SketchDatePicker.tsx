import { useState, useEffect } from "react";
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

/** Calendar month picker. Prev/next month nav, weekday header, day grid; the
 *  selected day gets a faint fill + bold ink (monochrome). Drop it in a
 *  SketchDrawer / popover for a full date field. */
export const SketchDatePicker = ({ value, onChange, style }: SketchDatePickerProps) => {
  const initial = value ?? new Date();
  const [view, setView] = useState({ year: initial.getFullYear(), month: initial.getMonth() });
  // Controlled only when both value and onChange are supplied; otherwise the
  // picked day is tracked internally so the selection shows in a static sketch.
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
            <div
              key={`d-${day}`}
              role="button"
              aria-label={date.toDateString()}
              aria-pressed={selected}
              className="sketch-interactive"
              onClick={() => pick(date)}
              style={{
                textAlign: "center",
                padding: "6px 0",
                fontSize: 13,
                cursor: "pointer",
                color: selected ? colors.fg : colors.muted,
                fontWeight: selected ? 700 : 400,
                background: selected ? fills.mid : undefined,
              }}
            >
              {day}
            </div>
          );
        })}
      </div>
    </SketchCard>
  );
};
