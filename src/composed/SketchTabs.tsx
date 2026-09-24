import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SketchTab, SketchDivider } from "../primitives";
import { sketchPanelSpring } from "../animations";
import { space } from "../tokens";

interface SketchTabItem {
  label: string;
  content: ReactNode;
}

interface SketchTabsProps {
  tabs: SketchTabItem[];
  activeIndex?: number;
  onChange?: (index: number) => void;
  /** Accessible name for the tab strip. */
  "aria-label"?: string;
}

export const SketchTabs = ({ tabs, activeIndex, onChange, "aria-label": ariaLabel }: SketchTabsProps) => {
  const [internalIndex, setInternalIndex] = useState(activeIndex ?? 0);
  // Controlled only when both activeIndex and onChange are supplied; otherwise
  // the tab strip switches on its own so it works in a static sketch.
  const isControlled = activeIndex !== undefined && onChange !== undefined;
  const current = isControlled ? activeIndex! : internalIndex;
  const baseId = useId().replace(/:/g, "");
  const tabRefs = useRef<(HTMLDivElement | null)[]>([]);

  const handleChange = (index: number) => {
    if (!isControlled) setInternalIndex(index);
    onChange?.(index);
  };

  // Automatic-activation tablist: arrows move focus and selection together.
  const onTabKeyDown = (i: number) => (e: KeyboardEvent<HTMLDivElement>) => {
    const last = tabs.length - 1;
    let next: number | null = null;
    if (e.key === "ArrowRight") next = i === last ? 0 : i + 1;
    else if (e.key === "ArrowLeft") next = i === 0 ? last : i - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    if (next === null) return;
    e.preventDefault();
    handleChange(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div style={{ fontFamily: "inherit" }}>
      {/* Horizontally scroll the tab strip when it can't fit (mobile pattern):
          inner row is `max-content` so tabs keep their size, outer scrolls. The
          row's gap separates the labels (SketchTab has no horizontal padding).
          NB: overflow-x:auto forces overflow-y to clip, so pad the strip to give
          the keyboard-focus halo room on all sides instead of being cropped
          (8px sideways = SketchTab's halo overhangX). */}
      <div style={{ overflowX: "auto", scrollbarWidth: "none", padding: `${space[1.5]} ${space[2]}` }}>
        <div role="tablist" aria-label={ariaLabel} style={{ display: "flex", width: "max-content", gap: space[6] }}>
          {tabs.map((tab, i) => (
            <SketchTab
              key={i}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              id={`${baseId}-tab-${i}`}
              aria-controls={`${baseId}-panel-${i}`}
              active={current === i}
              tabIndex={current === i ? 0 : -1}
              onClick={() => handleChange(i)}
              onKeyDown={onTabKeyDown(i)}
            >
              {tab.label}
            </SketchTab>
          ))}
        </div>
      </div>
      <SketchDivider />
      <div
        role="tabpanel"
        id={`${baseId}-panel-${current}`}
        aria-labelledby={`${baseId}-tab-${current}`}
        tabIndex={0}
        style={{ padding: `${space[4]} 0`, overflow: "hidden", outline: "none" }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current}
            initial={{ opacity: 0, y: 8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.995 }}
            transition={sketchPanelSpring}
          >
            {tabs[current]?.content}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
