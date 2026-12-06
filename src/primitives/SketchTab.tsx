/**
 * One tab (`role="tab"`, a native `<button>`). Inside a SketchTabs / SketchTabsList it reads
 * its active state from the set by `value`; on its own it takes `active`. The active tab is
 * underlined by a sliding hand-drawn rule that is unique to its tab set, so two sets on one page
 * never share it. Not for a whole tab strip with panels, use SketchTabs; not for mobile bottom
 * navigation, use SketchTabBar.
 */
import { forwardRef, useId, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { motion } from "motion/react";
import { sketchSpring } from "../animations";
import { colors, space, typography } from "../tokens";
import { SketchDivider } from "./SketchDivider";
import { SketchVerticalDivider } from "./SketchVerticalDivider";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { tabDomId, useTabsContext } from "../_util/tabsContext";

export interface SketchTabProps extends ComponentPropsWithoutRef<"button"> {
  /** Names this tab inside a set. Matches `value` on the SketchTabs and on its SketchTabsContent. */
  value?: string;
  /** For a tab used on its own. Inside a set, the set decides. */
  active?: boolean;
  children?: ReactNode;
}

/* @__PURE__ */
export const SketchTab = forwardRef<HTMLButtonElement, SketchTabProps>(function SketchTab(
  { value, active: activeProp, children, className, style, onClick, onKeyDown, onFocus, onBlur, onPointerDown, disabled, id, tabIndex, ...rest },
  ref,
) {
  const ctx = useTabsContext();
  const ownId = useId().replace(/:/g, "");
  const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();

  const inSet = ctx !== null && value !== undefined;
  const active = inSet ? ctx.value === value : !!activeProp;
  const vertical = ctx?.orientation === "vertical";
  const indicatorId = `${ctx?.baseId ?? ownId}-indicator`;

  return (
    <button
      ref={ref}
      type="button"
      role="tab"
      id={id ?? (inSet ? tabDomId(ctx.baseId, "tab", value) : undefined)}
      aria-selected={active}
      aria-controls={inSet ? tabDomId(ctx.baseId, "panel", value) : undefined}
      tabIndex={tabIndex ?? (inSet && ctx.value !== undefined ? (active ? 0 : -1) : undefined)}
      disabled={disabled}
      data-state={active ? "active" : "inactive"}
      data-orientation={ctx?.orientation ?? "horizontal"}
      data-disabled={disabled ? "" : undefined}
      className={["sketch-interactive", className].filter(Boolean).join(" ")}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented && inSet) ctx.setValue(value);
      }}
      onKeyDown={(e) => {
        revealFocus();
        onKeyDown?.(e);
      }}
      onPointerDown={(e) => {
        focusBind.onPointerDown();
        onPointerDown?.(e);
      }}
      onFocus={(e) => {
        focusBind.onFocus();
        onFocus?.(e);
      }}
      onBlur={(e) => {
        focusBind.onBlur();
        onBlur?.(e);
      }}
      style={{
        flex: vertical ? "none" : 1,
        textAlign: vertical ? "left" : "center",
        cursor: disabled ? "default" : "pointer",
        // No horizontal padding on a horizontal tab: its box hugs the label so the active
        // underline (80% of the box) sits under the text. Spacing between tabs is the strip's job.
        padding: vertical ? `${space[1.5]} ${space[3]}` : `${space[2]} 0`,
        // One-line labels, so a max-content strip doesn't wrap them into equal columns.
        whiteSpace: "nowrap",
        fontSize: typography.size.xl,
        fontFamily: "inherit",
        fontWeight: active ? 700 : 400,
        color: active ? colors.fg : colors.muted,
        opacity: disabled ? 0.45 : 1,
        background: "none",
        border: "none",
        position: "relative",
        outline: "none",
        ...style,
      }}
    >
      {/* The box hugs the label, so give the halo side room; vertical overhang stays at 2 so
          a scrolling strip doesn't crop it. */}
      <SketchFocusHalo visible={keyboardFocus} overhang={2} overhangX={8} />
      {/* The active tab is bold, which is wider. `data-text` paints a hidden bold copy of the
          label (see .sketch-tab-label in sketch.css) that sizes the box, so choosing a tab
          moves nothing. */}
      <motion.span
        initial={false}
        animate={{ y: active ? -1 : 0 }}
        transition={sketchSpring}
        className="sketch-tab-label"
        data-text={typeof children === "string" || typeof children === "number" ? String(children) : undefined}
        style={{ display: "inline-flex", flexDirection: "column", alignItems: "center" }}
      >
        {children}
      </motion.span>
      {active && (
        <motion.span
          layoutId={indicatorId}
          transition={sketchSpring}
          aria-hidden="true"
          style={
            vertical
              ? { position: "absolute", right: 0, top: "10%", height: "80%", display: "flex" }
              : { position: "absolute", bottom: 0, left: "10%", width: "80%", display: "block" }
          }
        >
          {vertical ? <SketchVerticalDivider style={{ margin: 0 }} /> : <SketchDivider style={{ display: "block", width: "100%" }} />}
        </motion.span>
      )}
    </button>
  );
});

SketchTab.displayName = "SketchTab";
