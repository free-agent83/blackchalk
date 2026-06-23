import { useRef, useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import rough from "roughjs";
import { colors } from "../tokens";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";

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

const CrumbLink = ({ label, isLast, onClick }: { label: string; isLast: boolean; onClick: () => void }) => {
  const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();
  const onKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
    revealFocus();
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick();
    }
  };
  return (
    <span
      className="sketch-interactive"
      role="link"
      tabIndex={0}
      aria-current={isLast ? "page" : undefined}
      onClick={onClick}
      onKeyDown={onKeyDown}
      {...focusBind}
      style={{
        position: "relative",
        display: "inline-block",
        cursor: "pointer",
        color: colors.fg,
        fontWeight: isLast ? 700 : 400,
        outline: "none",
      }}
    >
      <SketchFocusHalo visible={keyboardFocus} overhang={3} />
      {isLast ? label : <RoughUnderline color={colors.fg}>{label}</RoughUnderline>}
    </span>
  );
};

export const SketchBreadcrumb = ({ items }: SketchBreadcrumbProps) => {
  return (
    <nav
      aria-label="Breadcrumb"
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 6,
        fontFamily: "inherit",
        fontSize: "0.9rem",
      }}
    >
      {items.map((item, i) => {
        const isLast = i === items.length - 1;
        return (
          <span key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {i > 0 && (
              <span aria-hidden="true" style={{ color: colors.muted, userSelect: "none" }}>
                /
              </span>
            )}
            {item.onClick ? (
              <CrumbLink label={item.label} isLast={isLast} onClick={item.onClick} />
            ) : (
              <span
                aria-current={isLast ? "page" : undefined}
                style={{
                  color: isLast ? colors.fg : colors.muted,
                  fontWeight: isLast ? 700 : 400,
                }}
              >
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
};
