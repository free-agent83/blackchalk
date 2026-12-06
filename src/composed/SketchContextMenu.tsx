/**
 * A menu of actions that opens where you right-click (or long-press) an area: a table row, a
 * file tile, a canvas. Built from parts, with the same rows as SketchDropdownMenu:
 *
 *   <SketchContextMenu>
 *     <SketchContextMenuTrigger><div>Right-click this file</div></SketchContextMenuTrigger>
 *     <SketchContextMenuContent>
 *       <SketchContextMenuItem shortcut="⌘C" onSelect={copy}>Copy</SketchContextMenuItem>
 *       <SketchContextMenuSeparator />
 *       <SketchContextMenuSub>
 *         <SketchContextMenuSubTrigger>Move to</SketchContextMenuSubTrigger>
 *         <SketchContextMenuSubContent>…</SketchContextMenuSubContent>
 *       </SketchContextMenuSub>
 *     </SketchContextMenuContent>
 *   </SketchContextMenu>
 *
 * The trigger area is focusable, so Shift+F10 or the Menu key opens the menu from the keyboard;
 * a plain `div` (or section, li, span…) also gets the drawn focus halo. Arrow keys move, typing
 * jumps to an item, Escape closes and focus goes back to the area. It opens at the pointer, so
 * there is no `defaultOpen`: before a right-click there is nowhere to put it.
 * A context menu is a shortcut. Offer the same actions somewhere visible too (a "more" button
 * with SketchDropdownMenu), because nothing on screen says a right-click does anything.
 */
import {
  cloneElement,
  forwardRef,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";
import { ContextMenu } from "../_behaviour";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import {
  MenuKitProvider,
  MenuContent,
  MenuItem,
  MenuCheckboxItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuLabel,
  MenuSeparator,
  MenuSub,
  MenuSubTrigger,
  MenuSubContent,
  type SketchMenuContentProps,
  type SketchMenuItemProps,
  type SketchMenuCheckboxItemProps,
  type SketchMenuRadioGroupProps,
  type SketchMenuRadioItemProps,
  type SketchMenuLabelProps,
  type SketchMenuSeparatorProps,
  type SketchMenuSubProps,
  type SketchMenuSubTriggerProps,
  type SketchMenuSubContentProps,
} from "../_behaviour/SketchMenuParts";

export interface SketchContextMenuProps {
  /** Controlled open state, e.g. to close the menu from code. It opens at the last right-click. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** When true (the default) the rest of the page is inert while open, like a native context menu. */
  modal?: boolean;
  children?: ReactNode;
}

export const SketchContextMenu = (props: SketchContextMenuProps) => (
  <MenuKitProvider value={ContextMenu}>
    <ContextMenu.Root {...props} />
  </MenuKitProvider>
);

export interface SketchContextMenuTriggerProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  /** One element: the area that answers a right-click. It receives the ref and the handlers. */
  children: ReactElement;
  /** Leave the browser's own context menu in place. */
  disabled?: boolean;
}

/** Plain containers that can hold the drawn focus halo. Controls bring their own. */
const HALO_HOSTS = new Set(["div", "section", "article", "aside", "main", "figure", "li", "span", "p"]);

type HostProps = { className?: string; style?: CSSProperties; children?: ReactNode };

/* @__PURE__ */
export const SketchContextMenuTrigger = forwardRef<HTMLSpanElement, SketchContextMenuTriggerProps>(
  function SketchContextMenuTrigger({ children, ...rest }, ref) {
    const child = children as ReactElement<HostProps>;
    const area =
      typeof child.type === "string" && HALO_HOSTS.has(child.type)
        ? cloneElement(
            child,
            {
              className: ["sketch-kb-focus", child.props.className].filter(Boolean).join(" "),
              style: { position: "relative", ...child.props.style },
            },
            child.props.children,
            <SketchFocusHalo key="sketch-halo" overhang={3} />,
          )
        : child;
    return (
      <ContextMenu.Trigger asChild ref={ref} tabIndex={0} {...rest}>
        {area}
      </ContextMenu.Trigger>
    );
  },
);

export type SketchContextMenuContentProps = Omit<SketchMenuContentProps, "side" | "align" | "sideOffset">;

/* @__PURE__ */
export const SketchContextMenuContent = forwardRef<HTMLDivElement, SketchContextMenuContentProps>(
  function SketchContextMenuContent({ "aria-label": ariaLabel = "Context menu", ...rest }, ref) {
    // There is no trigger button to name this menu, so it names itself.
    return <MenuContent ref={ref} aria-label={rest["aria-labelledby"] ? undefined : ariaLabel} {...rest} />;
  },
);

// The rows are shared with the other menus (src/_behaviour/SketchMenuParts).
export const SketchContextMenuItem = MenuItem;
export const SketchContextMenuCheckboxItem = MenuCheckboxItem;
export const SketchContextMenuRadioGroup = MenuRadioGroup;
export const SketchContextMenuRadioItem = MenuRadioItem;
export const SketchContextMenuLabel = MenuLabel;
export const SketchContextMenuSeparator = MenuSeparator;
export const SketchContextMenuSub = MenuSub;
export const SketchContextMenuSubTrigger = MenuSubTrigger;
export const SketchContextMenuSubContent = MenuSubContent;

export type SketchContextMenuItemProps = SketchMenuItemProps;
export type SketchContextMenuCheckboxItemProps = SketchMenuCheckboxItemProps;
export type SketchContextMenuRadioGroupProps = SketchMenuRadioGroupProps;
export type SketchContextMenuRadioItemProps = SketchMenuRadioItemProps;
export type SketchContextMenuLabelProps = SketchMenuLabelProps;
export type SketchContextMenuSeparatorProps = SketchMenuSeparatorProps;
export type SketchContextMenuSubProps = SketchMenuSubProps;
export type SketchContextMenuSubTriggerProps = SketchMenuSubTriggerProps;
export type SketchContextMenuSubContentProps = SketchMenuSubContentProps;
