/**
 * A clickable action, drawn: `primary` is a solid inked box, `secondary` an outlined one with a
 * faint wash, `tertiary` the label alone. The worked example of the component contract
 * (`docs/contract.md`): it forwards its ref, passes every native prop through, defaults to
 * `type="button"`, takes `size` (sm, md, lg) from the control tokens and shows its state as
 * data attributes.
 * Not for a link styled as plain text (use an `<a>`); `as="a"` with an `href` gives a link
 * that looks like a button. Not for a row of buttons (wrap them in SketchButtonGroup).
 */
import {
  forwardRef,
  useMemo,
  type ComponentPropsWithoutRef,
  type ElementType,
  type MouseEvent,
  type ReactNode,
} from "react";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { fillUnder } from "../_rough/drawnSurface";
import { colors, control, fills, strokes, roughness, space, type SketchControlSize } from "../tokens";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { SketchSpinner } from "./SketchSpinner";

export type ButtonVariant = "primary" | "secondary" | "tertiary";
export type SketchButtonVariant = ButtonVariant;
export type SketchButtonSize = SketchControlSize;

export interface SketchButtonProps extends ComponentPropsWithoutRef<"button"> {
  /** `primary` solid ink, `secondary` (default) outlined, `tertiary` text only. */
  variant?: ButtonVariant;
  /** Default "md". Compact density (`data-density="compact"`) steps every size down. */
  size?: SketchButtonSize;
  /** Render as another element, e.g. `"a"` with an `href` for a link that looks like a button. */
  as?: ElementType;
  /** For `as="a"`. */
  href?: string;
  target?: string;
  rel?: string;
  /** Busy: shows a small spinner, sets `aria-busy` and blocks clicks. */
  loading?: boolean;
  /** Shown before the label, e.g. `<SketchIcon name="plus" size={16} />`. */
  startIcon?: ReactNode;
  /** Shown after the label. */
  endIcon?: ReactNode;
  /** Override the secondary variant's wash, e.g. `fills.mid` for a selected page. */
  fill?: string;
  children?: ReactNode;
}

const SPINNER = { sm: 14, md: 18, lg: 20 } as const;

/* @__PURE__ */
export const SketchButton = forwardRef<HTMLElement, SketchButtonProps>(function SketchButton(
  {
    variant = "secondary",
    size = "md",
    as,
    type,
    disabled,
    loading = false,
    startIcon,
    endIcon,
    fill,
    className,
    style,
    onClick,
    children,
    ...rest
  },
  ref,
) {
  const Tag: ElementType = as ?? "button";
  const isButton = Tag === "button";
  const inert = disabled || loading;
  // An open overlay's trigger (Radix sets aria-expanded + aria-haspopup, or data-state="open", on
  // it) reads as pressed. A plain disclosure button (aria-expanded alone, such as a sidebar's
  // collapse button) does not: being expanded is its resting state, not a press.
  const expanded = rest["aria-expanded"] === true || rest["aria-expanded"] === "true";
  const popup = rest["aria-haspopup"] !== undefined && rest["aria-haspopup"] !== false && rest["aria-haspopup"] !== "false";
  const open = (expanded && popup) || (rest as Record<string, unknown>)["data-state"] === "open";
  const drawn = variant !== "tertiary" || open;

  const { boxRef, svgProps } = useSketchBox<HTMLElement>(
    (rc, { w, h }) => {
      if (!drawn) return null;
      const box = (opts: object) => rc.rectangle(2, 2, w - 4, h - 4, { roughness: roughness.interactive, ...opts });
      const wash = variant === "primary" ? fills.strong : open ? fills.light : (fill ?? fills.faint);
      return [
        rc.rectangle(2, 2, w - 4, h - 4, fillUnder(wash, roughness.interactive)),
        variant === "tertiary"
          ? null
          : box({
              fill: "none",
              stroke: variant === "secondary" && disabled ? colors.border : colors.fg,
              // Secondary is the default button: a heavier line, so it reads as a firm ink
              // border in light and dark.
              strokeWidth: variant === "secondary" ? strokes.bold : strokes.interactive,
            }),
      ];
    },
    [variant, fill, disabled, drawn, open],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (inert) {
      e.preventDefault();
      return;
    }
    onClick?.(e);
  };

  const sizing = control[size];
  const classes = [
    "sketch-interactive",
    variant === "primary" && "sketch-btn-primary",
    "sketch-kb-focus",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Tag
      ref={setRef}
      {...(isButton ? { type: type ?? "button", disabled } : { "aria-disabled": disabled || undefined })}
      {...rest}
      onClick={handleClick}
      aria-busy={loading || undefined}
      data-variant={variant}
      data-pressed={open ? "" : undefined}
      data-size={size}
      data-disabled={disabled ? "" : undefined}
      data-loading={loading ? "" : undefined}
      className={classes}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: space[2],
        padding: `${sizing.paddingY} ${sizing.paddingX}`,
        border: "none",
        background: "none",
        cursor: inert ? "default" : "pointer",
        fontFamily: "inherit",
        fontSize: sizing.text,
        fontWeight: 700,
        textTransform: "uppercase",
        textDecoration: "none",
        whiteSpace: "nowrap",
        userSelect: "none",
        color: variant === "primary" ? colors.bg : colors.fg,
        ...style,
      }}
    >
      {drawn && <svg {...svgProps} />}
      {!disabled && <SketchFocusHalo overhang={drawn ? 3 : 2} />}
      {/* Content dims when disabled; the drawn box keeps its own disabled look. */}
      <span
        style={{
          position: "relative",
          display: "inline-flex",
          alignItems: "center",
          gap: space[2],
          opacity: disabled ? 0.45 : 1,
        }}
      >
        {loading ? (
          // On the inked primary box the spinner draws in paper colour, not ink.
          <span
            aria-hidden="true"
            style={{
              display: "inline-flex",
              ...(variant === "primary" ? ({ "--sketch-fg": colors.bg } as React.CSSProperties) : {}),
            }}
          >
            <SketchSpinner size={SPINNER[size]} />
          </span>
        ) : (
          startIcon
        )}
        {children}
        {endIcon}
      </span>
    </Tag>
  );
});
