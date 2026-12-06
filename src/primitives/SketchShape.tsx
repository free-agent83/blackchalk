/**
 * Decorative rough.js primitive, circle, triangle or rectangle, at a given size; purely illustrative, takes no children.
 * Forwards its ref to the svg and passes native svg props through (`docs/contract.md`); it is hidden from
 * assistive tech unless you give it an `aria-label`, which makes it an image.
 * Not for a semantic glyph, use SketchIcon instead.
 * `shape` is required, one of "circle", "triangle" or "rectangle"; `size` (default 36) sets its bounding dimension.
 */
import { forwardRef, useEffect, useRef, type ComponentPropsWithoutRef } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { mergeRefs, useSketchSeed } from "../_rough/useSketchBox";
import { colors, fills, strokes, roughness as roughnessTokens } from "../tokens";

export interface SketchShapeProps
  extends Omit<ComponentPropsWithoutRef<"svg">, "fill" | "stroke" | "strokeWidth" | "width" | "height"> {
  shape: "circle" | "triangle" | "rectangle";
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
    roughness = roughnessTokens.interactive,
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
    const opts = { fill, fillStyle: "solid" as const, roughness, stroke, strokeWidth };
    if (shape === "circle") {
      svg.appendChild(rc.circle(size / 2, size / 2, size - 2, opts));
    } else if (shape === "rectangle") {
      svg.appendChild(rc.rectangle(1, 1, size - 2, size - 2, opts));
    } else {
      const h = (size * Math.sqrt(3)) / 2;
      svg.appendChild(rc.polygon([[0, 0], [size, 0], [size / 2, h]], opts));
    }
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
