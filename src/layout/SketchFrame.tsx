/**
 * Full-viewport rough.js card that wraps an entire app screen; sits at the root of a page.
 * Not for in-page content grouping, use SketchPanel for that instead.
 * Fills the viewport height (100dvh, or `--sketch-frame-height`) and provides its inner container through FrameContainerContext for descendants to read via `useFrameContainer`.
 * Forwards its ref to the root `<div>` and passes native props through (`docs/contract.md`).
 */
import { forwardRef, useState, type ComponentPropsWithoutRef } from "react";
import { SketchCard } from "../primitives";
import { FrameContainerContext } from "./FrameContainerContext";
import { space } from "../tokens";

/** The frame's height. Defaults to the viewport; set `--sketch-frame-height` on the frame (or an ancestor) to give it a different one, e.g. inside a docs canvas. */
const FRAME_HEIGHT = "var(--sketch-frame-height, 100dvh)";

export interface SketchFrameProps extends ComponentPropsWithoutRef<"div"> {
  /** Widest the card gets, in px. Default 1280. */
  maxWidth?: number;
}

/* @__PURE__ */
export const SketchFrame = forwardRef<HTMLDivElement, SketchFrameProps>(function SketchFrame(
  { children, maxWidth = 1280, style, ...rest },
  ref,
) {
  // State rather than a ref, so descendants re-render once the container exists.
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  return (
    <div
      ref={ref}
      {...rest}
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: FRAME_HEIGHT,
        padding: space[4],
        boxSizing: "border-box",
        ...style,
      }}
    >
      <SketchCard
        style={{
          width: "100%",
          maxWidth,
          height: `calc(${FRAME_HEIGHT} - ${space[8]})`,
          overflow: "hidden",
        }}
      >
        <div ref={setContainer} style={{ height: `calc(${FRAME_HEIGHT} - ${space[8]} - ${space[8]})`, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <FrameContainerContext.Provider value={container}>{children}</FrameContainerContext.Provider>
        </div>
      </SketchCard>
    </div>
  );
});
