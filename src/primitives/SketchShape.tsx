/**
 * Decorative rough.js primitive, circle, triangle or rectangle, at a given size; purely illustrative, takes no children.
 * Not for a semantic glyph, use SketchIcon instead.
 * `shape` is required, one of "circle", "triangle" or "rectangle"; `size` (default 36) sets its bounding dimension.
 */
import { useEffect, useRef } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, fills, strokes, roughness as roughnessTokens } from "../tokens";

interface SketchShapeProps {
  shape: "circle" | "triangle" | "rectangle";
  size?: number;
  fill?: string;
  roughness?: number;
  stroke?: string;
  strokeWidth?: number;
}

export const SketchShape = ({
  shape,
  size = 36,
  fill = fills.light,
  roughness = roughnessTokens.interactive,
  stroke = colors.fg,
  strokeWidth = strokes.surface,
}: SketchShapeProps) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const rc = sketchSvg(svg);
    const opts = { fill, fillStyle: "solid" as const, roughness, stroke, strokeWidth };
    let node: SVGGElement;

    if (shape === "circle") {
      node = rc.circle(size / 2, size / 2, size - 2, opts);
    } else if (shape === "rectangle") {
      node = rc.rectangle(1, 1, size - 2, size - 2, opts);
    } else {
      const h = (size * Math.sqrt(3)) / 2;
      const points: [number, number][] = [[0, 0], [size, 0], [size / 2, h]];
      node = rc.polygon(points, opts);
    }

    svg.appendChild(node);
  }, [shape, size, fill, roughness, stroke, strokeWidth]);

  const height = shape === "triangle" ? (size * Math.sqrt(3)) / 2 : size;

  return <svg ref={svgRef} width={size} height={height} />;
};
