import { SketchButton } from "../primitives";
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
        <div style={{ width: 32, height: 32 }}>
          <SketchButton
            onClick={() => onQuantityChange?.(Math.max(0, quantity - 1))}
          >
            -
          </SketchButton>
        </div>
        <span
          style={{
            minWidth: 28,
            textAlign: "center",
            fontSize: "0.95rem",
            color: colors.fg,
          }}
        >
          {quantity}
        </span>
        <div style={{ width: 32, height: 32 }}>
          <SketchButton onClick={() => onQuantityChange?.(quantity + 1)}>
            +
          </SketchButton>
        </div>
      </div>
      {onRemove && (
        <div style={{ width: 36 }}>
          <SketchButton onClick={onRemove}>×</SketchButton>
        </div>
      )}
    </div>
  );
};
