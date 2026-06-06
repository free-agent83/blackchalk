import { useState, type ReactNode, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SketchIcon, SketchDivider } from "../primitives";
import { colors } from "../tokens";
import { sketchPanelSpring } from "../animations";

export interface SketchAccordionItem {
  title: string;
  content: ReactNode;
}

interface SketchAccordionProps {
  items: SketchAccordionItem[];
  /** Allow multiple panels open at once (default: single-open). */
  allowMultiple?: boolean;
  /** Indices open on first render. */
  defaultOpen?: number[];
  style?: React.CSSProperties;
}

/** Expand/collapse sections. Hand-drawn dividers between rows, chevron that
 *  rotates, smooth height animation. Single-open by default. */
export const SketchAccordion = ({ items, allowMultiple = false, defaultOpen = [], style }: SketchAccordionProps) => {
  const [open, setOpen] = useState<Set<number>>(() => new Set(defaultOpen));

  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(allowMultiple ? prev : []);
      if (prev.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>, i: number) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle(i);
    }
  };

  return (
    <div style={{ fontFamily: "inherit", width: "100%", ...style }}>
      {items.map((item, i) => {
        const isOpen = open.has(i);
        return (
          <div key={i}>
            {i > 0 && <SketchDivider />}
            <div
              role="button"
              tabIndex={0}
              aria-expanded={isOpen}
              className="sketch-interactive"
              onClick={() => toggle(i)}
              onKeyDown={(e) => onKeyDown(e, i)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                padding: "12px 4px",
                cursor: "pointer",
                fontWeight: 600,
                color: colors.fg,
              }}
            >
              <span>{item.title}</span>
              <motion.span
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={sketchPanelSpring}
                style={{ display: "inline-flex", flexShrink: 0 }}
              >
                <SketchIcon name="chevron-down" size={18} aria-hidden />
              </motion.span>
            </div>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key="content"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={sketchPanelSpring}
                  style={{ overflow: "hidden" }}
                >
                  <div style={{ padding: "0 4px 14px", color: colors.muted, fontSize: "0.9rem", lineHeight: 1.5 }}>
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};
