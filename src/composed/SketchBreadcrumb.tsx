import { useRef, useEffect, useState, type ReactNode } from "react";
import rough from "roughjs";
import { colors } from "../tokens";

const RoughUnderline = ({ children, color }: { children: ReactNode; color: string }) => {
  const spanRef = useRef<HTMLSpanElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;
    const update = () => setWidth(el.offsetWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || width === 0) return;
    svg.innerHTML = "";
    const rc = rough.svg(svg);
    svg.appendChild(rc.line(0, 1, width, 1, { roughness: 1.3, strokeWidth: 1, stroke: color }));
  }, [width, color]);

  return (
    <span ref={spanRef} style={{ position: "relative", display: "inline-block" }}>
      {children}
      <svg
        ref={svgRef}
        width={width}
        height={4}
        style={{ position: "absolute", bottom: -3, left: 0, pointerEvents: "none", overflow: "visible" }}
      />
    </span>
  );
};

interface SketchBreadcrumbItem {
  label: string;
  onClick?: () => void;
}

interface SketchBreadcrumbProps {
  items: SketchBreadcrumbItem[];
}

export const SketchBreadcrumb = ({ items }: SketchBreadcrumbProps) => {
  return (
    <nav
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 6,
        fontFamily: "inherit",
        fontSize: "0.9rem",
      }}
    >
      {items.map((item, i) => (
        <span key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {i > 0 && (
            <span style={{ color: colors.muted, userSelect: "none" }}>/</span>
          )}
          {item.onClick ? (
            <span
              className="sketch-interactive"
              onClick={item.onClick}
              style={{
                cursor: "pointer",
                color: colors.fg,
                fontWeight: i === items.length - 1 ? 700 : 400,
              }}
            >
              {i < items.length - 1 ? (
                <RoughUnderline color={colors.fg}>{item.label}</RoughUnderline>
              ) : (
                item.label
              )}
            </span>
          ) : (
            <span
              style={{
                color: i === items.length - 1 ? colors.fg : colors.muted,
                fontWeight: i === items.length - 1 ? 700 : 400,
              }}
            >
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
};
