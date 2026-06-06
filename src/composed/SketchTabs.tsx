import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SketchTab, SketchDivider } from "../primitives";
import { sketchPanelSpring } from "../animations";

interface SketchTabItem {
  label: string;
  content: ReactNode;
}

interface SketchTabsProps {
  tabs: SketchTabItem[];
  activeIndex?: number;
  onChange?: (index: number) => void;
}

export const SketchTabs = ({ tabs, activeIndex, onChange }: SketchTabsProps) => {
  const [internalIndex, setInternalIndex] = useState(activeIndex ?? 0);
  // Controlled only when both activeIndex and onChange are supplied; otherwise
  // the tab strip switches on its own so it works in a static sketch.
  const isControlled = activeIndex !== undefined && onChange !== undefined;
  const current = isControlled ? activeIndex! : internalIndex;

  const handleChange = (index: number) => {
    if (!isControlled) setInternalIndex(index);
    onChange?.(index);
  };

  return (
    <div style={{ fontFamily: "inherit" }}>
      {/* Horizontally scroll the tab strip when it can't fit (mobile pattern):
          inner row is `max-content` so tabs keep their size, outer scrolls. */}
      <div style={{ overflowX: "auto", scrollbarWidth: "none" }}>
        <div style={{ display: "flex", width: "max-content" }}>
          {tabs.map((tab, i) => (
            <SketchTab
              key={i}
              active={current === i}
              onClick={() => handleChange(i)}
            >
              {tab.label}
            </SketchTab>
          ))}
        </div>
      </div>
      <SketchDivider />
      <div style={{ padding: "16px 0", overflow: "hidden" }}>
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
