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
import {
  forwardRef,
  useMemo,
  useState,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { Menu } from "../_behaviour";
import { SketchFloatingPanel } from "../_behaviour/SketchFloatingPanel";
import { floatingZIndex } from "../_behaviour/layers";
import { useResolvedPortalContainer } from "../_portal/PortalContainerContext";
import { PortalThemeScope } from "../theme/PortalThemeScope";
import { SketchIcon } from "../primitives/SketchIcon";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { colors, fills, roughness, space, strokes, typography } from "../tokens";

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
  <Menu.Root modal={modal} {...rest} />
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

/* ------------------------------------------------------------------ content */

type Side = "top" | "right" | "bottom" | "left";
type Align = "start" | "center" | "end";

export interface SketchDropdownMenuContentProps extends Omit<ComponentPropsWithoutRef<"div">, "dir"> {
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
export const SketchDropdownMenuContent = forwardRef<HTMLDivElement, SketchDropdownMenuContentProps>(
  function SketchDropdownMenuContent(
    { side = "bottom", align = "start", sideOffset = 4, loop, container, style, children, ...rest },
    ref,
  ) {
    const target = useResolvedPortalContainer(container);
    return (
      <Menu.Portal container={target as HTMLElement | null}>
        <PortalThemeScope>
          <Menu.Content
            asChild
            side={side}
            align={align}
            sideOffset={sideOffset}
            collisionPadding={8}
            loop={loop}
            // Radix names the menu by its trigger; an aria-label of its own wins.
            aria-labelledby={rest["aria-label"] ? undefined : rest["aria-labelledby"]}
          >
            <SketchFloatingPanel ref={ref} padding={space[1]} style={{ ...panelStyle, ...style }} {...rest}>
              {children}
            </SketchFloatingPanel>
          </Menu.Content>
        </PortalThemeScope>
      </Menu.Portal>
    );
  },
);

/* ------------------------------------------------------------------ rows */

/** Shared by every row: a drawn wash while the row is the active one (hovered or arrowed to). */
function useRow(onFocus?: (e: FocusEvent<HTMLDivElement>) => void, onBlur?: (e: FocusEvent<HTMLDivElement>) => void) {
  const [active, setActive] = useState(false);
  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    (rc, { w, h }) =>
      active &&
      rc.rectangle(1, 1, w - 2, h - 2, {
        roughness: roughness.wash,
        fill: fills.ghost,
        fillStyle: "solid",
        stroke: "none",
      }),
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
        ? rc.linearPath(
            [
              [w * 0.2, h * 0.55],
              [w * 0.42, h * 0.78],
              [w * 0.82, h * 0.22],
            ],
            { roughness: roughness.interactive, stroke: colors.fg, strokeWidth: strokes.interactive },
          )
        : rc.circle(w / 2, h / 2, Math.min(w, h) * 0.5, {
            roughness: roughness.interactive,
            fill: colors.fg,
            fillStyle: "solid",
            stroke: colors.fg,
            strokeWidth: strokes.surface,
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

export interface SketchDropdownMenuItemProps extends RowProps, Omit<ComponentPropsWithoutRef<"div">, "onSelect"> {
  /** Key hint shown at the end of the row, e.g. "⌘E". Display only: it does not bind the key. */
  shortcut?: ReactNode;
}

/* @__PURE__ */
export const SketchDropdownMenuItem = forwardRef<HTMLDivElement, SketchDropdownMenuItemProps>(
  function SketchDropdownMenuItem({ shortcut, children, style, onFocus, onBlur, disabled, textValue, ...rest }, ref) {
    const row = useRow(onFocus, onBlur);
    const setRef = useMemo(() => mergeRefs(row.boxRef, ref), [row.boxRef, ref]);
    return (
      <Menu.Item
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
      </Menu.Item>
    );
  },
);

export interface SketchDropdownMenuCheckboxItemProps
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
export const SketchDropdownMenuCheckboxItem = forwardRef<HTMLDivElement, SketchDropdownMenuCheckboxItemProps>(
  function SketchDropdownMenuCheckboxItem(
    { checked = false, onCheckedChange, shortcut, children, style, onFocus, onBlur, disabled, textValue, ...rest },
    ref,
  ) {
    const row = useRow(onFocus, onBlur);
    const setRef = useMemo(() => mergeRefs(row.boxRef, ref), [row.boxRef, ref]);
    return (
      <Menu.CheckboxItem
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
          <Menu.ItemIndicator>
            <Mark kind="check" />
          </Menu.ItemIndicator>
        </MarkSlot>
        <span style={{ position: "relative", display: "flex", alignItems: "center", gap: space[2], flex: 1 }}>
          {children}
          {shortcut != null && <Shortcut>{shortcut}</Shortcut>}
        </span>
      </Menu.CheckboxItem>
    );
  },
);

export interface SketchDropdownMenuRadioGroupProps extends Omit<ComponentPropsWithoutRef<"div">, "onChange"> {
  /** The chosen item's value. Controlled only (see SketchDropdownMenuCheckboxItem). */
  value?: string;
  onValueChange?: (value: string) => void;
}

/* @__PURE__ */
export const SketchDropdownMenuRadioGroup = forwardRef<HTMLDivElement, SketchDropdownMenuRadioGroupProps>(
  function SketchDropdownMenuRadioGroup(props, ref) {
    return <Menu.RadioGroup ref={ref} {...props} />;
  },
);

export interface SketchDropdownMenuRadioItemProps extends RowProps, Omit<ComponentPropsWithoutRef<"div">, "onSelect"> {
  /** This item's value within its SketchDropdownMenuRadioGroup. */
  value: string;
  shortcut?: ReactNode;
}

/* @__PURE__ */
export const SketchDropdownMenuRadioItem = forwardRef<HTMLDivElement, SketchDropdownMenuRadioItemProps>(
  function SketchDropdownMenuRadioItem({ shortcut, children, style, onFocus, onBlur, disabled, textValue, ...rest }, ref) {
    const row = useRow(onFocus, onBlur);
    const setRef = useMemo(() => mergeRefs(row.boxRef, ref), [row.boxRef, ref]);
    return (
      <Menu.RadioItem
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
          <Menu.ItemIndicator>
            <Mark kind="dot" />
          </Menu.ItemIndicator>
        </MarkSlot>
        <span style={{ position: "relative", display: "flex", alignItems: "center", gap: space[2], flex: 1 }}>
          {children}
          {shortcut != null && <Shortcut>{shortcut}</Shortcut>}
        </span>
      </Menu.RadioItem>
    );
  },
);

/* ------------------------------------------------------------------ label, separator */

export type SketchDropdownMenuLabelProps = ComponentPropsWithoutRef<"div">;

/* @__PURE__ */
export const SketchDropdownMenuLabel = forwardRef<HTMLDivElement, SketchDropdownMenuLabelProps>(
  function SketchDropdownMenuLabel({ style, ...rest }, ref) {
    return (
      <Menu.Label
        ref={ref}
        {...rest}
        style={{
          padding: `${space[1.5]} ${space[2.5]}`,
          fontSize: typography.size.sm,
          letterSpacing: typography.tracking.label,
          textTransform: "uppercase",
          color: colors.muted,
          ...style,
        }}
      />
    );
  },
);

export type SketchDropdownMenuSeparatorProps = ComponentPropsWithoutRef<"div">;

/* @__PURE__ */
export const SketchDropdownMenuSeparator = forwardRef<HTMLDivElement, SketchDropdownMenuSeparatorProps>(
  function SketchDropdownMenuSeparator({ style, ...rest }, ref) {
    const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
      (rc, { w, h }) =>
        rc.line(0, h / 2, w, h / 2, { roughness: roughness.line, stroke: colors.border, strokeWidth: strokes.surface }),
      [],
    );
    const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);
    return (
      <Menu.Separator ref={setRef} {...rest} style={{ position: "relative", height: 8, margin: `${space[1]} 0`, ...style }}>
        <svg {...svgProps} />
      </Menu.Separator>
    );
  },
);

/* ------------------------------------------------------------------ submenus */

export interface SketchDropdownMenuSubProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

export const SketchDropdownMenuSub = (props: SketchDropdownMenuSubProps) => <Menu.Sub {...props} />;

export interface SketchDropdownMenuSubTriggerProps extends Omit<ComponentPropsWithoutRef<"div">, "onSelect"> {
  disabled?: boolean;
  textValue?: string;
}

/* @__PURE__ */
export const SketchDropdownMenuSubTrigger = forwardRef<HTMLDivElement, SketchDropdownMenuSubTriggerProps>(
  function SketchDropdownMenuSubTrigger({ children, style, onFocus, onBlur, disabled, textValue, ...rest }, ref) {
    const row = useRow(onFocus, onBlur);
    const setRef = useMemo(() => mergeRefs(row.boxRef, ref), [row.boxRef, ref]);
    return (
      <Menu.SubTrigger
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
      </Menu.SubTrigger>
    );
  },
);

export type SketchDropdownMenuSubContentProps = Omit<SketchDropdownMenuContentProps, "side" | "align">;

/* @__PURE__ */
export const SketchDropdownMenuSubContent = forwardRef<HTMLDivElement, SketchDropdownMenuSubContentProps>(
  function SketchDropdownMenuSubContent({ sideOffset = 4, loop, container, style, children, ...rest }, ref) {
    const target = useResolvedPortalContainer(container);
    return (
      <Menu.Portal container={target as HTMLElement | null}>
        <PortalThemeScope>
          <Menu.SubContent asChild sideOffset={sideOffset} collisionPadding={8} loop={loop}>
            <SketchFloatingPanel ref={ref} padding={space[1]} style={{ ...panelStyle, ...style }} {...rest}>
              {children}
            </SketchFloatingPanel>
          </Menu.SubContent>
        </PortalThemeScope>
      </Menu.Portal>
    );
  },
);
