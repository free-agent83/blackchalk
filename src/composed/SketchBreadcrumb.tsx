import { colors } from "../tokens";

interface SketchBreadcrumbItem {
  label: string;
  onClick?: () => void;
}

interface SketchBreadcrumbProps {
  items: SketchBreadcrumbItem[];
}

export const SketchBreadcrumb = ({ items }: SketchBreadcrumbProps) => {
  return (
    <nav
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 6,
        fontFamily: "inherit",
        fontSize: "0.9rem",
      }}
    >
      {items.map((item, i) => (
        <span key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {i > 0 && (
            <span style={{ color: colors.muted, userSelect: "none" }}>/</span>
          )}
          {item.onClick ? (
            <span
              className="sketch-interactive"
              onClick={item.onClick}
              style={{
                cursor: "pointer",
                color: colors.fg,
                fontWeight: i === items.length - 1 ? 700 : 400,
                textDecoration: i < items.length - 1 ? "underline" : "none",
              }}
            >
              {item.label}
            </span>
          ) : (
            <span
              style={{
                color: i === items.length - 1 ? colors.fg : colors.muted,
                fontWeight: i === items.length - 1 ? 700 : 400,
              }}
            >
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
};
