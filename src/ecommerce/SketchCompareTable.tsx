import { colors, fills } from "../tokens";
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
          padding: "10px 0",
        }}
      >
        <div style={{ flex: 1, padding: "0 14px", fontSize: "0.9rem" }} />
        {products.map((product) => (
          <div
            key={product.name}
            style={{
              flex: 1,
              padding: "0 14px",
              textAlign: "center",
              color: colors.fg,
              fontSize: "0.95rem",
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
              padding: "8px 0",
              backgroundColor: i % 2 === 0 ? fills.ghost : "transparent",
            }}
          >
            <div
              style={{
                flex: 1,
                padding: "0 14px",
                color: colors.muted,
                fontSize: "0.85rem",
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
                  padding: "0 14px",
                  textAlign: "center",
                  color: colors.fg,
                  fontSize: "0.9rem",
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
