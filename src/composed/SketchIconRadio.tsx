import { forwardRef, useState, useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { SketchCard } from "../primitives";
import { colors, space, typography } from "../tokens";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";

interface SketchIconRadioProps {
  icon: ReactNode;
  label: string;
  value: string;
  checked?: boolean;
  onChange?: (value: string) => void;
  /** Roving tabindex — only the checked (or first) radio is 0 (set by the group). */
  tabIndex?: number;
  onKeyDown?: (e: KeyboardEvent<HTMLDivElement>) => void;
}

export const SketchIconRadio = /* @__PURE__ */ forwardRef<HTMLDivElement, SketchIconRadioProps>(
  ({ icon, label, value, checked, onChange, tabIndex, onKeyDown }, ref) => {
    const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();

    const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      revealFocus();
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        onChange?.(value);
        return;
      }
      onKeyDown?.(e);
    };

    return (
      <SketchCard
        elevation={checked ? 2 : 1}
        fill={checked ? colors.light : undefined}
        className="sketch-interactive"
        padding={0}
        style={{ cursor: "pointer", minWidth: 80 }}
        onClick={() => onChange?.(value)}
      >
        <div
          ref={ref}
          role="radio"
          aria-checked={checked}
          // Standalone (outside a group) defaults to a tab stop; the group sets
          // an explicit roving tabindex (0 for the checked option, -1 otherwise).
          tabIndex={tabIndex ?? 0}
          onKeyDown={handleKeyDown}
          {...focusBind}
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: space[1.5],
            padding: `${space[3]} ${space[4]}`,
            fontFamily: "inherit",
            fontSize: typography.size.sm,
            color: checked ? colors.fg : colors.muted,
            fontWeight: checked ? 700 : 400,
            textAlign: "center",
            outline: "none",
          }}
        >
          <SketchFocusHalo visible={keyboardFocus} overhang={3} />
          <span style={{ display: "flex", fontSize: typography.size["2xl"] }}>{icon}</span>
          <span>{label}</span>
        </div>
      </SketchCard>
    );
  },
);

SketchIconRadio.displayName = "SketchIconRadio";

interface SketchIconRadioGroupOption {
  icon?: ReactNode;
  label: string;
  value: string;
}

interface SketchIconRadioGroupProps {
  name: string;
  options: SketchIconRadioGroupOption[];
  value?: string;
  onChange?: (value: string) => void;
  grid?: boolean;
}

export const SketchIconRadioGroup = ({ name, options, value, onChange, grid }: SketchIconRadioGroupProps) => {
  // Controlled only when both value and onChange are supplied; otherwise the
  // group tracks its own selection so it responds in a static sketch.
  const isControlled = value !== undefined && onChange !== undefined;
  const [internal, setInternal] = useState(value);
  const current = isControlled ? value : internal;
  useEffect(() => {
    if (isControlled) setInternal(value);
  }, [value, isControlled]);
  const select = (v: string) => {
    if (!isControlled) setInternal(v);
    onChange?.(v);
  };

  const radioRefs = useRef<(HTMLDivElement | null)[]>([]);
  // Roving tabindex: the checked radio is the tab stop; if none checked, the first.
  const checkedIndex = options.findIndex((o) => o.value === current);
  const tabStop = checkedIndex === -1 ? 0 : checkedIndex;

  // Arrow keys move selection AND focus (radiogroup convention).
  const onRadioKeyDown = (i: number) => (e: KeyboardEvent<HTMLDivElement>) => {
    const last = options.length - 1;
    let next: number | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = i === last ? 0 : i + 1;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = i === 0 ? last : i - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    if (next === null) return;
    e.preventDefault();
    select(options[next].value);
    radioRefs.current[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={name}
      style={{
        display: grid ? "grid" : "flex",
        gridTemplateColumns: grid ? "repeat(auto-fill, minmax(min(100%, 100px), 1fr))" : undefined,
        gap: space[2],
        flexWrap: grid ? undefined : "wrap",
        fontFamily: "inherit",
      }}
    >
      {options.map((opt, i) => (
        <SketchIconRadio
          key={opt.value}
          ref={(el) => {
            radioRefs.current[i] = el;
          }}
          icon={opt.icon ?? <span />}
          label={opt.label}
          value={opt.value}
          checked={current === opt.value}
          onChange={select}
          tabIndex={i === tabStop ? 0 : -1}
          onKeyDown={onRadioKeyDown(i)}
        />
      ))}
    </div>
  );
};
