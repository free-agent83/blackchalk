/**
 * The rows and panels every menu shares: SketchDropdownMenu, SketchContextMenu and SketchMenubar.
 * Internal. Each menu's root provides its Radix primitive through `MenuKitProvider`, and the
 * public part names are aliases of the components here, so the three menus look and behave alike
 * by construction. Content differs per menu (positioning, naming) and wraps `MenuContent`.
 */
import {
  createContext,
  forwardRef,
  useContext,
  useMemo,
  useState,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type ReactNode,
} from "react";
import type { RoughSVG } from "roughjs/bin/svg";
import type { Menu } from "./index";
import { SketchFloatingPanel } from "./SketchFloatingPanel";
import { floatingZIndex } from "./layers";
import { DrawnRule } from "./DrawnRule";
import { useResolvedPortalContainer } from "../_portal/PortalContainerContext";
import { PortalThemeScope } from "../theme/PortalThemeScope";
import { SketchIcon } from "../primitives/SketchIcon";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { colors, fills, roughness, space, strokes, typography } from "../tokens";

/** The part of a Radix menu namespace the shared rows need. All three menus have it. */
export type MenuKit = Pick<
  typeof Menu,
  | "Portal"
  | "Content"
  | "Item"
  | "CheckboxItem"
  | "RadioGroup"
  | "RadioItem"
  | "ItemIndicator"
  | "Label"
  | "Separator"
  | "Sub"
  | "SubTrigger"
  | "SubContent"
>;

const MenuKitContext = createContext<MenuKit | null>(null);
export const MenuKitProvider = MenuKitContext.Provider;

function useMenuKit(): MenuKit {
  const kit = useContext(MenuKitContext);
  if (!kit) throw new Error("blackchalk: a menu part must be inside its menu's root component");
  return kit;
}

/* ------------------------------------------------------------------ content */

type Side = "top" | "right" | "bottom" | "left";
type Align = "start" | "center" | "end";

export interface SketchMenuContentProps extends Omit<ComponentPropsWithoutRef<"div">, "dir"> {
  /** Which side of the trigger to open on. It flips when there is no room. Default "bottom". */
  side?: Side;
  /** Alignment against the trigger. Default "start". */
  align?: Align;
  /** Gap between trigger and menu, in px. Default 4. */
  sideOffset?: number;
  /** Wrap focus from the last item back to the first. Default false. */
  loop?: boolean;
  /** Portal target; defaults to the nearest SketchPortalProvider, then document.body. */
  container?: Element | null;
}

const panelStyle = { minWidth: 180, zIndex: floatingZIndex } as const;

/* @__PURE__ */
export const MenuContent = forwardRef<HTMLDivElement, SketchMenuContentProps>(function MenuContent(
  { side, align, sideOffset, loop, container, style, children, ...rest },
  ref,
) {
  const kit = useMenuKit();
  const target = useResolvedPortalContainer(container);
  return (
    <kit.Portal container={target as HTMLElement | null}>
      <PortalThemeScope>
        <kit.Content
          asChild
          {...(side && { side })}
          {...(align && { align })}
          {...(sideOffset !== undefined && { sideOffset })}
          collisionPadding={8}
          loop={loop}
          // Radix names a menu by its trigger; an aria-label of its own wins.
          {...(rest["aria-label"] ? { "aria-labelledby": undefined } : {})}
        >
          <SketchFloatingPanel ref={ref} padding={space[1]} style={{ ...panelStyle, ...style }} {...rest}>
            {children}
          </SketchFloatingPanel>
        </kit.Content>
      </PortalThemeScope>
    </kit.Portal>
  );
});

/* ------------------------------------------------------------------ rows */

/** The wash laid behind an active row or bar item: inset so its wobbly edge is never cut by the box. */
const WASH_INSET = 2;
function drawWash(rc: Parameters<Parameters<typeof useSketchBox>[0]>[0], w: number, h: number) {
  return rc.rectangle(WASH_INSET, WASH_INSET, w - WASH_INSET * 2, h - WASH_INSET * 2, {
    roughness: roughness.wash,
    fill: fills.ghost,
    fillStyle: "solid",
    stroke: "none",
  });
}

