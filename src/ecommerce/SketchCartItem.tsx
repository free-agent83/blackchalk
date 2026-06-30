import { SketchButton, SketchIcon } from "../primitives";
import { SketchImagePlaceholder } from "../feedback";
import { colors } from "../tokens";

interface SketchCartItemProps {
  name: string;
  price: string;
  quantity: number;
  onQuantityChange?: (qty: number) => void;
  onRemove?: () => void;
}

export const SketchCartItem = ({
  name,
  price,
  quantity,
  onQuantityChange,
  onRemove,
}: SketchCartItemProps) => {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "8px 0",
        fontFamily: "inherit",
      }}
    >
      <SketchImagePlaceholder width={64} height={64} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: "0.95rem",
            fontWeight: 600,
            color: colors.fg,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {name}
        </div>
        <div style={{ fontSize: "0.85rem", color: colors.muted, marginTop: 2 }}>
          ${price}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <SketchButton
          aria-label="Decrease quantity"
          onClick={() => onQuantityChange?.(Math.max(0, quantity - 1))}
        >
          -
        </SketchButton>
        <span
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            alignSelf: "stretch",
            minWidth: 28,
            fontSize: "0.95rem",
            color: colors.fg,
          }}
        >
          {quantity}
        </span>
        <SketchButton aria-label="Increase quantity" onClick={() => onQuantityChange?.(quantity + 1)}>
          +
        </SketchButton>
      </div>
      {onRemove && (
        <SketchButton
          variant="tertiary"
          aria-label={`Remove ${name}`}
          onClick={onRemove}
          style={{ display: "flex", alignItems: "center", padding: 8 }}
        >
          <SketchIcon name="close" size={16} aria-hidden />
        </SketchButton>
      )}
    </div>
  );
};
