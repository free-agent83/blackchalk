/**
 * Full-viewport rough.js card that wraps an entire app screen; sits at the root of a page.
 * Not for in-page content grouping, use SketchPanel for that instead.
 * Fills the viewport height (100dvh) and provides its inner container through FrameContainerContext for descendants to read via `useFrameContainer`.
 */
import { useRef, type ReactNode } from "react";
import { SketchCard } from "../primitives";
import { FrameContainerContext } from "./FrameContainerContext";
import { colors, space } from "../tokens";

interface SketchFrameProps {
  children: ReactNode;
  maxWidth?: number;
}

export const SketchFrame = ({ children, maxWidth = 1280 }: SketchFrameProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100dvh",
        padding: space[4],
        boxSizing: "border-box",
      }}
    >
      <SketchCard
        style={{
          width: "100%",
          maxWidth,
          height: "95dvh",
          overflow: "hidden",
          background: colors.bg,
        }}
      >
        <div ref={containerRef} style={{ height: `calc(95dvh - ${space[4]})`, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <FrameContainerContext.Provider value={containerRef.current}>
            {children}
          </FrameContainerContext.Provider>
        </div>
      </SketchCard>
    </div>
  );
};
