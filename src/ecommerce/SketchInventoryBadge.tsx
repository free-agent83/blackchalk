/**
 * Wraps SketchBadge, mapping a stock status to a label and badge variant.
 * Not for a generic badge, use SketchBadge; not for fulfilment stage, use SketchOrderStatus.
 * `status` is required: one of "in-stock", "low-stock" or "out-of-stock".
 */
import { SketchBadge } from "../composed";

interface SketchInventoryBadgeProps {
  status: "in-stock" | "low-stock" | "out-of-stock";
}

const statusConfig: Record<
  SketchInventoryBadgeProps["status"],
  { label: string; variant: "default" | "muted" }
> = {
  "in-stock": { label: "In Stock", variant: "default" },
  "low-stock": { label: "Low Stock", variant: "default" },
  "out-of-stock": { label: "Out of Stock", variant: "muted" },
};

export const SketchInventoryBadge = ({ status }: SketchInventoryBadgeProps) => {
  const { label, variant } = statusConfig[status];
  return <SketchBadge variant={variant}>{label}</SketchBadge>;
};
