import { useEffect, useRef } from "react";
import rough from "roughjs";
import { colors, fills, strokes } from "../tokens";

// Hand-drawn radio mark: a rough outer circle, with a filled inner dot when selected.
function RadioMark({ checked }: { checked: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    svg.replaceChildren();
    const rc = rough.svg(svg);
    svg.appendChild(
      rc.circle(11, 11, 18, {
        roughness: 1.3,
        fill: fills.ghost,
        fillStyle: "solid",
        stroke: colors.fg,
        strokeWidth: strokes.interactive,
      }),
    );
    if (checked) {
      svg.appendChild(
        rc.circle(11, 11, 9, {
          roughness: 1,
          fill: colors.fg,
          fillStyle: "solid",
          stroke: colors.fg,
          strokeWidth: 1,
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
  value: string;
  onChange: (value: string) => void;
  orientation?: "vertical" | "horizontal";
  style?: React.CSSProperties;
}

/** Text radio buttons with a hand-drawn indicator. A visually-hidden native
 *  <input type="radio"> backs each option for keyboard + screen-reader support. */
export const SketchRadioGroup = ({ name, options, value, onChange, orientation = "vertical", style }: SketchRadioGroupProps) => (
  <div
    role="radiogroup"
    aria-label={name}
    style={{
      display: "flex",
      flexDirection: orientation === "vertical" ? "column" : "row",
      flexWrap: orientation === "horizontal" ? "wrap" : undefined,
      gap: orientation === "vertical" ? 10 : 16,
      fontFamily: "inherit",
      ...style,
    }}
  >
    {options.map((opt) => {
      const checked = opt.value === value;
      return (
        <label
          key={opt.value}
          className="sketch-interactive"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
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
            onChange={() => onChange(opt.value)}
            style={{ position: "absolute", opacity: 0, width: 0, height: 0 }}
          />
          <RadioMark checked={checked} />
          <span style={{ color: colors.fg }}>{opt.label}</span>
        </label>
      );
    })}
  </div>
);