/** Shared by every row: a drawn wash while the row is the active one (hovered or arrowed to). */
function useRow(onFocus?: (e: FocusEvent<HTMLDivElement>) => void, onBlur?: (e: FocusEvent<HTMLDivElement>) => void) {
  const [active, setActive] = useState(false);
  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    (rc, { w, h }) => active && drawWash(rc, w, h),
    [active],
  );
  return {
    boxRef,
    svgProps,
    active,
    onFocus: (e: FocusEvent<HTMLDivElement>) => {
      setActive(true);
      onFocus?.(e);
    },
    onBlur: (e: FocusEvent<HTMLDivElement>) => {
      setActive(false);
      onBlur?.(e);
    },
  };
}

const rowStyle = (disabled?: boolean) =>
  ({
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: space[2],
    padding: `${space[1.5]} ${space[2.5]}`,
    cursor: disabled ? "default" : "pointer",
    outline: "none",
    userSelect: "none",
    fontFamily: "inherit",
    fontSize: typography.size.md,
    color: colors.fg,
    opacity: disabled ? 0.45 : 1,
  }) as const;

const MARK_SLOT = 18;

/** A check or radio mark, drawn. */
function Mark({ kind }: { kind: "check" | "dot" }) {
  const { boxRef, svgProps } = useSketchBox<HTMLSpanElement>(
    (rc, { w, h }) =>
      kind === "check"
        ? // The same tick SketchCheckbox draws, filling most of the slot so it reads at menu size.
          rc.linearPath(
            [
              [w * 0.18, h * 0.53],
              [w * 0.41, h * 0.77],
              [w * 0.82, h * 0.23],
            ],
            { roughness: roughness.line, stroke: colors.fg, strokeWidth: strokes.interactive },
          )
        : // A small, even dot: low wobble so a filled shape this size stays round.
          rc.circle(w / 2, h / 2, Math.min(w, h) * 0.5, {
            roughness: roughness.line * 0.4,
            fill: colors.fg,
            fillStyle: "solid",
            stroke: colors.fg,
            strokeWidth: strokes.interactive,
          }),
    [kind],
  );
  return (
    <span ref={boxRef} aria-hidden="true" style={{ position: "relative", display: "block", width: MARK_SLOT, height: MARK_SLOT }}>
      <svg {...svgProps} />
    </span>
  );
}

const MarkSlot = ({ children }: { children?: ReactNode }) => (
  <span style={{ position: "relative", display: "inline-flex", width: MARK_SLOT, height: MARK_SLOT, flexShrink: 0 }}>
    {children}
  </span>
);

const Shortcut = ({ children }: { children: ReactNode }) => (
  <span
    style={{
      marginLeft: "auto",
      paddingLeft: space[4],
      fontSize: typography.size.sm,
      letterSpacing: typography.tracking.label,
      color: colors.muted,
    }}
  >
    {children}
  </span>
);

interface RowProps {
  /** Greyed out and skipped by the keyboard. */
  disabled?: boolean;
  /** Text the typeahead matches. Defaults to the children when they are a string. */
  textValue?: string;
  /** Called when chosen. `event.preventDefault()` keeps the menu open. */
  onSelect?: (event: Event) => void;
}

export interface SketchMenuItemProps extends RowProps, Omit<ComponentPropsWithoutRef<"div">, "onSelect"> {
  /** Key hint shown at the end of the row, e.g. "⌘E". Display only: it does not bind the key. */
  shortcut?: ReactNode;
}

/* @__PURE__ */
export const MenuItem = forwardRef<HTMLDivElement, SketchMenuItemProps>(
  function MenuItem({ shortcut, children, style, onFocus, onBlur, disabled, textValue, ...rest }, ref) {
    const kit = useMenuKit();
    const row = useRow(onFocus, onBlur);
    const setRef = useMemo(() => mergeRefs(row.boxRef, ref), [row.boxRef, ref]);
    return (
      <kit.Item
        ref={setRef}
        disabled={disabled}
        textValue={textValue ?? (typeof children === "string" ? children : undefined)}
        {...rest}
        onFocus={row.onFocus}
        onBlur={row.onBlur}
        style={{ ...rowStyle(disabled), ...style }}
      >
        <svg {...row.svgProps} />
        <span style={{ position: "relative", display: "flex", alignItems: "center", gap: space[2], flex: 1 }}>
          {children}
          {shortcut != null && <Shortcut>{shortcut}</Shortcut>}
        </span>
      </kit.Item>
    );
  },
);

