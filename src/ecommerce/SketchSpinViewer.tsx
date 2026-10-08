import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, strokes, roughness } from "../tokens";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { SketchImagePlaceholder } from "../feedback/SketchImagePlaceholder";

interface SketchSpinViewerProps {
  /** Ordered frame image URLs (frame 0 → last). Use this OR `frameCount` + `srcFor`. */
  frames?: string[];
  /** Number of frames, when URLs are derived rather than listed. */
  frameCount?: number;
  /** Maps a frame index (0-based) to its image URL. Used with `frameCount`. */
  srcFor?: (index: number) => string;
  /** Fixed pixel width, or omit / pass a string to fill the parent. */
  width?: number | string;
  /** Viewport height in px. Default 300. */
  height?: number;
  /** Frame shown first. Default 0. */
  initialFrame?: number;
  /** Auto-spin on mount until the first user interaction. Respects reduced-motion. */
  autoPlay?: boolean;
  /** Auto-spin frame interval in ms. Default 120. */
  autoPlayInterval?: number;
  /** Horizontal px of drag per frame step. Default: one full rotation per width. */
  dragSensitivity?: number;
  /** Fires whenever the visible frame changes. */
  onFrameChange?: (index: number) => void;
  /** Accessible name. Default "360° spin viewer". */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: string;
  style?: CSSProperties;
}

const mod = (n: number, m: number) => ((n % m) + m) % m;

/**
 * Frame-scrub 360° product viewer, drawn in the house style: a hand-drawn rough
 * frame around the image with the keyboard-focus halo. Scrub by dragging, by arrow
 * keys (±1 frame, wrapping — it's a turntable), or Home/End for the ends; optional
 * auto-spin hands control to the user on first interaction. A `SketchImagePlaceholder`
 * shows while the current frame's image is still loading.
 *
 * Semantically a `role="slider"` over the frame index (per SKILL.md) — the most
 * accurate AT mapping for a scrubber: `aria-valuemin/max/now` track the frame and
 * `aria-valuetext` reads "Frame N of M".
 */
