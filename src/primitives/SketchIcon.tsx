/**
 * Renders a named glyph from the library's fixed icon set as inline stroked SVG paths.
 * Forwards its ref to the svg and passes native svg props through (`docs/contract.md`). `size` is a
 * pixel number or a control size ("sm", "md", "lg" = 16, 20, 24px), so an icon can sit beside a
 * control of the same size. Decorative (`aria-hidden`) unless it has an `aria-label`, which makes it
 * an image (`role="img"`).
 * Not for decorative geometry, use SketchShape for that instead.
 * `name` selects the glyph from the fixed set; an unknown name renders a dashed placeholder box rather than throwing.
 */
import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { ICON_PATHS, type IconName } from "./icon-paths";
import type { SketchControlSize } from "../tokens";

export type { IconName };

/** Pixel size of each control size. */
const CONTROL_PX: Record<SketchControlSize, number> = { sm: 16, md: 20, lg: 24 };

export interface SketchIconProps extends Omit<ComponentPropsWithoutRef<"svg">, "width" | "height" | "name"> {
  // Accept any string so unknown names render the fallback placeholder rather
  // than producing a TypeScript error at the call site. TypeScript users still
  // get autocomplete on the known set via IconName.
  name: IconName | (string & {});
  /** Pixels, or a control size ("sm" 16, "md" 20, "lg" 24). Default 20. */
  size?: number | SketchControlSize;
  /** The line width in screen pixels (default 2). It does not scale with `size`, so a large icon is drawn with the same pen as a small one. */
  strokeWidth?: number;
}

/* @__PURE__ */
export const SketchIcon = forwardRef<SVGSVGElement, SketchIconProps>(function SketchIcon(
  { name, size = 20, strokeWidth = 2, ...rest },
  ref,
) {
  const paths = ICON_PATHS[name as IconName];
  const px = typeof size === "number" ? size : CONTROL_PX[size];
  const named = !!rest["aria-label"] || !!rest["aria-labelledby"];

  return (
    <svg
      ref={ref}
      width={px}
      height={px}
      viewBox="0 0 24 24"
      fill="none"
      data-icon={name}
      data-size={typeof size === "string" ? size : undefined}
      aria-hidden={named ? undefined : true}
      role={named ? "img" : undefined}
      focusable="false"
      {...rest}
    >
      {paths ? (
        paths.map((d, i) => (
          <path
            key={i}
            d={d}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            fill="none"
          />
        ))
      ) : (
        // Unknown icon name: a dashed placeholder box keeps generated screens from crashing and
        // makes the missing icon visually obvious at design time.
        <rect x="2" y="2" width="20" height="20" stroke="currentColor" strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke" fill="none" strokeDasharray="3 2" />
      )}
    </svg>
  );
});
