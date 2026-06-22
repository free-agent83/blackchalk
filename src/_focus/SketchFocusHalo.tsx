import { useEffect, useRef, useState } from "react";
import rough from "roughjs";
import { colors, strokes } from "../tokens";

interface SketchFocusHaloProps {
  /** Driven by useKeyboardFocus — shown only on keyboard focus. */
  visible: boolean;
  /** Outline shape around the focusable element. */
  shape?: "rect" | "circle";
  /** How far the halo overhangs the element on every side, in px. */
  overhang?: number;
  roughness?: number;
}

/**
 * Hand-drawn monochrome keyboard-focus halo — the on-brand replacement for the
 * browser's default focus ring. Absolutely positioned to overhang its
 * `position: relative` parent; self-measures and redraws on resize so it fits
 * any control width. Visibility is instant (no transition), matching the rest of
 * the sketch system. Mark the parent `position: relative` and ensure it does not
 * clip overflow.
 */
export const SketchFocusHalo = ({
  visible,
  shape = "rect",
  overhang = 4,
  roughness = 1.8,
}: SketchFocusHaloProps) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: Math.round(width), h: Math.round(height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || size.w <= 0 || size.h <= 0) return;
    svg.replaceChildren();
    const rc = rough.svg(svg);
    const opts = { roughness, fill: "none", stroke: colors.fg, strokeWidth: strokes.surface };
    if (shape === "circle") {
      svg.appendChild(rc.circle(size.w / 2, size.h / 2, Math.min(size.w, size.h) - 2, opts));
    } else {
      svg.appendChild(rc.rectangle(1, 1, size.w - 2, size.h - 2, opts));
    }
  }, [size.w, size.h, shape, roughness]);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      focusable="false"
      style={{
        position: "absolute",
        inset: -overhang,
        display: "block",
        pointerEvents: "none",
        opacity: visible ? 1 : 0,
      }}
    />
  );
};