export interface SketchMenuCheckboxItemProps
  extends RowProps,
    Omit<ComponentPropsWithoutRef<"div">, "onSelect"> {
  /**
   * Checked state. Controlled only: a menu is built again each time it opens, so the state
   * lives in your component, not in the item.
   */
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  shortcut?: ReactNode;
}

/* @__PURE__ */
export const MenuCheckboxItem = forwardRef<HTMLDivElement, SketchMenuCheckboxItemProps>(
  function MenuCheckboxItem(
    { checked = false, onCheckedChange, shortcut, children, style, onFocus, onBlur, disabled, textValue, ...rest },
    ref,
  ) {
    const kit = useMenuKit();
    const row = useRow(onFocus, onBlur);
    const setRef = useMemo(() => mergeRefs(row.boxRef, ref), [row.boxRef, ref]);
    return (
      <kit.CheckboxItem
        ref={setRef}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        textValue={textValue ?? (typeof children === "string" ? children : undefined)}
        {...rest}
        onFocus={row.onFocus}
        onBlur={row.onBlur}
        style={{ ...rowStyle(disabled), ...style }}
      >
        <svg {...row.svgProps} />
        <MarkSlot>
          <kit.ItemIndicator>
            <Mark kind="check" />
          </kit.ItemIndicator>
        </MarkSlot>
        <span style={{ position: "relative", display: "flex", alignItems: "center", gap: space[2], flex: 1 }}>
          {children}
          {shortcut != null && <Shortcut>{shortcut}</Shortcut>}
        </span>
      </kit.CheckboxItem>
    );
  },
);

export interface SketchMenuRadioGroupProps extends Omit<ComponentPropsWithoutRef<"div">, "onChange"> {
  /** The chosen item's value. Controlled only (see the checkbox item). */
  value?: string;
  onValueChange?: (value: string) => void;
}

/* @__PURE__ */
export const MenuRadioGroup = forwardRef<HTMLDivElement, SketchMenuRadioGroupProps>(
  function MenuRadioGroup(props, ref) {
    const kit = useMenuKit();
    return <kit.RadioGroup ref={ref} {...props} />;
  },
);

export interface SketchMenuRadioItemProps extends RowProps, Omit<ComponentPropsWithoutRef<"div">, "onSelect"> {
  /** This item's value within its radio group. */
  value: string;
  shortcut?: ReactNode;
}

/* @__PURE__ */
export const MenuRadioItem = forwardRef<HTMLDivElement, SketchMenuRadioItemProps>(
  function MenuRadioItem({ shortcut, children, style, onFocus, onBlur, disabled, textValue, ...rest }, ref) {
    const kit = useMenuKit();
    const row = useRow(onFocus, onBlur);
    const setRef = useMemo(() => mergeRefs(row.boxRef, ref), [row.boxRef, ref]);
    return (
      <kit.RadioItem
        ref={setRef}
        disabled={disabled}
        textValue={textValue ?? (typeof children === "string" ? children : undefined)}
        {...rest}
        onFocus={row.onFocus}
        onBlur={row.onBlur}
        style={{ ...rowStyle(disabled), ...style }}
      >
        <svg {...row.svgProps} />
        <MarkSlot>
          <kit.ItemIndicator>
            <Mark kind="dot" />
          </kit.ItemIndicator>
        </MarkSlot>
        <span style={{ position: "relative", display: "flex", alignItems: "center", gap: space[2], flex: 1 }}>
          {children}
          {shortcut != null && <Shortcut>{shortcut}</Shortcut>}
        </span>
      </kit.RadioItem>
    );
  },
);

/* ------------------------------------------------------------------ label, separator */

export type SketchMenuLabelProps = ComponentPropsWithoutRef<"div">;

