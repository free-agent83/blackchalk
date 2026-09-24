/**
 * Renders a page title, optional description and optional actions, followed by a divider.
 * Not for a heading block within the page, use SketchSection for that instead.
 * `title` is required and renders as an `<h1>`; `description` and `actions` are both optional.
 */
import type { ReactNode } from "react";
import { colors, space, typography } from "../tokens";
import { SketchDivider } from "../primitives";

interface SketchPageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export const SketchPageHeader = ({ title, description, actions }: SketchPageHeaderProps) => {
  return (
    <div style={{ marginBottom: space[8] }}>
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
      <SketchDivider />
    </div>
  );
};
