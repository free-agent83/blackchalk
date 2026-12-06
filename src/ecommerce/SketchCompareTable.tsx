/**
 * Side-by-side comparison of products across named attributes, one column per product and one
 * striped row per attribute (a missing value shows "-").
 * Not for tabular data in general, use SketchTable. Forwards its ref to the card and passes native
 * props through (`docs/contract.md`).
 */
import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { colors, fills, space, typography } from "../tokens";
import { SketchCard, SketchDivider } from "../primitives";

export interface SketchCompareProduct {
  name: string;
  attributes: Record<string, string>;
}

export interface SketchCompareTableProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  products: SketchCompareProduct[];
  attributes: string[];
}

/* @__PURE__ */
export const SketchCompareTable = forwardRef<HTMLElement, SketchCompareTableProps>(function SketchCompareTable({
  products,
  attributes,
  style,
  ...rest
}, ref) {
  return (
    <SketchCard ref={ref} block padding={0} {...rest} style={{ overflow: "auto", fontFamily: "inherit", ...style }}>
      {/* Header row */}
      <div
        style={{
          display: "flex",
          padding: `${space[2.5]} 0`,
        }}
      >
        <div style={{ flex: 1, padding: `0 ${space[3.5]}`, fontSize: typography.size.md }} />
        {products.map((product) => (
          <div
            key={product.name}
            style={{
              flex: 1,
              padding: `0 ${space[3.5]}`,
              textAlign: "center",
              color: colors.fg,
              fontSize: typography.size.md,
              fontWeight: 700,
            }}
          >
            {product.name}
          </div>
        ))}
      </div>

      {/* Attribute rows with SketchDivider between each */}
      {attributes.map((attr, i) => (
        <div key={attr}>
          <SketchDivider />
          <div
            style={{
              display: "flex",
              padding: `${space[2]} 0`,
              backgroundColor: i % 2 === 0 ? fills.ghost : "transparent",
            }}
          >
            <div
              style={{
                flex: 1,
                padding: `0 ${space[3.5]}`,
                color: colors.muted,
                fontSize: typography.size.sm,
                fontWeight: 600,
              }}
            >
              {attr}
            </div>
            {products.map((product) => (
              <div
                key={product.name}
                style={{
                  flex: 1,
                  padding: `0 ${space[3.5]}`,
                  textAlign: "center",
                  color: colors.fg,
                  fontSize: typography.size.md,
                }}
              >
                {product.attributes[attr] ?? "-"}
              </div>
            ))}
          </div>
        </div>
      ))}
    </SketchCard>
  );
});