/* @__PURE__ */
export const MenuLabel = forwardRef<HTMLDivElement, SketchMenuLabelProps>(
  function MenuLabel({ style, ...rest }, ref) {
    const kit = useMenuKit();
    return (
      <kit.Label
        ref={ref}
        {...rest}
        style={{
          padding: `${space[1.5]} ${space[2.5]}`,
          // The same label style as SketchSelect's group headings.
          fontFamily: typography.fontFamilyBody,
          fontSize: typography.size["2xs"],
          fontWeight: 700,
          letterSpacing: typography.tracking.label,
          textTransform: "uppercase",
          color: colors.muted,
          ...style,
        }}
      />
    );
  },
);

export type SketchMenuSeparatorProps = ComponentPropsWithoutRef<"div">;

/* @__PURE__ */
export const MenuSeparator = forwardRef<HTMLDivElement, SketchMenuSeparatorProps>(
  function MenuSeparator({ style, ...rest }, ref) {
    const kit = useMenuKit();
    return (
      <kit.Separator ref={ref} {...rest} style={{ position: "relative", height: 8, margin: `${space[1]} 0`, ...style }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: "50%" }}>
          <DrawnRule />
        </div>
      </kit.Separator>
    );
  },
);

/* ------------------------------------------------------------------ submenus */

export interface SketchMenuSubProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

export const MenuSub = (props: SketchMenuSubProps) => {
  const kit = useMenuKit();
  return <kit.Sub {...props} />;
};

export interface SketchMenuSubTriggerProps extends Omit<ComponentPropsWithoutRef<"div">, "onSelect"> {
  disabled?: boolean;
  textValue?: string;
}

/* @__PURE__ */
export const MenuSubTrigger = forwardRef<HTMLDivElement, SketchMenuSubTriggerProps>(
  function MenuSubTrigger({ children, style, onFocus, onBlur, disabled, textValue, ...rest }, ref) {
    const kit = useMenuKit();
    const row = useRow(onFocus, onBlur);
    const setRef = useMemo(() => mergeRefs(row.boxRef, ref), [row.boxRef, ref]);
    return (
      <kit.SubTrigger
        ref={setRef}
        disabled={disabled}
        textValue={textValue ?? (typeof children === "string" ? children : undefined)}
        {...rest}
        onFocus={row.onFocus}
        onBlur={row.onBlur}
        style={{ ...rowStyle(disabled), ...style }}
      >
        <svg {...row.svgProps} />
        <span style={{ position: "relative", display: "flex", alignItems: "center", gap: space[2], flex: 1 }}>
          {children}
          <span style={{ marginLeft: "auto", display: "inline-flex" }}>
            <SketchIcon name="chevron-right" size={16} />
          </span>
        </span>
      </kit.SubTrigger>
    );
  },
);

export type SketchMenuSubContentProps = Omit<SketchMenuContentProps, "side" | "align">;

/* @__PURE__ */
export const MenuSubContent = forwardRef<HTMLDivElement, SketchMenuSubContentProps>(
  // The sub-trigger sits inside the parent panel's padding, so the offset clears that padding
  // plus the usual 8px gap; the align offset lines the submenu's first row up with the trigger.
  function MenuSubContent({ sideOffset = 12, loop, container, style, children, ...rest }, ref) {
    const kit = useMenuKit();
    const target = useResolvedPortalContainer(container);
    return (
      <kit.Portal container={target as HTMLElement | null}>
        <PortalThemeScope>
          <kit.SubContent asChild sideOffset={sideOffset} alignOffset={-4} collisionPadding={8} loop={loop}>
            <SketchFloatingPanel ref={ref} padding={space[1]} style={{ ...panelStyle, ...style }} {...rest}>
              {children}
            </SketchFloatingPanel>
          </kit.SubContent>
        </PortalThemeScope>
      </kit.Portal>
    );
  },
);

/**
 * The same wash for a bar's own items (a menubar trigger, a navigation link): drawn while `on`.
 */
export function useWash<T extends Element>(on: boolean) {
  return useSketchBox<T>(
    (rc, { w, h }) => on && drawWash(rc, w, h),
    [on],
  );
}
