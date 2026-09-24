import { useId, useState, type ReactNode, type KeyboardEvent } from "react";
import { motion } from "motion/react";
import { SketchIcon, SketchDivider } from "../primitives";
import { colors, space, typography } from "../tokens";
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
  const baseId = useId().replace(/:/g, "");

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
              id={`${baseId}-header-${i}`}
              tabIndex={0}
              aria-expanded={isOpen}
              aria-controls={`${baseId}-panel-${i}`}
              className="sketch-interactive"
              onClick={() => toggle(i)}
              onKeyDown={(e) => onKeyDown(e, i)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: space[3],
                padding: `${space[3]} ${space[1]}`,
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
            <motion.div
              id={`${baseId}-panel-${i}`}
              role="region"
              aria-labelledby={`${baseId}-header-${i}`}
              // Collapsed content stays in the DOM for the height animation, but
              // `inert` keeps it out of the tab order and the accessibility tree.
              inert={!isOpen ? true : undefined}
              initial={false}
              animate={isOpen ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
              transition={sketchPanelSpring}
              style={{ overflow: "hidden" }}
            >
              <div style={{ padding: `0 ${space[1]} ${space[3.5]}`, color: colors.muted, fontSize: typography.size.md, lineHeight: 1.5 }}>
                {item.content}
              </div>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
};
