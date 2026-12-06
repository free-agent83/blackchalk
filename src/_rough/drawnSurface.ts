/**
 * A drawn surface: a solid fill and its outline, drawn from the same shape, so nothing
 * straight shows past the line. This is the replacement for a CSS `background` on anything
 * with a drawn edge (panels, popovers, pickers, a filled card): a CSS background is a perfect
 * rectangle, and its corners and edges poke out past the wobbly outline.
 *
 * The fill wobbles less than the line, so its edge stays tucked under the stroke instead of
 * spilling past it. `check:drawn` keeps CSS backgrounds out of components.
 *
 *   useSketchBox((rc, { w, h }) => drawnRect(rc, w, h, {
 *     fill: colors.bg,
 *     line: { stroke: colors.fg, strokeWidth: strokes.surface, roughness: roughness.surface },
 *   }), []);
 */
import type { RoughSVG } from "roughjs/bin/svg";
import type { Options } from "roughjs/bin/core";

/** How much of the line's wobble the fill keeps. Low enough that the fill stays under the line. */
const FILL_WOBBLE = 0.35;

/** rough.js options for the fill pass beneath a line drawn with `lineRoughness`. */
export function fillUnder(fill: string, lineRoughness = 1): Options {
  return { fill, fillStyle: "solid", stroke: "none", strokeWidth: 0, roughness: lineRoughness * FILL_WOBBLE };
}

export interface DrawnRectOptions {
  /** The fill colour, from `colors` or `fills`. Leave out for an outline alone. */
  fill?: string;
  /** The outline. Leave out (or pass `false`) for a fill with no line. */
  line?: Options | false;
  /** Distance from the box edge to the shape, in px. Default 2. */
  inset?: number;
}

/** A filled, outlined rectangle inside a `w` × `h` box: `[fill, line]`, either may be null. */
export function drawnRect(rc: RoughSVG, w: number, h: number, { fill, line, inset = 2 }: DrawnRectOptions) {
  const x = inset;
  const y = inset;
  const iw = Math.max(0, w - inset * 2);
  const ih = Math.max(0, h - inset * 2);
  const lineRoughness = line ? line.roughness ?? 1 : 1;
  return [
    fill ? rc.rectangle(x, y, iw, ih, fillUnder(fill, lineRoughness)) : null,
    line ? rc.rectangle(x, y, iw, ih, { fill: "none", ...line }) : null,
  ];
}
