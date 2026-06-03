import { colors } from "../tokens";

interface SketchPriceTagProps {
  price: string;
  originalPrice?: string;
  currency?: string;
}

export const SketchPriceTag = ({
  price,
  originalPrice,
  currency = "$",
}: SketchPriceTagProps) => {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        gap: 8,
        fontFamily: "inherit",
      }}
    >
      <span
        style={{
          fontSize: "1.15rem",
          fontWeight: 700,
          color: colors.fg,
        }}
      >
        {currency}{price}
      </span>
      {originalPrice && (
        <span
          style={{
            fontSize: "0.9rem",
            color: colors.muted,
            textDecoration: "line-through",
          }}
        >
          {currency}{originalPrice}
        </span>
      )}
    </span>
  );
};
