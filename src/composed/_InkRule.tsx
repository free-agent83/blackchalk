/**
 * A drawn rule in full ink, for the edge of a bar (a nav bar's underside, a tab bar's top). The
 * plain SketchDivider is a faint hairline, right between rows and wrong for a bar's own edge.
 * Internal: not exported from the package.
 */
import { forwardRef, useMemo, type ComponentPropsWithoutRef } from "react";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { colors, roughness, strokes } from "../tokens";

// Vertical room for the line's wobble; the wrapper keeps a 1px footprint.
const DRAW_H = 8;

export const InkRule = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<"div"> & { bold?: boolean }>(function InkRule(
  { bold, style, ...rest },
  ref,
) {
  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    (rc, { w }) =>
      rc.line(2, DRAW_H / 2, Math.max(2, w - 2), DRAW_H / 2, {
        roughness: roughness.line,
        stroke: colors.fg,
        strokeWidth: bold ? strokes.interactive : strokes.surface,
      }),
    [bold],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);
  return (
    <div ref={setRef} role="presentation" aria-hidden="true" {...rest} style={{ position: "relative", width: "100%", height: 1, ...style }}>
      <svg {...svgProps} height={DRAW_H} style={{ ...svgProps.style, top: -(DRAW_H / 2) }} />
    </div>
  );
});
