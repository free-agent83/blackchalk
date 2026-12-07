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
 * A solid fill with no outline. rough.js fills a rectangle as a four-corner polygon, so however
 * much the corners wobble its edges are dead straight lines: a flat rectangle, which nothing in
 * blackchalk may be. These are drawn instead as a polygon with a point every few pixels along each
 * edge, every point nudged a little, so the edge wobbles like a drawn line.
 */
function isBareFill(opts?: Options): boolean {
  return !!opts && opts.fillStyle === "solid" && !!opts.fill && opts.fill !== "none" && (opts.stroke === "none" || opts.strokeWidth === 0);
}

/** Wobble of a bare fill's edge: a pixel or two either way, before the theme's scale. */
const BARE_FILL_WOBBLE = 0.8;
/** Distance between the points along a bare fill's edge, in px. */
const EDGE_STEP = 14;

function edgePoints(x: number, y: number, w: number, h: number): [number, number][] {
  const pts: [number, number][] = [];
  const run = (x0: number, y0: number, x1: number, y1: number) => {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / EDGE_STEP));
    for (let i = 0; i < n; i++) pts.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]);
  };
  run(x, y, x + w, y);
  run(x + w, y, x + w, y + h);
  run(x + w, y + h, x, y + h);
  run(x, y + h, x, y);
  return pts;
}

/**
 * Longest line, in px, that keeps rough.js's own bow. rough.js bows a line by an amount that
 * grows with its length, so the side of a very tall card (a page-long column, say) swings
 * hundreds of pixels inward and draws across its content. Past this length the bow is scaled
 * down, so it never exceeds what a line this long gets.
 */
const BOW_LENGTH = 800;

/** `opts` with rough.js's bowing scaled down for a shape whose longest side is `extent`. */
function bowFor(extent: number, opts: Options): Options {
  if (!(extent > BOW_LENGTH)) return opts;
  return { ...opts, bowing: (opts.bowing ?? 1) * (BOW_LENGTH / extent) };
}

/** The larger side of the box around `points`. */
function extentOf(points: [number, number][]): number {
  if (!points.length) return 0;
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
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
    line: (x1, y1, x2, y2, opts) => rc.line(x1, y1, x2, y2, bowFor(Math.hypot(x2 - x1, y2 - y1), o(opts))),
    rectangle: (x, y, w, h, opts) =>
      isBareFill(opts)
        ? rc.polygon(edgePoints(x, y, w, h), o({ ...opts, roughness: BARE_FILL_WOBBLE }))
        : rc.rectangle(x, y, w, h, bowFor(Math.max(Math.abs(w), Math.abs(h)), o(opts))),
    ellipse: (x, y, w, h, opts) => rc.ellipse(x, y, w, h, o(opts)),
    circle: (x, y, d, opts) => rc.circle(x, y, d, o(opts)),
    linearPath: (points, opts) => rc.linearPath(points, bowFor(extentOf(points), o(opts))),
    polygon: (points, opts) => rc.polygon(points, bowFor(extentOf(points), o(opts))),
    arc: (x, y, w, h, start, stop, closed, opts) => rc.arc(x, y, w, h, start, stop, closed, o(opts)),
    curve: (points, opts) => rc.curve(points, o(opts)),
    path: (d, opts) => rc.path(d, o(opts)),
  };
  // Everything else (`draw`, `generator`, …) falls through to the real instance.
  return Object.assign(Object.create(rc) as RoughSVG, scaled);
}
