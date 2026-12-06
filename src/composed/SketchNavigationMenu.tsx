/**
 * Top-level navigation for a site or app: a row of links, some of them opening a panel of further
 * links. Built from parts:
 *
 *   <SketchNavigationMenu aria-label="Main">
 *     <SketchNavigationMenuList>
 *       <SketchNavigationMenuItem>
 *         <SketchNavigationMenuTrigger>Product</SketchNavigationMenuTrigger>
 *         <SketchNavigationMenuContent>
 *           <SketchNavigationMenuLink href="/boards" description="Plan on a wall">Boards</SketchNavigationMenuLink>
 *         </SketchNavigationMenuContent>
 *       </SketchNavigationMenuItem>
 *       <SketchNavigationMenuItem>
 *         <SketchNavigationMenuLink href="/pricing" active>Pricing</SketchNavigationMenuLink>
 *       </SketchNavigationMenuItem>
 *     </SketchNavigationMenuList>
 *   </SketchNavigationMenu>
 *
 * It is a `nav` of ordinary links, not an application menu: Tab walks through it, arrow keys also
 * move along the row, a trigger opens on hover or Enter, Down moves into its panel, Escape closes
 * it and focus returns to the trigger. A link takes `href`, or `as` for a router's `Link`;
 * `active` marks the current page with `aria-current="page"`. The open panel is `value` (its
 * `SketchNavigationMenuItem value`), "" when closed. Panels hang under their trigger inside the
 * nav, so they stay in a shadow root without a portal; give one near the right edge `align="end"`.
 * Not for commands (SketchMenubar, SketchDropdownMenu) or a vertical list (SketchSidebar).
 */
import {
  createContext,
  forwardRef,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  type ComponentPropsWithoutRef,
  type ElementType,
  type ReactNode,
} from "react";
import { NavigationMenu } from "../_behaviour";
import { SketchFloatingPanel } from "../_behaviour/SketchFloatingPanel";
import { floatingZIndex } from "../_behaviour/layers";
import { useWash } from "../_behaviour/SketchMenuParts";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { SketchIcon } from "../primitives/SketchIcon";
import { mergeRefs } from "../_rough/useSketchBox";
import { linkProps, linkTag, type SketchLinkable } from "../_util/link";
import { colors, control, space, typography, type SketchControlSize } from "../tokens";

export type SketchNavigationMenuSize = SketchControlSize;

const SizeContext = createContext<SketchNavigationMenuSize>("md");
const InPanelContext = createContext(false);

export interface SketchNavigationMenuProps
  extends Omit<ComponentPropsWithoutRef<"nav">, "defaultValue" | "onChange" | "dir"> {
  /** The open item's `value`; "" when all panels are closed. Controlled when defined. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** How long the pointer rests on a trigger before its panel opens, in ms. Default 200. */
  delayDuration?: number;
  /** Size of the row's links and triggers. Default "md". */
  size?: SketchNavigationMenuSize;
}

/* @__PURE__ */
export const SketchNavigationMenu = forwardRef<HTMLElement, SketchNavigationMenuProps>(function SketchNavigationMenu(
  { size = "md", style, ...rest },
  ref,
) {
  return (
    <SizeContext.Provider value={size}>
      <NavigationMenu.Root
        ref={ref}
        data-size={size}
        {...rest}
        style={{ position: "relative", fontFamily: "inherit", color: colors.fg, ...style }}
      />
    </SizeContext.Provider>
  );
});

export type SketchNavigationMenuListProps = ComponentPropsWithoutRef<"ul">;

/* @__PURE__ */
export const SketchNavigationMenuList = forwardRef<HTMLUListElement, SketchNavigationMenuListProps>(
  function SketchNavigationMenuList({ style, ...rest }, ref) {
    return (
      <NavigationMenu.List
        ref={ref}
        {...rest}
        style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: space[1], margin: 0, padding: 0, listStyle: "none", ...style }}
      />
    );
  },
);

export interface SketchNavigationMenuItemProps extends Omit<ComponentPropsWithoutRef<"li">, "value"> {
  /** Names the item for the menu's `value`. */
  value?: string;
}

/* @__PURE__ */
export const SketchNavigationMenuItem = forwardRef<HTMLLIElement, SketchNavigationMenuItemProps>(
  function SketchNavigationMenuItem({ style, ...rest }, ref) {
    return <NavigationMenu.Item ref={ref} {...rest} style={{ position: "relative", ...style }} />;
  },
);

/** The look shared by a trigger and a link in the row. */
function useBarItem(disabled?: boolean) {
  const sizing = control[useContext(SizeContext)];
  return {
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    gap: space[2],
    padding: `${sizing.paddingY} ${sizing.paddingX}`,
    background: "none",
    border: "none",
    cursor: disabled ? "default" : "pointer",
    fontFamily: "inherit",
    fontSize: sizing.text,
    textDecoration: "none",
    whiteSpace: "nowrap",
    color: colors.fg,
    opacity: disabled ? 0.45 : 1,
    userSelect: "none",
  } as const;
}

const classes = (className?: string) => ["sketch-interactive", "sketch-kb-focus", className].filter(Boolean).join(" ");

export type SketchNavigationMenuTriggerProps = ComponentPropsWithoutRef<"button">;

