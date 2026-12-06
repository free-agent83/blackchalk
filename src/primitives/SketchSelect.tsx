/**
 * Choose one value from a list, on a Radix Select: the trigger is a drawn field, the list is the
 * shared floating panel (it flips, shifts and never clips), and the chosen row carries a drawn
 * check. Typing on the closed trigger or in the open list jumps to a match; arrows, Home, End,
 * Enter and Escape work as in a native select. Two ways to use it:
 *
 *   <SketchSelect options={[{ value: "a", label: "Alpha" }]} placeholder="Pick one" name="letter" />
 *
 *   <SketchSelect name="fruit" defaultValue="apple">
 *     <SketchSelectTrigger aria-label="Fruit" />
 *     <SketchSelectContent>
 *       <SketchSelectGroup>
 *         <SketchSelectLabel>Orchard</SketchSelectLabel>
 *         <SketchSelectItem value="apple">Apple</SketchSelectItem>
 *       </SketchSelectGroup>
 *       <SketchSelectSeparator />
 *       <SketchSelectItem value="fig" disabled>Fig</SketchSelectItem>
 *     </SketchSelectContent>
 *   </SketchSelect>
 *
 * `value`/`defaultValue`/`onValueChange(value)` (controlled when `value` is defined). `name` makes a
 * form submit the choice and `required` blocks an empty submit. The ref reaches the trigger
 * button; native props (`id`, `aria-*`, `data-*`) land on it, and `className`/`style` go on it too.
 * Not for typing to filter a long list (SketchCombobox) or a short set of visible choices
 * (SketchRadioGroup).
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
import { Select } from "../_behaviour";
import { SketchFloatingPanel } from "../_behaviour/SketchFloatingPanel";
import { floatingZIndex } from "../_behaviour/layers";
import { useResolvedPortalContainer } from "../_portal/PortalContainerContext";
import { PortalThemeScope } from "../theme/PortalThemeScope";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { SketchIcon } from "./SketchIcon";
import { mergeRefs, useSketchBox } from "../_rough/useSketchBox";
import { CheckMark, MarkSlot, optionLabelStyle, optionRowStyle, useActiveWash, useFieldBox } from "../_forms/optionParts";
import { warnOnce } from "../_util/warnOnce";
import { useControllable } from "../_util/useControllable";
import { colors, control, roughness, space, strokes, typography, type SketchControlSize } from "../tokens";

export type SketchSelectSize = SketchControlSize;

export interface SketchSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

const SizeContext = createContext<SketchSelectSize>("md");
/** Whether the list is open: Radix hides the page from assistive tech then, so the trigger leaves the tab order. */
const OpenContext = createContext(false);

/* ------------------------------------------------------------------ trigger */

export interface SketchSelectTriggerProps extends Omit<ComponentPropsWithoutRef<"button">, "children" | "value" | "defaultValue"> {
  /** Shown when nothing is chosen. */
  placeholder?: ReactNode;
  /** Default "md" (or the size set on SketchSelect). Compact density steps every size down. */
  size?: SketchSelectSize;
  /** The field is in error: a heavier dashed outline, `aria-invalid` and `data-invalid`. */
  invalid?: boolean;
}

/* @__PURE__ */
export const SketchSelectTrigger = forwardRef<HTMLButtonElement, SketchSelectTriggerProps>(function SketchSelectTrigger(
  { placeholder, size: sizeProp, invalid, disabled, className, style, ...rest },
  ref,
) {
  const inherited = useContext(SizeContext);
  const isOpen = useContext(OpenContext);
  const size = sizeProp ?? inherited;
  const { boxRef, svgProps } = useFieldBox<HTMLButtonElement>(invalid, disabled);
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);
  const sizing = control[size];
  return (
    <Select.Trigger
      ref={setRef}
      disabled={disabled}
      {...rest}
      tabIndex={isOpen ? -1 : rest.tabIndex}
      aria-invalid={invalid || rest["aria-invalid"] || undefined}
      data-size={size}
      data-invalid={invalid ? "" : undefined}
      className={`sketch-interactive sketch-kb-focus${className ? ` ${className}` : ""}`}
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: space[2],
        width: "100%",
        boxSizing: "border-box",
        padding: `${sizing.paddingY} ${sizing.paddingX}`,
        border: "none",
        background: "none",
        fontFamily: "inherit",
        fontSize: sizing.text,
        textAlign: "left",
        color: colors.fg,
        cursor: disabled ? "not-allowed" : "pointer",
        ...(disabled ? { opacity: 0.5 } : {}),
        ...style,
      }}
    >
      <svg {...svgProps} />
      {!disabled && <SketchFocusHalo overhang={2} />}
      <span style={{ position: "relative", flex: 1, minWidth: 0, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>
        <Select.Value placeholder={<span style={{ color: colors.muted }}>{placeholder}</span>} />
      </span>
      <Select.Icon asChild>
        <span style={{ position: "relative", display: "inline-flex", flexShrink: 0 }}>
          <SketchIcon name="chevron-down" size={14} />
        </span>
      </Select.Icon>
    </Select.Trigger>
  );
});

