/**
 * Renders a page title, optional description and optional actions, followed by a divider. A
 * `breadcrumb` slot sits above the title: pass a list of crumbs (as for SketchBreadcrumb) or your
 * own node. `actions` sit at the right, `description` under the title.
 * Not for a heading block within the page, use SketchSection for that instead.
 * `title` is required and renders as an `<h1>`; the rest are optional. Forwards its ref to the
 * root `<div>` and passes native props through.
 */
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { colors, space, typography } from "../tokens";
import { SketchDivider } from "../primitives";
import { SketchBreadcrumb, type SketchBreadcrumbItem } from "../composed/SketchBreadcrumb";

export interface SketchPageHeaderProps extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
  title: ReactNode;
  description?: ReactNode;
  /** Above the title: a list of crumbs, or any node (e.g. a SketchBreadcrumb with a custom separator). */
  breadcrumb?: ReactNode | SketchBreadcrumbItem[];
  actions?: ReactNode;
}

/* @__PURE__ */
export const SketchPageHeader = forwardRef<HTMLDivElement, SketchPageHeaderProps>(function SketchPageHeader(
  { title, description, breadcrumb, actions, style, ...rest },
  ref,
) {
  return (
    <div ref={ref} {...rest} style={{ marginBottom: space[8], ...style }}>
      {breadcrumb && (
        <div style={{ marginBottom: space[2], fontSize: typography.size.sm }}>
          {Array.isArray(breadcrumb) ? <SketchBreadcrumb items={breadcrumb as SketchBreadcrumbItem[]} /> : breadcrumb}
        </div>
      )}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: space[6],
          marginBottom: space[4],
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1
            style={{
              margin: 0,
              fontFamily: "inherit",
              fontSize: typography.size["3xl"],
              fontWeight: 700,
              color: colors.fg,
              lineHeight: 1.15,
            }}
          >
            {title}
          </h1>
          {description && (
            <p
              style={{
                margin: `${space[2]} 0 0 0`,
                fontFamily: "inherit",
                fontSize: typography.size.md,
                color: colors.muted,
                lineHeight: 1.4,
              }}
            >
              {description}
            </p>
          )}
        </div>
        {actions && <div style={{ display: "flex", gap: space[2], flexShrink: 0 }}>{actions}</div>}
      </div>
      <SketchDivider decorative />
    </div>
  );
});
