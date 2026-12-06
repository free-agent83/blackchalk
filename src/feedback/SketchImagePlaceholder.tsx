/**
 * A sketched stand-in for an image: a faint wash with a little sun-and-mountain mark, and an
 * optional `label` beneath it. A `role="img"` named by `label`; forwards its ref and passes native
 * props through (`docs/contract.md`). Drawn through `useSketchBox`, seeded.
 * Not for a real picture, use an `<img>`; not for a loading state, use SketchSkeleton.
 */
import { forwardRef, useMemo, type ComponentPropsWithoutRef } from "react";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { colors, fills, strokes, roughness, typography } from "../tokens";

export interface SketchImagePlaceholderProps extends ComponentPropsWithoutRef<"div"> {
  /** Fixed pixel width for thumbnails. Omit (or pass "100%") for fluid display images that fill their parent. */
  width?: number | string;
  height?: number;
  label?: string;
}

/* @__PURE__ */
export const SketchImagePlaceholder = forwardRef<HTMLDivElement, SketchImagePlaceholderProps>(
  function SketchImagePlaceholder({ width, height = 150, label, style, ...rest }, ref) {
    const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
      (rc, { w, h }) => {
        const out: SVGElement[] = [
          // Outer wash
          rc.rectangle(2, 2, w - 4, h - 4, { roughness: roughness.loose, fill: fills.faint, fillStyle: "solid", stroke: "none" }),
        ];
        // Sketchy image mark in the centre.
        const cx = w / 2;
        const cy = h / 2;
        const s = Math.min(w, h) * 0.15;
        out.push(
          rc.circle(cx + s * 0.4, cy - s * 0.5, s * 0.5, {
            stroke: colors.muted,
            strokeWidth: strokes.surface,
            roughness: roughness.interactive,
            fill: "none",
          }),
          rc.linearPath(
            [
              [cx - s, cy + s * 0.6],
              [cx - s * 0.2, cy - s * 0.3],
              [cx + s * 0.15, cy + s * 0.1],
              [cx + s * 0.5, cy - s * 0.1],
              [cx + s, cy + s * 0.6],
            ],
            { stroke: colors.muted, strokeWidth: strokes.surface, roughness: roughness.surface },
          ),
        );
        if (label) {
          const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
          text.setAttribute("x", String(cx));
          text.setAttribute("y", String(cy + s * 1.4));
          text.setAttribute("text-anchor", "middle");
          text.setAttribute("fill", colors.muted);
          text.setAttribute("font-family", "inherit");
          text.style.fontSize = typography.size.sm;
          text.textContent = label;
          out.push(text);
        }
        return out;
      },
      [label],
    );
    const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);

    return (
      <div
        ref={setRef}
        role="img"
        aria-label={label ?? "Image placeholder"}
        {...rest}
        style={{
          position: "relative",
          // Numeric width = fixed pixel size (thumbnails). String or undefined = fill parent.
          width: typeof width === "number" ? width : (width ?? "100%"),
          height,
          ...style,
        }}
      >
        <svg {...svgProps} />
      </div>
    );
  },
);
