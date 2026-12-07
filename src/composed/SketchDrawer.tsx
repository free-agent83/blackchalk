/**
 * A slide-in sheet from the left, right or bottom edge, over a dimmed backdrop: filters, a
 * detail pane, mobile navigation. Opens from `open` (controlled) or from a `trigger`; closes
 * on Escape, a click on the backdrop or its close button. Focus is trapped while open and
 * returns to what opened it. Built on a Radix Dialog.
 *
 * Name it with `title` (a header with a close button) or with the parts: `SketchDrawerTitle`,
 * `SketchDrawerDescription` and `SketchDrawerClose` work like the modal's. Inside a
 * SketchPhoneFrame it slides over the phone's screen. Embeds: pass `container`, or wrap in
 * SketchPortalProvider, and `lockScroll={false}`.
 * Not for a centred dialog (SketchModal) or a list of actions (SketchDropdown).
 */
import { forwardRef, type ComponentPropsWithoutRef, type CSSProperties, type ReactElement, type ReactNode } from "react";
import { SketchDialogLayer, type PanelMotion } from "../_behaviour/SketchDialogLayer";
import {
  SketchDialogTitle,
  SketchDialogDescription,
  SketchDialogClose,
  SketchDialogCloseButton,
} from "../_behaviour/SketchDialogParts";
import { useSketchBox } from "../_rough/useSketchBox";
import { fillUnder } from "../_rough/drawnSurface";
import { colors, roughness, space, strokes, typography } from "../tokens";

export type SketchDrawerSide = "left" | "right" | "bottom";

export interface SketchDrawerProps extends Omit<ComponentPropsWithoutRef<"div">, "title" | "dir"> {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Called when it closes. A convenience beside `onOpenChange`. */
  onClose?: () => void;
  /** One element that opens it, usually a SketchButton. */
  trigger?: ReactElement;
  /** Edge the drawer slides in from. Default "right". */
  side?: SketchDrawerSide;
  /** Width (left/right) or height (bottom) in px. Default 360. */
  size?: number;
  /** A header with this text and a close button. */
  title?: string;
  /**
   * Element the drawer portals into. Defaults to `document.body` (or the nearest
   * `SketchPortalProvider`). Pass an element inside a shadow root to keep the drawer within an
   * embed's stylesheet scope.
   */
  container?: Element | null;
  /** Freeze `document.body` scroll while open (default `true`). Set `false` in an embed. */
  lockScroll?: boolean;
  children?: ReactNode;
}

const slide = (side: SketchDrawerSide): PanelMotion => {
  if (side === "left") return { initial: { x: "-100%" }, animate: { x: 0 }, exit: { x: "-100%" } };
  if (side === "bottom") return { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" } };
  return { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" } };
};

const panelPos = (side: SketchDrawerSide, size: number): CSSProperties => {
  if (side === "left") return { top: 0, left: 0, bottom: 0, width: size, maxWidth: "90vw" };
  if (side === "bottom") return { left: 0, right: 0, bottom: 0, height: size, maxHeight: "85vh" };
  return { top: 0, right: 0, bottom: 0, width: size, maxWidth: "90vw" };
};

const BLEED = 8;
const CORNER = 18;

/**
 * The drawer's panel, drawn. A side drawer sits against a screen edge, so only its inner edge
 * gets a line; the fill runs past the outer edges (the svg overflows) so no sliver of backdrop
 * shows and no line is cut or doubled against the screen. A bottom sheet gets rounded top corners
 * and a line along the top and sides, with its bottom running off the screen.
 */
function DrawerSurface({ side, children }: { side: SketchDrawerSide; children: ReactNode }) {
  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    (rc, { w, h }) => {
      // Two passes and the surface wobble, like every other drawn surface: no straight edges.
      const line = { roughness: roughness.surface, stroke: colors.fg, strokeWidth: strokes.interactive, fill: "none" };
      if (side === "bottom") {
        // Top corners are short jointed strokes, not a smooth curve: each corner is a quarter turn
        // in three segments, so the sheet reads as hand-drawn like every other surface.
        const r = CORNER;
        const corner = (cx: number, cy: number, from: number) =>
          [0, 1, 2, 3].map((i) => {
            const t = from + (Math.PI / 2) * (i / 3);
            return [cx + r * Math.cos(t), cy + r * Math.sin(t)] as [number, number];
          });
        const pts: [number, number][] = [
          [2, h + BLEED],
          ...corner(2 + r, 2 + r, Math.PI),
          ...corner(w - 2 - r, 2 + r, Math.PI * 1.5),
          [w - 2, h + BLEED],
        ];
        return [rc.polygon(pts, fillUnder(colors.bg, roughness.surface)), rc.linearPath(pts, line)];
      }
      const edge = side === "left" ? w - 2 : 2;
      const stops = Math.max(1, Math.round(h / 80));
      const far = side === "left" ? -BLEED : w + BLEED;
      return [
        rc.path(`M ${far} ${-BLEED} L ${edge} ${-BLEED} L ${edge} ${h + BLEED} L ${far} ${h + BLEED} Z`, fillUnder(colors.bg, 0)),
        // One long stroke with a gentle drift down the edge, so a tall line wanders like a
        // hand-drawn one instead of running dead straight.
        rc.curve(
          Array.from({ length: stops + 1 }, (_, i) => [edge + (i % 2 ? 1.5 : -1.5) * (i === 0 || i === stops ? 0 : 1), (h * i) / stops] as [number, number]),
          line,
        ),
      ];
    },
    [side],
  );
  return (
    <div
      ref={boxRef}
      style={{ position: "relative", width: "100%", height: "100%", boxSizing: "border-box", color: colors.fg, fontFamily: typography.fontFamily, fontSize: typography.size.md }}
    >
      <svg {...svgProps} />
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          boxSizing: "border-box",
          padding: side === "bottom" ? `${space[6]} ${space[5]} ${space[5]}` : space[5],
          overflow: "auto",
        }}
      >
        {children}
      </div>
    </div>
  );
}

/* @__PURE__ */
export const SketchDrawer = forwardRef<HTMLDivElement, SketchDrawerProps>(function SketchDrawer(
  { side = "right", size = 360, title, children, ...rest },
  ref,
) {
  return (
    <SketchDialogLayer
      ref={ref}
      modal
      zIndex={9999}
      panelStyle={panelPos(side, size)}
      panelMotion={slide(side)}
      data-side={side}
      {...rest}
    >
      <DrawerSurface side={side}>
        {title && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: space[4] }}>
            <SketchDialogTitle>{title}</SketchDialogTitle>
            <SketchDialogCloseButton color={colors.muted} />
          </div>
        )}
        {children}
      </DrawerSurface>
    </SketchDialogLayer>
  );
});

export const SketchDrawerTitle = SketchDialogTitle;
export const SketchDrawerDescription = SketchDialogDescription;
export const SketchDrawerClose = SketchDialogClose;
