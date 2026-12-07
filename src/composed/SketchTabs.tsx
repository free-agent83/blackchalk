/**
 * Tabbed panel switcher: an ARIA tablist (arrows, Home and End move and select; vertical sets use
 * Up and Down) with the active panel under it, or beside it when `orientation="vertical"`.
 * Give it a `tabs` array, or build the parts yourself: `SketchTabsList` holding `SketchTab`s, and a
 * `SketchTabsContent` per panel. `value`, `defaultValue` and `onValueChange` name tabs by string.
 * Several sets on one page keep their own sliding underline. Not for a single tab, use
 * SketchTab; not for mobile bottom navigation, use SketchTabBar.
 */
import {
  forwardRef,
  useId,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { motion } from "motion/react";
import { SketchTab, SketchDivider } from "../primitives";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { space } from "../tokens";
import { useControllable } from "../_util/useControllable";
import { warnOnce } from "../_util/warnOnce";
import { TabsContext, tabDomId, useTabsContext, type TabsContextValue } from "../_util/tabsContext";

export interface SketchTabItem {
  label: ReactNode;
  content: ReactNode;
  /** Names the tab. Defaults to its index as a string ("0", "1"…). */
  value?: string;
  disabled?: boolean;
}

export type SketchTabsOrientation = "horizontal" | "vertical";

export interface SketchTabsProps extends Omit<ComponentPropsWithoutRef<"div">, "onChange" | "defaultValue"> {
  /** The data-driven form: one tab and one panel per item. Leave it out to compose the parts. */
  tabs?: SketchTabItem[];
  /** The selected tab's value. Controlled when defined. */
  value?: string;
  /** The tab selected first, when uncontrolled. Defaults to the first tab. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Default "horizontal". Vertical puts the strip on the left and uses Up/Down keys. */
  orientation?: SketchTabsOrientation;
  /** Parts form: a SketchTabsList and SketchTabsContent panels. */
  children?: ReactNode;
  /** @deprecated Use `value` (a tab's `value`, or its index as a string). */
  activeIndex?: number;
  /** @deprecated Use `onValueChange`. */
  onChange?: (index: number) => void;
}

/** A tab panel: focusable, and shows the drawn halo (not an outline) when keyboard focus lands on it. */
const TabPanel = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<"div">>(function TabPanel(
  { style, children, onFocus, onBlur, onKeyDown, onPointerDown, ...rest },
  ref,
) {
  const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();
  // Focus on something inside the panel is that thing's to show.
  const own = (e: { target: EventTarget; currentTarget: EventTarget }) => e.target === e.currentTarget;
  return (
    <div
      ref={ref}
      tabIndex={0}
      {...rest}
      onFocus={(e: FocusEvent<HTMLDivElement>) => {
        if (own(e)) focusBind.onFocus();
        onFocus?.(e);
      }}
      onBlur={(e: FocusEvent<HTMLDivElement>) => {
        if (own(e)) focusBind.onBlur();
        onBlur?.(e);
      }}
      onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
        if (own(e)) revealFocus();
        onKeyDown?.(e);
      }}
      onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
        focusBind.onPointerDown();
        onPointerDown?.(e);
      }}
      style={{ position: "relative", outline: "none", ...style }}
    >
      <SketchFocusHalo overhang={4} visible={keyboardFocus} />
      {children}
    </div>
  );
});

const valueOf = (tab: SketchTabItem, i: number) => tab.value ?? String(i);

/** Arrow-key roving for a tablist, shared by both forms. Automatic activation: focus moves and selects. */
function onTablistKeyDown(e: KeyboardEvent<HTMLElement>, orientation: SketchTabsOrientation) {
  const tabs = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]:not(:disabled)'));
  const i = tabs.indexOf(document.activeElement as HTMLElement);
  if (i < 0 || tabs.length === 0) return;
  const prev = orientation === "vertical" ? "ArrowUp" : "ArrowLeft";
  const next = orientation === "vertical" ? "ArrowDown" : "ArrowRight";
  let to: number | null = null;
  if (e.key === next) to = (i + 1) % tabs.length;
  else if (e.key === prev) to = (i - 1 + tabs.length) % tabs.length;
  else if (e.key === "Home") to = 0;
  else if (e.key === "End") to = tabs.length - 1;
  if (to === null) return;
  e.preventDefault();
  tabs[to].focus();
  tabs[to].click();
}

