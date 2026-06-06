import { useEffect, useRef, useState } from "react";
import rough from "roughjs";
import { colors, fills, strokes } from "../tokens";

interface SketchRatingProps {
  rating?: number;
  size?: number;
  /** Called when a star is clicked (interactive mode). */
  onChange?: (rating: number) => void;
  /** Display-only — stars are not clickable. */
  readOnly?: boolean;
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

export const SketchRating = ({ rating = 0, size = 20, onChange, readOnly }: SketchRatingProps) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const interactive = !readOnly;
  // Interactive ratings track clicks internally (seeded from `rating`) so they
  // respond in a static sketch; display-only ratings just render the prop.
  const [internal, setInternal] = useState(rating);
  useEffect(() => {
    setInternal(rating);
  }, [rating]);
  const shown = interactive ? internal : rating;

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
      const isFilled = i < Math.floor(shown);
      const isPartial = !isFilled && i < shown;

      svg.appendChild(
        rc.polygon(pts, {
          stroke: colors.fg,
          strokeWidth: strokes.interactive,
          roughness: 1.2,
          fill: isFilled ? fills.strong : isPartial ? fills.mid : "none",
          fillStyle: "solid",
        }),
      );
    }
  }, [shown, size, gap, totalWidth]);

  const pick = (clientX: number, el: SVGSVGElement) => {
    const rect = el.getBoundingClientRect();
    const star = Math.min(5, Math.max(1, Math.ceil(((clientX - rect.left) / rect.width) * 5)));
    setInternal(star);
    onChange?.(star);
  };

  return (
    <svg
      ref={svgRef}
      width={totalWidth}
      height={size + 4}
      role={interactive ? "slider" : "img"}
      aria-label={`Rating: ${shown} of 5`}
      className={interactive ? "sketch-interactive" : undefined}
      onClick={interactive ? (e) => pick(e.clientX, e.currentTarget) : undefined}
      style={{
        display: "inline-block",
        verticalAlign: "middle",
        cursor: interactive ? "pointer" : "default",
      }}
    />
  );
};
