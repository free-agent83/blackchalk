import { useEffect, useRef, useState } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { layoutSize } from "../_rough/useSketchBox";
import { colors, strokes, roughness as roughnessScale } from "../tokens";

interface SketchFocusHaloProps {
  /**
   * Driven by useKeyboardFocus — shown only on keyboard focus. Omit it entirely
   * to let CSS control visibility instead: the halo carries the
   * `sketch-focus-halo` class (hidden by default), and a `:focus-visible` rule on
   * an ancestor reveals it. Use the CSS mode for native-ish controls (links) where
   * the browser's own keyboard heuristic is the most reliable.
   */
  visible?: boolean;
  /** Outline shape around the focusable element. */
  shape?: "rect" | "circle";
  /** How far the halo overhangs the element on every side, in px. */
  overhang?: number;
  /** Left/right overhang in px when it should differ from `overhang` — e.g. a
   *  text-hugging tab that needs side room but can't grow vertically. */
  overhangX?: number;
  roughness?: number;
}

/**
 * Hand-drawn monochrome keyboard-focus halo — the on-brand replacement for the
 * browser's default focus ring. Renders inside a `position: relative` focusable
 * element and tightly wraps it: it measures the PARENT's border box (an inline
 * <svg> has no reliable intrinsic size of its own, so we never size off the svg)
 * and draws an explicit-size rough rectangle/circle `overhang` px larger on every
 * side. Visibility is instant, matching the rest of the sketch system. The parent
 * must be `position: relative` and must not clip overflow.
 */
export const SketchFocusHalo = ({
  visible,
  shape = "rect",
  overhang = 3,
  overhangX = overhang,
  roughness = roughnessScale.halo,
}: SketchFocusHaloProps) => {
  const svgRef = useRef<SVGSVGElement>(null);
  // Measured size of the parent's border box.
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const svg = svgRef.current;
    const parent = svg?.parentElement;
    if (!parent) return;
    let cancelled = false;
    const measure = () => {
      if (cancelled) return;
      const r = layoutSize(parent);
      setSize({ w: Math.ceil(r.width), h: Math.ceil(r.height) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(parent);
    // Re-measure once the handwriting font settles — the swap reflows text width.
    if (document.fonts?.ready) document.fonts.ready.then(measure);
    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, []);

  // An inset halo (negative overhang) on a box not yet measured would be negative: clamp to 0.
  const w = Math.max(0, size.w + overhangX * 2);
  const h = Math.max(0, size.h + overhang * 2);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || size.w <= 0 || size.h <= 0 || w <= 2 || h <= 2) return;
    svg.replaceChildren();
    const rc = sketchSvg(svg);
    const opts = { roughness, fill: "none", stroke: colors.fg, strokeWidth: strokes.surface };
    if (shape === "circle") {
      svg.appendChild(rc.circle(w / 2, h / 2, Math.min(w, h) - 2, opts));
    } else {
      svg.appendChild(rc.rectangle(1, 1, w - 2, h - 2, opts));
    }
  }, [w, h, size.w, size.h, shape, roughness]);

  return (
    <svg
      ref={svgRef}
      width={w}
      height={h}
      aria-hidden="true"
      focusable="false"
      className="sketch-focus-halo"
      style={{
        position: "absolute",
        top: -overhang,
        left: -overhangX,
        display: "block",
        pointerEvents: "none",
        // JS-driven mode sets opacity inline; CSS mode (visible omitted) leaves it
        // to the .sketch-focus-halo / :focus-visible rules in sketch.css.
        ...(visible === undefined ? {} : { opacity: visible ? 1 : 0 }),
      }}
    />
  );
};
