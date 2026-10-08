/**
 * A phone drawn around its children: a rounded body, a rounded screen and a notch, for showing a
 * phone screen inside a page (a marketing hero, a design review, a phone sketch). Overlays opened
 * inside it (SketchDrawer, SketchModal, SketchDialog) stay inside the screen, so a bottom sheet
 * slides up the phone rather than the page; pass them `lockScroll={false}` to leave the page
 * scrollable while one is open.
 * Not for a full-viewport app screen, use SketchFrame; nor another device (a browser window, a
 * tablet), build that from SketchOutline.
 * `width` and `height` are the screen's size in px (default 390 × 844); `height="auto"` fits the
 * content. The frame shrinks to fit a narrower parent.
 */
import { useState, type CSSProperties, type ReactNode } from "react";
import { SketchOutline } from "../primitives/SketchOutline";
import { SketchPortalProvider } from "../_portal/SketchPortalProvider";
import { colors, fills, space } from "../tokens";

interface SketchPhoneFrameProps {
  children?: ReactNode;
  /** Screen width in px. Default 390. The body adds its bezel around it. */
  width?: number;
  /** Screen height in px, or "auto" to fit the content. Default 844. */
  height?: number | "auto";
  /** Draw the notch at the top of the screen. Default true. */
  notch?: boolean;
  /** Let content taller than the screen scroll inside it. Default true for a fixed height. */
  scrollable?: boolean;
  /** Padding inside the screen, from `space`. Default `space[4]`. */
  padding?: string;
  /** Names the phone for assistive tech; without it the frame is purely visual. */
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}

/** Corner radii in px for the body and the screen; the screen's clip sits just inside its line. */
const BODY_RADIUS = 56;
const SCREEN_RADIUS = 44;
const CLIP_RADIUS = SCREEN_RADIUS - 4;

export const SketchPhoneFrame = ({
  children,
  width = 390,
  height = 844,
  notch = true,
  scrollable,
  padding = space[4],
  "aria-label": ariaLabel,
  className,
  style,
}: SketchPhoneFrameProps) => {
  // The element overlays portal into: a layer over the screen, outside its scroll, so an
  // open drawer covers what is in view rather than the top of the scrolled content.
  const [overlay, setOverlay] = useState<HTMLDivElement | null>(null);
  const fixed = height !== "auto";
  const scroll = scrollable ?? fixed;
  const clip: CSSProperties = { position: "absolute", inset: 2, borderRadius: CLIP_RADIUS, overflow: "hidden" };

  return (
    <SketchOutline
      shape="rounded"
      radius={BODY_RADIUS}
      weight="interactive"
      role={ariaLabel ? "group" : undefined}
      aria-label={ariaLabel}
      className={className}
      style={{ width: `calc(${width}px + 2 * ${space[3]})`, maxWidth: "100%", padding: space[3], ...style }}
    >
      <SketchOutline
        shape="rounded"
        radius={SCREEN_RADIUS}
        style={{ height: fixed ? height : undefined, background: colors.bg, color: colors.fg }}
      >
        <div
          style={
            fixed
              ? { ...clip, overflowY: scroll ? "auto" : "hidden" }
              : { position: "relative", borderRadius: CLIP_RADIUS, overflow: "hidden", margin: 2 }
          }
        >
          <div style={{ padding: notch ? `${space[10]} ${padding} ${padding}` : padding }}>
            <SketchPortalProvider container={overlay}>{children}</SketchPortalProvider>
          </div>
        </div>
        {notch && (
          <SketchOutline
            shape="pill"
            fill={fills.mid}
            tone="faint"
            aria-hidden="true"
            style={{ position: "absolute", top: space[3], left: "50%", width: 96, height: 26, marginLeft: -48, zIndex: 1 }}
          />
        )}
        <div ref={setOverlay} className="sketch-phone-overlay" style={{ ...clip, zIndex: 2 }} />
      </SketchOutline>
    </SketchOutline>
  );
};