/* ------------------------------------------------------------------ content */

export interface SketchSelectContentProps extends Omit<ComponentPropsWithoutRef<"div">, "dir"> {
  /** Which side of the trigger to open on. It flips when there is no room. Default "bottom". */
  side?: "top" | "right" | "bottom" | "left";
  /** Alignment against the trigger. Default "start". */
  align?: "start" | "center" | "end";
  /** Gap between trigger and list, in px. Default 4. */
  sideOffset?: number;
  /** Portal target; defaults to the nearest SketchPortalProvider, then document.body. */
  container?: Element | null;
}

/* @__PURE__ */
export const SketchSelectContent = forwardRef<HTMLDivElement, SketchSelectContentProps>(function SketchSelectContent(
  { side = "bottom", align = "start", sideOffset = 8, container, style, children, ...rest },
  ref,
) {
  const target = useResolvedPortalContainer(container);
  return (
    <Select.Portal container={target as HTMLElement | null}>
      <PortalThemeScope>
        <Select.Content asChild position="popper" side={side} align={align} sideOffset={sideOffset} collisionPadding={8}>
          <SketchFloatingPanel
            ref={ref}
            padding={space[1]}
            {...rest}
            style={{ minWidth: "var(--radix-select-trigger-width)", zIndex: floatingZIndex, ...style }}
          >
            <Select.Viewport style={{ maxHeight: "var(--radix-select-content-available-height)", overflowY: "auto" }}>
              {children}
            </Select.Viewport>
          </SketchFloatingPanel>
        </Select.Content>
      </PortalThemeScope>
    </Select.Portal>
  );
});

/* ------------------------------------------------------------------ rows */

export interface SketchSelectItemProps extends Omit<ComponentPropsWithoutRef<"div">, "value"> {
  /** What the select reports when this row is chosen. Not an empty string. */
  value: string;
  /** Greyed out and skipped by the keyboard. */
  disabled?: boolean;
  /** Text the typeahead matches and the trigger shows. Defaults to the children when a string. */
  textValue?: string;
}

/* @__PURE__ */
export const SketchSelectItem = forwardRef<HTMLDivElement, SketchSelectItemProps>(function SketchSelectItem(
  { children, style, onFocus, onBlur, disabled, textValue, ...rest },
  ref,
) {
  const size = useContext(SizeContext);
  const [active, setActive] = useState(false);
  const { boxRef, svgProps } = useActiveWash<HTMLDivElement>(active);
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);
  return (
    <Select.Item
      ref={setRef}
      disabled={disabled}
      textValue={textValue ?? (typeof children === "string" ? children : undefined)}
      {...(rest as { value: string })}
      onFocus={(e: FocusEvent<HTMLDivElement>) => {
        setActive(true);
        onFocus?.(e);
      }}
      onBlur={(e: FocusEvent<HTMLDivElement>) => {
        setActive(false);
        onBlur?.(e);
      }}
      style={{ ...optionRowStyle(size, disabled), ...style }}
    >
      <svg {...svgProps} />
      <MarkSlot>
        <Select.ItemIndicator>
          <CheckMark />
        </Select.ItemIndicator>
      </MarkSlot>
      <span style={optionLabelStyle}>
        <Select.ItemText>{children}</Select.ItemText>
      </span>
    </Select.Item>
  );
});

export type SketchSelectGroupProps = ComponentPropsWithoutRef<"div">;

/* @__PURE__ */
export const SketchSelectGroup = forwardRef<HTMLDivElement, SketchSelectGroupProps>(function SketchSelectGroup(props, ref) {
  return <Select.Group ref={ref} {...props} />;
});

