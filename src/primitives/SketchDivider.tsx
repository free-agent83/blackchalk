/**
 * A thin hand-drawn horizontal rule that fills its container's width. Forwards its ref and passes
 * native props through (`docs/contract.md`); drawn through `useSketchBox`, seeded. It is a
 * `role="separator"`; pass `decorative` when it only adds rhythm, which hides it from assistive tech.
 * Not for a vertical rule in a row, use SketchVerticalDivider.
 */
import { forwardRef, useMemo, type ComponentPropsWithoutRef } from "react";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { colors, strokes, roughness } from "../tokens";

export interface SketchDividerProps extends ComponentPropsWithoutRef<"div"> {
  /** Accepted for API compatibility; has no effect (rough.js has no elevation). */
  elevation?: number;
  /** Purely visual: hidden from assistive tech instead of announced as a separator. */
  decorative?: boolean;
}

// Vertical room for the rough line's wobble (the line sits at the visual centre
// while the wrapper keeps a 1px layout footprint, like a CSS divider).
const DRAW_H = 8;

/* @__PURE__ */
export const SketchDivider = forwardRef<HTMLDivElement, SketchDividerProps>(function SketchDivider(
  { elevation: _elevation, decorative, style, ...rest },
  ref,
) {
  void _elevation;
  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    (rc, { w }) => [
      rc.line(2, DRAW_H / 2, w - 2, DRAW_H / 2, {
        roughness: roughness.interactive,
        stroke: colors.muted,
        strokeWidth: strokes.surface,
      }),
    ],
    [],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);

  return (
    <div
      ref={setRef}
      {...(decorative
        ? { role: "presentation", "aria-hidden": true as const }
        : { role: "separator", "aria-orientation": "horizontal" as const })}
      {...rest}
      style={{ position: "relative", width: "100%", height: 1, ...style }}
    >
      <svg {...svgProps} height={DRAW_H} style={{ ...svgProps.style, top: -(DRAW_H / 2) }} />
    </div>
  );
});
