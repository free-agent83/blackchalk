/**
 * The frame of an app screen: an optional `header` across the top, an optional `sidebar` beside
 * the content, and the content in `<main>`. The sidebar can collapse: set `collapsible` for a
 * toggle button, or drive it with `collapsed` / `defaultCollapsed` / `onCollapsedChange`. Pass
 * `sidebar` as a function to receive the state, and hand it on to SketchSidebar's own mode:
 *
 *   <SketchAppShell collapsible sidebar={({ collapsed }) => <SketchSidebar collapsed={collapsed} items={items} />}>
 *
 * The sidebar sits beside the content on wide screens and stacks above it on narrow ones.
 * Not for a header plus body with no sidebar, use SketchPageLayout. `topBar` is the old name of
 * `header` and still works. Forwards its ref to the root `<div>` and passes native props through.
 * No background of its own, so the dotted paper of SketchPaper shows through.
 */
import { forwardRef, useId, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { SketchButton, SketchIcon } from "../primitives";
import { useControllable } from "../_util/useControllable";
import { space } from "../tokens";

export interface SketchAppShellState {
  collapsed: boolean;
}

export interface SketchAppShellProps extends ComponentPropsWithoutRef<"div"> {
  /** The sidebar, or a function of the shell's state so it can follow `collapsed`. */
  sidebar?: ReactNode | ((state: SketchAppShellState) => ReactNode);
  /** Across the top, above the sidebar and the content. */
  header?: ReactNode;
  /** The old name of `header`. `header` wins when both are given. */
  topBar?: ReactNode;
  /** Sidebar width in px when open. Default 220. */
  sidebarWidth?: number;
  /** Sidebar width in px when collapsed. Default 64, the same as SketchSidebar's. */
  collapsedWidth?: number;
  /** Show a toggle button that collapses and opens the sidebar. Default false. */
  collapsible?: boolean;
  /** Controlled: the sidebar is collapsed. */
  collapsed?: boolean;
  /** Seeds the state when `collapsed` is not given. */
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}

/* @__PURE__ */
export const SketchAppShell = forwardRef<HTMLDivElement, SketchAppShellProps>(function SketchAppShell(
  {
    sidebar,
    header,
    topBar,
    sidebarWidth = 220,
    collapsedWidth = 64,
    collapsible = false,
    collapsed: collapsedProp,
    defaultCollapsed = false,
    onCollapsedChange,
    children,
    style,
    ...rest
  },
  ref,
) {
  const [collapsed, setCollapsed] = useControllable(collapsedProp, defaultCollapsed, onCollapsedChange);
  const sidebarId = `sketch-shell-sidebar-${useId().replace(/:/g, "")}`;
  const top = header ?? topBar;
  const hasSidebar = sidebar !== undefined && sidebar !== null && sidebar !== false;

  return (
    <div
      ref={ref}
      data-sidebar-state={hasSidebar ? (collapsed ? "collapsed" : "expanded") : undefined}
      {...rest}
      style={{ display: "flex", flexDirection: "column", ...style }}
    >
      {top && <div style={{ flexShrink: 0 }}>{top}</div>}
      {/* flex-wrap: sidebar + content side-by-side on wide screens, stacked on
          narrow ones (content wraps below the sidebar once they can't both fit). */}
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "stretch" }}>
        {hasSidebar && (
          <div
            id={sidebarId}
            style={{
              flex: collapsed ? `0 0 ${collapsedWidth}px` : `1 1 ${sidebarWidth}px`,
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              gap: space[2],
            }}
          >
            {typeof sidebar === "function" ? sidebar({ collapsed }) : sidebar}
            {collapsible && (
              <SketchButton
                variant="tertiary"
                size="sm"
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                // No aria-expanded: SketchButton draws an expanded trigger as pressed (a heavy wash),
                // and this one should stay a quiet icon. The label already says which way it goes.
                aria-controls={sidebarId}
                onClick={() => setCollapsed(!collapsed)}
                style={{ alignSelf: collapsed ? "center" : "flex-start" }}
              >
                <SketchIcon name={collapsed ? "chevron-right" : "chevron-left"} size="md" />
              </SketchButton>
            )}
          </div>
        )}
        <main style={{ flex: "999 1 320px", minWidth: 0 }}>{children}</main>
      </div>
    </div>
  );
});
