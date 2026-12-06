/**
 * The behaviour layer (docs/contract.md, section 6). Radix supplies focus management, keyboard
 * patterns, dismissal and collision-aware positioning; blackchalk only draws. This folder is the
 * one place Radix is imported (`npm run check:boundaries` enforces it), and no Radix type may
 * appear in a public component's props, so the layer can be swapped without a breaking change.
 */
export * as Popover from "@radix-ui/react-popover";
export * as Menu from "@radix-ui/react-dropdown-menu";
export * as ContextMenu from "@radix-ui/react-context-menu";
export * as Tooltip from "@radix-ui/react-tooltip";
export * as Dialog from "@radix-ui/react-dialog";
export * as AlertDialog from "@radix-ui/react-alert-dialog";
export * as Select from "@radix-ui/react-select";
export * as HoverCard from "@radix-ui/react-hover-card";
export * as Collapsible from "@radix-ui/react-collapsible";
export * as ToggleGroup from "@radix-ui/react-toggle-group";
export * as Menubar from "@radix-ui/react-menubar";
export * as NavigationMenu from "@radix-ui/react-navigation-menu";
export * as ScrollArea from "@radix-ui/react-scroll-area";
