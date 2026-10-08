import { useRef, useEffect, useState, type InputHTMLAttributes } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, fills, strokes, roughness, space, typography } from "../tokens";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";

interface SketchInputProps {
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  type?: string;
  onChange?: (value: string) => void;
  className?: string;
  style?: React.CSSProperties;
  /** Accessible name for the input when there's no visible label. Falls back to
   *  the placeholder so a static sketch (placeholder-only) is named for free. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** Escape hatch for native input attributes (onKeyDown, role, aria-*, etc.) —
   *  used by composers like SketchCombobox to add keyboard + ARIA wiring. */
  inputProps?: InputHTMLAttributes<HTMLInputElement>;
}

export const SketchInput = ({ value, placeholder, disabled, type, onChange, className, style, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby, inputProps }: SketchInputProps) => {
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
    const rc = sketchSvg(svg);
    svg.appendChild(
      rc.rectangle(2, 2, size.w - 4, size.h - 4, {
        roughness: roughness.interactive,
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
      className={`sketch-field sketch-kb-focus${className ? ` ${className}` : ""}`}
      style={{
        position: "relative",
        width: "100%",
        ...(disabled ? { opacity: 0.5, cursor: "not-allowed" } : {}),
        ...style,
      }}
    >
      <svg
        ref={svgRef}
        width={size.w}
        height={size.h}
        style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
      />
      {!disabled && <SketchFocusHalo overhang={4} />}
      <input
        aria-label={ariaLabel ?? (ariaLabelledby ? undefined : placeholder)}
        aria-labelledby={ariaLabelledby}
        {...inputProps}
        value={current}
        placeholder={placeholder}
        disabled={disabled}
        type={type}
        onChange={(e) => {
          const v = e.target.value;
          if (!isControlled) setInternal(v);
          onChange?.(v);
        }}
        style={{
          position: "relative",
          display: "block",
          width: "100%",
          boxSizing: "border-box",
          padding: `${space[2]} ${space[3]}`,
          fontFamily: "inherit",
          fontSize: typography.size.sm,
          color: colors.fg,
          background: "transparent",
          border: "none",
          outline: "none",
          caretColor: colors.fg,
          cursor: disabled ? "not-allowed" : "text",
        }}
      />
    </div>
  );
};
