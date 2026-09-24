import { colors, space, typography } from "../tokens";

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
        gap: space[2],
        fontFamily: "inherit",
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
};
