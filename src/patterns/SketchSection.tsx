/**
 * Groups content under an optional heading and description with consistent vertical spacing.
 * Not for the page's own title, use SketchPageHeader for that instead.
 * `children` is required; `title` and `description` are both optional (any node). Forwards its
 * ref to the root `<section>` and passes native props through.
 */
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { colors, space, typography } from "../tokens";

export interface SketchSectionProps extends Omit<ComponentPropsWithoutRef<"section">, "title"> {
  title?: ReactNode;
  description?: ReactNode;
}

/* @__PURE__ */
export const SketchSection = forwardRef<HTMLElement, SketchSectionProps>(function SketchSection(
  { title, description, children, style, ...rest },
  ref,
) {
  return (
    <section
      ref={ref}
      {...rest}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: space[4],
        marginBottom: space[8],
        ...style,
      }}
    >
      {(title || description) && (
        <div>
          {title && (
            <h2
              style={{
                margin: 0,
                fontFamily: "inherit",
                fontSize: typography.size.xl,
                fontWeight: 700,
                color: colors.fg,
              }}
            >
              {title}
            </h2>
          )}
          {description && (
            <p
              style={{
                margin: title ? `${space[1]} 0 0 0` : 0,
                fontFamily: "inherit",
                fontSize: typography.size.sm,
                color: colors.muted,
                lineHeight: 1.4,
              }}
            >
              {description}
            </p>
          )}
        </div>
      )}
      <div>{children}</div>
    </section>
  );
});
