/**
 * Horizontal trail of crumbs separated by "/". A crumb with an `href` (or an `as`, e.g. a router
 * `Link`) is a link; one with only `onClick` is a button; the final crumb is always plain bold
 * text marked `aria-current="page"`, even when it carries a link or handler.
 * Not for a top bar, use SketchNavBar; not for page numbers, use SketchPagination.
 */
import { forwardRef, type ComponentPropsWithoutRef, type MouseEvent, type ReactNode } from "react";
import { useSketchBox } from "../_rough/useSketchBox";
import { colors, strokes, roughness, space, typography } from "../tokens";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { linkProps, linkTag, type SketchLinkable } from "../_util/link";

export interface SketchBreadcrumbItem extends SketchLinkable {
  label: ReactNode;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
}

export interface SketchBreadcrumbProps extends ComponentPropsWithoutRef<"nav"> {
  items: SketchBreadcrumbItem[];
  /** Between crumbs. Default "/". */
  separator?: ReactNode;
}

const RoughUnderline = ({ children, color }: { children: ReactNode; color: string }) => {
  const { boxRef, svgProps } = useSketchBox<HTMLSpanElement>(
    (rc, { w, h }) => rc.line(0, h, w, h, { roughness: roughness.surface, strokeWidth: strokes.surface, stroke: color }),
    [color],
  );
  return (
    <span ref={boxRef} style={{ position: "relative", display: "inline-block" }}>
      {children}
      <svg {...svgProps} />
    </span>
  );
};

const Crumb = ({ item }: { item: SketchBreadcrumbItem }) => {
  const Tag = linkTag(item, "button");
  return (
    <Tag
      {...linkProps(item, Tag)}
      onClick={item.onClick}
      // `.sketch-kb-focus` reveals the halo from the browser's own :focus-visible heuristic,
      // the most reliable keyboard cue for a link.
      className="sketch-interactive sketch-kb-focus"
      style={{
        position: "relative",
        display: "inline-block",
        cursor: "pointer",
        background: "none",
        border: "none",
        padding: 0,
        font: "inherit",
        textDecoration: "none",
        color: colors.fg,
        outline: "none",
      }}
    >
      <SketchFocusHalo overhang={3} />
      <RoughUnderline color={colors.fg}>{item.label}</RoughUnderline>
    </Tag>
  );
};

/* @__PURE__ */
export const SketchBreadcrumb = forwardRef<HTMLElement, SketchBreadcrumbProps>(function SketchBreadcrumb(
  { items, separator = "/", className, style, "aria-label": ariaLabel = "Breadcrumb", ...rest },
  ref,
) {
  return (
    <nav
      ref={ref}
      aria-label={ariaLabel}
      className={className}
      {...rest}
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: space[1.5],
        fontFamily: "inherit",
        fontSize: typography.size.md,
        ...style,
      }}
    >
      {items.map((item, i) => {
        const isLast = i === items.length - 1;
        const actionable = !isLast && (item.href !== undefined || item.as || item.onClick);
        return (
          <span key={i} data-state={isLast ? "active" : "inactive"} style={{ display: "flex", alignItems: "center", gap: space[1.5] }}>
            {i > 0 && (
              <span aria-hidden="true" style={{ color: colors.muted, userSelect: "none" }}>
                {separator}
              </span>
            )}
            {actionable ? (
              <Crumb item={item} />
            ) : (
              <span
                aria-current={isLast ? "page" : undefined}
                style={{
                  color: isLast ? colors.fg : colors.muted,
                  fontWeight: isLast ? 700 : 400,
                }}
              >
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
});
