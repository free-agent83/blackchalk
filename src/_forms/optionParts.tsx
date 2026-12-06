/**
 * The drawn pieces a list of options shares (SketchSelect, SketchCombobox): the wash behind the
 * active row, the check mark, the row layout and the field box a trigger draws. They match the
 * rows of SketchDropdownMenu so every floating list in the system reads the same. Internal.
 */
import type { CSSProperties, ReactNode } from "react";
import { useSketchBox } from "../_rough/useSketchBox";
import { drawnRect } from "../_rough/drawnSurface";
import { colors, control, fills, roughness, space, strokes, type SketchControlSize } from "../tokens";
import { INVALID_DASH, INVALID_STROKE } from "../primitives/_TextFieldBox";

/** The same rectangle `TextFieldBox` draws, for a field whose box is a button (a select trigger). */
export function useFieldBox<T extends Element>(invalid?: boolean, disabled?: boolean) {
  return useSketchBox<T>(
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
    [invalid, disabled],
  );
}

/** A drawn wash for the row that is active (hovered, arrowed to, or focused). */
export function useActiveWash<T extends Element>(active: boolean) {
  return useSketchBox<T>(
    (rc, { w, h }) =>
      active &&
      rc.rectangle(1, 1, w - 2, h - 2, {
        roughness: roughness.wash,
        fill: fills.ghost,
        fillStyle: "solid",
        stroke: "none",
      }),
    [active],
  );
}

export const MARK_SLOT = 18;

/** A hand-drawn check. */
export function CheckMark() {
  const { boxRef, svgProps } = useSketchBox<HTMLSpanElement>(
    (rc, { w, h }) =>
      rc.linearPath(
        [
          [w * 0.2, h * 0.55],
          [w * 0.42, h * 0.78],
          [w * 0.82, h * 0.22],
        ],
        { roughness: roughness.interactive, stroke: colors.fg, strokeWidth: strokes.interactive },
      ),
    [],
  );
  return (
    <span ref={boxRef} aria-hidden="true" style={{ position: "relative", display: "block", width: MARK_SLOT, height: MARK_SLOT }}>
      <svg {...svgProps} />
    </span>
  );
}

/** Reserves the check's room so labels line up whether or not a row is chosen. */
export const MarkSlot = ({ children }: { children?: ReactNode }) => (
  <span style={{ position: "relative", display: "inline-flex", width: MARK_SLOT, height: MARK_SLOT, flexShrink: 0 }}>
    {children}
  </span>
);

export const optionRowStyle = (size: SketchControlSize, disabled?: boolean): CSSProperties => ({
  position: "relative",
  display: "flex",
  alignItems: "center",
  gap: space[2],
  padding: `${space[1.5]} ${space[2.5]}`,
  cursor: disabled ? "default" : "pointer",
  outline: "none",
  userSelect: "none",
  fontFamily: "inherit",
  fontSize: control[size].text,
  color: colors.fg,
  opacity: disabled ? 0.6 : 1,
});

export const optionLabelStyle: CSSProperties = {
  position: "relative",
  display: "flex",
  alignItems: "center",
  gap: space[2],
  flex: 1,
  minWidth: 0,
};
