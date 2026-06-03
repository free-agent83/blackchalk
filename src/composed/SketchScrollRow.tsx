import { useRef, useState, useEffect, useCallback, type ReactNode, type RefCallback, type MutableRefObject } from "react";
import { colors } from "../tokens";

interface SketchScrollRowProps {
  children: ReactNode;
  scrollRef?: MutableRefObject<HTMLDivElement | null> | RefCallback<HTMLDivElement | null>;
  onScroll?: (e: Event) => void;
}

export const SketchScrollRow = ({ children, scrollRef: externalRef, onScroll }: SketchScrollRowProps) => {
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

  return (
    <div style={{ position: "relative" }}>
      <div
        ref={scrollRef}
        onClick={handleClick}
        style={{
          overflowX: "auto",
          overflowY: "hidden",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          paddingBottom: 6,
        } as React.CSSProperties}
      >
        <div style={{ display: "flex", flexWrap: "nowrap", width: "max-content" }}>
          {children}
        </div>
      </div>

      {canScrollLeft && (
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
          <span style={{ color: colors.muted, fontSize: "1.2rem", marginLeft: 2 }}>&#8249;</span>
        </div>
      )}

      {canScrollRight && (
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
          <span style={{ color: colors.muted, fontSize: "1.2rem", marginRight: 2 }}>&#8250;</span>
        </div>
      )}
    </div>
  );
};
