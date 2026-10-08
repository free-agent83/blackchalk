/**
 * Hover/focus-triggered floating text callout above its trigger child, linked via `aria-describedby`.
 * Not for a persistent or timed notification, use SketchAlert or SketchToast instead.
 * `content` is the tooltip text; `children` is the single trigger element it wraps.
 */
import {
  useState,
  useRef,
  useEffect,
  useId,
  cloneElement,
  isValidElement,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, fills, strokes, roughness, space, typography } from "../tokens";
import { sketchPanelSpring } from "../animations";

interface SketchTooltipProps {
  content: string;
  children: ReactNode;
}

export const SketchTooltip = ({ content, children }: SketchTooltipProps) => {
  const tooltipId = `sketch-tooltip-${useId().replace(/:/g, "")}`;
  const [visible, setVisible] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  const showTip = () => {
    clearTimeout(timeoutRef.current);
    setVisible(true);
  };

  const hideTip = () => {
    timeoutRef.current = setTimeout(() => setVisible(false), 100);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && visible) {
      clearTimeout(timeoutRef.current);
      setVisible(false);
    }
  };

  // Associate the description with the actual trigger element when possible.
  const describedChild =
    isValidElement(children) && visible
      ? cloneElement(children as ReactElement<{ "aria-describedby"?: string }>, { "aria-describedby": tooltipId })
      : children;

  // Measure tooltip size
  useEffect(() => {
    if (!visible || !containerRef.current) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: Math.round(width), h: Math.round(height) });
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [visible]);

  // Draw rough.js filled background
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || size.w === 0 || size.h === 0) return;
    svg.innerHTML = "";
    const rc = sketchSvg(svg);
    svg.appendChild(
      rc.rectangle(2, 2, size.w - 4, size.h - 4, {
        roughness: roughness.interactive,
        fill: fills.strong,
        fillStyle: "solid",
        stroke: colors.fg,
        strokeWidth: strokes.surface,
      })
    );
  }, [size.w, size.h, visible]);

  return (
    <div
      onMouseEnter={showTip}
      onMouseLeave={hideTip}
      onFocus={showTip}
      onBlur={hideTip}
      onKeyDown={onKeyDown}
      style={{ position: "relative", display: "inline-block" }}
    >
      {describedChild}
      <AnimatePresence>
        {visible && (
          <motion.div
            ref={containerRef}
            role="tooltip"
            id={tooltipId}
            initial={{ opacity: 0, x: "-50%", y: 5, scale: 0.92 }}
            animate={{ opacity: 1, x: "-50%", y: 0, scale: 1 }}
            exit={{ opacity: 0, x: "-50%", y: 3, scale: 0.96 }}
            transition={sketchPanelSpring}
            style={{
              position: "absolute",
              bottom: `calc(100% + ${space[2]})`,
              left: "50%",
              zIndex: 1000,
              pointerEvents: "none",
              transformOrigin: "bottom center",
            }}
          >
            <svg
              ref={svgRef}
              width={size.w}
              height={size.h}
              style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
            />
            <div
              style={{
                position: "relative",
                padding: `${space[1.5]} ${space[3]}`,
                whiteSpace: "nowrap",
                fontSize: typography.size.sm,
                fontFamily: "inherit",
                color: colors.bg,
              }}
            >
              {content}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
