import { colors, fills, space, typography } from "../tokens";
import { SketchCard, SketchDivider } from "../primitives";

interface Product {
  name: string;
  attributes: Record<string, string>;
}

interface SketchCompareTableProps {
  products: Product[];
  attributes: string[];
}

export const SketchCompareTable = ({
  products,
  attributes,
}: SketchCompareTableProps) => {
  return (
    <SketchCard block padding={0} style={{ overflow: "auto", fontFamily: "inherit" }}>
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
};
