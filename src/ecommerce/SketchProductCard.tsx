import { SketchCard, SketchButton } from "../primitives";
import { SketchImagePlaceholder } from "../feedback";
import { SketchPriceTag } from "./SketchPriceTag";
import { colors } from "../tokens";

interface SketchProductCardProps {
  title: string;
  price: string;
  originalPrice?: string;
  onAction?: () => void;
  actionLabel?: string;
  imageWidth?: number;
  imageHeight?: number;
}

export const SketchProductCard = ({
  title,
  price,
  originalPrice,
  onAction,
  actionLabel = "Add to Cart",
  imageWidth = 200,
  imageHeight = 150,
}: SketchProductCardProps) => {
  return (
    <SketchCard
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: 16,
        gap: 12,
      }}
    >
      <SketchImagePlaceholder width={imageWidth} height={imageHeight} />
      <div
        style={{
          fontFamily: "inherit",
          fontSize: "1rem",
          fontWeight: 600,
          color: colors.fg,
          textAlign: "center",
          width: "100%",
        }}
      >
        {title}
      </div>
      <SketchPriceTag price={price} originalPrice={originalPrice} />
      <div style={{ width: "100%", marginTop: 4 }}>
        <SketchButton variant="primary" onClick={onAction}>{actionLabel}</SketchButton>
      </div>
    </SketchCard>
  );
};
