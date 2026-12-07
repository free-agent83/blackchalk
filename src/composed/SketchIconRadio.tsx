/**
 * Pick one of a few options shown as icon-and-label tiles (a layout, a plan, a theme).
 * `SketchIconRadioGroup` is the usual way in: `options`, `value`/`defaultValue`/`onValueChange
 * (value)` (controlled when `value` is defined), `name` so a form submits the choice. Each tile is
 * backed by a visually hidden native `<input type="radio">`, so the group is one tab stop, the
 * arrow keys move the choice and the focus between tiles (roving), and a form reads it natively.
 * `SketchIconRadio` is one tile, for a group you lay out yourself (give the tiles one `name`) or
 * for a lone choice with `checked`/`defaultChecked`/`onCheckedChange`.
 * The group's ref reaches the first tile's input and native `div` props land on the
 * `role="radiogroup"` element; a tile's ref reaches its input, and its `className`/`style` go on
 * the drawn tile. `size` and `invalid` set the look of every tile.
 * Not for plain text options (SketchRadioGroup) or a long list (SketchSelect).
 */
import {
  createContext,
  forwardRef,
  useContext,
  useId,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { useSketchBox } from "../_rough/useSketchBox";
import { colors, control, fills, roughness, space, strokes, type SketchControlSize } from "../tokens";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { INVALID_DASH, INVALID_STROKE } from "../primitives/_TextFieldBox";
import { useControllable } from "../_util/useControllable";
import { warnOnce } from "../_util/warnOnce";

export type SketchIconRadioSize = SketchControlSize;

interface GroupContextValue {
  name: string;
  value: string | undefined;
  select: (value: string) => void;
  size: SketchIconRadioSize;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
}
const GroupContext = createContext<GroupContextValue | null>(null);

// Each size steps the tile up, so sm, md and lg read as three sizes and not one minimum width.
const MIN_WIDTH = { sm: 64, md: 80, lg: 96 } as const;

export interface SketchIconRadioProps
  extends Omit<ComponentPropsWithoutRef<"input">, "type" | "size" | "value" | "onChange" | "checked" | "defaultChecked" | "children"> {
  icon?: ReactNode;
  label: string;
  /** What the group reports when this tile is chosen; also the native input's value. */
  value: string;
  /** Standalone only: controlled when defined. Inside a group the group decides. */
  checked?: boolean;
  /** Standalone only: the starting state when uncontrolled. */
  defaultChecked?: boolean;
  /** Standalone only: called when the tile becomes checked. */
  onCheckedChange?: (checked: boolean) => void;
  /** Default "md" (or the group's). */
  size?: SketchIconRadioSize;
  /** Draws a heavier dashed outline and sets `aria-invalid`. */
  invalid?: boolean;
  /** @deprecated Use `onCheckedChange` (or `onValueChange` on the group). Called with `value` for 0.x; removed at 1.0. */
  onChange?: (value: string) => void;
}

/* @__PURE__ */
export const SketchIconRadio = forwardRef<HTMLInputElement, SketchIconRadioProps>(function SketchIconRadio(
  {
    icon,
    label,
    value,
    checked: checkedProp,
    defaultChecked,
    onCheckedChange,
    size: sizeProp,
    invalid: invalidProp,
    disabled: disabledProp,
    required: requiredProp,
    name: nameProp,
    onChange,
    className,
    style,
    onFocus,
    onBlur,
    onKeyDown,
    ...rest
  },
  ref,
) {
  if (onChange) warnOnce("SketchIconRadio.onChange", "SketchIconRadio `onChange` is deprecated; use `onCheckedChange`. It is removed at 1.0.");
  const group = useContext(GroupContext);
  const [own, setOwn] = useControllable<boolean>(checkedProp, defaultChecked ?? false, onCheckedChange);
  const checked = group ? group.value === value : own;
  const size = sizeProp ?? group?.size ?? "md";
  const invalid = invalidProp ?? group?.invalid;
  const disabled = disabledProp ?? group?.disabled;
  const required = requiredProp ?? group?.required;
  const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();
  const sizing = control[size];

  const { boxRef, svgProps } = useSketchBox<HTMLLabelElement>(
    (rc, { w, h }) =>
      rc.rectangle(2, 2, w - 4, h - 4, {
        roughness: roughness.interactive,
        fill: checked ? fills.light : fills.ghost,
        fillStyle: "solid",
        // Full ink even when disabled: the tile's opacity already quiets it, and a pale line
        // on top of that left a disabled group nearly invisible on paper.
        stroke: colors.fg,
        strokeWidth: invalid ? INVALID_STROKE : checked ? strokes.interactive + 0.5 : strokes.surface,
        ...(invalid ? { strokeLineDash: INVALID_DASH } : {}),
      }),
    [checked, invalid, disabled],
  );

  return (
    <label
      ref={boxRef}
      data-state={checked ? "checked" : "unchecked"}
      data-size={size}
      data-invalid={invalid ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      className={`sketch-interactive${className ? ` ${className}` : ""}`}
      onPointerDown={focusBind.onPointerDown}
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: space[1.5],
        minWidth: MIN_WIDTH[size],
        padding: `${sizing.paddingY} ${sizing.paddingX}`,
        boxSizing: "border-box",
        fontFamily: "inherit",
        fontSize: sizing.text,
        fontWeight: checked ? 700 : 400,
        textAlign: "center",
        color: checked ? colors.fg : colors.muted,
        cursor: disabled ? "default" : "pointer",
        opacity: disabled ? 0.45 : 1,
        ...style,
      }}
    >
      <svg {...svgProps} />
      <input
        {...rest}
        ref={ref}
        type="radio"
        name={group?.name ?? nameProp}
        value={value}
        checked={checked}
        disabled={disabled}
        required={required}
        aria-invalid={invalid || undefined}
        onChange={() => {
          if (group) group.select(value);
          else setOwn(true);
          onChange?.(value);
        }}
        onFocus={(e) => {
          focusBind.onFocus();
          onFocus?.(e);
        }}
        onBlur={(e) => {
          focusBind.onBlur();
          onBlur?.(e);
        }}
        onKeyDown={(e) => {
          revealFocus();
          onKeyDown?.(e);
        }}
        style={{ position: "absolute", opacity: 0, width: 0, height: 0 }}
      />
      {!disabled && <SketchFocusHalo visible={keyboardFocus} overhang={3} />}
      {icon != null && <span style={{ position: "relative", display: "flex", fontSize: control.lg.text }}>{icon}</span>}
      <span style={{ position: "relative" }}>{label}</span>
    </label>
  );
});

