/**
 * Five hand-drawn stars showing a rating out of five. Interactive by default: click a star or use
 * the arrow keys, Home and End to set a new value (a `role="slider"`); `readOnly` makes it a plain
 * image. `value`, `defaultValue` and `onValueChange(rating)` follow the control convention
 * (`docs/contract.md`); the older `rating` (seeds the stars and follows later changes) and
 * `onChange(rating)` still work. Drawn through `useSketchBox`, so the stars keep their shape.
 * Forwards its ref to the root element and passes native props through.
 * Not for a pick of one value among many words, use SketchRadioGroup.
 */
import { forwardRef, useEffect, useId, useMemo, useState, type ComponentPropsWithoutRef, type KeyboardEvent, type MouseEvent } from "react";
import { mergeRefs, useSketchBox } from "../_rough/useSketchBox";
import { colors, fills, strokes, roughness } from "../tokens";
import { fillUnder } from "../_rough/drawnSurface";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { warnOnce } from "../_util/warnOnce";

export interface SketchRatingProps extends Omit<ComponentPropsWithoutRef<"span">, "defaultValue" | "onChange"> {
  /** The rating, 0 to 5. Controlled when defined. */
  value?: number;
  /** The initial rating when uncontrolled. */
  defaultValue?: number;
  /** Called with the new rating (0 to 5) when the user sets one. */
  onValueChange?: (rating: number) => void;
  /** Older name that seeds the stars and follows later changes. Prefer `value` or `defaultValue`. */
  rating?: number;
  /** @deprecated Use `onValueChange`. Removed at 1.0. */
  onChange?: (rating: number) => void;
  /** Star size in px. Default 20. */
  size?: number;
  /** Display only: an image, not clickable. */
  readOnly?: boolean;
}

function starPoints(cx: number, cy: number, outerR: number, innerR: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push([cx + r * Math.cos(angle), cy + r * Math.sin(angle)]);
  }
  return pts;
}

const GAP = 4;

/* @__PURE__ */
export const SketchRating = forwardRef<HTMLSpanElement, SketchRatingProps>(function SketchRating(
  { value, defaultValue, onValueChange, rating, onChange, size = 20, readOnly, style, onClick, onKeyDown, onFocus, onBlur, onPointerDown, ...rest },
  ref,
) {
  const interactive = !readOnly;
  if (onChange) warnOnce("SketchRating.onChange", "SketchRating `onChange(rating)` is deprecated; use `onValueChange(rating)`.");

  const controlled = value !== undefined;
  const [inner, setInner] = useState(defaultValue ?? rating ?? 0);
  // `rating` is the older way to seed: a later change to it moves an uncontrolled rating.
  useEffect(() => {
    if (rating !== undefined) setInner(rating);
  }, [rating]);
  const current = controlled ? value : inner;
  const shown = readOnly && rating !== undefined && !controlled ? rating : current;

  const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();

  const totalWidth = size * 5 + GAP * 4;
  const height = size + 4;

  const clipBase = useId().replace(/:/g, "");

  const { boxRef, svgProps } = useSketchBox<HTMLSpanElement>(
    (rc) => {
      const outerR = size / 2;
      const innerR = outerR * 0.4;
      const cy = size / 2 + 2;
      const NS = "http://www.w3.org/2000/svg";
      const out: SVGElement[] = [];
      for (let i = 0; i < 5; i++) {
        const pts = starPoints(outerR + i * (size + GAP), cy, outerR, innerR);
        // Full star: a strong fill. Partial: the same fill, cut off at the fraction. Empty: line only.
        const fraction = Math.min(1, Math.max(0, shown - i));
        if (fraction > 0) {
          const wash = rc.polygon(pts, fillUnder(fills.strong, roughness.surface));
          if (fraction >= 1) out.push(wash);
          else {
            const left = i * (size + GAP);
            const clip = document.createElementNS(NS, "clipPath");
            clip.setAttribute("id", `${clipBase}-${i}`);
            const rect = document.createElementNS(NS, "rect");
            rect.setAttribute("x", String(left - 2));
            rect.setAttribute("y", "0");
            rect.setAttribute("width", String(2 + size * fraction));
            rect.setAttribute("height", String(size + 4));
            clip.appendChild(rect);
            const g = document.createElementNS(NS, "g");
            g.setAttribute("clip-path", `url(#${clipBase}-${i})`);
            g.appendChild(wash);
            out.push(clip, g);
          }
        }
        out.push(
          rc.polygon(pts, { stroke: colors.fg, strokeWidth: strokes.interactive, roughness: roughness.surface, fill: "none" }),
        );
      }
      return out;
    },
    [shown, size, clipBase],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);

  const set = (star: number) => {
    const next = Math.min(5, Math.max(0, star));
    if (!controlled) setInner(next);
    onValueChange?.(next);
    onChange?.(next);
  };

  const handleClick = (e: MouseEvent<HTMLSpanElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    const rect = e.currentTarget.getBoundingClientRect();
    set(Math.min(5, Math.max(1, Math.ceil(((e.clientX - rect.left) / (rect.width || totalWidth)) * 5))));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    revealFocus();
    const whole = Math.round(shown);
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      set(whole + 1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      set(whole - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      set(0);
    } else if (e.key === "End") {
      e.preventDefault();
      set(5);
    }
  };

  return (
    <span
      ref={setRef}
      role={interactive ? "slider" : "img"}
      aria-label={`Rating: ${shown} of 5`}
      aria-valuenow={interactive ? shown : undefined}
      aria-valuemin={interactive ? 0 : undefined}
      aria-valuemax={interactive ? 5 : undefined}
      tabIndex={interactive ? 0 : undefined}
      className={interactive ? "sketch-interactive" : undefined}
      data-state={interactive ? undefined : "readonly"}
      {...rest}
      {...(interactive
        ? {
            onClick: handleClick,
            onKeyDown: handleKeyDown,
            onFocus: (e: React.FocusEvent<HTMLSpanElement>) => {
              focusBind.onFocus();
              onFocus?.(e);
            },
            onBlur: (e: React.FocusEvent<HTMLSpanElement>) => {
              focusBind.onBlur();
              onBlur?.(e);
            },
            onPointerDown: (e: React.PointerEvent<HTMLSpanElement>) => {
              focusBind.onPointerDown();
              onPointerDown?.(e);
            },
          }
        : { onClick, onKeyDown, onFocus, onBlur, onPointerDown })}
      style={{
        position: "relative",
        display: "inline-block",
        verticalAlign: "middle",
        width: totalWidth,
        height,
        cursor: interactive ? "pointer" : "default",
        outline: "none",
        ...style,
      }}
    >
      {interactive && <SketchFocusHalo visible={keyboardFocus} overhang={4} />}
      <svg {...svgProps} />
    </span>
  );
});
