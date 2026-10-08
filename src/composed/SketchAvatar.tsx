/**
 * Circular initials placeholder for identity, with a rough.js circle border.
 * Not for status or tags, use SketchBadge instead.
 * Renders up to two letters from the required `initials` prop, upper-cased; `size` controls the circle diameter.
 */
import { useEffect, useRef } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, fills, strokes, roughness } from "../tokens";

interface SketchAvatarProps {
  initials: string;
  size?: number;
}

export const SketchAvatar = ({ initials, size = 40 }: SketchAvatarProps) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    // Clear previous drawings
    const existing = svg.querySelectorAll("g");
    existing.forEach((g) => g.remove());

    const rc = sketchSvg(svg);
    const circle = rc.circle(size / 2, size / 2, size - 4, {
      stroke: colors.border,
      strokeWidth: strokes.surface,
      fill: fills.faint,
      fillStyle: "solid",
      roughness: roughness.interactive,
    });
    svg.insertBefore(circle, svg.firstChild);
  }, [size]);

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      style={{ display: "inline-block", verticalAlign: "middle" }}
    >
      <text
        x="50%"
        y="50%"
        dominantBaseline="central"
        textAnchor="middle"
        style={{
          fontSize: size * 0.38,
          fontFamily: "inherit",
          fontWeight: 700,
          fill: colors.fg,
          userSelect: "none",
        }}
      >
        {initials.slice(0, 2).toUpperCase()}
      </text>
    </svg>
  );
};