export interface SketchIconRadioOption {
  icon?: ReactNode;
  label: string;
  value: string;
  disabled?: boolean;
}

export interface SketchIconRadioGroupProps extends Omit<ComponentPropsWithoutRef<"div">, "onChange" | "defaultValue"> {
  options: SketchIconRadioOption[];
  /** The chosen option's value. Controlled when defined. */
  value?: string;
  /** The starting choice when uncontrolled. */
  defaultValue?: string;
  /** Called with the chosen option's value. */
  onValueChange?: (value: string) => void;
  /** The native `name` every tile shares, so a form submits the choice. Also the group's accessible name unless `aria-label` is set. */
  name?: string;
  /** Lay the tiles out as a responsive grid instead of a wrapping row. */
  grid?: boolean;
  /** Default "md". Compact density steps every size down. */
  size?: SketchIconRadioSize;
  /** The group is in error: `aria-invalid`, `data-invalid` and dashed tiles. */
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  /** @deprecated Use `onValueChange`. Still called with the value for 0.x; removed at 1.0. */
  onChange?: (value: string) => void;
}

/* @__PURE__ */
export const SketchIconRadioGroup = forwardRef<HTMLInputElement, SketchIconRadioGroupProps>(function SketchIconRadioGroup(
  {
    options,
    value,
    defaultValue,
    onValueChange,
    onChange,
    name,
    grid,
    size = "md",
    invalid,
    disabled,
    required,
    style,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    ...rest
  },
  ref,
) {
  if (onChange) warnOnce("SketchIconRadioGroup.onChange", "SketchIconRadioGroup `onChange` is deprecated; use `onValueChange`. It is removed at 1.0.");
  const fallbackName = useId();
  const [current, select] = useControllable<string | undefined>(value, defaultValue, (next) => {
    if (next === undefined) return;
    onValueChange?.(next);
    onChange?.(next);
  });
  return (
    <GroupContext.Provider value={{ name: name ?? fallbackName, value: current, select, size, invalid, disabled, required }}>
      <div
        {...rest}
        role="radiogroup"
        aria-label={ariaLabel ?? (ariaLabelledby ? undefined : name)}
        aria-labelledby={ariaLabelledby}
        aria-invalid={invalid || undefined}
        aria-required={required || undefined}
        aria-disabled={disabled || undefined}
        data-size={size}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        style={{
          display: grid ? "grid" : "flex",
          gridTemplateColumns: grid ? "repeat(auto-fill, minmax(min(100%, 100px), 1fr))" : undefined,
          gap: space[2],
          flexWrap: grid ? undefined : "wrap",
          fontFamily: "inherit",
          ...style,
        }}
      >
        {options.map((opt, i) => (
          <SketchIconRadio
            key={opt.value}
            ref={i === 0 ? ref : undefined}
            icon={opt.icon}
            label={opt.label}
            value={opt.value}
            disabled={opt.disabled || undefined}
          />
        ))}
      </div>
    </GroupContext.Provider>
  );
});
