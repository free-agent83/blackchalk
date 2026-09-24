/**
 * Groups content under an optional heading and description with consistent vertical spacing.
 * Not for the page's own title, use SketchPageHeader for that instead.
 * `children` is required; `title` and `description` are both optional.
 */
import type { ReactNode } from "react";
import { colors, space, typography } from "../tokens";

interface SketchSectionProps {
  title?: string;
  description?: string;
  children: ReactNode;
}

export const SketchSection = ({ title, description, children }: SketchSectionProps) => {
  return (
    <section
      style={{
        display: "flex",
        flexDirection: "column",
        gap: space[4],
        marginBottom: space[8],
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
};
