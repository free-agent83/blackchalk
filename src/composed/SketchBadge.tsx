/**
 * Small inline label with a rough.js outline or fill, for tags, status or metadata.
 * Not for identity, use SketchAvatar; not for stock status specifically, use SketchInventoryBadge.
 * `variant` ("default" or "muted") sets the fill and text colour; renders whatever `children` is passed.
 */
import { useRef, useEffect, useState, type ReactNode } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, fills, strokes, roughness, space, typography } from "../tokens";

interface SketchBadgeProps {
  children: ReactNode;
  variant?: "default" | "muted";
}

export const SketchBadge = ({ children, variant = "default" }: SketchBadgeProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  const fill = variant === "muted" ? fills.faint : fills.ghost;
  const textColor = variant === "muted" ? colors.muted : colors.fg;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      // Use borderBoxSize (includes padding) so the SVG covers the full visible badge area,
      // not just the content box which excludes the container's padding.
      const bbs = entry.borderBoxSize?.[0];
      setSize({
        w: Math.round(bbs ? bbs.inlineSize : entry.contentRect.width),
        h: Math.round(bbs ? bbs.blockSize  : entry.contentRect.height),
      });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || size.w === 0 || size.h === 0) return;
    svg.innerHTML = "";
    const rc = sketchSvg(svg);
    svg.appendChild(
      rc.rectangle(1, 1, size.w - 2, size.h - 2, {
        roughness: roughness.surface,
        fill,
        fillStyle: "solid",
        stroke: colors.border,
        strokeWidth: strokes.surface,
      })
    );
  }, [size.w, size.h, fill]);

  return (
    <div
      ref={containerRef}
      style={{ position: "relative", display: "inline-flex", alignItems: "center", padding: `${space[0.5]} ${space[2]}` }}
    >
      <svg
        ref={svgRef}
        width={size.w}
        height={size.h}
        style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
      />
      <span
        style={{
          position: "relative",
          fontSize: typography.size.sm,
          fontFamily: "inherit",
          color: textColor,
          whiteSpace: "nowrap",
        }}
      >
        {children}
      </span>
    </div>
  );
};
