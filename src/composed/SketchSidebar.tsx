/**
 * Vertical navigation list of icon-and-label items; the active item gets a rough.js filled
 * highlight and `aria-current="page"`. An item with an `href` (or an `as`, e.g. a router `Link`)
 * is a link; an item with `children` is a collapsible group of nested items. `collapsed` shrinks
 * the sidebar to icons only (labels stay as accessible names). Name items with `value` and use
 * `value`/`defaultValue`/`onValueChange` to select one, or set `active` on an item yourself.
 * Not for a horizontal bar, use SketchNavBar; not for a plain list with no active-item
 * semantics, use SketchList.
 */
import { forwardRef, useMemo, useState, type ComponentPropsWithoutRef, type MouseEvent, type ReactNode } from "react";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { colors, control, fills, roughness, space, type SketchControlSize } from "../tokens";
import { SketchIcon } from "../primitives";
import type { IconName } from "../primitives/icon-paths";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { useControllable } from "../_util/useControllable";
import { SketchTooltip } from "./SketchTooltip";
import { linkProps, linkTag, type SketchLinkable } from "../_util/link";

export interface SketchSidebarItem extends SketchLinkable {
  icon?: ReactNode | IconName;
  label: string;
  /** Names the item for the sidebar's `value`. */
  value?: string;
  /** Marks the item current by hand. Wins over the sidebar's `value`. */
  active?: boolean;
  disabled?: boolean;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** Nested items. The item becomes a group that opens and closes. */
  children?: SketchSidebarItem[];
  /** For a group: open on first render. A group holding the active item starts open anyway. */
  defaultOpen?: boolean;
}

export type SketchSidebarSize = SketchControlSize;

export interface SketchSidebarProps extends Omit<ComponentPropsWithoutRef<"nav">, "defaultValue" | "onChange"> {
  items: SketchSidebarItem[];
  /** Width in px when open. Default 220. */
  width?: number;
  /** Width in px when `collapsed`. Default 64. */
  collapsedWidth?: number;
  /** Icons only; each label stays as the item's accessible name and shows as a tooltip. */
  collapsed?: boolean;
  /** Default "md". */
  size?: SketchSidebarSize;
  /** The selected item's `value`. Controlled when defined. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

/** A named icon is drawn at the row's control size, so it sits in scale with the label. */
const COLLAPSED_ICON_PX = { sm: 22, md: 26, lg: 30 } as const;

function resolveIcon(icon: ReactNode | IconName, size: SketchSidebarSize, collapsed: boolean): ReactNode {
  // Collapsed, the icon is the whole row: draw it larger, in full ink.
  if (typeof icon === "string") return <SketchIcon name={icon as IconName} size={collapsed ? COLLAPSED_ICON_PX[size] : size} />;
  return icon;
}

/** How far the active wash sits in from the row's left and right edges, in px. */
const WASH_X = 4;

const HIDDEN: React.CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
};

const hasActive = (item: SketchSidebarItem, isActive: (i: SketchSidebarItem) => boolean): boolean =>
  isActive(item) || !!item.children?.some((c) => hasActive(c, isActive));

interface RowProps {
  item: SketchSidebarItem;
  depth: number;
  size: SketchSidebarSize;
  collapsed: boolean;
  isActive: (i: SketchSidebarItem) => boolean;
  select: (i: SketchSidebarItem) => void;
}

