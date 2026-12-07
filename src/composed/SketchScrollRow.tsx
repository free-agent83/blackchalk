/**
 * A horizontally scrollable strip with a paging chevron in a gutter on each side (or `fullBleed`
 * for a raw both-edge spill). The scroll area is one keyboard stop: arrows, Page Up/Down, Home and End
 * scroll it. The ref, native props (`id`, `aria-*`, `onScroll`, `onKeyDown`…) and `data-*`
 * reach that scroll area; `className` and `style` go on the outer wrapper that carries the cues.
 * Not for paging through items one at a time.
 */
import {
  forwardRef,
  useRef,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type ReactNode,
  type RefCallback,
  type MutableRefObject,
} from "react";
import { colors, roughness, space, strokes } from "../tokens";
import { SketchIcon } from "../primitives/SketchIcon";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { mergeRefs, useSketchBox } from "../_rough/useSketchBox";
import { warnOnce } from "../_util/warnOnce";

export interface SketchScrollRowProps extends ComponentPropsWithoutRef<"div"> {
  children: ReactNode;
  /**
   * Full-bleed carousel mode. Renders content edge-to-edge with items spilling off
   * BOTH edges (leading peek = more ahead, trailing peek = where you scrolled from). The
   * paging chevrons float over the row's two ends instead of sitting in gutters, so a mouse
   * can still page it. The
   * component never forces side padding in either mode; breaking the row out to the
   * viewport width (negative margins / `100vw`) stays the consumer's job. Default
   * `false` (contained mode, with a paging chevron in a gutter at each end).
   */
  fullBleed?: boolean;
  /** @deprecated Use `ref`. */
  scrollRef?: MutableRefObject<HTMLDivElement | null> | RefCallback<HTMLDivElement | null>;
}

/** The paging button at an edge: a drawn round backing in paper colour, so the arrow never overprints a label. */
function EdgeButton({ label, icon, hidden, onClick, float }: { label: string; icon: "chevron-left" | "chevron-right"; hidden: boolean; onClick: () => void; float?: boolean }) {
  const { boxRef, svgProps } = useSketchBox<HTMLButtonElement>(
    (rc, { w, h }) =>
      rc.circle(w / 2, h / 2, Math.min(w, h) - 4, {
        roughness: roughness.interactive,
        fill: colors.bg,
        fillStyle: "solid",
        stroke: colors.fg,
        strokeWidth: strokes.surface,
      }),
    [],
  );
  // Pages the row. Out of the tab order: the focused row already pages with the keys.
  return (
    <button
      ref={boxRef}
      type="button"
      tabIndex={-1}
      aria-label={label}
      aria-hidden={hidden || undefined}
      onClick={onClick}
      className="sketch-interactive"
      style={{
        position: float ? "absolute" : "relative",
        ...(float ? { top: "50%", marginTop: -18, zIndex: 2, [icon === "chevron-left" ? "left" : "right"]: space[1] } : {}),
        visibility: hidden ? "hidden" : undefined,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 36,
        height: 36,
        flexShrink: 0,
        background: "none",
        border: 0,
        padding: 0,
        color: colors.fg,
      }}
    >
      <svg {...svgProps} />
      <span style={{ position: "relative", display: "flex" }}>
        <SketchIcon name={icon} size={20} />
      </span>
    </button>
  );
}

