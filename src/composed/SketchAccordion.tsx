/**
 * Expand/collapse sections: hand-drawn dividers between rows, a chevron that turns, and a height
 * animation (none in `blackchalk/static`). `type="single"` (default) opens one at a time and `value`
 * is a string ("" is none open); `type="multiple"` takes a string[]. Items are named by `value`
 * (default: index as a string). Not for switching one panel at a time in a strip, use SketchTabs.
 */
import { forwardRef, useId, type ComponentPropsWithoutRef, type KeyboardEvent, type ReactNode } from "react";
import { motion } from "motion/react";
import { SketchIcon } from "../primitives";
import { InkRule } from "../_rough/InkRule";
import { colors, control, space, typography, type SketchControlSize } from "../tokens";
import { sketchPanelSpring } from "../animations";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { useControllable } from "../_util/useControllable";
import { warnOnce } from "../_util/warnOnce";

export interface SketchAccordionItem {
  title: ReactNode;
  content: ReactNode;
  /** Names the item. Defaults to its index as a string. */
  value?: string;
  disabled?: boolean;
}

export type SketchAccordionSize = SketchControlSize;

interface AccordionBase extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange"> {
  items: SketchAccordionItem[];
  /** Default "md". */
  size?: SketchAccordionSize;
  /** @deprecated Use `type="multiple"`. */
  allowMultiple?: boolean;
  /** @deprecated Use `defaultValue`; this takes indices. */
  defaultOpen?: number[];
}

export interface SketchAccordionSingleProps extends AccordionBase {
  type?: "single";
  /** The open item's value, "" for none. Controlled when defined. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Whether the open item can be closed again. Default true. */
  collapsible?: boolean;
}

export interface SketchAccordionMultipleProps extends AccordionBase {
  type: "multiple";
  /** The open items' values. Controlled when defined. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  collapsible?: never;
}

export type SketchAccordionProps = SketchAccordionSingleProps | SketchAccordionMultipleProps;

const valueOf = (item: SketchAccordionItem, i: number) => item.value ?? String(i);
const none: string[] = [];

/* @__PURE__ */
export const SketchAccordion = forwardRef<HTMLDivElement, SketchAccordionProps>(function SketchAccordion(props, ref) {
  const {
    items,
    size = "md",
    allowMultiple,
    defaultOpen,
    type: typeProp,
    value: valueProp,
    defaultValue: defaultProp,
    onValueChange,
    collapsible: _collapsible,
    className,
    style,
    onKeyDown,
    ...rest
  } = props as AccordionBase & {
    type?: "single" | "multiple";
    value?: string | string[];
    defaultValue?: string | string[];
    onValueChange?: (v: string | string[]) => void;
    collapsible?: boolean;
  };
  const collapsible = _collapsible ?? true;
  if (allowMultiple !== undefined || defaultOpen !== undefined) {
    warnOnce("SketchAccordion.legacy", "SketchAccordion `allowMultiple` / `defaultOpen` are deprecated; use `type=\"multiple\"` and `defaultValue`. They are removed at 1.0.");
  }
  const type = typeProp ?? (allowMultiple ? "multiple" : "single");
  const multiple = type === "multiple";
  const baseId = useId().replace(/:/g, "");

  const legacyOpen = defaultOpen?.map((i) => (items[i] ? valueOf(items[i], i) : String(i)));
  // Held as a list in both modes; single mode only ever has zero or one entry.
  const toList = (v: string | string[] | undefined): string[] | undefined =>
    v === undefined ? undefined : Array.isArray(v) ? v : v === "" ? [] : [v];
  const initial = toList(defaultProp) ?? (multiple ? legacyOpen : legacyOpen?.slice(0, 1)) ?? none;
  const [open, setOpen] = useControllable<string[]>(toList(valueProp), initial, (list) => {
    onValueChange?.(multiple ? list : (list[0] ?? ""));
  });

  const toggle = (v: string) => {
    const isOpen = open.includes(v);
    if (multiple) setOpen(isOpen ? open.filter((x) => x !== v) : [...open, v]);
    else if (isOpen) {
      if (collapsible) setOpen([]);
    } else setOpen([v]);
  };

  // Up/Down/Home/End move between headers (the WAI-ARIA accordion pattern).
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    const heads = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[data-accordion-trigger]:not(:disabled)"));
    const i = heads.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    let to: number | null = null;
    if (e.key === "ArrowDown") to = (i + 1) % heads.length;
    else if (e.key === "ArrowUp") to = (i - 1 + heads.length) % heads.length;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = heads.length - 1;
    if (to === null) return;
    e.preventDefault();
    heads[to].focus();
  };

  const sizing = control[size];

  return (
    <div
      ref={ref}
      data-orientation="vertical"
      data-size={size}
      data-type={type}
      className={className}
      {...rest}
      onKeyDown={handleKeyDown}
      style={{ fontFamily: "inherit", width: "100%", ...style }}
    >
      {items.map((item, i) => {
        const v = valueOf(item, i);
        const isOpen = open.includes(v);
        const state = isOpen ? "open" : "closed";
        return (
          <div key={v} data-state={state} data-disabled={item.disabled ? "" : undefined}>
            {i > 0 && <InkRule />}
            <button
              type="button"
              id={`${baseId}-header-${i}`}
              data-accordion-trigger=""
              data-state={state}
              disabled={item.disabled}
              aria-expanded={isOpen}
              aria-controls={`${baseId}-panel-${i}`}
              className="sketch-interactive sketch-kb-focus"
              onClick={() => toggle(v)}
              style={{
                position: "relative",
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: space[3],
                padding: `${sizing.paddingY} ${space[1]}`,
                background: "none",
                border: "none",
                textAlign: "left",
                fontFamily: "inherit",
                fontSize: sizing.text,
                cursor: item.disabled ? "default" : "pointer",
                opacity: item.disabled ? 0.45 : 1,
                fontWeight: 600,
                color: colors.fg,
              }}
            >
              <SketchFocusHalo overhang={2} />
              <span>{item.title}</span>
              <motion.span
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={sketchPanelSpring}
                style={{ display: "inline-flex", flexShrink: 0 }}
              >
                <SketchIcon name="chevron-down" size={size === "sm" ? 20 : size === "lg" ? 28 : 24} aria-hidden />
              </motion.span>
            </button>
            <motion.div
              id={`${baseId}-panel-${i}`}
              role="region"
              aria-labelledby={`${baseId}-header-${i}`}
              data-state={state}
              // Collapsed content stays in the DOM for the height animation, but `inert` keeps it
              // out of the tab order and the accessibility tree.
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
});
