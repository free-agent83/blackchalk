import { useEffect, useRef, type ReactNode, type MouseEventHandler, type KeyboardEventHandler } from "react";

interface SketchCardProps {
  children?: ReactNode;
  elevation?: number;
  fill?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  onKeyDown?: KeyboardEventHandler<HTMLElement>;
  role?: string;
  tabIndex?: number;
  "aria-checked"?: boolean;
  "aria-label"?: string;
  /**
   * Force the wired-card host to render as a block-level element that fills
   * its parent width, instead of the default `display: inline-block` which
   * shrink-wraps to its content. Use for full-width container cards.
   */
  block?: boolean;
  /**
   * Inner padding around children. Default 16. Pass 0 to remove (e.g. SketchTable,
   * which needs edge-to-edge row dividers).
   */
  padding?: number | string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Inject shadow-DOM styles into a wired-card host:
 *  - Force transparent backgrounds on the host and every internal element so
 *    the cream paper + dot grid show through (no white/grey panels).
 *  - Always zero the host's default ~10px padding so the rough border meets
 *    the inner edge directly. The inner padding wrapper below provides
 *    breathing room for content.
 *  - If `block` is set, force `display: block; width: 100%` on the host so it
 *    fills the parent instead of shrink-wrapping to content.
 *  - Keep #overlay { z-index: 1 } so the rough border paints above slotted
 *    content (e.g. iframes that finish loading late).
 */
function injectShadowStyles(el: HTMLElement, block: boolean) {
  if (!el.shadowRoot) {
    setTimeout(() => injectShadowStyles(el, block), 50);
    return;
  }
  let s = el.shadowRoot.querySelector<HTMLStyleElement>("style[data-sketch-cleanup]");
  if (!s) {
    s = document.createElement("style");
    s.setAttribute("data-sketch-cleanup", "");
    el.shadowRoot.appendChild(s);
  }
  const rules = [
    ":host { background: transparent !important; background-color: transparent !important; padding: 0 !important; box-sizing: border-box; }",
    ":host > * { background: transparent !important; background-color: transparent !important; }",
    "#overlay { background: transparent !important; z-index: 1; }",
    "svg { background: transparent !important; }",
  ];
  if (block) {
    rules.push(":host { display: block !important; width: 100% !important; }");
  }
  s.textContent = rules.join(" ");
}

export const SketchCard = ({
  children,
  elevation,
  fill,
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
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !className) return;
    className.split(" ").filter(Boolean).forEach((c) => el.classList.add(c));
  }, [className]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (block) {
      el.style.display = "block";
      el.style.width = "100%";
    }
    injectShadowStyles(el, !!block);
  }, [block]);

  // Resolve inner padding: explicit `padding` prop wins, else fall back to a
  // `padding` value on the legacy `style` prop (older callers passed it there
  // before this prop existed), else 16. Strip `padding` out of the forwarded
  // host style so it doesn't sit dormant on a host that ignores it.
  const { padding: stylePadding, ...hostStyle } = (style ?? {}) as React.CSSProperties;
  const innerPadding = padding ?? stylePadding ?? 16;

  return (
    <wired-card
      ref={ref}
      elevation={elevation}
      fill={fill}
      className={className}
      style={hostStyle}
      onClick={onClick}
      onKeyDown={onKeyDown}
      role={role}
      tabIndex={tabIndex}
      {...aria}
    >
      <div style={{ padding: innerPadding, boxSizing: "border-box" }}>{children}</div>
    </wired-card>
  );
};
