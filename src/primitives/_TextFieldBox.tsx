/**
 * The drawn box behind a text field (SketchInput, SketchTextarea, SketchSearchInput): a measured,
 * seeded rough.js rectangle, the keyboard focus halo, and the `invalid` look (a heavier, dashed
 * line, so it reads without colour). Internal: not exported from the barrel.
 */
import type { CSSProperties, ReactNode } from "react";
import { useSketchBox } from "../_rough/useSketchBox";
import { drawnRect } from "../_rough/drawnSurface";
import { colors, control, fills, strokes, roughness, type SketchControlSize } from "../tokens";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";

export const INVALID_DASH = [7, 5];
export const INVALID_STROKE = strokes.interactive + 0.75;

export interface TextFieldBoxProps {
  size: SketchControlSize;
  invalid?: boolean;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

export function TextFieldBox({ size, invalid, disabled, className, style, children }: TextFieldBoxProps) {
  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    (rc, { w, h }) =>
      // Fill and line from one shape, so the wash never pokes past the line. A disabled field
      // keeps its ink line; the box's own opacity quietens it.
      drawnRect(rc, w, h, {
        fill: fills.ghost,
        line: {
          roughness: roughness.interactive,
          stroke: colors.fg,
          strokeWidth: invalid ? INVALID_STROKE : strokes.interactive,
          ...(invalid ? { strokeLineDash: INVALID_DASH } : {}),
        },
      }),
    [disabled, invalid],
  );
  return (
    <div
      ref={boxRef}
      data-size={size}
      data-invalid={invalid ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      className={`sketch-field sketch-kb-focus${className ? ` ${className}` : ""}`}
      style={{
        position: "relative",
        width: "100%",
        ...(disabled ? { opacity: 0.6, cursor: "not-allowed" } : {}),
        ...style,
      }}
    >
      <svg {...svgProps} />
      {!disabled && <SketchFocusHalo overhang={4} />}
      {children}
    </div>
  );
}

/** The style a native field element gets inside the box: transparent, sized from the control tokens. */
export function fieldElementStyle(size: SketchControlSize, disabled?: boolean): CSSProperties {
  const sizing = control[size];
  return {
    position: "relative",
    display: "block",
    width: "100%",
    boxSizing: "border-box",
    padding: `${sizing.paddingY} ${sizing.paddingX}`,
    fontFamily: "inherit",
    fontSize: sizing.text,
    color: colors.fg,
    background: "transparent",
    border: "none",
    outline: "none",
    caretColor: colors.fg,
    cursor: disabled ? "not-allowed" : "text",
  };
}