export const SketchSpinViewer = ({
  frames,
  frameCount,
  srcFor,
  width,
  height = 300,
  initialFrame = 0,
  autoPlay = false,
  autoPlayInterval = 120,
  dragSensitivity,
  onFrameChange,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  className,
  style,
}: SketchSpinViewerProps) => {
  // Resolve the frame URL list from either input shape.
  const urls = useMemo<string[]>(() => {
    if (frames && frames.length) return frames;
    if (frameCount && frameCount > 0 && srcFor) {
      return Array.from({ length: frameCount }, (_, i) => srcFor(i));
    }
    return [];
  }, [frames, frameCount, srcFor]);
  const count = urls.length;

  const viewportRef = useRef<HTMLDivElement>(null);
  const borderSvgRef = useRef<SVGSVGElement>(null);
  const [measuredWidth, setMeasuredWidth] = useState(typeof width === "number" ? width : 0);
  const [index, setIndex] = useState(() => (count ? mod(initialFrame, count) : 0));
  const [loaded, setLoaded] = useState<Set<number>>(() => new Set());
  const [playing, setPlaying] = useState(autoPlay);

  // Latest index for the autoplay interval closure, so the timer isn't restarted
  // every frame.
  const indexRef = useRef(index);
  indexRef.current = index;

  const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();

  const setFrame = useCallback(
    (next: number) => {
      if (count === 0) return;
      const wrapped = mod(next, count);
      setIndex(wrapped);
      onFrameChange?.(wrapped);
    },
    [count, onFrameChange],
  );

  // Measure width (for the rough frame + drag sensitivity) unless a fixed px width.
  useEffect(() => {
    if (typeof width === "number") {
      setMeasuredWidth(width);
      return;
    }
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setMeasuredWidth(Math.round(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  // Hand-drawn frame border — redraws only on resize.
  useEffect(() => {
    const svg = borderSvgRef.current;
    if (!svg || measuredWidth <= 0) return;
    svg.replaceChildren();
    const rc = sketchSvg(svg);
    svg.appendChild(
      rc.rectangle(2, 2, measuredWidth - 4, height - 4, {
        roughness: roughness.surface,
        fill: "none",
        stroke: colors.fg,
        strokeWidth: strokes.surface,
      }),
    );
  }, [measuredWidth, height]);

  // Auto-spin until the first interaction. Skip entirely under reduced-motion.
  useEffect(() => {
    if (!playing || count <= 1) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setFrame(indexRef.current + 1), autoPlayInterval);
    return () => window.clearInterval(id);
  }, [playing, count, autoPlayInterval, setFrame]);

  const stopAutoplay = useCallback(() => setPlaying(false), []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (count === 0) return;
    revealFocus();
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      stopAutoplay();
      setFrame(index + 1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      stopAutoplay();
      setFrame(index - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      stopAutoplay();
      setFrame(0);
    } else if (e.key === "End") {
      e.preventDefault();
      stopAutoplay();
      setFrame(count - 1);
    }
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (count === 0) return;
    focusBind.onPointerDown();
    stopAutoplay();
    const startX = e.clientX;
    const startIndex = indexRef.current;
    // One full turn per viewport width feels natural; overridable, floored at 4px.
    const pxPerFrame = Math.max(4, dragSensitivity ?? (measuredWidth > 0 ? measuredWidth / count : 24));

    const onMove = (move: globalThis.PointerEvent) => {
      const delta = Math.round((move.clientX - startX) / pxPerFrame);
      setFrame(startIndex + delta);
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp, { once: true });
  };

  const currentLoaded = loaded.has(index);

  return (
    <div
      className={className}
      style={{ position: "relative", display: "inline-block", maxWidth: "100%", ...style }}
    >
      <div
        role={count > 0 ? "slider" : undefined}
        aria-label={ariaLabel ?? (ariaLabelledby ? undefined : "360° spin viewer")}
        aria-labelledby={ariaLabelledby}
        aria-valuemin={count > 0 ? 0 : undefined}
        aria-valuemax={count > 0 ? count - 1 : undefined}
        aria-valuenow={count > 0 ? index : undefined}
        aria-valuetext={count > 0 ? `Frame ${index + 1} of ${count}` : undefined}
        tabIndex={count > 0 ? 0 : undefined}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onFocus={focusBind.onFocus}
        onBlur={focusBind.onBlur}
        style={{
          position: "relative",
          outline: "none",
          cursor: count > 0 ? "ew-resize" : "default",
          touchAction: "pan-y",
        }}
      >
        <SketchFocusHalo visible={keyboardFocus} overhang={4} />
        <div
          ref={viewportRef}
          style={{
            position: "relative",
            width: typeof width === "number" ? width : (width ?? "100%"),
            height,
            overflow: "hidden",
            boxSizing: "border-box",
          }}
        >
          {/* Stacked frames — all mounted so the browser preloads them for smooth
              scrubbing; only the current one is shown. Decorative (empty alt): the
              slider role + label carry the accessible name and state. */}
          {urls.map((src, i) => (
            <img
              key={i}
              src={src}
              alt=""
              draggable={false}
              onLoad={() => setLoaded((prev) => (prev.has(i) ? prev : new Set(prev).add(i)))}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "contain",
                opacity: i === index ? 1 : 0,
                pointerEvents: "none",
                userSelect: "none",
              }}
            />
          ))}

          {/* Loading fallback for the current frame. */}
          {!currentLoaded && (
            <div style={{ position: "absolute", inset: 0 }}>
              <SketchImagePlaceholder width="100%" height={height} label={count === 0 ? "No frames" : "Loading…"} />
            </div>
          )}

          {/* Hand-drawn frame, on top of the image, non-interactive. */}
          <svg
            ref={borderSvgRef}
            width={measuredWidth}
            height={height}
            aria-hidden="true"
            focusable="false"
            style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
          />
        </div>
      </div>
    </div>
  );
};
