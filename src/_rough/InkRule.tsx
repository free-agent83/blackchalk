/**
 * A drawn rule in full ink, for the edge of a bar (a nav bar's underside, a tab bar's top). The
 * plain SketchDivider is a faint hairline, right between rows and wrong for a bar's own edge.
 * Also the active tab's indicator. Internal: not exported from the package.
 */
import { forwardRef, useMemo, type ComponentPropsWithoutRef } from "react";
import { useSketchBox, mergeRefs } from "./useSketchBox";
import { colors, roughness, strokes } from "../tokens";

// Vertical room for the line's wobble; the wrapper keeps a 1px footprint.
const DRAW_H = 8;

export const InkRule = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<"div"> & { bold?: boolean; vertical?: boolean }
>(function InkRule({ bold, vertical, style, ...rest }, ref) {
  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    (rc, { w, h }) => {
      const opts = { roughness: roughness.line, stroke: colors.fg, strokeWidth: bold ? strokes.interactive : strokes.surface };
      return vertical
        ? rc.line(DRAW_H / 2, 2, DRAW_H / 2, Math.max(2, h - 2), opts)
        : rc.line(2, DRAW_H / 2, Math.max(2, w - 2), DRAW_H / 2, opts);
    },
    [bold, vertical],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);
  return (
    <div
      ref={setRef}
      role="presentation"
      aria-hidden="true"
      {...rest}
      style={{ position: "relative", ...(vertical ? { height: "100%", width: 1 } : { width: "100%", height: 1 }), ...style }}
    >
      <svg
        {...svgProps}
        {...(vertical ? { width: DRAW_H } : { height: DRAW_H })}
        style={{ ...svgProps.style, ...(vertical ? { left: -(DRAW_H / 2) } : { top: -(DRAW_H / 2) }) }}
      />
    </div>
  );
});
