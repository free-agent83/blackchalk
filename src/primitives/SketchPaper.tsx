import type { ReactNode, CSSProperties } from "react";

interface SketchPaperProps {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/**
 * Dotted-grid paper texture. Apply to the element that scrolls page content
 * so that background-attachment:local keeps dots in sync with the scroll.
 * Fills its container — give the parent explicit height/flex.
 */
export const SketchPaper = ({ children, className, style }: SketchPaperProps) => {
  return (
    <div
      className={["sketch-paper", className].filter(Boolean).join(" ")}
      style={{ width: "100%", height: "100%", ...style }}
    >
      {children}
    </div>
  );
};
