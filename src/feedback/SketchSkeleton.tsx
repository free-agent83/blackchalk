/**
 * A pulsing placeholder for content that is loading, drawn as a rough wash. `shape` is "line" (a
 * text bar, the default), "circle" (an avatar) or "rect" (an image or card); `lines` stacks several
 * text bars, the last shorter. Forwards its ref and passes native props through
 * (`docs/contract.md`); hidden from assistive tech, so mark the loading region itself with `aria-busy`.
 * Not for a determinate wait, use SketchProgress.
 */
import { forwardRef, useMemo, type ComponentPropsWithoutRef, type CSSProperties } from "react";
import { motion } from "motion/react";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { fills, roughness, space } from "../tokens";

export type SketchSkeletonShape = "line" | "circle" | "rect";

export interface SketchSkeletonProps extends ComponentPropsWithoutRef<"div"> {
  /** Default "line". */
  shape?: SketchSkeletonShape;
  width?: number | string;
  /** Default 16 for a line, 96 for a rect; a circle's height follows its width (default 40). */
  height?: number | string;
  /** Render N stacked text-line bars (last one shorter). */
  lines?: number;
}

const PULSE = {
  animate: { opacity: [0.5, 0.85, 0.5] },
  transition: { duration: 1.4, repeat: Infinity, ease: "easeInOut" as const },
};

const Block = forwardRef<HTMLDivElement, { shape: SketchSkeletonShape; style: CSSProperties } & Omit<ComponentPropsWithoutRef<"div">, "style">>(
  function Block({ shape, style, ...rest }, ref) {
    const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
      (rc, { w, h }) => {
        const opts = { roughness: roughness.loose, fill: fills.ghost, fillStyle: "solid" as const, stroke: "none" };
        return [shape === "circle" ? rc.ellipse(w / 2, h / 2, w - 4, h - 4, opts) : rc.rectangle(2, 2, w - 4, h - 4, opts)];
      },
      [shape],
    );
    const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);
    return (
      <motion.div
        ref={setRef}
        {...PULSE}
        {...(rest as object)}
        style={{ position: "relative", display: "block", ...style }}
      >
        <svg {...svgProps} />
      </motion.div>
    );
  },
);

/* @__PURE__ */
export const SketchSkeleton = forwardRef<HTMLDivElement, SketchSkeletonProps>(function SketchSkeleton(
  { shape = "line", width, height, lines, style, ...rest },
  ref,
) {
  if (shape === "line" && lines && lines > 1) {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-shape="lines"
        {...rest}
        style={{ display: "flex", flexDirection: "column", gap: space[2], width: width ?? "100%", ...style }}
      >
        {Array.from({ length: lines }).map((_, i) => (
          <Block key={i} shape="line" style={{ width: i === lines - 1 ? "70%" : "100%", height: height ?? 16 }} />
        ))}
      </div>
    );
  }
  const w = width ?? (shape === "circle" ? 40 : "100%");
  const h = height ?? (shape === "circle" ? w : shape === "rect" ? 96 : 16);
  return (
    <Block ref={ref} shape={shape} aria-hidden="true" data-shape={shape} {...rest} style={{ width: w, height: h, ...style }} />
  );
});
