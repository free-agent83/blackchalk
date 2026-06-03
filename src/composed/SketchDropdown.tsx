import { useState, useRef, useEffect, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import rough from "roughjs";
import { colors, strokes } from "../tokens";
import { sketchPanelSpring } from "../animations";

interface SketchDropdownProps {
  trigger: ReactNode;
  children: ReactNode;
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
    const rc = rough.svg(svg);
    // White solid fill with rough edges
    svg.appendChild(
      rc.rectangle(2, 2, size.w - 4, size.h - 4, {
        roughness: 1.5,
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

export const SketchDropdown = ({ trigger, children }: SketchDropdownProps) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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

  return (
    <div ref={containerRef} style={{ position: "relative", display: "inline-block" }}>
      <div className="sketch-interactive" onClick={() => setOpen((v) => !v)} style={{ cursor: "pointer" }}>
        {trigger}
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
              top: "calc(100% + 4px)",
              left: 0,
              zIndex: 1000,
              minWidth: 160,
              transformOrigin: "top center",
            }}
          >
            <RoughFilledCard style={{ padding: "6px 0" }}>
              <div
                onClick={() => setOpen(false)}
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
