/**
 * Renders a named glyph from the library's fixed icon set as inline stroked SVG paths.
 * Not for decorative geometry, use SketchShape for that instead.
 * `name` selects the glyph from the fixed set; an unknown name renders a dashed placeholder box rather than throwing.
 */
import type { CSSProperties } from "react";
import { ICON_PATHS, type IconName } from "./icon-paths";

export type { IconName };

interface SketchIconProps {
  // Accept any string so unknown names render the fallback placeholder rather
  // than producing a TypeScript error at the call site. TypeScript users still
  // get autocomplete on the known set via IconName.
  name: IconName | (string & {});
  size?: number;
  strokeWidth?: number;
  style?: CSSProperties;
  className?: string;
  "aria-label"?: string;
}

export function SketchIcon({
  name,
  size = 20,
  strokeWidth = 1.5,
  style,
  className,
  "aria-label": ariaLabel,
}: SketchIconProps) {
  const paths = ICON_PATHS[name as IconName];

  // Unknown icon name → render a dashed placeholder box. This keeps generated
  // screens that ask for a not-yet-baked icon from crashing, and makes the
  // missing icon visually obvious at design time.
  if (!paths) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden={ariaLabel ? undefined : true}
        aria-label={ariaLabel}
        role={ariaLabel ? "img" : undefined}
        style={style}
        className={className}
      >
        <rect
          x="2"
          y="2"
          width="20"
          height="20"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray="3 2"
        />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden={ariaLabel ? undefined : true}
      aria-label={ariaLabel}
      role={ariaLabel ? "img" : undefined}
      style={style}
      className={className}
    >
      {paths.map((d, i) => (
        <path
          key={i}
          d={d}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      ))}
    </svg>
  );
}
