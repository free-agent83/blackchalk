import { useRef, useState, useEffect, useCallback, type KeyboardEvent, type ReactNode, type RefCallback, type MutableRefObject } from "react";
import { colors, space, typography } from "../tokens";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";

interface SketchScrollRowProps {
  children: ReactNode;
  scrollRef?: MutableRefObject<HTMLDivElement | null> | RefCallback<HTMLDivElement | null>;
  onScroll?: (e: Event) => void;
  /**
   * Full-bleed carousel mode. Renders content edge-to-edge with items spilling off
   * BOTH edges (leading peek = more ahead, trailing peek = where you scrolled from)
   * instead of the contained fade-to-bg edge masks — the raw spill IS the
   * affordance, and it doesn't assume the row sits on the page background. The
   * component never forces side padding in either mode; breaking the row out to the
   * viewport width (negative margins / `100vw`) stays the consumer's job. Default
   * `false` (contained mode with the fade + chevron edge cues).
   */
  fullBleed?: boolean;
  /** Accessible name for the scrollable region (keyboard users tab to it). */
  "aria-label"?: string;
}

export const SketchScrollRow = ({ children, scrollRef: externalRef, onScroll, fullBleed = false, "aria-label": ariaLabel = "Scrollable row" }: SketchScrollRowProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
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

    if (externalRef) {
      if (typeof externalRef === "function") externalRef(el);
      else externalRef.current = el;
    }

    checkOverflow();
    el.addEventListener("scroll", checkOverflow, { passive: true });

    const scrollHandler = onScroll ? (e: Event) => onScroll(e) : null;
    if (scrollHandler) el.addEventListener("scroll", scrollHandler, { passive: true });

    const ro = new ResizeObserver(checkOverflow);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", checkOverflow);
      if (scrollHandler) el.removeEventListener("scroll", scrollHandler);
      ro.disconnect();
      if (externalRef) {
        if (typeof externalRef === "function") externalRef(null);
        else externalRef.current = null;
      }
    };
  }, [checkOverflow, externalRef, onScroll]);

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

  const handleClick = useCallback((e: React.MouseEvent) => {
    const container = scrollRef.current;
    if (!container) return;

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

    container.scrollTo({
      left: desiredScroll,
      behavior: "smooth",
    });
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    const page = el.clientWidth * 0.8;
    let delta = 0;
    if (e.key === "ArrowRight") delta = 60;
    else if (e.key === "ArrowLeft") delta = -60;
    else if (e.key === "PageDown") delta = page;
    else if (e.key === "PageUp") delta = -page;
    else if (e.key === "Home") {
      e.preventDefault();
      el.scrollTo({ left: 0, behavior: "smooth" });
      return;
    } else if (e.key === "End") {
      e.preventDefault();
      el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
      return;
    } else return;
    e.preventDefault();
    el.scrollBy({ left: delta, behavior: "smooth" });
  }, []);

  return (
    // `.sketch-kb-focus` reveals the hand-drawn halo on this wrapper via
    // `:has(:focus-visible)` when the (focusable) scroll container is keyboard-
    // focused — the wrapper doesn't clip, so the halo can overhang the row.
    <div className="sketch-kb-focus" style={{ position: "relative" }}>
      <SketchFocusHalo overhang={4} />
      <div
        ref={scrollRef}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        role="group"
        aria-label={ariaLabel}
        tabIndex={0}
        style={{
          overflowX: "auto",
          overflowY: "hidden",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          paddingBottom: space[1.5],
          outline: "none",
        } as React.CSSProperties}
      >
        <div style={{ display: "flex", flexWrap: "nowrap", width: "max-content" }}>
          {children}
        </div>
      </div>

      {/* Contained-mode edge cues: a fade-to-bg mask + chevron on each scrollable
          side. Suppressed in full-bleed mode, where the raw both-edge spill is the
          affordance and there may be no page-bg to fade into. */}
      {!fullBleed && canScrollLeft && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: 32,
            background: `linear-gradient(to right, ${colors.bg}, transparent)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
            pointerEvents: "none",
            zIndex: 2,
          }}
        >
          <span style={{ color: colors.muted, fontSize: typography.size.lg, marginLeft: space[0.5] }}>&#8249;</span>
        </div>
      )}

      {!fullBleed && canScrollRight && (
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            bottom: 0,
            width: 32,
            background: `linear-gradient(to left, ${colors.bg}, transparent)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            pointerEvents: "none",
            zIndex: 2,
          }}
        >
          <span style={{ color: colors.muted, fontSize: typography.size.lg, marginRight: space[0.5] }}>&#8250;</span>
        </div>
      )}
    </div>
  );
};
