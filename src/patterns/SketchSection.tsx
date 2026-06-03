import type { ReactNode } from "react";
import { colors } from "../tokens";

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
        gap: 16,
        marginBottom: 32,
      }}
    >
      {(title || description) && (
        <div>
          {title && (
            <h2
              style={{
                margin: 0,
                fontFamily: "inherit",
                fontSize: 20,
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
                margin: title ? "4px 0 0 0" : 0,
                fontFamily: "inherit",
                fontSize: 14,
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
