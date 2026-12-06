/**
 * Text in one of eight named styles, so hierarchy is decided once in the system rather than on
 * every page: display, title, heading (the hand font, bold), lead, body, label, caption (the
 * running-text font) and note (a muted hand-written aside, for wireframe annotations).
 * Not for a page's own title block with its divider, use SketchPageHeader; nor a titled group of
 * content, use SketchSection.
 * `variant` defaults to "body". `size` steps a style along the type scale (a display headline at
 * "5xl" on a wide screen); `as` changes the element without changing the look. Forwards its ref and
 * passes native props through (`docs/contract.md`).
 */
import { forwardRef, type CSSProperties, type ElementType, type HTMLAttributes, type ReactNode } from "react";
import { colors, typography } from "../tokens";

export type SketchTextVariant =
  | "display"
  | "title"
  | "heading"
  | "lead"
  | "body"
  | "label"
  | "caption"
  | "note";

export type SketchTextSize = keyof typeof typography.size;

interface Spec {
  as: ElementType;
  size: SketchTextSize;
  /** The hand font; otherwise the running-text font. */
  hand: boolean;
  bold: boolean;
  leading: number;
  muted: boolean;
  upper?: boolean;
  balance?: boolean;
}

const SPECS: Record<SketchTextVariant, Spec> = {
  display: { as: "h1", size: "3xl", hand: true, bold: true, leading: typography.leading.tight, muted: false, balance: true },
  title: { as: "h2", size: "2xl", hand: true, bold: true, leading: typography.leading.snug, muted: false, balance: true },
  heading: { as: "h3", size: "lg", hand: true, bold: true, leading: typography.leading.snug, muted: false, balance: true },
  lead: { as: "p", size: "lg", hand: false, bold: false, leading: typography.leading.normal, muted: false },
  body: { as: "p", size: "md", hand: false, bold: false, leading: typography.leading.normal, muted: false },
  label: { as: "p", size: "2xs", hand: false, bold: false, leading: typography.leading.snug, muted: true, upper: true },
  caption: { as: "p", size: "sm", hand: false, bold: false, leading: typography.leading.normal, muted: true },
  note: { as: "p", size: "md", hand: true, bold: false, leading: typography.leading.snug, muted: true },
};

export interface SketchTextProps extends Omit<HTMLAttributes<HTMLElement>, "color"> {
  /** The named style. Default "body". */
  variant?: SketchTextVariant;
  /** Step the style along the type scale, e.g. a display headline at "5xl" on desktop. */
  size?: SketchTextSize;
  /** Render as a different element (a display headline that is an `h2`, a label `span`). */
  as?: ElementType;
  align?: "start" | "center" | "end";
  /** Force muted (true) or full ink (false); by default label, caption and note are muted. */
  muted?: boolean;
  children?: ReactNode;
}

/* @__PURE__ */
export const SketchText = forwardRef<HTMLElement, SketchTextProps>(function SketchText(
  { variant = "body", size, as, align, muted, style, children, ...rest },
  ref,
) {
  const spec = SPECS[variant];
  const Tag = as ?? spec.as;
  const textStyle: CSSProperties = {
    margin: 0,
    fontFamily: spec.hand ? typography.fontFamily : typography.fontFamilyBody,
    fontSize: typography.size[size ?? spec.size],
    fontWeight: spec.bold ? 700 : 400,
    lineHeight: spec.leading,
    color: (muted ?? spec.muted) ? colors.muted : colors.fg,
    textAlign: align,
    textTransform: spec.upper ? "uppercase" : undefined,
    letterSpacing: spec.upper ? typography.tracking.label : undefined,
    textWrap: spec.balance ? "balance" : undefined,
  };
  return (
    <Tag ref={ref} data-variant={variant} {...rest} style={{ ...textStyle, ...style }}>
      {children}
    </Tag>
  );
});
