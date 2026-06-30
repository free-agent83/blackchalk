import { useRef, useEffect, useState } from "react";
import rough from "roughjs";
import { colors, fills, strokes } from "../tokens";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";

interface SketchRangeInputProps {
  min?: string;
  max?: string;
  unit?: string;
  minPlaceholder?: string;
  maxPlaceholder?: string;
  disabled?: boolean;
  onMinChange?: (value: string) => void;
  onMaxChange?: (value: string) => void;
  style?: React.CSSProperties;
}

const RangeCell = ({
  value,
  placeholder,
  unit,
  disabled,
  onChange,
  ariaLabel,
}: {
  value?: string;
  placeholder?: string;
  unit?: string;
  disabled?: boolean;
  onChange?: (value: string) => void;
  ariaLabel: string;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  // Uncontrolled (typeable) unless both value and onChange are supplied.
  const [internal, setInternal] = useState(value ?? "");
  const isControlled = value !== undefined && onChange !== undefined;
  const current = isControlled ? value : internal;
  useEffect(() => {
    if (isControlled) setInternal(value ?? "");
  }, [value, isControlled]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setSize({ w: Math.round(entry.contentRect.width), h: Math.round(entry.contentRect.height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || size.w === 0 || size.h === 0) return;
    svg.innerHTML = "";
    const rc = rough.svg(svg);
    svg.appendChild(
      rc.rectangle(2, 2, size.w - 4, size.h - 4, {
        roughness: 1.5,
        fill: fills.ghost,
        fillStyle: "solid",
        stroke: disabled ? colors.border : colors.fg,
        strokeWidth: strokes.interactive,
      })
    );
  }, [size.w, size.h, disabled]);

  return (
    <div
      ref={containerRef}
      className="sketch-field sketch-kb-focus"
      style={{
        position: "relative",
        flex: 1,
        minWidth: 0,
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? "not-allowed" : undefined,
      }}
    >
      <svg
        ref={svgRef}
        width={size.w}
        height={size.h}
        style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
      />
      {!disabled && <SketchFocusHalo overhang={4} />}
      <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
        <input
          value={current}
          placeholder={placeholder}
          aria-label={ariaLabel}
          disabled={disabled}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          onChange={(e) => {
            const v = e.target.value;
            if (!isControlled) setInternal(v);
            onChange?.(v);
          }}
          style={{
            flex: 1,
            minWidth: 0,
            padding: unit ? "8px 4px 8px 12px" : "8px 12px",
            fontFamily: "inherit",
            fontSize: 14,
            color: colors.fg,
            background: "transparent",
            border: "none",
            outline: "none",
            caretColor: colors.fg,
            cursor: disabled ? "not-allowed" : "text",
          }}
        />
        {unit && (
          <span
            style={{
              paddingRight: 10,
              fontSize: 13,
              color: colors.border,
              whiteSpace: "nowrap",
              userSelect: "none",
              pointerEvents: "none",
            }}
          >
            {unit}
          </span>
        )}
      </div>
    </div>
  );
};

export const SketchRangeInput = ({
  min,
  max,
  unit,
  minPlaceholder = "Min",
  maxPlaceholder = "Max",
  disabled,
  onMinChange,
  onMaxChange,
  style,
}: SketchRangeInputProps) => {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        width: "100%",
        ...style,
      }}
    >
      <RangeCell
        value={min}
        placeholder={minPlaceholder}
        ariaLabel="Minimum"
        unit={unit}
        disabled={disabled}
        onChange={onMinChange}
      />
      <span
        aria-hidden="true"
        style={{
          fontSize: 16,
          color: colors.border,
          flexShrink: 0,
          userSelect: "none",
        }}
      >
        –
      </span>
      <RangeCell
        value={max}
        placeholder={maxPlaceholder}
        ariaLabel="Maximum"
        unit={unit}
        disabled={disabled}
        onChange={onMaxChange}
      />
    </div>
  );
};
