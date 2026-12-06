/**
 * A placeholder shape for wireframes and sketches: a circle for an avatar or a dot, a rectangle
 * for an image or a thumbnail, a triangle for a play button or a warning mark. It stands in for
 * a picture that is not drawn yet, at a given size, filled and outlined like every other surface
 * (the `surface` line). Purely illustrative, takes no children.
 * Forwards its ref to the svg and passes native svg props through (`docs/contract.md`); it is hidden from
 * assistive tech unless you give it an `aria-label`, which makes it an image.
 * Not for a semantic glyph, use SketchIcon instead.
 * `shape` is required, one of "circle", "triangle" or "rectangle"; `size` (default 36) sets its bounding dimension.
 */
import { forwardRef, useEffect, useRef, type ComponentPropsWithoutRef } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { mergeRefs, useSketchSeed } from "../_rough/useSketchBox";
import { fillUnder } from "../_rough/drawnSurface";
import { colors, fills, strokes, roughness as roughnessTokens } from "../tokens";

export interface SketchShapeProps
  extends Omit<ComponentPropsWithoutRef<"svg">, "fill" | "stroke" | "strokeWidth" | "width" | "height"> {
  /** Which placeholder: "circle", "triangle" (points down) or "rectangle". */
  shape: "circle" | "triangle" | "rectangle";
  /** Its width in px (and its height, for a circle and a rectangle). Default 36. */
  size?: number;
  fill?: string;
  roughness?: number;
  stroke?: string;
  strokeWidth?: number;
}

/* @__PURE__ */
export const SketchShape = forwardRef<SVGSVGElement, SketchShapeProps>(function SketchShape(
  {
    shape,
    size = 36,
    fill = fills.light,
    roughness = roughnessTokens.surface,
    stroke = colors.fg,
    strokeWidth = strokes.surface,
    ...rest
  },
  ref,
) {
  const svgRef = useRef<SVGSVGElement>(null);
  const seed = useSketchSeed();

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    svg.replaceChildren();
    const rc = sketchSvg(svg, seed);
    // The fill is its own pass, wobbling less than the line, so the line is drawn whole on top
    // of it (a stroke and a fill in one call leaves the line thin where the fill meets it).
    const under = fillUnder(fill, roughness);
    const line = { fill: "none", roughness, stroke, strokeWidth };
    const inset = strokeWidth + 1;
    const h = (size * Math.sqrt(3)) / 2;
    const draw = (opts: typeof line | typeof under) => {
      if (shape === "circle") return rc.circle(size / 2, size / 2, size - inset * 2, opts);
      if (shape === "rectangle") return rc.rectangle(inset, inset, size - inset * 2, size - inset * 2, opts);
      return rc.polygon([[inset, inset], [size - inset, inset], [size / 2, h - inset]], opts);
    };
    svg.appendChild(draw(under));
    svg.appendChild(draw(line));
  }, [shape, size, fill, roughness, stroke, strokeWidth, seed]);

  const height = shape === "triangle" ? (size * Math.sqrt(3)) / 2 : size;
  const named = !!rest["aria-label"] || !!rest["aria-labelledby"];

  return (
    <svg
      ref={mergeRefs(svgRef, ref)}
      width={size}
      height={height}
      data-shape={shape}
      aria-hidden={named ? undefined : true}
      role={named ? "img" : undefined}
      focusable="false"
      {...rest}
    />
  );
});
