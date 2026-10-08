import { useState, useRef, useEffect, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, strokes, roughness, space } from "../tokens";
import { sketchPanelSpring } from "../animations";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";

interface SketchDropdownProps {
  trigger: ReactNode;
  children: ReactNode;
  /** Accessible name for the trigger (e.g. when it's an icon). */
  "aria-label"?: string;
}

function RoughFilledCard({ children, style }: { children: ReactNode; style?: React.CSSProperties }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = containerRef.current;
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
    // White solid fill with rough edges
    svg.appendChild(
      rc.rectangle(2, 2, size.w - 4, size.h - 4, {
        roughness: roughness.interactive,
        fill: colors.bg,
        fillStyle: "solid",
        stroke: colors.border,
        strokeWidth: strokes.surface,
      })
    );
  }, [size.w, size.h]);

  return (
    <div ref={containerRef} style={{ position: "relative", ...style }}>
      <svg
        ref={svgRef}
        width={size.w}
        height={size.h}
        style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
      />
      <div style={{ position: "relative" }}>{children}</div>
    </div>
  );
}

export const SketchDropdown = ({ trigger, children, "aria-label": ariaLabel }: SketchDropdownProps) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };

  const onTriggerKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    revealFocus();
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setOpen((v) => !v);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      close();
    }
  };

  return (
    <div ref={containerRef} style={{ position: "relative", display: "inline-block" }}>
      <div
        ref={triggerRef}
        className="sketch-interactive"
        role="button"
        tabIndex={0}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={onTriggerKeyDown}
        {...focusBind}
        style={{ position: "relative", cursor: "pointer", outline: "none" }}
      >
        <SketchFocusHalo visible={keyboardFocus} overhang={3} />
        {/* The outer div is the single interactive trigger. Render the supplied
            trigger content as inert presentation so any focusable control inside
            it (e.g. a SketchButton's real <button>) is removed from the tab order
            and a11y tree — otherwise axe flags nested-interactive controls. */}
        <span inert style={{ display: "contents" }}>
          {trigger}
        </span>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scaleY: 0.94 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -4, scaleY: 0.96 }}
            transition={sketchPanelSpring}
            style={{
              position: "absolute",
              top: `calc(100% + ${space[1]})`,
              left: 0,
              zIndex: 1000,
              minWidth: 160,
              transformOrigin: "top center",
            }}
          >
            <RoughFilledCard style={{ padding: `${space[1.5]} 0` }}>
              <div
                role="menu"
                onClick={() => setOpen(false)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    e.preventDefault();
                    close();
                  }
                }}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  fontFamily: "inherit",
                }}
              >
                {children}
              </div>
            </RoughFilledCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
