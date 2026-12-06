/**
 * A box that scrolls, with a drawn scrollbar in place of the browser's: a long list in a panel, a
 * wide table, a log. Give it a height (`style={{ height }}` or `maxHeight`) or put it in a parent
 * that has one. `orientation` is "vertical" (default), "horizontal" or "both"; the scrollbar shows
 * only while the content overflows.
 *
 * The scrolling area is one keyboard stop, so arrows, Page Up/Down, Space, Home and End scroll it.
 * The ref, `onScroll` and other native props reach that area; `className` and `style` go on the
 * outer box. Name it with `aria-label`.
 * Not for a strip of cards or chips with edge fades (SketchScrollRow) or a long table that needs a
 * fixed header (SketchTable's `maxHeight`).
 */
import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { ScrollArea } from "../_behaviour";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { useSketchBox } from "../_rough/useSketchBox";
import { drawnRect } from "../_rough/drawnSurface";
import { colors, fills, roughness, space, strokes } from "../tokens";

export type SketchScrollAreaOrientation = "vertical" | "horizontal" | "both";

export interface SketchScrollAreaProps extends Omit<ComponentPropsWithoutRef<"div">, "dir"> {
  /** Which way it scrolls. Default "vertical". */
  orientation?: SketchScrollAreaOrientation;
  /** Reading direction; "rtl" puts the vertical scrollbar on the left. */
  dir?: "ltr" | "rtl";
}

/* @__PURE__ */
export const SketchScrollArea = forwardRef<HTMLDivElement, SketchScrollAreaProps>(function SketchScrollArea(
  {
    orientation = "vertical",
    dir,
    className,
    style,
    children,
    role = "group",
    "aria-label": ariaLabel,
    "aria-labelledby": labelledby,
    tabIndex = 0,
    onFocus,
    onBlur,
    onKeyDown,
    onPointerDown,
    ...rest
  },
  ref,
) {
  const vertical = orientation !== "horizontal";
  const horizontal = orientation !== "vertical";
  const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();
  // Focus on something inside the area is that thing's to show, not the area's.
  const own = (e: FocusEvent | KeyboardEvent) => e.target === e.currentTarget;

  return (
    <ScrollArea.Root
      type="auto"
      dir={dir}
      className={className}
      data-orientation={orientation}
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        // A gutter for each scrollbar, so content is clipped before it and never runs under it.
        paddingRight: vertical && dir !== "rtl" ? space[4] : undefined,
        paddingLeft: vertical && dir === "rtl" ? space[4] : undefined,
        paddingBottom: horizontal ? space[4] : undefined,
        boxSizing: "border-box",
        ...style,
      }}
    >
      <SketchFocusHalo overhang={4} visible={keyboardFocus} />
      <ScrollArea.Viewport
        {...rest}
        ref={ref}
        disableImplicitContentElement
        role={role}
        aria-label={labelledby ? ariaLabel : (ariaLabel ?? "Scrollable area")}
        aria-labelledby={labelledby}
        tabIndex={tabIndex}
        onFocus={(e: FocusEvent<HTMLDivElement>) => {
          if (own(e)) focusBind.onFocus();
          onFocus?.(e);
        }}
        onBlur={(e: FocusEvent<HTMLDivElement>) => {
          if (own(e)) focusBind.onBlur();
          onBlur?.(e);
        }}
        onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
          if (own(e)) revealFocus();
          onKeyDown?.(e);
        }}
        onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
          focusBind.onPointerDown();
          onPointerDown?.(e);
        }}
        style={{
          flex: "1 1 auto",
          minWidth: 0,
          minHeight: 0,
          width: "100%",
          outline: "none",
        }}
      >
        {/* A block when only scrolling down, so text wraps; as wide as its content otherwise. */}
        <ScrollArea.Content style={{ padding: space[2], ...(horizontal ? {} : { display: "block" }) }}>{children}</ScrollArea.Content>
      </ScrollArea.Viewport>
      {vertical && <Scrollbar orientation="vertical" />}
      {horizontal && <Scrollbar orientation="horizontal" />}
      {orientation === "both" && <ScrollArea.Corner />}
    </ScrollArea.Root>
  );
});

function Scrollbar({ orientation }: { orientation: "vertical" | "horizontal" }) {
  const vertical = orientation === "vertical";
  return (
    <ScrollArea.Scrollbar
      orientation={orientation}
      style={{
        display: "flex",
        flexDirection: vertical ? "row" : "column",
        [vertical ? "width" : "height"]: 16,
        touchAction: "none",
        userSelect: "none",
      }}
    >
      <ScrollArea.Thumb style={{ position: "relative", flex: 1 }}>
        <ThumbDrawing />
      </ScrollArea.Thumb>
    </ScrollArea.Scrollbar>
  );
}

function ThumbDrawing() {
  const { boxRef, svgProps } = useSketchBox<HTMLSpanElement>(
    (rc, { w, h }) =>
      // A hand-drawn pill: a loose line round a fill that sits under it.
      drawnRect(rc, w, h, {
        inset: 3,
        fill: fills.mid,
        line: { roughness: roughness.wash, stroke: colors.fg, strokeWidth: strokes.interactive },
      }),
    [],
  );
  return (
    <span ref={boxRef} style={{ position: "absolute", inset: 0 }}>
      <svg {...svgProps} />
    </span>
  );
}
