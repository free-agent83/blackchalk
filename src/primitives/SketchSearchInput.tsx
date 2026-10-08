/**
 * Text field pre-fitted with a search icon and a "Search…" placeholder.
 * Not for a generic field with no icon, use SketchInput instead.
 * Uncontrolled (typeable) unless both `value` and `onChange` are supplied.
 */
import { useRef, useEffect, useState } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, fills, strokes, roughness, space, typography } from "../tokens";
import { SketchIcon } from "./SketchIcon";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";

interface SketchSearchInputProps {
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  onChange?: (value: string) => void;
  className?: string;
  style?: React.CSSProperties;
}

export const SketchSearchInput = ({ value, placeholder, disabled, onChange, className, style }: SketchSearchInputProps) => {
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
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          padding: `${space[2]} ${space[3]}`,
          gap: space[2],
        }}
      >
        <span aria-hidden="true" style={{ display: "inline-flex" }}>
          <SketchIcon name="search" size={14} />
        </span>
        <input
          value={current}
          placeholder={placeholder ?? "Search…"}
          disabled={disabled}
          type="text"
          onChange={(e) => {
            const v = e.target.value;
            if (!isControlled) setInternal(v);
            onChange?.(v);
          }}
          style={{
            flex: 1,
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
    </div>
  );
};
