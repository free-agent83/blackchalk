/**
 * Horizontal trail of crumbs separated by "/"; clickable crumbs are keyboard-operable.
 * Not for a top bar, use SketchNavBar; not for page numbers, use SketchPagination.
 * Takes a required `items` array; the final crumb always renders as plain bold text with no underline, even when it carries an `onClick`.
 */
import { useRef, useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, strokes, roughness, space, typography } from "../tokens";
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
    const rc = sketchSvg(svg);
    svg.appendChild(rc.line(0, 1, width, 1, { roughness: roughness.surface, strokeWidth: strokes.surface, stroke: color }));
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
  // Native :focus-visible drives the halo here (see .sketch-kb-focus in
  // sketch.css) — the browser's own keyboard heuristic is the most reliable cue
  // for a link, and avoids any JS-modality edge cases.
  const onKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick();
    }
  };
  return (
    <span
      className="sketch-interactive sketch-kb-focus"
      role="link"
      tabIndex={0}
      aria-current={isLast ? "page" : undefined}
      onClick={onClick}
      onKeyDown={onKeyDown}
      style={{
        position: "relative",
        display: "inline-block",
        cursor: "pointer",
        color: colors.fg,
        fontWeight: isLast ? 700 : 400,
        outline: "none",
      }}
    >
      <SketchFocusHalo overhang={3} />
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
        gap: space[1.5],
        fontFamily: "inherit",
        fontSize: typography.size.md,
      }}
    >
      {items.map((item, i) => {
        const isLast = i === items.length - 1;
        return (
          <span key={i} style={{ display: "flex", alignItems: "center", gap: space[1.5] }}>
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
