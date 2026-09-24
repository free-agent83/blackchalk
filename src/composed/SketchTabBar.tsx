import { useState } from "react";
import { SketchIcon, SketchDivider } from "../primitives";
import type { IconName } from "../primitives/icon-paths";
import { colors, space, typography } from "../tokens";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";

export interface SketchTabBarItem {
  icon: IconName;
  label: string;
}

interface SketchTabBarProps {
  items: SketchTabBarItem[];
  activeIndex?: number;
  onChange?: (index: number) => void;
  style?: React.CSSProperties;
}

/** Mobile bottom-tab navigation: evenly spaced icon + label tabs with a
 *  hand-drawn top divider. Tracks the active tab itself unless an onChange is
 *  supplied, so it responds to taps in a static sketch. */
export const SketchTabBar = ({ items, activeIndex = 0, onChange, style }: SketchTabBarProps) => {
  const isControlled = onChange !== undefined;
  const [internal, setInternal] = useState(activeIndex);
  const current = isControlled ? activeIndex : internal;
  const select = (i: number) => {
    if (!isControlled) setInternal(i);
    onChange?.(i);
  };

  return (
    <div style={{ fontFamily: "inherit", width: "100%", background: colors.bg, ...style }}>
      <SketchDivider />
      <div style={{ display: "flex", justifyContent: "space-around", alignItems: "stretch" }}>
        {items.map((item, i) => {
          const active = i === current;
          return (
            <button
              key={i}
              type="button"
              onClick={() => select(i)}
              aria-current={active ? "page" : undefined}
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
                cursor: "pointer",
                fontFamily: "inherit",
                color: active ? colors.fg : colors.muted,
                // No extra opacity on inactive tabs — it stacked on top of `muted`
                // and pushed the label below AA contrast. Active/inactive stay
                // distinct via colour (fg vs muted) + font weight.
              }}
            >
              <SketchFocusHalo overhang={2} />
              <SketchIcon name={item.icon} size={22} aria-hidden />
              <span style={{ fontSize: typography.size.xs, fontWeight: active ? 700 : 400 }}>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
