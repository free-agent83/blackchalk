/**
 * Titled rough.js-bordered card for grouping related content on a page; the title is optional.
 * Not for the outer viewport-level wrapper, use SketchFrame for that instead.
 * `children` is required; `title` renders above them when supplied.
 */
import type { ReactNode } from "react";
import { SketchCard } from "../primitives";
import { space, typography } from "../tokens";

interface SketchPanelProps {
  title?: string;
  children: ReactNode;
}

export const SketchPanel = ({ title, children }: SketchPanelProps) => {
  return (
    <SketchCard style={{ padding: space[6] }}>
      {title && (
        <div
          style={{
            fontSize: typography.size.lg,
            marginBottom: space[3],
          }}
        >
          {title}
        </div>
      )}
      {children}
    </SketchCard>
  );
};