/* @__PURE__ */
export const SketchScrollRow = forwardRef<HTMLDivElement, SketchScrollRowProps>(function SketchScrollRow(
  {
    children,
    scrollRef: legacyRef,
    fullBleed = false,
    className,
    style,
    onScroll,
    onClick,
    onKeyDown,
    role = "group",
    "aria-label": ariaLabel = "Scrollable row",
    tabIndex = 0,
    ...rest
  },
  ref,
) {
  if (legacyRef) warnOnce("SketchScrollRow.scrollRef", "SketchScrollRow `scrollRef` is deprecated; use `ref`. It is removed at 1.0.");
  const scrollRef = useRef<HTMLDivElement>(null);
  const setRef = useMemo(() => mergeRefs(scrollRef, ref, legacyRef as never), [ref, legacyRef]);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkOverflow = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    checkOverflow();
    const ro = new ResizeObserver(checkOverflow);
    ro.observe(el);
    return () => ro.disconnect();
  }, [checkOverflow]);

  useEffect(() => {
    const t1 = setTimeout(checkOverflow, 150);
    const t2 = setTimeout(checkOverflow, 500);
    const t3 = setTimeout(checkOverflow, 1000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [children, checkOverflow]);

  // The paging buttons show once there is something to page to: in gutters when contained,
  // floating over the ends when full-bleed.
  const showEdges = canScrollLeft || canScrollRight;

  const handleClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    onClick?.(e);
    const container = scrollRef.current;
    if (!container || e.defaultPrevented) return;

    let target = e.target as HTMLElement | null;
    while (target && target !== container) {
      const tag = target.tagName.toLowerCase();
      const role = target.getAttribute("role");
      if (
        tag === "button" ||
        tag === "label" ||
        role === "radio" ||
        role === "tab" ||
        target.hasAttribute("data-scroll-item")
      ) {
        break;
      }
      target = target.parentElement;
    }

    if (!target || target === container) return;

    const containerRect = container.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const targetCenter = targetRect.left + targetRect.width / 2 - containerRect.left + container.scrollLeft;
    const desiredScroll = targetCenter - container.clientWidth / 2;

    container.scrollTo?.({
      left: desiredScroll,
      behavior: "smooth",
    });
  }, [onClick]);

  // Scroll by most of a screen, so the last item seen stays in view as a landmark.
  const pageBy = useCallback((dir: 1 | -1) => {
    const el = scrollRef.current;
    if (el) el.scrollBy?.({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    const el = scrollRef.current;
    // Only when the scroll area itself has focus: arrows inside a field or a tab strip are theirs.
    if (!el || e.defaultPrevented || e.target !== el) return;
    const page = el.clientWidth * 0.8;
    let delta = 0;
    if (e.key === "ArrowRight") delta = 60;
    else if (e.key === "ArrowLeft") delta = -60;
    else if (e.key === "PageDown") delta = page;
    else if (e.key === "PageUp") delta = -page;
    else if (e.key === "Home") {
      e.preventDefault();
      el.scrollTo?.({ left: 0, behavior: "smooth" });
      return;
    } else if (e.key === "End") {
      e.preventDefault();
      el.scrollTo?.({ left: el.scrollWidth, behavior: "smooth" });
      return;
    } else return;
    e.preventDefault();
    el.scrollBy?.({ left: delta, behavior: "smooth" });
  }, [onKeyDown]);

  return (
    // `.sketch-kb-focus` reveals the hand-drawn halo on this wrapper via
    // `:has(:focus-visible)` when the (focusable) scroll container is keyboard-
    // focused — the wrapper doesn't clip, so the halo can overhang the row.
    <div
      className={["sketch-kb-focus", className].filter(Boolean).join(" ")}
      data-orientation="horizontal"
      style={{ position: "relative", display: "flex", alignItems: "center", gap: space[1], ...style }}
    >
      <SketchFocusHalo overhang={4} />
      {/* Paging buttons live in their own gutters beside the row, never over a card. The gutters
          appear once the row overflows, and the button for a side with nothing more is hidden. */}
      {showEdges && <EdgeButton label="Scroll left" icon="chevron-left" hidden={!canScrollLeft} onClick={() => pageBy(-1)} float={fullBleed} />}
      <div
        ref={setRef}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onScroll={(e) => {
          checkOverflow();
          onScroll?.(e);
        }}
        role={role}
        aria-label={ariaLabel}
        tabIndex={tabIndex}
        data-orientation="horizontal"
        data-fullbleed={fullBleed ? "" : undefined}
        {...rest}
        style={{
          overflowX: "auto",
          overflowY: "hidden",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          paddingBottom: space[1.5],
          outline: "none",
          flex: "1 1 0",
          minWidth: 0,
        } as React.CSSProperties}
      >
        <div style={{ display: "flex", flexWrap: "nowrap", width: "max-content" }}>
          {children}
        </div>
      </div>

      {showEdges && <EdgeButton label="Scroll right" icon="chevron-right" hidden={!canScrollRight} onClick={() => pageBy(1)} float={fullBleed} />}
    </div>
  );
});
