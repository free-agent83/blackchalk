/**
 * Static (motion-OFF) stand-in for `motion/react`.
 *
 * The `blackchalk/static` build aliases `motion/react` to this module (see
 * tsup.config.ts), so the framer-motion runtime is never bundled for consumers who
 * select motion-off. Nothing imports this file directly — components keep importing
 * `"motion/react"` unchanged, which keeps the default `blackchalk` build byte-for-byte
 * the real thing.
 *
 * It reproduces the STEADY (post-animation) state, not the motion:
 *  - `motion.<tag>` renders `<tag>`, dropping framer-only props and applying the
 *    `animate` object as resting inline style — so geometry that lives in `animate`
 *    (a slider fill's `width`, a toggle knob's `x`, an accordion panel's `height`)
 *    lands in its final position with no animation. Transform shorthands (`x`, `y`,
 *    `scale`, `rotate`, …) are folded into a `transform` string.
 *  - `AnimatePresence` renders its children directly (no enter/exit).
 *  - `MotionConfig` is a passthrough; `useReducedMotion` reports `true` (there is no
 *    motion to reduce).
 *
 * rough.js drawing is untouched: components draw into `<svg>` refs in effects, and
 * those elements (incl. `motion.svg`) render identically here — only the animation
 * is gone, so the hand-drawn look is fully preserved.
 */
import {
  createElement,
  forwardRef,
  Fragment,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
} from "react";

/** framer-motion-only props to strip before they reach the DOM element. */
const MOTION_PROPS = new Set([
  "initial", "animate", "exit", "transition", "variants", "custom", "style",
  "whileHover", "whileTap", "whileFocus", "whileInView", "whileDrag",
  "drag", "dragConstraints", "dragElastic", "dragMomentum", "dragListener", "dragControls",
  "dragSnapToOrigin", "dragTransition", "dragPropagation", "dragDirectionLock",
  "layout", "layoutId", "layoutScroll", "layoutRoot", "layoutDependency",
  "onAnimationStart", "onAnimationComplete", "onUpdate", "onDrag", "onDragStart", "onDragEnd",
  "onDragTransitionEnd", "onDirectionLock", "onHoverStart", "onHoverEnd",
  "onTap", "onTapStart", "onTapCancel", "onPan", "onPanStart", "onPanEnd",
  "onViewportEnter", "onViewportLeave", "viewport", "transformTemplate", "transformValues",
]);

/** Transform-shorthand keys → the CSS transform unit their numeric values imply. */
const TRANSFORM_UNIT: Record<string, string> = {
  x: "px", y: "px", z: "px", translateX: "px", translateY: "px", translateZ: "px",
  rotate: "deg", rotateX: "deg", rotateY: "deg", rotateZ: "deg", skewX: "deg", skewY: "deg",
};
const TRANSFORM_FN: Record<string, string> = { x: "translateX", y: "translateY", z: "translateZ" };
const TRANSFORM_KEYS = new Set([...Object.keys(TRANSFORM_UNIT), "scale", "scaleX", "scaleY", "scaleZ"]);

/** Fold a framer `animate` object into a resting inline style (its END state). */
function animateToStyle(animate: unknown): CSSProperties {
  if (!animate || typeof animate !== "object") return {};
  const style: Record<string, unknown> = {};
  const transforms: string[] = [];
  for (const [k, raw] of Object.entries(animate as Record<string, unknown>)) {
    // Keyframe arrays animate through values; the last is the resting one.
    const v = Array.isArray(raw) ? raw[raw.length - 1] : raw;
    if (TRANSFORM_KEYS.has(k)) {
      const fn = TRANSFORM_FN[k] ?? k;
      const val = typeof v === "number" && TRANSFORM_UNIT[k] ? `${v}${TRANSFORM_UNIT[k]}` : v;
      transforms.push(`${fn}(${String(val)})`);
    } else {
      style[k] = v;
    }
  }
  if (transforms.length) style.transform = transforms.join(" ");
  return style as CSSProperties;
}

type MotionLikeProps = { style?: CSSProperties; animate?: unknown; children?: ReactNode } & Record<string, unknown>;

const cache = new Map<string, ComponentType<MotionLikeProps>>();

function motionComponent(tag: string): ComponentType<MotionLikeProps> {
  const existing = cache.get(tag);
  if (existing) return existing;
  const Comp = forwardRef<unknown, MotionLikeProps>((props, ref) => {
    // Copy through everything except framer-only props (children included), then
    // overwrite style with the merged resting style.
    const clean: Record<string, unknown> = { ref };
    for (const key in props) {
      if (!MOTION_PROPS.has(key)) clean[key] = props[key];
    }
    clean.style = { ...(props.style ?? {}), ...animateToStyle(props.animate) };
    return createElement(tag as string, clean as never);
  });
  Comp.displayName = `motion.${tag}`;
  const typed = Comp as unknown as ComponentType<MotionLikeProps>;
  cache.set(tag, typed);
  return typed;
}

/** `motion.div`, `motion.span`, `motion.svg`, … — created lazily per tag. */
export const motion: Record<string, ComponentType<MotionLikeProps>> = new Proxy(
  {} as Record<string, ComponentType<MotionLikeProps>>,
  {
    get: (_target, tag: string) => motionComponent(tag),
  },
);

/** No enter/exit choreography — render children straight through. */
export function AnimatePresence({ children }: { children?: ReactNode }) {
  return createElement(Fragment, null, children);
}

/** Passthrough — there is no motion runtime to configure. */
export function MotionConfig({ children }: { children?: ReactNode }) {
  return createElement(Fragment, null, children);
}

/** In the static build there is no motion, so treat it as fully reduced. */
export function useReducedMotion() {
  return true;
}
