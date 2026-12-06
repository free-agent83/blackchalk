/**
 * A thin hand-drawn vertical rule, stretched to fill a flex row. Forwards its ref and passes native
 * props through (`docs/contract.md`); drawn through `useSketchBox`, seeded. A `role="separator"`
 * unless `decorative`, which hides it from assistive tech.
 * Not for horizontal layouts, use SketchDivider instead.
 */
import { forwardRef, useMemo, type ComponentPropsWithoutRef } from "react";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { colors, strokes, roughness, space } from "../tokens";

export interface SketchVerticalDividerProps extends ComponentPropsWithoutRef<"div"> {
  /** Purely visual: hidden from assistive tech instead of announced as a separator. */
  decorative?: boolean;
}

// Horizontal room for the rough line's wobble; the line sits at the centre.
const DRAW_W = 8;

/* @__PURE__ */
export const SketchVerticalDivider = forwardRef<HTMLDivElement, SketchVerticalDividerProps>(
  function SketchVerticalDivider({ decorative, style, ...rest }, ref) {
    const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
      (rc, { h }) => [
        rc.line(DRAW_W / 2, 2, DRAW_W / 2, h - 2, {
          roughness: roughness.line,
          stroke: colors.border,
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
          : { role: "separator", "aria-orientation": "vertical" as const })}
        {...rest}
        style={{
          alignSelf: "stretch",
          flexShrink: 0,
          width: DRAW_W,
          margin: `0 ${space[1]}`,
          position: "relative",
          ...style,
        }}
      >
        <svg {...svgProps} width={DRAW_W} />
      </div>
    );
  },
);
