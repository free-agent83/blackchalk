import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type MouseEventHandler,
  type KeyboardEventHandler,
} from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, strokes, typography, roughness, space } from "../tokens";

interface SketchCardProps {
  children?: ReactNode;
  /** Accepted for API compatibility; has no effect (rough.js has no elevation). */
  elevation?: number;
  /** Optional solid fill drawn behind content (e.g. a highlighted card). */
  fill?: string;
  /**
   * Render as a highlighted / inverted surface: a dark rough fill with the theme
   * flipped (`data-theme="dark"`) inside, so token-based content (text, icons,
   * the rough border) automatically inverts to light. The correct way to make a
   * dark "selected"/feature card — content authored with `colors.*` just works.
   */
  inverted?: boolean;
  /**
   * Render as a self-contained solid panel: paints `var(--sketch-bg)` behind the
   * content and sets `var(--sketch-fg)` as the text colour, both from the card's
   * own token scope. Use for surfaces that float OUTSIDE a `.sketch-paper`
   * ancestor — modals, dialogs, toasts, dropdowns rendered via a portal — where
   * the transparent default would leave text with no readable backing. Unlike
   * `inverted`, it does not flip the theme; it matches the ambient one.
   */
  surface?: boolean;
  onClick?: MouseEventHandler<HTMLElement>;
  onKeyDown?: KeyboardEventHandler<HTMLElement>;
  role?: string;
  tabIndex?: number;
  "aria-checked"?: boolean;
  "aria-label"?: string;
  /** Fill the parent width (display: block) instead of shrink-wrapping to content. */
  block?: boolean;
  /** Inner padding around children. Default 16. Pass 0 for edge-to-edge content. */
  padding?: number | string;
  className?: string;
  style?: React.CSSProperties;
}

export const SketchCard = ({
  children,
  elevation: _elevation,
  fill,
  inverted,
  surface,
  block,
  padding,
  className,
  style,
  onClick,
  onKeyDown,
  role,
  tabIndex,
  ...aria
}: SketchCardProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: Math.round(width), h: Math.round(height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || size.w === 0 || size.h === 0) return;
    svg.innerHTML = "";
    const rc = sketchSvg(svg);
    if (fill) {
      svg.appendChild(
        rc.rectangle(2, 2, size.w - 4, size.h - 4, {
          roughness: roughness.surface,
          fill,
          fillStyle: "solid",
          stroke: "none",
          strokeWidth: 0,
        }),
      );
    }
    svg.appendChild(
      rc.rectangle(2, 2, size.w - 4, size.h - 4, {
        roughness: roughness.surface,
        fill: "none",
        stroke: colors.fg,
        strokeWidth: strokes.surface,
      }),
    );
  }, [size.w, size.h, fill]);

  // Strip from the forwarded host style:
  //  - `padding` — applied to the inner content wrapper instead (see below).
  //  - `background` / `backgroundColor` — cards are always paper-transparent so
  //    the dotted grid shows through (matches the original <wired-card>, which
  //    force-set its host background transparent). A CSS background here would
  //    otherwise render an opaque/dark panel with un-inverted text on top. To
  //    fill a card intentionally, use the rough `fill` prop.
  const {
    padding: stylePadding,
    background: _bgShorthand,
    backgroundColor: _bgColor,
    ...hostStyle
  } = (style ?? {}) as React.CSSProperties;
  void _bgShorthand;
  void _bgColor;
  const innerPadding = padding ?? stylePadding ?? space[4];
  const interactive = !!onClick;
  const cls = `${interactive ? "sketch-interactive " : ""}${className ?? ""}`.trim();

  return (
    <div
      ref={ref}
      className={cls || undefined}
      data-theme={inverted ? "dark" : undefined}
      style={{
        position: "relative",
        display: block ? "block" : "inline-block",
        width: block ? "100%" : undefined,
        // Never let content (e.g. a wide horizontal Stepper, or a width:100%
        // textarea) blow the card past its container. inline-block shrink-to-fit
        // would otherwise grow to the content's intrinsic width and overflow.
        maxWidth: "100%",
        boxSizing: "border-box",
        cursor: interactive ? "pointer" : undefined,
        // `inverted`: a GUARANTEED solid dark backing. The card also carries
        // data-theme="dark", so `var(--sketch-bg)` here resolves to the dark
        // value — and the light (inverted) content always sits on solid dark,
        // never on the page's light background bleeding through. (A rough.js
        // fill can't guarantee this — it draws late, is inset, and can have gaps.)
        //
        // `surface`: a solid themed backing for panels that float outside any
        // `.sketch-paper` ancestor (portalled modals/dialogs/toasts). Paints the
        // ambient `--sketch-bg` and sets `--sketch-fg` as the text colour so the
        // content is always legible on its own surface, not transparent over
        // whatever sits behind the portal.
        background: inverted || surface ? colors.bg : undefined,
        color: surface ? colors.fg : undefined,
        // `surface`/`inverted` cards float OUTSIDE any `.sketch-paper` ancestor
        // (portalled modals, dialogs, drawers, toasts), so they don't inherit the
        // hand-drawn font — without this their text falls back to the browser
        // default serif. Pin the sketch font on the surface itself.
        fontFamily: inverted || surface ? typography.fontFamily : undefined,
        fontSize: inverted || surface ? typography.size.md : undefined,
        ...hostStyle,
      }}
      onClick={onClick}
      onKeyDown={onKeyDown}
      role={role}
      tabIndex={tabIndex}
      {...aria}
    >
      <svg
        ref={svgRef}
        width={size.w || 0}
        height={size.h || 0}
        style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
      />
      <div style={{ position: "relative", padding: innerPadding, boxSizing: "border-box" }}>{children}</div>
    </div>
  );
};
