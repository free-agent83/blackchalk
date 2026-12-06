/**
 * A menu of actions that opens from a trigger: the "more" button on a table row, an account
 * menu, a sort or view menu. Built from parts, on a Radix DropdownMenu:
 *
 *   <SketchDropdownMenu>
 *     <SketchDropdownMenuTrigger><SketchButton>Actions</SketchButton></SketchDropdownMenuTrigger>
 *     <SketchDropdownMenuContent>
 *       <SketchDropdownMenuLabel>Project</SketchDropdownMenuLabel>
 *       <SketchDropdownMenuItem shortcut="⌘E" onSelect={edit}>Edit</SketchDropdownMenuItem>
 *       <SketchDropdownMenuSeparator />
 *       <SketchDropdownMenuCheckboxItem checked={on} onCheckedChange={setOn}>Pinned</SketchDropdownMenuCheckboxItem>
 *       <SketchDropdownMenuSub>
 *         <SketchDropdownMenuSubTrigger>Move to</SketchDropdownMenuSubTrigger>
 *         <SketchDropdownMenuSubContent>…</SketchDropdownMenuSubContent>
 *       </SketchDropdownMenuSub>
 *     </SketchDropdownMenuContent>
 *   </SketchDropdownMenu>
 *
 * Arrow keys move between items, typing jumps to a matching one, Enter or Space selects,
 * ArrowRight opens a submenu, Escape closes and focus returns to the trigger. The active item
 * gets a drawn wash; check and radio items draw their mark. It flips to stay on screen and is
 * portalled (`container`, SketchPortalProvider, else the body).
 * For a trigger with a short list of plain actions use SketchDropdown, the simple wrapper.
 * Not for choosing a form value (SketchSelect), a panel with arbitrary content (SketchPopover)
 * or a hover hint (SketchTooltip).
 */
import { forwardRef, type ComponentPropsWithoutRef, type ReactElement, type ReactNode } from "react";
import { Menu } from "../_behaviour";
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

/* ------------------------------------------------------------------ root, trigger */

export interface SketchDropdownMenuProps {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * When true the rest of the page is inert and does not scroll while open. Default false, so a
   * menu leaves the page as it found it (the way a native menu does).
   */
  modal?: boolean;
  children?: ReactNode;
}

export const SketchDropdownMenu = ({ modal = false, ...rest }: SketchDropdownMenuProps) => (
  <MenuKitProvider value={Menu}>
    <Menu.Root modal={modal} {...rest} />
  </MenuKitProvider>
);

export interface SketchDropdownMenuTriggerProps extends Omit<ComponentPropsWithoutRef<"button">, "children"> {
  /**
   * One element, usually a SketchButton; it receives the ref, the handlers and aria-expanded,
   * plus any native prop given here (an `aria-label` for an icon-only trigger).
   */
  children: ReactElement;
}

export const SketchDropdownMenuTrigger = ({ children, ...rest }: SketchDropdownMenuTriggerProps) => (
  <Menu.Trigger asChild {...rest}>
    {children}
  </Menu.Trigger>
);

/* ------------------------------------------------------------------ content and rows */

export type SketchDropdownMenuContentProps = SketchMenuContentProps;

/* @__PURE__ */
export const SketchDropdownMenuContent = forwardRef<HTMLDivElement, SketchDropdownMenuContentProps>(
  function SketchDropdownMenuContent({ side = "bottom", align = "start", sideOffset = 4, ...rest }, ref) {
    return <MenuContent ref={ref} side={side} align={align} sideOffset={sideOffset} {...rest} />;
  },
);

// The rows are shared with SketchContextMenu and SketchMenubar (src/_behaviour/SketchMenuParts).
export const SketchDropdownMenuItem = MenuItem;
export const SketchDropdownMenuCheckboxItem = MenuCheckboxItem;
export const SketchDropdownMenuRadioGroup = MenuRadioGroup;
export const SketchDropdownMenuRadioItem = MenuRadioItem;
export const SketchDropdownMenuLabel = MenuLabel;
export const SketchDropdownMenuSeparator = MenuSeparator;
export const SketchDropdownMenuSub = MenuSub;
export const SketchDropdownMenuSubTrigger = MenuSubTrigger;
export const SketchDropdownMenuSubContent = MenuSubContent;

export type SketchDropdownMenuItemProps = SketchMenuItemProps;
export type SketchDropdownMenuCheckboxItemProps = SketchMenuCheckboxItemProps;
export type SketchDropdownMenuRadioGroupProps = SketchMenuRadioGroupProps;
export type SketchDropdownMenuRadioItemProps = SketchMenuRadioItemProps;
export type SketchDropdownMenuLabelProps = SketchMenuLabelProps;
export type SketchDropdownMenuSeparatorProps = SketchMenuSeparatorProps;
export type SketchDropdownMenuSubProps = SketchMenuSubProps;
export type SketchDropdownMenuSubTriggerProps = SketchMenuSubTriggerProps;
export type SketchDropdownMenuSubContentProps = SketchMenuSubContentProps;
