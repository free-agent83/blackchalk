/**
 * Text radio buttons with a hand-drawn indicator. A visually hidden native `<input type="radio">`
 * backs each option, so a form submits the group's `name` and arrow keys move between options
 * (the group is one tab stop). `value`/`defaultValue`/`onValueChange(value)`. The ref reaches the
 * first option's input (what a form library focuses on error); native `div` props (`id`,
 * `aria-describedby`, `data-*`) land on the `role="radiogroup"` element. `invalid` marks the group
 * (`aria-invalid`, dashed marks); `size` scales the marks.
 * Not for icon-and-label tiles (SketchIconRadioGroup) or long option lists (SketchSelect).
 */
import { forwardRef, useId, useState, type ComponentPropsWithoutRef, type Ref } from "react";
import { useSketchBox } from "../_rough/useSketchBox";
import { fillUnder } from "../_rough/drawnSurface";
import { colors, control, fills, strokes, roughness, space, type SketchControlSize } from "../tokens";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { warnOnce } from "../_forms/helpers";

export interface SketchRadioOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export type SketchRadioGroupSize = SketchControlSize;

export interface SketchRadioGroupProps extends Omit<ComponentPropsWithoutRef<"div">, "onChange" | "defaultValue"> {
  /** The native `name` every option shares; also the group's accessible name unless `aria-label` is set. */
  name?: string;
  options: SketchRadioOption[];
  /** Controlled when defined. */
  value?: string;
  /** Initial selection when uncontrolled. */
  defaultValue?: string;
  /** Called with the chosen option's value. */
  onValueChange?: (value: string) => void;
  /** @deprecated Use `onValueChange`. Still called with the value for 0.x; removed at 1.0. */
  onChange?: (value: string) => void;
  orientation?: "vertical" | "horizontal";
  /** Default "md". */
  size?: SketchRadioGroupSize;
  /** The group is in error: sets `aria-invalid` and `data-invalid`, and draws dashed marks. */
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
}

const MARK = { sm: 18, md: 22, lg: 26 } as const;

// Hand-drawn radio mark: a rough outer circle, with a filled inner dot when selected.
function RadioMark({ checked, invalid, size }: { checked: boolean; invalid?: boolean; size: SketchControlSize }) {
  const dim = MARK[size];
  const { boxRef, svgProps } = useSketchBox<HTMLSpanElement>(
    (rc, { w, h }) => {
      const d = Math.min(w, h);
      const ring = d - 4;
      // Circles take little wobble, so they read as circles at every size; the fill sits under the
      // line, and the dot shares the ring's exact centre.
      const circ = Math.PI * ring;
      const line = {
        roughness: roughness.fine,
        stroke: colors.fg,
        fill: "none",
        strokeWidth: size === "sm" ? strokes.surface : strokes.interactive,
        // Invalid is a dashed ring, as on SketchCheckbox: a few long dashes scaled to the circle,
        // drawn in one pass so they don't fragment.
        ...(invalid ? { strokeLineDash: [circ / 7, circ / 14], disableMultiStroke: true } : {}),
      };
      return [
        rc.circle(w / 2, h / 2, ring, fillUnder(fills.ghost, roughness.fine)),
        rc.circle(w / 2, h / 2, ring, line),
        checked &&
          rc.circle(w / 2, h / 2, ring * 0.45, {
            roughness: 0,
            fill: colors.fg,
            fillStyle: "solid",
            stroke: colors.fg,
            strokeWidth: 1,
          }),
      ];
    },
    [checked, invalid, size],
  );
  return (
    <span ref={boxRef} aria-hidden style={{ position: "relative", display: "inline-block", width: dim, height: dim }}>
      <svg {...svgProps} />
    </span>
  );
}

// One option. The halo is gated to keyboard focus by the JS modality hook rather than
// :focus-visible, which misfires on a radio mouse-click in some Chrome versions.
const RadioOption = forwardRef<
  HTMLInputElement,
  {
    opt: SketchRadioOption;
    name: string;
    checked: boolean;
    size: SketchControlSize;
    invalid?: boolean;
    disabled?: boolean;
    required?: boolean;
    onSelect: (value: string) => void;
  }
>(function RadioOption({ opt, name, checked, size, invalid, disabled, required, onSelect }, ref) {
  const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();
  const off = disabled || opt.disabled;
  return (
    <label
      className="sketch-interactive"
      onPointerDown={focusBind.onPointerDown}
      data-state={checked ? "checked" : "unchecked"}
      data-disabled={off ? "" : undefined}
      style={{
        display: "flex",
        alignItems: "center",
        gap: space[2],
        fontSize: control[size].text,
        cursor: off ? "default" : "pointer",
        opacity: off ? 0.45 : 1,
      }}
    >
      <input
        ref={ref}
        type="radio"
        name={name}
        value={opt.value}
        checked={checked}
        disabled={off}
        required={required}
        onChange={() => onSelect(opt.value)}
        onFocus={focusBind.onFocus}
        onBlur={focusBind.onBlur}
        onKeyDown={revealFocus}
        style={{ position: "absolute", opacity: 0, width: 0, height: 0 }}
      />
      <span style={{ position: "relative", display: "inline-flex", flexShrink: 0 }}>
        <SketchFocusHalo visible={keyboardFocus} shape="circle" overhang={3} />
        <RadioMark checked={checked} invalid={invalid} size={size} />
      </span>
      <span style={{ color: colors.fg }}>{opt.label}</span>
    </label>
  );
});

/* @__PURE__ */
export const SketchRadioGroup = forwardRef<HTMLInputElement, SketchRadioGroupProps>(function SketchRadioGroup(
  {
    name,
    options,
    value,
    defaultValue,
    onValueChange,
    onChange,
    orientation = "vertical",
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
  if (onChange) warnOnce("SketchRadioGroup.onChange", "SketchRadioGroup `onChange` is deprecated; use `onValueChange`. It is removed at 1.0.");
  const fallbackName = useId();
  const groupName = name ?? fallbackName;
  const [internal, setInternal] = useState(defaultValue);
  const current = value !== undefined ? value : internal;
  const select = (v: string) => {
    if (value === undefined) setInternal(v);
    onValueChange?.(v);
    onChange?.(v);
  };
  const firstRef: Ref<HTMLInputElement> | undefined = ref;

  return (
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
        display: "flex",
        flexDirection: orientation === "vertical" ? "column" : "row",
        flexWrap: orientation === "horizontal" ? "wrap" : undefined,
        gap: orientation === "vertical" ? space[2.5] : space[4],
        fontFamily: "inherit",
        ...style,
      }}
    >
      {options.map((opt, i) => (
        <RadioOption
          key={opt.value}
          ref={i === 0 ? firstRef : undefined}
          opt={opt}
          name={groupName}
          checked={opt.value === current}
          size={size}
          invalid={invalid}
          disabled={disabled}
          required={required}
          onSelect={select}
        />
      ))}
    </div>
  );
});
