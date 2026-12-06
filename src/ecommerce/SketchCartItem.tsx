/**
 * One cart line: image, name, price and a working plus/minus quantity stepper, with an optional remove button.
 * Not for the order-level totals card, use SketchCartSummary instead.
 * `onQuantityChange` drives the stepper; the remove button only renders when `onRemove` is supplied.
 * Forwards its ref to the root `<div>` and passes native props through (`docs/contract.md`).
 */
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { SketchButton, SketchIcon } from "../primitives";
import { SketchImagePlaceholder } from "../feedback";
import { colors, space, typography } from "../tokens";

export interface SketchCartItemProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  name: ReactNode;
  price: string;
  quantity: number;
  onQuantityChange?: (qty: number) => void;
  onRemove?: () => void;
}

/* @__PURE__ */
export const SketchCartItem = forwardRef<HTMLDivElement, SketchCartItemProps>(function SketchCartItem({
  name,
  price,
  quantity,
  onQuantityChange,
  onRemove,
  style,
  ...rest
}, ref) {
  return (
    <div
      ref={ref}
      {...rest}
      style={{
        display: "flex",
        alignItems: "center",
        gap: space[4],
        padding: `${space[2]} 0`,
        fontFamily: "inherit",
        ...style,
      }}
    >
      <SketchImagePlaceholder width={64} height={64} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: typography.size.md,
            fontWeight: 600,
            color: colors.fg,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {name}
        </div>
        <div style={{ fontSize: typography.size.sm, color: colors.muted, marginTop: space[0.5] }}>
          ${price}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: space[1] }}>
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
            fontSize: typography.size.md,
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
          aria-label={typeof name === "string" ? `Remove ${name}` : "Remove item"}
          onClick={onRemove}
          style={{ display: "flex", alignItems: "center", padding: space[2] }}
        >
          <SketchIcon name="close" size={16} aria-hidden />
        </SketchButton>
      )}
    </div>
  );
});