function SidebarRow({ item, depth, size, collapsed, isActive, select }: RowProps) {
  const group = !!item.children?.length;
  const active = isActive(item);
  const [open, setOpen] = useState(item.defaultOpen ?? hasActive(item, isActive));
  const interactive = group || !!item.href || !!item.as || !!item.onClick || item.value !== undefined;
  const Tag = linkTag(item, interactive ? "button" : "div");
  const sizing = control[size];

  const { boxRef, svgProps } = useSketchBox<HTMLElement>(
    (rc, { w, h }) =>
      active
        ? // A highlighter stroke: inset on every side, so the wash never reaches the row's edge
          // (or, with the list's own padding, the sidebar's).
          rc.rectangle(WASH_X, 3, Math.max(0, w - WASH_X * 2), Math.max(0, h - 6), { roughness: roughness.loose, fill: fills.ghost, fillStyle: "solid", stroke: "none" })
        : null,
    [active],
  );
  const setRef = useMemo(() => mergeRefs(boxRef), [boxRef]);

  const onClick = (e: MouseEvent<HTMLElement>) => {
    if (item.disabled) {
      e.preventDefault();
      return;
    }
    item.onClick?.(e);
    if (e.defaultPrevented) return;
    if (group) setOpen((o) => !o);
    else select(item);
  };

  const row = (
      <Tag
        ref={setRef}
        {...(interactive ? linkProps(item, Tag) : {})}
        {...(Tag !== "button" && item.disabled ? { "aria-disabled": true } : {})}
        disabled={Tag === "button" ? item.disabled : undefined}
        onClick={interactive ? onClick : undefined}
        aria-current={active && !group ? "page" : undefined}
        aria-expanded={group ? open : undefined}
        data-state={active ? "active" : "inactive"}
        data-disabled={item.disabled ? "" : undefined}
        className={interactive ? "sketch-interactive sketch-kb-focus" : undefined}
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : undefined,
          gap: space[2.5],
          // A nested row is indented whole, wash and all, so Profile and Billing line up.
          width: collapsed || depth === 0 ? "100%" : `calc(100% - ${depth} * ${space[4]})`,
          marginLeft: collapsed || depth === 0 ? undefined : `calc(${depth} * ${space[4]})`,
          boxSizing: "border-box",
          padding: `${sizing.paddingY} ${sizing.paddingX}`,
          background: "none",
          border: "none",
          textAlign: "left",
          textDecoration: "none",
          cursor: !interactive || item.disabled ? "default" : "pointer",
          opacity: item.disabled ? 0.45 : 1,
          color: active ? colors.fg : colors.muted,
          fontWeight: active ? 700 : 400,
          fontFamily: "inherit",
          fontSize: sizing.text,
        }}
      >
        {active && <svg {...svgProps} style={{ ...svgProps.style, zIndex: 0 }} />}
        {interactive && <SketchFocusHalo overhang={2} />}
        {item.icon && (
          <span aria-hidden={collapsed ? true : undefined} style={{ position: "relative", display: "flex", flexShrink: 0, zIndex: 1, color: collapsed || active ? colors.fg : undefined }}>
            {resolveIcon(item.icon, size, collapsed)}
          </span>
        )}
        {!item.icon && collapsed && (
          <span aria-hidden="true" style={{ position: "relative", zIndex: 1 }}>
            {item.label.slice(0, 1)}
          </span>
        )}
        <span style={{ position: "relative", zIndex: 1, ...(collapsed ? HIDDEN : { flex: 1 }) }}>{item.label}</span>
        {group && !collapsed && (
          <span aria-hidden="true" style={{ position: "relative", zIndex: 1, display: "flex", transform: open ? "rotate(180deg)" : undefined }}>
            <SketchIcon name="chevron-down" size={16} />
          </span>
        )}
      </Tag>
  );

  return (
    <li style={{ listStyle: "none" }} data-state={group ? (open ? "open" : "closed") : active ? "active" : "inactive"}>
      {/* Collapsed, the label is the tooltip (hover and keyboard focus), not a native title. */}
      {collapsed ? (
        <SketchTooltip content={item.label} side="right">
          {row}
        </SketchTooltip>
      ) : (
        row
      )}
      {group && open && (
        <ul style={{ margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: space[0.5], paddingTop: space[0.5] }}>
          {item.children!.map((child, i) => (
            <SidebarRow key={child.value ?? `${child.label}-${i}`} item={child} depth={depth + 1} size={size} collapsed={collapsed} isActive={isActive} select={select} />
          ))}
        </ul>
      )}
    </li>
  );
}

/* @__PURE__ */
export const SketchSidebar = forwardRef<HTMLElement, SketchSidebarProps>(function SketchSidebar(
  {
    items,
    width = 220,
    collapsedWidth = 64,
    collapsed = false,
    size = "md",
    value,
    defaultValue,
    onValueChange,
    className,
    style,
    "aria-label": ariaLabel = "Sidebar",
    ...rest
  },
  ref,
) {
  const [current, setCurrent] = useControllable<string | undefined>(value, defaultValue, (v) => {
    if (v !== undefined) onValueChange?.(v);
  });
  const isActive = (i: SketchSidebarItem) => i.active ?? (i.value !== undefined && i.value === current);
  const select = (i: SketchSidebarItem) => {
    if (i.value !== undefined) setCurrent(i.value);
  };

  return (
    <nav
      ref={ref}
      aria-label={ariaLabel}
      data-size={size}
      data-state={collapsed ? "collapsed" : "expanded"}
      className={className}
      {...rest}
      style={{
        width: collapsed ? collapsedWidth : width,
        minHeight: "100%",
        display: "flex",
        flexDirection: "column",
        fontFamily: "inherit",
        ...style,
      }}
    >
      <ul style={{ display: "flex", flexDirection: "column", gap: space[0.5], padding: `${space[2]} ${space[2]}`, margin: 0 }}>
        {items.map((item, i) => (
          <SidebarRow key={item.value ?? `${item.label}-${i}`} item={item} depth={0} size={size} collapsed={collapsed} isActive={isActive} select={select} />
        ))}
      </ul>
    </nav>
  );
});