/* @__PURE__ */
export const SketchTabs = forwardRef<HTMLDivElement, SketchTabsProps>(function SketchTabs(
  { tabs, value, defaultValue, onValueChange, orientation = "horizontal", children, activeIndex, onChange, className, style, ...rest },
  ref,
) {
  const baseId = useId().replace(/:/g, "");

  if (activeIndex !== undefined || onChange !== undefined) {
    warnOnce("SketchTabs.indexProps", "SketchTabs `activeIndex` / `onChange(index)` are deprecated; use `value` / `onValueChange(value)`. They are removed at 1.0.");
  }
  // Legacy: controlled only when both activeIndex and onChange were given.
  const legacyControlled = activeIndex !== undefined && onChange !== undefined && tabs;
  const legacyValue = legacyControlled ? valueOf(tabs[activeIndex], activeIndex) : undefined;
  const seed = value === undefined && defaultValue === undefined && activeIndex !== undefined && tabs && !legacyControlled ? valueOf(tabs[activeIndex], activeIndex) : undefined;
  const firstEnabled = tabs?.find((t) => !t.disabled);
  const initial = defaultValue ?? seed ?? (firstEnabled ? valueOf(firstEnabled, tabs!.indexOf(firstEnabled)) : undefined);

  const [current, setCurrent] = useControllable<string | undefined>(value ?? legacyValue, initial, (v) => {
    if (v === undefined) return;
    onValueChange?.(v);
    if (tabs && onChange) onChange(tabs.findIndex((t, i) => valueOf(t, i) === v));
  });

  const ctx: TabsContextValue = {
    baseId,
    value: current,
    setValue: (v) => setCurrent(v),
    orientation,
  };
  const vertical = orientation === "vertical";

  return (
    <TabsContext.Provider value={ctx}>
      <div
        ref={ref}
        data-orientation={orientation}
        className={className}
        {...rest}
        style={{ fontFamily: "inherit", display: vertical ? "flex" : undefined, alignItems: vertical ? "flex-start" : undefined, gap: vertical ? space[8] : undefined, ...style }}
      >
        {tabs ? (
          <>
            <SketchTabsList>
              {tabs.map((tab, i) => (
                <SketchTab key={valueOf(tab, i)} value={valueOf(tab, i)} disabled={tab.disabled}>
                  {tab.label}
                </SketchTab>
              ))}
            </SketchTabsList>
            <TabPanel
              role="tabpanel"
              id={current !== undefined ? tabDomId(baseId, "panel", current) : undefined}
              aria-labelledby={current !== undefined ? tabDomId(baseId, "tab", current) : undefined}
              data-state="active"
              data-orientation={orientation}
              style={{ padding: vertical ? `${space[1.5]} 0 ${space[4]} ${space[2]}` : `${space[4]} 0`, flex: vertical ? 1 : undefined, minWidth: 0 }}
            >
              {/* The new panel shows at once: no exit, only a quick fade-in. */}
              <motion.div key={current} initial={{ opacity: 0.35 }} animate={{ opacity: 1 }} transition={{ duration: 0.12 }}>
                {tabs.find((t, i) => valueOf(t, i) === current)?.content}
              </motion.div>
            </TabPanel>
          </>
        ) : (
          children
        )}
      </div>
    </TabsContext.Provider>
  );
});

export interface SketchTabsListProps extends ComponentPropsWithoutRef<"div"> {}

/** The tablist: arrow-key roving across its SketchTabs, and a strip that scrolls when it can't fit. */
/* @__PURE__ */
export const SketchTabsList = forwardRef<HTMLDivElement, SketchTabsListProps>(function SketchTabsList(
  { className, style, onKeyDown, children, ...rest },
  ref,
) {
  const ctx = useTabsContext();
  const orientation = ctx?.orientation ?? "horizontal";
  const vertical = orientation === "vertical";
  return (
    // overflow-x:auto forces overflow-y to clip, so the strip is padded to give the keyboard-focus
    // halo room on all sides (8px sideways = SketchTab's halo overhangX).
    <>
    <div
      style={{
        overflowX: vertical ? undefined : "auto",
        scrollbarWidth: "none",
        padding: `${space[1.5]} ${space[2]}`,
        flexShrink: vertical ? 0 : undefined,
      }}
    >
      <div
        ref={ref}
        role="tablist"
        aria-orientation={orientation}
        data-orientation={orientation}
        className={className}
        {...rest}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (!e.defaultPrevented) onTablistKeyDown(e, orientation);
        }}
        style={{
          display: "flex",
          flexDirection: vertical ? "column" : "row",
          width: vertical ? undefined : "max-content",
          gap: vertical ? space[2] : space[6],
          ...style,
        }}
      >
        {children}
      </div>
    </div>
    {/* The strip's own underside, so the data form and the parts form read the same. */}
    {!vertical && <SketchDivider />}
    </>
  );
});

export interface SketchTabsContentProps extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue"> {
  /** Shows when the set's value equals this. */
  value: string;
  /** Keep it mounted (hidden) while inactive. */
  keepMounted?: boolean;
}

/** A panel in the parts form. Only the active one is rendered, unless `keepMounted`. */
/* @__PURE__ */
export const SketchTabsContent = forwardRef<HTMLDivElement, SketchTabsContentProps>(function SketchTabsContent(
  { value, keepMounted = false, className, style, children, ...rest },
  ref,
) {
  const ctx = useTabsContext();
  const active = ctx?.value === value;
  if (!active && !keepMounted) return null;
  return (
    <TabPanel
      ref={ref}
      role="tabpanel"
      id={ctx ? tabDomId(ctx.baseId, "panel", value) : undefined}
      aria-labelledby={ctx ? tabDomId(ctx.baseId, "tab", value) : undefined}
      data-state={active ? "active" : "inactive"}
      data-orientation={ctx?.orientation ?? "horizontal"}
      hidden={!active}
      className={className}
      {...rest}
      style={{ padding: ctx?.orientation === "vertical" ? `${space[1.5]} 0 ${space[4]} ${space[2]}` : `${space[4]} 0`, flex: ctx?.orientation === "vertical" ? 1 : undefined, minWidth: 0, ...style }}
    >
      {children}
    </TabPanel>
  );
});
