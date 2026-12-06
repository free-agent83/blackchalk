/**
 * A sketched outline drawn around any content, as a rectangle, a rounded rectangle, a pill or a
 * circle; the primitive for building, by hand, the pieces the catalogue does not have (a browser
 * window, a hero block, a pricing panel, a plan of a room). Display only: the element lays out its
 * children like any other box, so pass layout and padding through `style`.
 * Not for a padded content panel, use SketchCard; nor a fixed-size decorative shape with no
 * children, use SketchShape.
 * Forwards its ref and passes native props through (`docs/contract.md`); drawn through `useSketchBox`.
 * `shape` defaults to "rect"; `radius` sets the corner of "rounded"; `fill` takes a `fills` token.
 */
import {
  forwardRef,
  useMemo,
  type CSSProperties,
  type ElementType,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { fillUnder } from "../_rough/drawnSurface";
import type { Options } from "roughjs/bin/core";
import { colors, roughness, strokes } from "../tokens";

export type SketchOutlineShape = "rect" | "rounded" | "pill" | "circle";

export interface SketchOutlineProps extends HTMLAttributes<HTMLElement> {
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

/* @__PURE__ */
export const SketchOutline = forwardRef<HTMLElement, SketchOutlineProps>(function SketchOutline(
  { shape = "rect", radius = 24, fill, dashed, weight = "surface", tone = "ink", as: Tag = "div", style, children, ...rest },
  ref,
) {
  const { boxRef, svgProps } = useSketchBox<HTMLElement>(
    (rc, { w: bw, h: bh }) => {
      const inset = strokes[weight] + 1;
      const x = inset;
      const y = inset;
      const w = bw - inset * 2;
      const h = bh - inset * 2;
      const line = {
        roughness: roughness.surface,
        stroke: TONES[tone],
        strokeWidth: strokes[weight],
        strokeLineDash: dashed ? [8, 6] : undefined,
        fill: "none",
      };
      // The fill wobbles less than the line, so it stays tucked under it.
      const solid = fill ? fillUnder(fill, roughness.surface) : {};
      const draw = (opts: Options) => {
        if (shape === "circle") return rc.ellipse(bw / 2, bh / 2, w, h, opts);
        if (shape === "rect") return rc.rectangle(x, y, w, h, opts);
        const r = shape === "pill" ? Math.min(w, h) / 2 : radius;
        // preserveVertices: rough.js draws each straight run and arc on its own, and without it
        // their ends drift apart into visible steps at every corner.
        return rc.path(roundedRect(x, y, w, h, r), { ...opts, preserveVertices: true });
      };
      return [fill ? draw(solid) : null, draw(line)];
    },
    [shape, radius, fill, dashed, weight, tone],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);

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
    <Tag ref={setRef} data-shape={shape} {...rest} style={hostStyle}>
      <svg {...svgProps} style={{ ...svgProps.style, zIndex: -1 }} />
      {children}
    </Tag>
  );
});
