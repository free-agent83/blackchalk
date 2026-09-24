/**
 * Order summary card: subtotal, tax, shipping and total rows, plus a Checkout button.
 * Not for a single line item, use SketchCartItem instead.
 * `tax` and `shipping` rows only render when supplied; `subtotal` and `total` are required, and `onCheckout` fires the Checkout button.
 */
import { SketchCard, SketchDivider, SketchButton } from "../primitives";
import { colors, space, typography } from "../tokens";

interface SketchCartSummaryProps {
  subtotal: string;
  tax?: string;
  shipping?: string;
  total: string;
  onCheckout?: () => void;
}

const Row = ({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) => (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: `${space[1.5]} 0`,
      fontFamily: "inherit",
      fontSize: typography.size.md,
      fontWeight: bold ? 700 : 400,
      color: colors.fg,
    }}
  >
    <span>{label}</span>
    <span>${value}</span>
  </div>
);

export const SketchCartSummary = ({
  subtotal,
  tax,
  shipping,
  total,
  onCheckout,
}: SketchCartSummaryProps) => {
  return (
    <SketchCard style={{ padding: space[5] }}>
      <div
        style={{
          fontFamily: "inherit",
          fontWeight: 700,
          fontSize: typography.size.md,
          color: colors.fg,
          marginBottom: space[2],
        }}
      >
        Order Summary
      </div>
      <Row label="Subtotal" value={subtotal} />
      {tax && <Row label="Tax" value={tax} />}
      {shipping && <Row label="Shipping" value={shipping} />}
      <SketchDivider style={{ margin: `${space[2]} 0` }} />
      <Row label="Total" value={total} bold />
      <div style={{ marginTop: space[4] }}>
        <SketchButton variant="primary" onClick={onCheckout}>Checkout</SketchButton>
      </div>
    </SketchCard>
  );
};
