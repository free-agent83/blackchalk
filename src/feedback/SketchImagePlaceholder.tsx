import { useEffect, useRef, useState, type CSSProperties } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, fills, strokes, roughness, typography } from "../tokens";

interface SketchImagePlaceholderProps {
  /** Fixed pixel width for thumbnails. Omit (or pass "100%") for fluid display images that fill their parent. */
  width?: number | string;
  height?: number;
  label?: string;
  className?: string;
  style?: CSSProperties;
}

export const SketchImagePlaceholder = ({
  width,
  height = 150,
  label,
  className,
  style,
}: SketchImagePlaceholderProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [measuredWidth, setMeasuredWidth] = useState(typeof width === "number" ? width : 0);

  // Numeric width = fixed; otherwise (undefined or string) measure the container.
  useEffect(() => {
    if (typeof width === "number") {
      setMeasuredWidth(width);
      return;
    }
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setMeasuredWidth(Math.round(entry.contentRect.width));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || measuredWidth === 0) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const rc = sketchSvg(svg);
    const w = measuredWidth;
    const h = height;

    // Outer frame
    svg.appendChild(
      rc.rectangle(2, 2, w - 4, h - 4, {
        roughness: roughness.loose,
        fill: fills.faint,
        fillStyle: "solid",
        stroke: "none",
      })
    );

    // Sketchy image icon in the centre
    const cx = w / 2;
    const cy = h / 2;
    const iconScale = Math.min(w, h) * 0.15;

    // Sun circle (top-right of centre)
    svg.appendChild(
      rc.circle(cx + iconScale * 0.4, cy - iconScale * 0.5, iconScale * 0.5, {
        stroke: colors.muted,
        strokeWidth: strokes.surface,
        roughness: roughness.interactive,
        fill: "none",
      })
    );

    // Mountain shape
    svg.appendChild(
      rc.linearPath(
        [
          [cx - iconScale, cy + iconScale * 0.6],
          [cx - iconScale * 0.2, cy - iconScale * 0.3],
          [cx + iconScale * 0.15, cy + iconScale * 0.1],
          [cx + iconScale * 0.5, cy - iconScale * 0.1],
          [cx + iconScale, cy + iconScale * 0.6],
        ],
        {
          stroke: colors.muted,
          strokeWidth: strokes.surface,
          roughness: roughness.surface,
        }
      )
    );

    // Optional label below centre
    if (label) {
      const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
      text.setAttribute("x", String(cx));
      text.setAttribute("y", String(cy + iconScale * 1.4));
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("fill", colors.muted);
      text.setAttribute("font-family", "inherit");
      text.style.fontSize = typography.size.sm;
      text.textContent = label;
      svg.appendChild(text);
    }
  }, [measuredWidth, height, label]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        position: "relative",
        // Numeric width = fixed pixel size (thumbnails). String or undefined = fill parent.
        width: typeof width === "number" ? width : (width ?? "100%"),
        height,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        ...style,
      }}
    >
      <svg
        ref={svgRef}
        width={measuredWidth}
        height={height}
        style={{ position: "absolute", inset: 0 }}
      />
    </div>
  );
};
