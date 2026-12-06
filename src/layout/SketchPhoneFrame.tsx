/**
 * A phone drawn around its children: a rounded body with a thin even bezel, a rounded screen and
 * a small pill-shaped island, for showing a phone screen inside a page (a marketing hero, a
 * design review, a phone sketch). Overlays opened
 * inside it (SketchDrawer, SketchModal, SketchDialog) stay inside the screen, so a bottom sheet
 * slides up the phone rather than the page; pass them `lockScroll={false}` to leave the page
 * scrollable while one is open.
 * Not for a full-viewport app screen, use SketchFrame; nor another device (a browser window, a
 * tablet), build that from SketchOutline.
 * `width` and `height` are the screen's size in px (default 390 × 844); `height="auto"` fits the
 * content. The frame shrinks to fit a narrower parent.
 * The screen's paper is filled from the same shape as its line, so no square corner shows past it.
 */
import { forwardRef, useMemo, useState, type ComponentPropsWithoutRef, type CSSProperties, type Ref } from "react";
import type { Options } from "roughjs/bin/core";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { fillUnder } from "../_rough/drawnSurface";
import { SketchPortalProvider } from "../_portal/SketchPortalProvider";
import { colors, fills, roughness, space, strokes } from "../tokens";

export interface SketchPhoneFrameProps extends ComponentPropsWithoutRef<"div"> {
  /** Screen width in px. Default 390. The body adds its bezel around it. */
  width?: number;
  /** Screen height in px, or "auto" to fit the content. Default 844. */
  height?: number | "auto";
  /** Draw the island (the small pill) at the top of the screen. Default true. */
  notch?: boolean;
  /** Let content taller than the screen scroll inside it. Default true for a fixed height. */
  scrollable?: boolean;
  /** Padding inside the screen, from `space`. Default `space[4]`. */
  padding?: string;
}

/** Bezel in px (even all round), and the corner radii of the screen and of the body around it. */
const BEZEL = 9;
const SCREEN_RADIUS = 46;
const BODY_RADIUS = SCREEN_RADIUS + BEZEL;
/** The screen's clip sits just inside its line. */
const CLIP_RADIUS = SCREEN_RADIUS - 3;
const ISLAND = { w: 84, h: 24, top: 11 };

/**
 * A closed rounded-rectangle path. Drawn with `preserveVertices`, so each side and corner starts
 * exactly where the last one ended: there is no step where a straight edge meets an arc.
 */
function roundedRect(x: number, y: number, w: number, h: number, radius: number) {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  return [
    `M ${x + r} ${y}`,
    `H ${x + w - r}`,
    `A ${r} ${r} 0 0 1 ${x + w} ${y + r}`,
    `V ${y + h - r}`,
    `A ${r} ${r} 0 0 1 ${x + w - r} ${y + h}`,
    `H ${x + r}`,
    `A ${r} ${r} 0 0 1 ${x} ${y + h - r}`,
    `V ${y + r}`,
    `A ${r} ${r} 0 0 1 ${x + r} ${y}`,
    "Z",
  ].join(" ");
}

/* @__PURE__ */
export const SketchPhoneFrame = forwardRef<HTMLElement, SketchPhoneFrameProps>(function SketchPhoneFrame({
  children,
  width = 390,
  height = 844,
  notch = true,
  scrollable,
  padding = space[4],
  "aria-label": ariaLabel,
  style,
  ...rest
}, ref) {
  // The element overlays portal into: a layer over the screen, outside its scroll, so an
  // open drawer covers what is in view rather than the top of the scrolled content.
  const [overlay, setOverlay] = useState<HTMLDivElement | null>(null);
  const fixed = height !== "auto";
  const scroll = scrollable ?? fixed;
  const clip: CSSProperties = { position: "absolute", inset: 2, borderRadius: CLIP_RADIUS, overflow: "hidden" };

  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    (rc, { w, h }) => {
      const line: Options = { roughness: roughness.surface, stroke: colors.fg, strokeWidth: strokes.interactive, fill: "none", preserveVertices: true };
      const inset = strokes.interactive + 1;
      const body = roundedRect(inset, inset, w - inset * 2, h - inset * 2, BODY_RADIUS);
      const screen = roundedRect(BEZEL, BEZEL, w - BEZEL * 2, h - BEZEL * 2, SCREEN_RADIUS);
      const out = [
        rc.path(body, line),
        // The screen's paper, drawn from the same shape as its line and tucked under it.
        rc.path(screen, { ...fillUnder(colors.bg, roughness.surface), preserveVertices: true }),
        rc.path(screen, { ...line, strokeWidth: strokes.surface }),
      ];
      if (notch) {
        const island = roundedRect(w / 2 - ISLAND.w / 2, BEZEL + ISLAND.top, ISLAND.w, ISLAND.h, ISLAND.h / 2);
        out.push(rc.path(island, { ...fillUnder(fills.strong, roughness.surface), preserveVertices: true }));
      }
      return out;
    },
    [notch],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref as Ref<HTMLDivElement>), [boxRef, ref]);

  return (
    <div
      ref={setRef}
      role={ariaLabel ? "group" : undefined}
      data-shape="phone"
      {...rest}
      aria-label={ariaLabel}
      style={{
        position: "relative",
        // Its own stacking context, so the drawing sits behind the screen's content.
        isolation: "isolate",
        boxSizing: "border-box",
        width: `calc(${width}px + ${BEZEL * 2}px)`,
        maxWidth: "100%",
        padding: BEZEL,
        color: colors.fg,
        ...style,
      }}
    >
      <svg {...svgProps} style={{ ...svgProps.style, zIndex: -1 }} />
      <div style={{ position: "relative", height: fixed ? height : undefined }}>
        <div
          style={
            fixed
              ? { ...clip, overflowY: scroll ? "auto" : "hidden" }
              : { position: "relative", borderRadius: CLIP_RADIUS, overflow: "hidden", margin: 2 }
          }
        >
          <div style={{ padding: notch ? `calc(${ISLAND.top + ISLAND.h}px + ${space[4]}) ${padding} ${padding}` : padding }}>
            <SketchPortalProvider container={overlay}>{children}</SketchPortalProvider>
          </div>
        </div>
        <div ref={setOverlay} className="sketch-phone-overlay" style={{ ...clip, zIndex: 2 }} />
      </div>
    </div>
  );
});
