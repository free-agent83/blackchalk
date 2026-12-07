/**
 * A person or thing's identity as a circle with a rough.js border: the `src` image when it loads,
 * otherwise up to two initials (from `initials`, or taken from `name`). Follows the component
 * contract (`docs/contract.md`): forwards its ref, passes native props through, takes `size`
 * ("sm", "md", "lg" or a pixel number, default 40) and is a named image (`role="img"`).
 * `SketchAvatarGroup` overlaps a row of avatars and folds the rest into a "+N" avatar.
 * Not for status or tags, use SketchBadge instead.
 */
import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  useEffect,
  createContext,
  useContext,
  useMemo,
  useState,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
} from "react";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { fillUnder } from "../_rough/drawnSurface";
import { colors, fills, strokes, roughness } from "../tokens";

export type SketchAvatarSize = "sm" | "md" | "lg" | number;

/** Inside a group, avatars overlap: each draws a paper-coloured backing so the one beneath
 *  doesn't show through its wash. */
const AvatarBacking = createContext(false);

const PX = { sm: 28, md: 40, lg: 56 } as const;
const px = (size: SketchAvatarSize) => (typeof size === "number" ? size : PX[size]);

export interface SketchAvatarProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  /** An image. When it fails to load, the initials show instead. */
  src?: string;
  /** The image's alternative text, and the avatar's accessible name. Defaults to `name`, then the initials. */
  alt?: string;
  /** Up to two letters, upper-cased. */
  initials?: string;
  /** A full name; its first and last initials are used when `initials` is not given. */
  name?: string;
  /** "sm" 28, "md" 40, "lg" 56, or a pixel number. Default 40. */
  size?: SketchAvatarSize;
  /** Shown in place of the initials, as is (the "+N" of a group). */
  children?: ReactNode;
}

function initialsOf(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  return words.length === 1 ? words[0][0] : words[0][0] + words[words.length - 1][0];
}

/* @__PURE__ */
export const SketchAvatar = forwardRef<HTMLSpanElement, SketchAvatarProps>(function SketchAvatar(
  { src, alt, initials, name, size = "md", children, style, ...rest },
  ref,
) {
  const d = px(size);
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);

  const backed = useContext(AvatarBacking);
  const { boxRef, svgProps } = useSketchBox<HTMLSpanElement>(
    (rc, { w, h }) => [
      backed && rc.circle(w / 2, h / 2, Math.min(w, h) - 4, fillUnder(colors.bg, roughness.interactive)),
      rc.circle(w / 2, h / 2, Math.min(w, h) - 4, fillUnder(fills.faint, roughness.interactive)),
      // A clear ink line, like the other controls, not the faint border colour.
      rc.circle(w / 2, h / 2, Math.min(w, h) - 4, {
        stroke: colors.fg,
        strokeWidth: strokes.surface,
        fill: "none",
        roughness: roughness.interactive,
      }),
    ],
    [backed],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);

  const letters = (initials ?? (name ? initialsOf(name) : "")).slice(0, 2).toUpperCase();
  const label = alt ?? name ?? (children === undefined ? letters : undefined);
  const showImage = !!src && !failed;

  return (
    <span
      ref={setRef}
      role="img"
      aria-label={label}
      data-size={typeof size === "string" ? size : undefined}
      data-state={showImage ? "image" : "fallback"}
      {...rest}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        width: d,
        height: d,
        verticalAlign: "middle",
        fontFamily: "inherit",
        fontSize: d * 0.38,
        fontWeight: 700,
        color: colors.fg,
        userSelect: "none",
        ...style,
      }}
    >
      <svg {...svgProps} />
      {showImage ? (
        <img
          src={src}
          alt=""
          onError={() => setFailed(true)}
          style={{
            position: "relative",
            width: d - 8,
            height: d - 8,
            objectFit: "cover",
            borderRadius: "50%",
            display: "block",
          }}
        />
      ) : (
        <span aria-hidden="true" style={{ position: "relative" }}>
          {children ?? letters}
        </span>
      )}
    </span>
  );
});

export interface SketchAvatarGroupProps extends ComponentPropsWithoutRef<"div"> {
  /** Show at most this many avatars; the rest fold into a "+N" avatar. Default: all. */
  max?: number;
  /** Size given to every avatar in the group. Default "md". */
  size?: SketchAvatarSize;
  children?: ReactNode;
}

/** A row of overlapping avatars, with a "+N" avatar for those past `max`. */
/* @__PURE__ */
export const SketchAvatarGroup = forwardRef<HTMLDivElement, SketchAvatarGroupProps>(function SketchAvatarGroup(
  { max, size = "md", children, style, ...rest },
  ref,
) {
  const all = Children.toArray(children).filter(isValidElement) as ReactElement<SketchAvatarProps>[];
  const shown = max !== undefined && all.length > max ? all.slice(0, Math.max(0, max)) : all;
  const hidden = all.length - shown.length;
  const overlap = -Math.round(px(size) * 0.15);

  const wrap = (node: ReactNode, key: string | number, first: boolean) => (
    <span key={key} style={{ display: "inline-flex", marginLeft: first ? 0 : overlap }}>
      {node}
    </span>
  );

  return (
    <div
      ref={ref}
      role="group"
      {...rest}
      style={{ display: "inline-flex", alignItems: "center", ...style }}
    >
      <AvatarBacking.Provider value>
      {shown.map((child, i) => wrap(cloneElement(child, { size: child.props.size ?? size }), child.key ?? i, i === 0))}
      {hidden > 0 &&
        wrap(
          <SketchAvatar size={size} aria-label={`${hidden} more`}>
            +{hidden}
          </SketchAvatar>,
          "more",
          shown.length === 0,
        )}
      </AvatarBacking.Provider>
    </div>
  );
});
