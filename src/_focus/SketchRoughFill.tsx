import { useEffect, useRef, useState } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { fills, roughness as roughnessScale } from "../tokens";

interface SketchRoughFillProps {
  /** When true, a rough.js solid fill is drawn behind the parent's content. */
  active: boolean;
  /** Fill token (default fills.ghost — the highlighted-row level). */
  fill?: string;
  roughness?: number;
}

/**
 * Hand-drawn solid fill that sits behind a `position: relative` parent's content
 * — the on-brand replacement for a CSS rectangular `background`. The design
 * system forbids perfectly-rectangular fills, so highlighted rows (active
 * combobox/select options, etc.) use this rough-edged rectangle instead. Self-
 * measures the parent's border box; place content above it with a higher z-index.
 */
export const SketchRoughFill = ({ active, fill = fills.ghost, roughness = roughnessScale.wash }: SketchRoughFillProps) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const svg = svgRef.current;
    const parent = svg?.parentElement;
    if (!parent) return;
    let cancelled = false;
    const measure = () => {
      if (cancelled) return;
      const r = parent.getBoundingClientRect();
      setSize({ w: Math.ceil(r.width), h: Math.ceil(r.height) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(parent);
    if (document.fonts?.ready) document.fonts.ready.then(measure);
    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || size.w <= 0 || size.h <= 0) return;
    svg.replaceChildren();
    if (!active) return;
    const rc = sketchSvg(svg);
    svg.appendChild(
      rc.rectangle(1, 1, size.w - 2, size.h - 2, { roughness, fill, fillStyle: "solid", stroke: "none" }),
    );
  }, [size.w, size.h, active, fill, roughness]);

  return (
    <svg
      ref={svgRef}
      width={size.w}
      height={size.h}
      aria-hidden="true"
      focusable="false"
      style={{ position: "absolute", top: 0, left: 0, display: "block", pointerEvents: "none" }}
    />
  );
};
