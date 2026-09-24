/**
 * Horizontal top bar: a title on the left and an optional action slot on the right, with a divider underneath.
 * Not for vertical navigation, use SketchSidebar; not for a hierarchical trail, use SketchBreadcrumb.
 * `title` and `children` (the right-hand action slot) are both optional.
 */
import { type ReactNode } from "react";
import { SketchDivider } from "../primitives";
import { colors, space, typography } from "../tokens";

interface SketchNavBarProps {
  title?: string;
  children?: ReactNode;
}

export const SketchNavBar = ({ title, children }: SketchNavBarProps) => {
  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: `${space[3]} ${space[5]}`,
          backgroundColor: colors.bg,
          fontFamily: "inherit",
        }}
      >
        {title && (
          <span style={{ fontSize: typography.size.xl, fontWeight: 700, color: colors.fg }}>
            {title}
          </span>
        )}
        {children && (
          <div style={{ display: "flex", alignItems: "center", gap: space[3] }}>
            {children}
          </div>
        )}
      </div>
      <SketchDivider />
    </div>
  );
};
