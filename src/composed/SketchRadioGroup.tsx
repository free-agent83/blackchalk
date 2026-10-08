import { useEffect, useRef, useState } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, fills, strokes, roughness, space } from "../tokens";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";

// Hand-drawn radio mark: a rough outer circle, with a filled inner dot when selected.
function RadioMark({ checked }: { checked: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    svg.replaceChildren();
    const rc = sketchSvg(svg);
    svg.appendChild(
      rc.circle(11, 11, 18, {
        roughness: roughness.surface,
        fill: fills.ghost,
        fillStyle: "solid",
        stroke: colors.fg,
        strokeWidth: strokes.interactive,
      }),
    );
    if (checked) {
      svg.appendChild(
        rc.circle(11, 11, 9, {
          roughness: roughness.line,
          fill: colors.fg,
          fillStyle: "solid",
          stroke: colors.fg,
          strokeWidth: strokes.surface,
        }),
      );
    }
  }, [checked]);
  return <svg ref={ref} width={22} height={22} aria-hidden focusable="false" style={{ display: "block", flexShrink: 0 }} />;
}

export interface SketchRadioOption {
  label: string;
  value: string;
  disabled?: boolean;
}

interface SketchRadioGroupProps {
  name: string;
  options: SketchRadioOption[];
  value?: string;
  onChange?: (value: string) => void;
  orientation?: "vertical" | "horizontal";
  style?: React.CSSProperties;
}

// One option. A visually-hidden native <input type="radio"> backs it (free
// keyboard roving + screen-reader support); the halo is gated to keyboard focus
// by the JS modality hook rather than :focus-visible, which misfires on a radio
// mouse-click in some Chrome versions (a "rogue" halo after clicking).
function RadioOption({
  opt,
  name,
  checked,
  onSelect,
}: {
  opt: SketchRadioOption;
  name: string;
  checked: boolean;
  onSelect: (value: string) => void;
}) {
  const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();
  return (
    <label
      className="sketch-interactive"
      onPointerDown={focusBind.onPointerDown}
      style={{
        display: "flex",
        alignItems: "center",
        gap: space[2],
        cursor: opt.disabled ? "default" : "pointer",
        opacity: opt.disabled ? 0.45 : 1,
      }}
    >
      <input
        type="radio"
        name={name}
        value={opt.value}
        checked={checked}
        disabled={opt.disabled}
        onChange={() => onSelect(opt.value)}
        onFocus={focusBind.onFocus}
        onBlur={focusBind.onBlur}
        onKeyDown={revealFocus}
        style={{ position: "absolute", opacity: 0, width: 0, height: 0 }}
      />
      <span style={{ position: "relative", display: "inline-flex", flexShrink: 0 }}>
        <SketchFocusHalo visible={keyboardFocus} shape="circle" overhang={3} />
        <RadioMark checked={checked} />
      </span>
      <span style={{ color: colors.fg }}>{opt.label}</span>
    </label>
  );
}

/** Text radio buttons with a hand-drawn indicator. A visually-hidden native
 *  <input type="radio"> backs each option for keyboard + screen-reader support.
 *  The group is one tab stop; arrow keys move between options (ARIA radio
 *  pattern). Uncontrolled (selects on its own) unless both value and onChange
 *  are supplied. */
export const SketchRadioGroup = ({ name, options, value, onChange, orientation = "vertical", style }: SketchRadioGroupProps) => {
  const [internal, setInternal] = useState(value);
  const isControlled = value !== undefined && onChange !== undefined;
  const current = isControlled ? value : internal;
  useEffect(() => {
    if (isControlled) setInternal(value);
  }, [value, isControlled]);
  const select = (v: string) => {
    if (!isControlled) setInternal(v);
    onChange?.(v);
  };

  return (
    <div
      role="radiogroup"
      aria-label={name}
      style={{
        display: "flex",
        flexDirection: orientation === "vertical" ? "column" : "row",
        flexWrap: orientation === "horizontal" ? "wrap" : undefined,
        gap: orientation === "vertical" ? space[2.5] : space[4],
        fontFamily: "inherit",
        ...style,
      }}
    >
      {options.map((opt) => (
        <RadioOption key={opt.value} opt={opt} name={name} checked={opt.value === current} onSelect={select} />
      ))}
    </div>
  );
};
