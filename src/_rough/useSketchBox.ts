/**
 * The two hooks every drawn component is built from (`docs/contract.md`, section 5).
 *
 * `useSketchSeed` gives a component instance one stable rough.js seed, so its lines keep
 * their shape across re-renders and resizes.
 *
 * `useSketchBox` measures an element and redraws an svg laid over it whenever its size
 * (or anything in `deps`) changes. The draw callback gets a seeded rough.js surface and
 * the box size; whatever it returns is appended to the svg.
 *
 *   const { boxRef, svgProps } = useSketchBox<HTMLButtonElement>((rc, { w, h }) => [
 *     rc.rectangle(2, 2, w - 4, h - 4, { stroke: colors.fg, roughness: roughness.interactive }),
 *   ], [variant]);
 *   <button ref={boxRef}><svg {...svgProps} />…</button>
 */
import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import type { RoughSVG } from "roughjs/bin/svg";
import { sketchSvg } from "./sketchSvg";

/** A stable seed (1 … 2^31-1) for this component instance. rough.js treats 0 as "random". */
export function useSketchSeed(): number {
  const id = useId();
  return useMemo(() => {
    let h = 2166136261;
    for (let i = 0; i < id.length; i++) {
      h ^= id.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 1) % 2147483646 + 1;
  }, [id]);
}

export interface SketchBoxSize {
  w: number;
  h: number;
}

type Drawn = SVGElement | null | false | undefined;

const SVG_STYLE: CSSProperties = { position: "absolute", top: 0, left: 0, pointerEvents: "none", overflow: "visible" };

/**
 * An element's size as laid out, ignoring CSS transforms. A dialog scales up as it opens, and
 * `getBoundingClientRect` would catch it mid-way: the line would be drawn too small and stay so,
 * because a transform never wakes the ResizeObserver. SVG elements have no offset size.
 */
export function layoutSize(node: Element): { width: number; height: number } {
  const { offsetWidth: width, offsetHeight: height } = node as HTMLElement;
  return width || height ? { width, height } : node.getBoundingClientRect();
}

export function useSketchBox<T extends Element>(
  draw: (rc: RoughSVG, size: SketchBoxSize) => Drawn | Drawn[],
  deps: readonly unknown[],
) {
  const seed = useSketchSeed();
  const nodeRef = useRef<T | null>(null);
  // State, not a ref: an svg that unmounts and comes back (a checkbox's tick, an active tab's
  // underline) is a new, empty element at the same size, and must be drawn again.
  const [svg, setSvg] = useState<SVGSVGElement | null>(null);
  const [size, setSize] = useState<SketchBoxSize>({ w: 0, h: 0 });
  const roRef = useRef<ResizeObserver | null>(null);

  // A callback ref, so it can be merged with a forwarded ref and still see node changes.
  const boxRef = useCallback((node: T | null) => {
    roRef.current?.disconnect();
    nodeRef.current = node;
    if (!node) return;
    const measure = () => {
      const r = layoutSize(node);
      setSize((s) => {
        const w = Math.round(r.width);
        const h = Math.round(r.height);
        return s.w === w && s.h === h ? s : { w, h };
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    roRef.current = ro;
  }, []);

  useEffect(() => () => roRef.current?.disconnect(), []);

  useEffect(() => {
    if (!svg || size.w === 0 || size.h === 0) return;
    svg.replaceChildren();
    const out = draw(sketchSvg(svg, seed), size);
    for (const el of Array.isArray(out) ? out : [out]) if (el) svg.appendChild(el);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [svg, size.w, size.h, seed, ...deps]);

  const svgProps = {
    ref: setSvg,
    width: size.w,
    height: size.h,
    "aria-hidden": true as const,
    focusable: "false" as const,
    style: SVG_STYLE,
  };

  return { boxRef, svgProps, size };
}

/** Merge refs: a component's own callback ref and the one forwarded to it. */
export function mergeRefs<T>(...refs: (React.Ref<T> | undefined)[]) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as React.MutableRefObject<T | null>).current = node;
    }
  };
}
