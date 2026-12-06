/**
 * The drawn upright line that sets an attached button apart inside a field box (the steppers of
 * SketchNumberInput, SketchInputGroupButton). Sits on one edge of its `position: relative`
 * parent and follows its height. Internal.
 */
import { useSketchBox } from "../_rough/useSketchBox";
import { colors, roughness, strokes } from "../tokens";

export function BoxDivider({ edge }: { edge: "left" | "right" }) {
  const { boxRef, svgProps } = useSketchBox<HTMLSpanElement>(
    (rc, { h }) =>
      rc.curve(
        [
          [1, 5],
          [1.35, h * 0.5],
          [0.9, h - 5],
        ],
        { roughness: roughness.line, stroke: colors.fg, strokeWidth: strokes.surface },
      ),
    [],
  );
  return (
    <span
      ref={boxRef}
      aria-hidden="true"
      style={{ position: "absolute", top: 0, bottom: 0, [edge]: 0, width: 2, pointerEvents: "none" }}
    >
      <svg {...svgProps} />
    </span>
  );
}
