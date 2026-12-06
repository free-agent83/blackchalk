/**
 * The drawn surface every floating layer shares: popover, menu, select list, hover card,
 * tooltip. An opaque themed panel with a rough outline, sized to its content, seeded so the
 * outline holds still while the panel repositions. Internal: a Radix `Content` renders it
 * through `asChild`, so positioning and focus stay Radix's.
 */
import { forwardRef, useMemo, type ComponentPropsWithoutRef, type ElementType } from "react";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { drawnRect } from "../_rough/drawnSurface";
import { colors, roughness, space, strokes, typography } from "../tokens";

export interface SketchFloatingPanelProps extends ComponentPropsWithoutRef<"div"> {
  as?: ElementType;
  /** Inner padding. Default space[3]; menus pass space[1]. */
  padding?: string;
}

/* @__PURE__ */
export const SketchFloatingPanel = forwardRef<HTMLDivElement, SketchFloatingPanelProps>(function SketchFloatingPanel(
  { as: Tag = "div", padding = space[3], style, children, ...rest },
  ref,
) {
  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    // Opaque, so the page doesn't show through, but drawn: the fill follows the line.
    (rc, { w, h }) =>
      drawnRect(rc, w, h, {
        fill: colors.bg,
        line: { roughness: roughness.surface, stroke: colors.fg, strokeWidth: strokes.interactive },
      }),
    [],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);
  return (
    <Tag
      ref={setRef}
      {...rest}
      style={{
        position: "relative",
        boxSizing: "border-box",
        padding,
        color: colors.fg,
        fontFamily: typography.fontFamily,
        fontSize: typography.size.sm,
        lineHeight: typography.leading.snug,
        outline: "none",
        zIndex: 50,
        maxWidth: "var(--radix-popper-available-width)",
        maxHeight: "var(--radix-popper-available-height)",
        ...style,
      }}
    >
      <svg {...svgProps} />
      <div style={{ position: "relative" }}>{children}</div>
    </Tag>
  );
});
