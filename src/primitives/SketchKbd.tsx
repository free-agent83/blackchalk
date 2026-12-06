/**
 * A keyboard key cap, for showing a shortcut: `<SketchKbd>⌘K</SketchKbd>`. A real `<kbd>` with a
 * small drawn box and a heavier lower edge. Display only: it handles no key and takes no focus.
 * For a chord, put one cap per key side by side, or write them in one cap.
 * Not for a clickable control (SketchButton) or a status label (SketchBadge).
 */
import { forwardRef, useMemo, type ComponentPropsWithoutRef } from "react";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { colors, control, roughness, space, strokes, typography, type SketchControlSize } from "../tokens";

export type SketchKbdSize = SketchControlSize;

export interface SketchKbdProps extends ComponentPropsWithoutRef<"kbd"> {
  /** Default "md". Compact density steps every size down. */
  size?: SketchKbdSize;
}

/* @__PURE__ */
export const SketchKbd = forwardRef<HTMLElement, SketchKbdProps>(function SketchKbd(
  { size = "md", style, children, ...rest },
  ref,
) {
  const { boxRef, svgProps } = useSketchBox<HTMLElement>(
    (rc, { w, h }) => [
      rc.rectangle(1, 1, w - 2, h - 3, {
        roughness: roughness.surface,
        stroke: colors.fg,
        strokeWidth: strokes.surface,
      }),
      rc.line(2, h - 1, w - 2, h - 1, {
        roughness: roughness.fine,
        stroke: colors.fg,
        strokeWidth: strokes.interactive,
      }),
    ],
    [],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);

  return (
    <kbd
      {...rest}
      ref={setRef}
      data-size={size}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: "1.6em",
        boxSizing: "border-box",
        padding: `${space[0.5]} ${space[1.5]}`,
        fontFamily: "inherit",
        fontSize: control[size].text,
        lineHeight: typography.leading.snug,
        color: colors.fg,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      <svg {...svgProps} />
      <span style={{ position: "relative" }}>{children}</span>
    </kbd>
  );
});
