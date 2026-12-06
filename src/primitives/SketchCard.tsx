/**
 * A bordered content panel, drawn: a rough rectangle around its children, optionally washed with
 * `fill`, flipped to the opposite of its page with `inverted`, or made an opaque `surface` for portalled content. Follows
 * the component contract (`docs/contract.md`): it forwards its ref, passes native props through
 * (`as` changes the element), and shows its look as `data-variant`. Optionally clickable via `onClick`.
 * Built from parts: `SketchCardHeader` (with `SketchCardTitle` and `SketchCardDescription`),
 * `SketchCardContent` and `SketchCardFooter`, typed through `SketchText` and the `space` tokens.
 * Not for a page-level texture background, use SketchPaper.
 */
import {
  forwardRef,
  useMemo,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { drawnRect } from "../_rough/drawnSurface";
import { colors, strokes, typography, roughness, space } from "../tokens";
import { SketchText } from "./SketchText";

export interface SketchCardProps extends ComponentPropsWithoutRef<"div"> {
  children?: ReactNode;
  /** The element to render. Default "div". */
  as?: ElementType;
  /** Accepted for API compatibility; has no effect (rough.js has no elevation). */
  elevation?: number;
  /** Optional solid fill drawn behind content (e.g. a highlighted card). */
  fill?: string;
  /**
   * Render as the opposite of the surrounding theme: a dark card on a light page, a light card on
   * a dark page. The card swaps in the other theme's ink and paper for everything inside it
   * (`[data-variant="inverted"]` in the stylesheet), so token-based content (text, icons, the
   * drawn border) inverts with it.
   */
  inverted?: boolean;
  /**
   * Render as a self-contained solid panel: paints `var(--sketch-bg)` behind the
   * content and sets `var(--sketch-fg)` as the text colour. Use for surfaces that
   * float OUTSIDE a `.sketch-paper` ancestor (modals, dialogs, toasts rendered via
   * a portal). Unlike `inverted`, it does not flip the theme.
   */
  surface?: boolean;
  /** Fill the parent width (display: block) instead of shrink-wrapping to content. */
  block?: boolean;
  /** Inner padding around children. Default `space[4]`. Pass 0 for edge-to-edge content. */
  padding?: number | string;
}

/* @__PURE__ */
export const SketchCard = forwardRef<HTMLElement, SketchCardProps>(function SketchCard(
  { children, as, elevation: _elevation, fill, inverted, surface, block, padding, className, style, onClick, ...rest },
  ref,
) {
  void _elevation;
  const Tag: ElementType = as ?? "div";

  const floating = inverted || surface;
  // `inverted` / `surface` need an opaque backing: drawn in the card's own shape, in its own
  // scope's paper colour, never a CSS rectangle that pokes out past the line.
  const backing = fill ?? (floating ? colors.bg : undefined);
  const { boxRef, svgProps } = useSketchBox<HTMLElement>(
    (rc, { w, h }) =>
      drawnRect(rc, w, h, {
        fill: backing,
        line: { roughness: roughness.surface, stroke: colors.fg, strokeWidth: strokes.surface },
      }),
    [backing],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);

  // Cards are always paper-transparent so the dotted grid shows through; a CSS background here
  // would render an opaque panel with un-inverted text. To fill a card, use the rough `fill` prop.
  // `padding` moves to the inner wrapper.
  const {
    padding: stylePadding,
    background: _bgShorthand,
    backgroundColor: _bgColor,
    ...hostStyle
  } = (style ?? {}) as CSSProperties;
  void _bgShorthand;
  void _bgColor;
  const innerPadding = padding ?? stylePadding ?? space[4];
  const interactive = !!onClick;
  const cls = [interactive && "sketch-interactive", className].filter(Boolean).join(" ");

  return (
    <Tag
      ref={setRef}
      className={cls || undefined}
      data-variant={inverted ? "inverted" : surface ? "surface" : "default"}
      onClick={onClick}
      {...rest}
      style={{
        position: "relative",
        display: block ? "block" : "inline-block",
        width: block ? "100%" : undefined,
        // Never let content blow the card past its container.
        maxWidth: "100%",
        boxSizing: "border-box",
        cursor: interactive ? "pointer" : undefined,
        // `inverted` / `surface` pin the hand font: these float outside any `.sketch-paper`
        // ancestor and would otherwise fall back to the browser serif.
        color: surface ? colors.fg : undefined,
        fontFamily: floating ? typography.fontFamily : undefined,
        fontSize: floating ? typography.size.md : undefined,
        ...hostStyle,
      }}
    >
      <svg {...svgProps} />
      <div style={{ position: "relative", padding: innerPadding, boxSizing: "border-box" }}>{children}</div>
    </Tag>
  );
});

export type SketchCardPartProps = ComponentPropsWithoutRef<"div">;

/** The top of a card: a title and description stacked, with room beneath. */
/* @__PURE__ */
export const SketchCardHeader = forwardRef<HTMLDivElement, SketchCardPartProps>(function SketchCardHeader(
  { style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      {...rest}
      style={{ display: "flex", flexDirection: "column", gap: space[1], marginBottom: space[3], ...style }}
    />
  );
});

export interface SketchCardTitleProps extends ComponentPropsWithoutRef<"h3"> {
  /** The element to render. Default "h3". */
  as?: ElementType;
}

/** A card's title, in the heading text style. */
/* @__PURE__ */
export const SketchCardTitle = forwardRef<HTMLElement, SketchCardTitleProps>(function SketchCardTitle(
  { as, ...rest },
  ref,
) {
  return <SketchText ref={ref} variant="heading" as={as ?? "h3"} {...rest} />;
});

/** A card's supporting line, in the muted caption style. */
/* @__PURE__ */
export const SketchCardDescription = forwardRef<HTMLElement, ComponentPropsWithoutRef<"p">>(
  function SketchCardDescription(props, ref) {
    return <SketchText ref={ref} variant="caption" {...props} />;
  },
);

/** The body of a card. */
/* @__PURE__ */
export const SketchCardContent = forwardRef<HTMLDivElement, SketchCardPartProps>(function SketchCardContent(
  props,
  ref,
) {
  return <div ref={ref} {...props} />;
});

/** The foot of a card: actions in a row, aligned to the end. */
/* @__PURE__ */
export const SketchCardFooter = forwardRef<HTMLDivElement, SketchCardPartProps>(function SketchCardFooter(
  { style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      {...rest}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: space[2],
        marginTop: space[4],
        ...style,
      }}
    />
  );
});
