/**
 * Mobile bottom-tab navigation: evenly spaced icon-and-label tabs under a hand-drawn top divider.
 * Each item is a button, or a link when it has an `href` (or an `as`, e.g. a router `Link`), and
 * the current one carries `aria-current="page"`. `value`, `defaultValue` and `onValueChange` name
 * items by string. Not for a desktop tab strip with panels, use SketchTabs.
 */
import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { SketchIcon } from "../primitives";
import { InkRule } from "../_rough/InkRule";
import type { IconName } from "../primitives/icon-paths";
import { colors, space, typography } from "../tokens";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { useControllable } from "../_util/useControllable";
import { warnOnce } from "../_util/warnOnce";
import { linkProps, linkTag, type SketchLinkable } from "../_util/link";

export interface SketchTabBarItem extends SketchLinkable {
  icon: IconName;
  label: string;
  /** Names the item. Defaults to its index as a string. */
  value?: string;
  disabled?: boolean;
}

export interface SketchTabBarProps extends Omit<ComponentPropsWithoutRef<"nav">, "onChange" | "defaultValue"> {
  items: SketchTabBarItem[];
  /** The current item's value. Controlled when defined. */
  value?: string;
  /** The item current first, when uncontrolled. Defaults to the first item. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** @deprecated Use `value` (an item's `value`, or its index as a string). */
  activeIndex?: number;
  /** @deprecated Use `onValueChange`. */
  onChange?: (index: number) => void;
}

const valueOf = (item: SketchTabBarItem, i: number) => item.value ?? String(i);

/* @__PURE__ */
export const SketchTabBar = forwardRef<HTMLElement, SketchTabBarProps>(function SketchTabBar(
  { items, value, defaultValue, onValueChange, activeIndex, onChange, className, style, "aria-label": ariaLabel = "Tabs", ...rest },
  ref,
) {
  if (activeIndex !== undefined || onChange !== undefined) {
    warnOnce("SketchTabBar.indexProps", "SketchTabBar `activeIndex` / `onChange(index)` are deprecated; use `value` / `onValueChange(value)`. They are removed at 1.0.");
  }
  // Legacy: controlled when onChange was given.
  const legacyControlled = onChange !== undefined && items[activeIndex ?? 0];
  const legacyValue = legacyControlled ? valueOf(items[activeIndex ?? 0], activeIndex ?? 0) : undefined;
  const initial = defaultValue ?? (activeIndex !== undefined && items[activeIndex] ? valueOf(items[activeIndex], activeIndex) : items[0] ? valueOf(items[0], 0) : undefined);

  const [current, setCurrent] = useControllable<string | undefined>(value ?? legacyValue, initial, (v) => {
    if (v === undefined) return;
    onValueChange?.(v);
    onChange?.(items.findIndex((it, i) => valueOf(it, i) === v));
  });

  return (
    <nav
      ref={ref}
      aria-label={ariaLabel}
      className={className}
      {...rest}
      style={{ fontFamily: "inherit", width: "100%", ...style }}
    >
      <InkRule />
      <div style={{ display: "flex", justifyContent: "space-around", alignItems: "stretch" }}>
        {items.map((item, i) => {
          const v = valueOf(item, i);
          const active = v === current;
          const Tag = linkTag(item, "button");
          return (
            <Tag
              key={v}
              {...linkProps(item, Tag)}
              disabled={Tag === "button" ? item.disabled : undefined}
              aria-disabled={Tag !== "button" && item.disabled ? true : undefined}
              onClick={() => {
                if (!item.disabled) setCurrent(v);
              }}
              aria-current={active ? "page" : undefined}
              data-state={active ? "active" : "inactive"}
              data-disabled={item.disabled ? "" : undefined}
              className="sketch-interactive sketch-kb-focus"
              style={{
                position: "relative",
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: space[0.5],
                padding: `${space[2]} ${space[1]}`,
                background: "none",
                border: "none",
                cursor: item.disabled ? "default" : "pointer",
                fontFamily: "inherit",
                textDecoration: "none",
                color: colors.fg,
                opacity: item.disabled ? 0.45 : 1,
                // No extra opacity on inactive tabs: it stacked on top of `muted` and pushed the
                // label below AA contrast. Active/inactive stay distinct via colour and weight.
              }}
            >
              <SketchFocusHalo overhang={2} />
              {active && <InkRule bold style={{ position: "absolute", bottom: 3, left: "20%", width: "60%" }} />}
              <SketchIcon name={item.icon} size={28} aria-hidden />
              <span style={{ fontSize: typography.size.sm, fontWeight: active ? 700 : 400 }}>{item.label}</span>
            </Tag>
          );
        })}
      </div>
    </nav>
  );
});
