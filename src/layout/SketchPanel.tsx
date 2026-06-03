import type { ReactNode } from "react";
import { SketchCard } from "../primitives";

interface SketchPanelProps {
  title?: string;
  children: ReactNode;
}

export const SketchPanel = ({ title, children }: SketchPanelProps) => {
  return (
    <SketchCard style={{ padding: 24 }}>
      {title && (
        <div
          style={{
            fontSize: "1.125rem",
            marginBottom: 12,
          }}
        >
          {title}
        </div>
      )}
      {children}
    </SketchCard>
  );
};
