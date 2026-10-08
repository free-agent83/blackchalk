/**
 * A sketched outline drawn around any content, as a rectangle, a rounded rectangle, a pill or a
 * circle; the primitive for building, by hand, the pieces the catalogue does not have (a browser
 * window, a hero block, a pricing panel, a plan of a room). Display only: the element lays out its
 * children like any other box, so pass layout and padding through `style`.
 * Not for a padded content panel, use SketchCard; nor a fixed-size decorative shape with no
 * children, use SketchShape.
 * `shape` defaults to "rect"; `radius` sets the corner of "rounded"; `fill` takes a `fills` token.
 */
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, roughness, strokes } from "../tokens";

export type SketchOutlineShape = "rect" | "rounded" | "pill" | "circle";

interface SketchOutlineProps extends HTMLAttributes<HTMLElement> {
  /** The outline's shape. Default "rect". */
  shape?: SketchOutlineShape;
  /** Corner radius in px for `shape="rounded"`. Default 24; clamped to half the shorter side. */
  radius?: number;
  /** A solid fill behind the content, from `fills` (e.g. `fills.ghost`). */
  fill?: string;
  /** Draw the line dashed, for something provisional or optional. */
  dashed?: boolean;
  /** Line weight, from `strokes`. Default "surface". */
  weight?: keyof typeof strokes;
  /** Line colour: full ink, muted, or the faint border tone. Default "ink". */
  tone?: "ink" | "muted" | "faint";
  /** The element to render. Default "div". */
  as?: ElementType;
  children?: ReactNode;
}

const TONES = { ink: colors.fg, muted: colors.muted, faint: colors.border } as const;

/** A closed rounded-rectangle path, corners clamped so they never overlap. */
function roundedRect(x: number, y: number, w: number, h: number, r: number) {
  const k = Math.max(0, Math.min(r, w / 2, h / 2));
  return [
    `M ${x + k} ${y}`,
    `H ${x + w - k}`,
    `A ${k} ${k} 0 0 1 ${x + w} ${y + k}`,
    `V ${y + h - k}`,
    `A ${k} ${k} 0 0 1 ${x + w - k} ${y + h}`,
    `H ${x + k}`,
    `A ${k} ${k} 0 0 1 ${x} ${y + h - k}`,
    `V ${y + k}`,
    `A ${k} ${k} 0 0 1 ${x + k} ${y}`,
    "Z",
  ].join(" ");
}

export const SketchOutline = ({
  shape = "rect",
  radius = 24,
  fill,
  dashed,
  weight = "surface",
  tone = "ink",
  as: Tag = "div",
  style,
  children,
  ...rest
}: SketchOutlineProps) => {
  const ref = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // The border box, so padding passed through `style` sits inside the line.
    const ro = new ResizeObserver(() => {
      setSize({ w: Math.round(el.offsetWidth), h: Math.round(el.offsetHeight) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || size.w === 0 || size.h === 0) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const rc = sketchSvg(svg);
    const inset = strokes[weight] + 1;
    const x = inset;
    const y = inset;
    const w = size.w - inset * 2;
    const h = size.h - inset * 2;
    const line = {
      roughness: roughness.surface,
      stroke: TONES[tone],
      strokeWidth: strokes[weight],
      strokeLineDash: dashed ? [8, 6] : undefined,
      fill: "none",
    };
    const solid = { roughness: roughness.surface, fill, fillStyle: "solid" as const, stroke: "none", strokeWidth: 0 };
    const draw = (opts: typeof line | typeof solid) => {
      if (shape === "circle") return rc.ellipse(size.w / 2, size.h / 2, w, h, opts);
      if (shape === "rect") return rc.rectangle(x, y, w, h, opts);
      const r = shape === "pill" ? Math.min(w, h) / 2 : radius;
      return rc.path(roundedRect(x, y, w, h, r), opts);
    };
    if (fill) svg.appendChild(draw(solid));
    svg.appendChild(draw(line));
  }, [size.w, size.h, shape, radius, fill, dashed, weight, tone]);

  const hostStyle: CSSProperties = {
    position: "relative",
    // Its own stacking context, so the drawing sits behind the children (z-index -1)
    // without escaping behind the page, and the children need no wrapper of their own.
    isolation: "isolate",
    boxSizing: "border-box",
    maxWidth: "100%",
    ...style,
  };

  return (
    <Tag ref={ref} {...rest} style={hostStyle}>
      <svg
        ref={svgRef}
        aria-hidden="true"
        focusable="false"
        width={size.w || 0}
        height={size.h || 0}
        style={{ position: "absolute", top: 0, left: 0, zIndex: -1, pointerEvents: "none", overflow: "visible" }}
      />
      {children}
    </Tag>
  );
};
