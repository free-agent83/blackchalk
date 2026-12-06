/**
 * A product tile: image, title, price (with an optional struck-through original) and an action button.
 * Not for a cart row, use SketchCartItem; for a grid of tiles, wrap them in SketchProductGrid.
 * Forwards its ref to the card and passes native props through (`docs/contract.md`).
 */
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { SketchCard, SketchButton } from "../primitives";
import { SketchImagePlaceholder } from "../feedback";
import { SketchPriceTag } from "./SketchPriceTag";
import { colors, space, typography } from "../tokens";

export interface SketchProductCardProps extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
  title: ReactNode;
  price: string;
  originalPrice?: string;
  onAction?: () => void;
  actionLabel?: string;
  /** Optional max width (px) for the image; by default it fills the card. */
  imageWidth?: number;
  /** Image height (px). The image always fills the card width responsively. */
  imageHeight?: number;
}

/* @__PURE__ */
export const SketchProductCard = forwardRef<HTMLElement, SketchProductCardProps>(function SketchProductCard({
  title,
  price,
  originalPrice,
  onAction,
  actionLabel = "Add to Cart",
  imageWidth,
  imageHeight = 150,
  style,
  ...rest
}, ref) {
  return (
    <SketchCard
      ref={ref}
      block
      {...rest}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "stretch",
        padding: space[4],
        gap: space[3],
        ...style,
      }}
    >
      {/* Fluid image: fills the card width (capped at imageWidth if provided),
          so the card reflows with its grid cell instead of leaving whitespace
          around a fixed-size thumbnail. */}
      <div style={{ width: "100%", maxWidth: imageWidth, alignSelf: "center" }}>
        <SketchImagePlaceholder width="100%" height={imageHeight} />
      </div>
      <div
        style={{
          fontFamily: "inherit",
          fontSize: typography.size.md,
          fontWeight: 600,
          color: colors.fg,
          textAlign: "center",
          width: "100%",
        }}
      >
        {title}
      </div>
      <div style={{ display: "flex", justifyContent: "center", width: "100%" }}>
        <SketchPriceTag price={price} originalPrice={originalPrice} />
      </div>
      <div style={{ width: "100%", marginTop: space[1] }}>
        <SketchButton variant="primary" onClick={onAction}>{actionLabel}</SketchButton>
      </div>
    </SketchCard>
  );
});