/* @__PURE__ */
export const SketchNavigationMenuTrigger = forwardRef<HTMLButtonElement, SketchNavigationMenuTriggerProps>(
  function SketchNavigationMenuTrigger({ disabled, ...rest }, ref) {
    return (
      <NavigationMenu.Trigger asChild disabled={disabled}>
        <TriggerButton ref={ref} disabled={disabled} {...rest} />
      </NavigationMenu.Trigger>
    );
  },
);

/** The drawn button; Radix's trigger hands it state and handlers, which it reads to draw. */
const TriggerButton = /* @__PURE__ */ forwardRef<
  HTMLButtonElement,
  SketchNavigationMenuTriggerProps & { "data-state"?: string }
>(function TriggerButton({ className, style, children, disabled, ...rest }, ref) {
  const open = rest["data-state"] === "open";
  const look = useBarItem(disabled);
  const { boxRef, svgProps } = useWash<HTMLButtonElement>(open);
  const button = useRef<HTMLButtonElement>(null);
  const setRef = useMemo(() => mergeRefs(boxRef, button, ref), [boxRef, ref]);
  // Radix puts a screen-reader-hidden focus proxy after an open trigger and leaves it tabbable,
  // which is a hidden tab stop (axe: aria-hidden-focus). The panel follows the trigger in the
  // document, so Tab reaches its links without it; Radix can still focus it from code.
  useLayoutEffect(() => {
    const proxy = button.current?.nextElementSibling;
    if (open && proxy?.getAttribute("aria-hidden") === "true") proxy.setAttribute("tabindex", "-1");
  }, [open]);
  return (
    <button ref={setRef} type="button" disabled={disabled} {...rest} className={classes(className)} style={{ ...look, ...style }}>
      <svg {...svgProps} />
      <SketchFocusHalo overhang={1} />
      <span style={{ position: "relative" }}>{children}</span>
      <span aria-hidden="true" style={{ position: "relative", display: "flex", transform: open ? "rotate(180deg)" : undefined }}>
        <SketchIcon name="chevron-down" size={20} />
      </span>
    </button>
  );
});

export interface SketchNavigationMenuContentProps extends Omit<ComponentPropsWithoutRef<"div">, "dir"> {
  /** Which edge of the trigger the panel lines up with. Default "start" (left). */
  align?: "start" | "end";
}

/* @__PURE__ */
export const SketchNavigationMenuContent = forwardRef<HTMLDivElement, SketchNavigationMenuContentProps>(
  function SketchNavigationMenuContent({ align = "start", style, children, ...rest }, ref) {
    return (
      <NavigationMenu.Content asChild>
        <SketchFloatingPanel
          ref={ref}
          role="group"
          padding={space[1.5]}
          style={{
            position: "absolute",
            top: "100%",
            [align === "end" ? "right" : "left"]: 0,
            marginTop: space[2],
            width: "max-content",
            minWidth: 220,
            maxWidth: 360,
            zIndex: floatingZIndex,
            ...style,
          }}
          {...rest}
        >
          <InPanelContext.Provider value>{children}</InPanelContext.Provider>
        </SketchFloatingPanel>
      </NavigationMenu.Content>
    );
  },
);

export interface SketchNavigationMenuLinkProps
  extends SketchLinkable,
    Omit<ComponentPropsWithoutRef<"a">, "href" | "onSelect"> {
  /** This is the current page: sets `aria-current="page"` and draws the wash. */
  active?: boolean;
  /** A second, quieter line under a link in a panel. */
  description?: ReactNode;
}

/* @__PURE__ */
export const SketchNavigationMenuLink = forwardRef<HTMLElement, SketchNavigationMenuLinkProps>(
  function SketchNavigationMenuLink({ active, onClick, ...rest }, ref) {
    return (
      <NavigationMenu.Link asChild active={active} onClick={onClick}>
        <LinkElement ref={ref} {...rest} />
      </NavigationMenu.Link>
    );
  },
);

const LinkElement = /* @__PURE__ */ forwardRef<HTMLElement, Omit<SketchNavigationMenuLinkProps, "active">>(
  function LinkElement({ href, as, description, className, style, children, ...rest }, ref) {
    const inPanel = useContext(InPanelContext);
    const look = useBarItem();
    const current = (rest as { "aria-current"?: unknown })["aria-current"] === "page";
    const { boxRef, svgProps } = useWash<HTMLElement>(current);
    const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);
    const Tag: ElementType = linkTag({ href, as }, "button");
    return (
      <Tag
        ref={setRef}
        {...linkProps({ href, as }, Tag)}
        data-state={current ? "active" : "inactive"}
        {...rest}
        className={classes(className)}
        style={{
          ...look,
          fontWeight: current ? 700 : 400,
          ...(inPanel && {
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 0,
            width: "100%",
            boxSizing: "border-box",
            padding: `${space[1.5]} ${space[2.5]}`,
            whiteSpace: "normal",
            textAlign: "left",
          }),
          ...style,
        }}
      >
        <svg {...svgProps} />
        <SketchFocusHalo overhang={1} />
        <span style={{ position: "relative" }}>{children}</span>
        {description != null && (
          <span style={{ position: "relative", fontSize: typography.size.sm, fontWeight: 400, color: colors.muted }}>
            {description}
          </span>
        )}
      </Tag>
    );
  },
);
