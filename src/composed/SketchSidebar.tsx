import type { ReactNode } from "react";
import { colors } from "../tokens";
import { SketchCard, SketchIcon } from "../primitives";
import type { IconName } from "../primitives/icon-paths";

interface SketchSidebarItem {
  icon?: ReactNode | IconName;
  label: string;
  active?: boolean;
  onClick?: () => void;
}

function resolveIcon(icon: ReactNode | IconName): ReactNode {
  if (typeof icon === "string") return <SketchIcon name={icon as IconName} size={16} />;
  return icon;
}

interface SketchSidebarProps {
  items: SketchSidebarItem[];
  width?: number;
}

export const SketchSidebar = ({ items, width = 220 }: SketchSidebarProps) => {
  return (
    <SketchCard
      style={{
        width,
        minHeight: "100%",
        padding: 0,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <nav style={{ display: "flex", flexDirection: "column", gap: 2, padding: "8px 0" }}>
        {items.map((item, i) => (
          <div
            key={i}
            className={item.onClick ? "sketch-interactive" : undefined}
            onClick={item.onClick}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 16px",
              cursor: item.onClick ? "pointer" : "default",
              backgroundColor: item.active ? colors.light : "transparent",
              color: item.active ? colors.fg : colors.muted,
              fontWeight: item.active ? 700 : 400,
              fontFamily: "inherit",
              fontSize: "0.95rem",
            }}
          >
            {item.icon && <span style={{ display: "flex", flexShrink: 0 }}>{resolveIcon(item.icon)}</span>}
            <span>{item.label}</span>
          </div>
        ))}
      </nav>
    </SketchCard>
  );
};
