/**
 * The menu bar of a desktop-style app: File, Edit, View…, each opening a menu. Built from parts,
 * with the same rows as SketchDropdownMenu:
 *
 *   <SketchMenubar aria-label="Editor">
 *     <SketchMenubarMenu>
 *       <SketchMenubarTrigger>File</SketchMenubarTrigger>
 *       <SketchMenubarContent>
 *         <SketchMenubarItem shortcut="⌘N">New</SketchMenubarItem>
 *       </SketchMenubarContent>
 *     </SketchMenubarMenu>
 *   </SketchMenubar>
 *
 * The bar is one tab stop. Left and Right move between menus (and carry an open menu with them),
 * Down or Enter opens, typing jumps to an item, Escape closes back to the menu's name. Which menu
 * is open is `value` (its `SketchMenubarMenu value`), controlled or with `defaultValue`.
 * Not for site navigation (SketchNavigationMenu) or a single menu button (SketchDropdownMenu).
 */
import {
  createContext,
  forwardRef,
  useContext,
  useMemo,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { Menubar } from "../_behaviour";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { colors, control, roughness, space, strokes, type SketchControlSize } from "../tokens";
import {
  MenuKitProvider,
  MenuContent,
  useWash,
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

export type SketchMenubarSize = SketchControlSize;

export interface SketchMenubarProps extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange" | "dir"> {
  /** The open menu's `value`; "" when all are closed. Controlled when defined. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Arrow keys wrap from the last menu to the first. Default true. */
  loop?: boolean;
  /** Size of the menu names. Default "md". */
  size?: SketchMenubarSize;
}

const SizeContext = createContext<SketchMenubarSize>("md");

/* @__PURE__ */
export const SketchMenubar = forwardRef<HTMLDivElement, SketchMenubarProps>(function SketchMenubar(
  { size = "md", style, children, ...rest },
  ref,
) {
  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    (rc, { w, h }) =>
      rc.rectangle(2, 2, w - 4, h - 4, {
        roughness: roughness.surface,
        fill: "none",
        stroke: colors.fg,
        strokeWidth: strokes.surface,
      }),
    [],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);
  return (
    <MenuKitProvider value={Menubar}>
      <SizeContext.Provider value={size}>
        <Menubar.Root
          ref={setRef}
          data-size={size}
          {...rest}
          style={{
            position: "relative",
            display: "inline-flex",
            flexWrap: "wrap",
            gap: space[1],
            padding: space[1.5],
            fontFamily: "inherit",
            color: colors.fg,
            ...style,
          }}
        >
          <svg {...svgProps} />
          {children}
        </Menubar.Root>
      </SizeContext.Provider>
    </MenuKitProvider>
  );
});

export interface SketchMenubarMenuProps {
  /** Names the menu for the bar's `value`. */
  value?: string;
  children?: ReactNode;
}

export const SketchMenubarMenu = (props: SketchMenubarMenuProps) => <Menubar.Menu {...props} />;

export type SketchMenubarTriggerProps = ComponentPropsWithoutRef<"button">;

/* @__PURE__ */
export const SketchMenubarTrigger = forwardRef<HTMLButtonElement, SketchMenubarTriggerProps>(
  function SketchMenubarTrigger(props, ref) {
    return (
      <Menubar.Trigger asChild disabled={props.disabled}>
        <TriggerButton ref={ref} {...props} />
      </Menubar.Trigger>
    );
  },
);

/** The drawn button; Radix's trigger hands it role, state and handlers, which it reads to draw. */
const TriggerButton = /* @__PURE__ */ forwardRef<HTMLButtonElement, SketchMenubarTriggerProps & { "data-state"?: string }>(
  function TriggerButton({ className, style, children, disabled, ...rest }, ref) {
    const sizing = control[useContext(SizeContext)];
    const { boxRef, svgProps } = useWash<HTMLButtonElement>(rest["data-state"] === "open");
    const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);
    return (
      <button
        ref={setRef}
        type="button"
        disabled={disabled}
        {...rest}
        className={["sketch-interactive", "sketch-kb-focus", className].filter(Boolean).join(" ")}
        style={{
          position: "relative",
          padding: `${sizing.paddingY} ${sizing.paddingX}`,
          background: "none",
          border: "none",
          cursor: disabled ? "default" : "pointer",
          fontFamily: "inherit",
          fontSize: sizing.text,
          color: colors.fg,
          opacity: disabled ? 0.45 : 1,
          userSelect: "none",
          ...style,
        }}
      >
        <svg {...svgProps} />
        <SketchFocusHalo overhang={1} />
        <span style={{ position: "relative" }}>{children}</span>
      </button>
    );
  },
);

export type SketchMenubarContentProps = SketchMenuContentProps;

/* @__PURE__ */
export const SketchMenubarContent = forwardRef<HTMLDivElement, SketchMenubarContentProps>(
  function SketchMenubarContent({ side = "bottom", align = "start", sideOffset = 14, ...rest }, ref) {
    return <MenuContent ref={ref} side={side} align={align} sideOffset={sideOffset} {...rest} />;
  },
);

// The rows are shared with the other menus (src/_behaviour/SketchMenuParts).
export const SketchMenubarItem = MenuItem;
export const SketchMenubarCheckboxItem = MenuCheckboxItem;
export const SketchMenubarRadioGroup = MenuRadioGroup;
export const SketchMenubarRadioItem = MenuRadioItem;
export const SketchMenubarLabel = MenuLabel;
export const SketchMenubarSeparator = MenuSeparator;
export const SketchMenubarSub = MenuSub;
export const SketchMenubarSubTrigger = MenuSubTrigger;
export const SketchMenubarSubContent = MenuSubContent;

export type SketchMenubarItemProps = SketchMenuItemProps;
export type SketchMenubarCheckboxItemProps = SketchMenuCheckboxItemProps;
export type SketchMenubarRadioGroupProps = SketchMenuRadioGroupProps;
export type SketchMenubarRadioItemProps = SketchMenuRadioItemProps;
export type SketchMenubarLabelProps = SketchMenuLabelProps;
export type SketchMenubarSeparatorProps = SketchMenuSeparatorProps;
export type SketchMenubarSubProps = SketchMenuSubProps;
export type SketchMenubarSubTriggerProps = SketchMenuSubTriggerProps;
export type SketchMenubarSubContentProps = SketchMenuSubContentProps;
