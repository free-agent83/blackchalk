/**
 * A quiet drawn rule for the seams inside a floating panel (a menu's separator, a command
 * palette's section break). One stroke that drifts a little as it runs, so it reads as a pen
 * line and not a straight edge, in the muted ink. For a full-ink rule on a bar's edge use the
 * internal InkRule; for a rule between page rows, SketchDivider. Internal.
 */
import { forwardRef, useMemo, type ComponentPropsWithoutRef } from "react";
import { mergeRefs, useSketchBox } from "../_rough/useSketchBox";
import { colors, roughness, strokes } from "../tokens";

// Vertical room for the drift; the wrapper keeps a 1px footprint.
const DRAW_H = 8;
// Roughly how far apart the line's control points sit, in px.
const STEP = 36;

export const DrawnRule = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<"div">>(function DrawnRule({ style, ...rest }, ref) {
  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    (rc, { w }) => {
      const stops = Math.max(2, Math.round(w / STEP));
      // A fixed little drift (not random), so the rule holds still and every rule looks drawn.
      const points = Array.from({ length: stops + 1 }, (_, i) => {
        const drift = i === 0 || i === stops ? 0 : Math.sin(i * 2.3) * 1.1;
        return [2 + ((w - 4) * i) / stops, DRAW_H / 2 + drift] as [number, number];
      });
      return rc.curve(points, { roughness: roughness.line, stroke: colors.muted, strokeWidth: strokes.surface });
    },
    [],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);
  return (
    <div ref={setRef} {...rest} style={{ position: "relative", width: "100%", height: 1, ...style }}>
      <svg {...svgProps} height={DRAW_H} style={{ ...svgProps.style, top: -(DRAW_H / 2) }} />
    </div>
  );
});
