/**
 * Wraps SketchBadge, mapping a stock status to a label and badge variant.
 * Not for a generic badge, use SketchBadge; not for fulfilment stage, use SketchOrderStatus.
 * `status` is required: one of "in-stock", "low-stock" or "out-of-stock". Forwards its ref to the
 * badge and passes native props through.
 */
import { forwardRef } from "react";
import { SketchBadge, type SketchBadgeProps } from "../composed";

export type SketchInventoryStatus = "in-stock" | "low-stock" | "out-of-stock";

export interface SketchInventoryBadgeProps extends Omit<SketchBadgeProps, "variant" | "children"> {
  status: SketchInventoryStatus;
}

const statusConfig: Record<SketchInventoryStatus, { label: string; variant: "default" | "muted" }> = {
  "in-stock": { label: "In Stock", variant: "default" },
  "low-stock": { label: "Low Stock", variant: "default" },
  "out-of-stock": { label: "Out of Stock", variant: "muted" },
};

/* @__PURE__ */
export const SketchInventoryBadge = forwardRef<HTMLSpanElement, SketchInventoryBadgeProps>(function SketchInventoryBadge(
  { status, ...rest },
  ref,
) {
  const { label, variant } = statusConfig[status];
  return (
    <SketchBadge ref={ref} data-status={status} {...rest} variant={variant}>
      {label}
    </SketchBadge>
  );
});
