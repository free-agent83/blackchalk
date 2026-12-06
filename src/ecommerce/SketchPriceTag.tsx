/**
 * Inline price display, with an optional struck-through original price to show a discount.
 * Not for a full product tile, use SketchProductCard for that instead.
 * `price` is required; `originalPrice`, when supplied, renders struck through beside it, and
 * `currency` defaults to "$". Forwards its ref to the root `<span>` and passes native props through.
 */
import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { colors, space, typography } from "../tokens";

export interface SketchPriceTagProps extends ComponentPropsWithoutRef<"span"> {
  price: string;
  originalPrice?: string;
  currency?: string;
}

/* @__PURE__ */
export const SketchPriceTag = forwardRef<HTMLSpanElement, SketchPriceTagProps>(function SketchPriceTag(
  { price, originalPrice, currency = "$", style, ...rest },
  ref,
) {
  return (
    <span
      ref={ref}
      {...rest}
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        gap: space[2],
        fontFamily: "inherit",
        ...style,
      }}
    >
      <span
        style={{
          fontSize: typography.size.lg,
          fontWeight: 700,
          color: colors.fg,
        }}
      >
        {currency}{price}
      </span>
      {originalPrice && (
        <span
          style={{
            fontSize: typography.size.md,
            color: colors.muted,
            textDecoration: "line-through",
          }}
        >
          {currency}{originalPrice}
        </span>
      )}
    </span>
  );
});
