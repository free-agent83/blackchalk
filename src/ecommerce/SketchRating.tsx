import { useEffect, useRef } from "react";
import rough from "roughjs";
import { colors, fills, strokes } from "../tokens";

interface SketchRatingProps {
  rating: number;
  size?: number;
}

function starPoints(cx: number, cy: number, outerR: number, innerR: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push([cx + r * Math.cos(angle), cy + r * Math.sin(angle)]);
  }
  return pts;
}

export const SketchRating = ({ rating, size = 20 }: SketchRatingProps) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const gap = 4;
  const totalWidth = size * 5 + gap * 4;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const rc = rough.svg(svg);
    const outerR = size / 2;
    const innerR = outerR * 0.4;
    const cy = size / 2 + 2;

    for (let i = 0; i < 5; i++) {
      const cx = outerR + i * (size + gap);
      const pts = starPoints(cx, cy, outerR, innerR);
      const isFilled = i < Math.floor(rating);
      const isPartial = !isFilled && i < rating;

      const star = rc.polygon(pts, {
        stroke: colors.fg,
        strokeWidth: strokes.interactive,
        roughness: 1.2,
        fill: isFilled ? fills.strong : isPartial ? fills.mid : "none",
        fillStyle: "solid",
      });
      svg.appendChild(star);
    }
  }, [rating, size]);

  return (
    <svg
      ref={svgRef}
      width={totalWidth}
      height={size + 4}
      style={{ display: "inline-block", verticalAlign: "middle" }}
    />
  );
};