export type SketchSelectLabelProps = ComponentPropsWithoutRef<"div">;

/* @__PURE__ */
export const SketchSelectLabel = forwardRef<HTMLDivElement, SketchSelectLabelProps>(function SketchSelectLabel(
  { style, ...rest },
  ref,
) {
  return (
    <Select.Label
      ref={ref}
      {...rest}
      style={{
        padding: `${space[1.5]} ${space[2.5]}`,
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
});

export type SketchSelectSeparatorProps = ComponentPropsWithoutRef<"div">;

/* @__PURE__ */
export const SketchSelectSeparator = forwardRef<HTMLDivElement, SketchSelectSeparatorProps>(function SketchSelectSeparator(
  { style, ...rest },
  ref,
) {
  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    (rc, { w, h }) =>
      rc.line(0, h / 2, w, h / 2, { roughness: roughness.line, stroke: colors.border, strokeWidth: strokes.surface }),
    [],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);
  return (
    <Select.Separator ref={setRef} {...rest} style={{ position: "relative", height: 8, margin: `${space[1]} 0`, ...style }}>
      <svg {...svgProps} />
    </Select.Separator>
  );
});

/* ------------------------------------------------------------------ root */

export interface SketchSelectProps extends Omit<SketchSelectTriggerProps, "onChange"> {
  /** The list, when it is plain: each becomes a row. Leave it out and pass parts as children instead. */
  options?: SketchSelectOption[];
  /** Parts: a `SketchSelectTrigger` and a `SketchSelectContent`. With `options`, they are ignored. */
  children?: ReactNode;
  /** The chosen value. Controlled when defined. */
  value?: string;
  /** The initial choice when uncontrolled. */
  defaultValue?: string;
  /** Called with the chosen value. */
  onValueChange?: (value: string) => void;
  /** Controlled open state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The native name: a form submits the choice under it (through a hidden native select). */
  name?: string;
  /** A form will not submit while nothing is chosen. */
  required?: boolean;
  /** @deprecated Use `value` (or `defaultValue` to seed it). Removed at 1.0. */
  selected?: string;
  /** @deprecated Use `onValueChange`. Still called with the value for 0.x; removed at 1.0. */
  onChange?: (value: string) => void;
}

/* @__PURE__ */
export const SketchSelect = forwardRef<HTMLButtonElement, SketchSelectProps>(function SketchSelect(
  {
    options,
    children,
    value,
    defaultValue,
    onValueChange,
    open,
    defaultOpen,
    onOpenChange,
    name,
    required,
    disabled,
    size = "md",
    selected,
    onChange,
    ...triggerProps
  },
  ref,
) {
  if (selected !== undefined) warnOnce("SketchSelect.selected", "SketchSelect `selected` is deprecated; use `value` (or `defaultValue`).");
  if (onChange) warnOnce("SketchSelect.onChange", "SketchSelect `onChange` is deprecated; use `onValueChange`.");
  // The old API was controlled by `selected` with `onChange`, and only seeded without it.
  const controlledValue = value ?? (onChange ? selected : undefined);
  const seed = defaultValue ?? (onChange ? undefined : selected);
  const [isOpen, setOpen] = useControllable<boolean>(open, defaultOpen ?? false, onOpenChange);
  const handleChange = (next: string) => {
    onValueChange?.(next);
    onChange?.(next);
  };
  return (
    <SizeContext.Provider value={size}>
      <OpenContext.Provider value={isOpen}>
      <Select.Root
        value={controlledValue}
        defaultValue={seed}
        onValueChange={handleChange}
        open={isOpen}
        onOpenChange={setOpen}
        name={name}
        required={required}
        disabled={disabled}
      >
        {options || children === undefined ? (
          <>
            <SketchSelectTrigger ref={ref} size={size} disabled={disabled} {...triggerProps} />
            <SketchSelectContent>
              {(options ?? []).map((o) => (
                <SketchSelectItem key={o.value} value={o.value} disabled={o.disabled}>
                  {o.label}
                </SketchSelectItem>
              ))}
            </SketchSelectContent>
          </>
        ) : (
          children
        )}
      </Select.Root>
      </OpenContext.Provider>
    </SizeContext.Provider>
  );
});
