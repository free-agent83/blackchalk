/**
 * Vertical navigation list of icon-and-label items; the active item gets a rough.js filled highlight.
 * Not for a horizontal bar, use SketchNavBar; not for a generic list with no active-icon semantics, use SketchList.
 * `items` is required, each with a `label` and optional `icon`, `active` state and `onClick`.
 */
import { useRef, useEffect, useState, type ReactNode } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, fills, roughness, space, typography } from "../tokens";
import { SketchIcon } from "../primitives";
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

const SidebarItemEl = ({ item }: { item: SketchSidebarItem }) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    const measure = () => setSize({ w: Math.round(el.offsetWidth), h: Math.round(el.offsetHeight) });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !item.active || size.w === 0 || size.h === 0) return;
    svg.innerHTML = "";
    const rc = sketchSvg(svg);
    svg.appendChild(
      rc.rectangle(2, 2, size.w - 4, size.h - 4, {
        roughness: roughness.loose,
        fill: fills.ghost,
        fillStyle: "solid",
        stroke: "none",
      })
    );
  }, [size, item.active]);

  return (
    <div
      ref={rowRef}
      className={item.onClick ? "sketch-interactive" : undefined}
      onClick={item.onClick}
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        gap: space[2.5],
        padding: `${space[2.5]} ${space[4]}`,
        cursor: item.onClick ? "pointer" : "default",
        color: item.active ? colors.fg : colors.muted,
        fontWeight: item.active ? 700 : 400,
        fontFamily: "inherit",
        fontSize: typography.size.md,
      }}
    >
      {item.active && (
        <svg
          ref={svgRef}
          width={size.w}
          height={size.h}
          style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none", zIndex: 0 }}
        />
      )}
      {item.icon && (
        <span style={{ position: "relative", display: "flex", flexShrink: 0, zIndex: 1 }}>
          {resolveIcon(item.icon)}
        </span>
      )}
      <span style={{ position: "relative", zIndex: 1 }}>{item.label}</span>
    </div>
  );
};

interface SketchSidebarProps {
  items: SketchSidebarItem[];
  width?: number;
}

export const SketchSidebar = ({ items, width = 220 }: SketchSidebarProps) => {
  return (
    <div
      style={{
        width,
        minHeight: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <nav style={{ display: "flex", flexDirection: "column", gap: space[0.5], padding: `${space[2]} 0` }}>
        {items.map((item, i) => (
          <SidebarItemEl key={i} item={item} />
        ))}
      </nav>
    </div>
  );
};
