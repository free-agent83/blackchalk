/**
 * Small inline label with a rough.js outline or fill, for tags, status or metadata. Follows the
 * component contract (`docs/contract.md`): forwards its ref, passes native props through, takes
 * `size` and shows `data-variant`/`data-size`. Give it `onRemove` and it becomes a removable chip:
 * a real button inside, named by `removeLabel`, that calls `onRemove`.
 * Not for identity, use SketchAvatar.
 * `variant` ("default" or "muted") sets the fill and text colour; renders whatever `children` is passed.
 */
import { forwardRef, useMemo, type ComponentPropsWithoutRef, type MouseEvent, type ReactNode } from "react";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { drawnRect } from "../_rough/drawnSurface";
import { colors, fills, strokes, roughness, space, typography } from "../tokens";
import { SketchIcon } from "../primitives/SketchIcon";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";

export type SketchBadgeVariant = "default" | "muted";
export type SketchBadgeSize = "sm" | "md" | "lg";

export interface SketchBadgeProps extends ComponentPropsWithoutRef<"span"> {
  children?: ReactNode;
  variant?: SketchBadgeVariant;
  /** Default "md". */
  size?: SketchBadgeSize;
  /** Makes the badge a removable chip: shows a remove button that calls this. */
  onRemove?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** The remove button's accessible name. Default "Remove" plus the label when it is text. */
  removeLabel?: string;
}

const TEXT = { sm: typography.size.xs, md: typography.size.sm, lg: typography.size.md } as const;
const ICON = { sm: 14, md: 18, lg: 20 } as const;

/* @__PURE__ */
export const SketchBadge = forwardRef<HTMLSpanElement, SketchBadgeProps>(function SketchBadge(
  { children, variant = "default", size = "md", onRemove, removeLabel, style, ...rest },
  ref,
) {
  const fill = variant === "muted" ? fills.faint : fills.ghost;
  const textColor = variant === "muted" ? colors.muted : colors.fg;

  const { boxRef, svgProps } = useSketchBox<HTMLSpanElement>(
    (rc, { w, h }) =>
      // A clear ink line (full ink for the default badge, the muted ink for a muted one), with the
      // wash drawn under it.
      drawnRect(rc, w, h, {
        inset: 1,
        fill,
        line: { roughness: roughness.surface, stroke: variant === "muted" ? colors.muted : colors.fg, strokeWidth: strokes.surface },
      }),
    [fill, variant],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);
  const name = removeLabel ?? (typeof children === "string" ? `Remove ${children}` : "Remove");

  return (
    <span
      ref={setRef}
      data-variant={variant}
      data-size={size}
      data-removable={onRemove ? "" : undefined}
      {...rest}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        gap: onRemove ? space[2] : space[1],
        // A hand font sits low in its line box, so the badge takes less above the text than below.
        padding: onRemove ? `0 ${space[1.5]} ${space[1]} ${space[2.5]}` : `0 ${space[2]} ${space[1]}`,
        fontSize: TEXT[size],
        fontFamily: "inherit",
        color: textColor,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      <svg {...svgProps} />
      <span style={{ position: "relative" }}>{children}</span>
      {onRemove && (
        // A real button, so it is focusable and keyboard-operable on its own.
        // eslint-disable-next-line no-restricted-syntax
        <button
          type="button"
          className="sketch-interactive sketch-kb-focus"
          aria-label={name}
          onClick={onRemove}
          style={{
            position: "relative",
            display: "inline-flex",
            alignItems: "center",
            border: "none",
            background: "none",
            padding: 0,
            margin: 0,
            cursor: "pointer",
            color: "inherit",
            lineHeight: 1,
            outline: "none",
          }}
        >
          <SketchFocusHalo overhang={2} />
          <SketchIcon name="close" size={ICON[size]} />
        </button>
      )}
    </span>
  );
});
