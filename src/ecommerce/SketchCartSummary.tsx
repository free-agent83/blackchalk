import { SketchCard, SketchDivider, SketchButton } from "../primitives";
import { colors } from "../tokens";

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
      padding: "6px 0",
      fontFamily: "inherit",
      fontSize: bold ? "1.05rem" : "0.95rem",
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
    <SketchCard style={{ padding: 20 }}>
      <div
        style={{
          fontFamily: "inherit",
          fontWeight: 700,
          fontSize: "1.05rem",
          color: colors.fg,
          marginBottom: 8,
        }}
      >
        Order Summary
      </div>
      <Row label="Subtotal" value={subtotal} />
      {tax && <Row label="Tax" value={tax} />}
      {shipping && <Row label="Shipping" value={shipping} />}
      <SketchDivider style={{ margin: "8px 0" }} />
      <Row label="Total" value={total} bold />
      <div style={{ marginTop: 16 }}>
        <SketchButton variant="primary" onClick={onCheckout}>Checkout</SketchButton>
      </div>
    </SketchCard>
  );
};
