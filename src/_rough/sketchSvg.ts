/**
 * The one way a component gets a rough.js drawing surface. Same as `rough.svg(svg)`,
 * except every shape's `roughness` is multiplied by the theme's wobble setting,
 * `--sketch-roughness` (1 by default, 0.5 calm, 1.5 scrappy), read from the svg's
 * own scope when it draws. So one theme value, or one CSS variable on any ancestor,
 * calms or loosens every line in a subtree without a component knowing about it.
 *
 * The roughness tokens still decide each line's wobble relative to the others; the
 * setting only scales the whole system.
 */
import rough from "roughjs";
import type { RoughSVG } from "roughjs/bin/svg";
import type { Options } from "roughjs/bin/core";

/** Highest scale honoured; beyond it lines stop reading as drawn shapes. */
const MAX_SCALE = 3;

/** The wobble multiplier in effect at `el`: `--sketch-roughness`, or 1 when unset. */
export function roughnessScale(el: Element): number {
  const raw = getComputedStyle(el).getPropertyValue("--sketch-roughness").trim();
  const n = Number.parseFloat(raw);
  return Number.isFinite(n) && n >= 0 ? Math.min(n, MAX_SCALE) : 1;
}

/**
 * A rough.js surface for `svg`. Pass `seed` (from `useSketchSeed`) so every shape keeps
 * its wobble across redraws: unseeded, rough.js draws a fresh random line each time and a
 * component re-scribbles itself on every resize. Each call gets its own seed, offset from
 * the base, so two shapes on one surface don't wobble in step. Dashed strokes draw
 * as a single pass (two dashed passes never line up).
 */
export function sketchSvg(svg: SVGSVGElement, seed?: number): RoughSVG {
  const rc = rough.svg(svg);
  const k = roughnessScale(svg);
  let n = 0;
  // rough.js defaults `roughness` to 1 when a call leaves it out. A dashed line is drawn
  // once: rough.js draws every stroke twice, and two passes of dashes never line up, so
  // the dashes double into a smudge.
  const o = (opts?: Options): Options => ({
    ...(opts?.strokeLineDash?.length ? { disableMultiStroke: true } : {}),
    ...opts,
    roughness: (opts?.roughness ?? 1) * k,
    ...(seed !== undefined && opts?.seed === undefined ? { seed: seed + n++ * 7919 } : {}),
  });
  const scaled: Partial<RoughSVG> = {
    line: (x1, y1, x2, y2, opts) => rc.line(x1, y1, x2, y2, o(opts)),
    rectangle: (x, y, w, h, opts) => rc.rectangle(x, y, w, h, o(opts)),
    ellipse: (x, y, w, h, opts) => rc.ellipse(x, y, w, h, o(opts)),
    circle: (x, y, d, opts) => rc.circle(x, y, d, o(opts)),
    linearPath: (points, opts) => rc.linearPath(points, o(opts)),
    polygon: (points, opts) => rc.polygon(points, o(opts)),
    arc: (x, y, w, h, start, stop, closed, opts) => rc.arc(x, y, w, h, start, stop, closed, o(opts)),
    curve: (points, opts) => rc.curve(points, o(opts)),
    path: (d, opts) => rc.path(d, o(opts)),
  };
  // Everything else (`draw`, `generator`, …) falls through to the real instance.
  return Object.assign(Object.create(rc) as RoughSVG, scaled);
}
