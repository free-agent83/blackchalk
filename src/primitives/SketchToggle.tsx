/**
 * An on/off switch: a pill track and a spring-animated knob. A visually hidden native
 * `<input type="checkbox" role="switch">` backs it: the ref reaches that input, `name`, `id`,
 * `required`, `onBlur`, `aria-*` and `data-*` pass through, and a form submits it.
 * `checked`/`defaultChecked`/`onCheckedChange(checked)`; Space toggles it. With a `label`, the
 * whole row is one click target. `className` and `style` go on the root `<label>`.
 * Not for a selection-list checkbox (SketchCheckbox).
 */
import { forwardRef, useState, type ChangeEvent, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { motion } from "motion/react";
import { useSketchBox } from "../_rough/useSketchBox";
import { colors, fills, strokes, roughness, space } from "../tokens";
import { sketchSpring } from "../animations";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { callAll, warnOnce } from "../_forms/helpers";
import { INVALID_DASH, INVALID_STROKE } from "./_TextFieldBox";

export type SketchToggleSize = "sm" | "md" | "lg";

export interface SketchToggleProps extends Omit<ComponentPropsWithoutRef<"input">, "size" | "type" | "onChange" | "value" | "role"> {
  /** Controlled when defined. */
  checked?: boolean;
  /** Initial state when uncontrolled. */
  defaultChecked?: boolean;
  /** Called with the new state. */
  onCheckedChange?: (checked: boolean) => void;
  /** @deprecated Use `onCheckedChange`. Still called with the new boolean for 0.x; removed at 1.0. */
  onChange?: (checked: boolean) => void;
  /** The value a form submits when on (native `value`). */
  value?: string;
  /** Default "md". */
  size?: SketchToggleSize;
  /** A field in error: draws a dashed track and sets `aria-invalid` and `data-invalid`. */
  invalid?: boolean;
  /** When set, text appears after the track; the whole row is one click target. */
  label?: ReactNode;
}

const DIMS = {
  sm: { w: 44, h: 24, r: 8 },
  md: { w: 56, h: 30, r: 11 },
  lg: { w: 72, h: 38, r: 14 },
} as const;
const PAD = 3;

/* @__PURE__ */
export const SketchToggle = forwardRef<HTMLInputElement, SketchToggleProps>(function SketchToggle(
  {
    checked,
    defaultChecked,
    onCheckedChange,
    onChange,
    size = "md",
    invalid,
    label,
    disabled,
    className,
    style,
    onFocus,
    onBlur,
    onKeyDown,
    "aria-label": ariaLabel,
    ...rest
  },
  ref,
) {
  if (onChange) warnOnce("SketchToggle.onChange", "SketchToggle `onChange` is deprecated; use `onCheckedChange`. It is removed at 1.0.");
  const [internal, setInternal] = useState(!!defaultChecked);
  const isChecked = checked !== undefined ? checked : internal;
  const { w: W, h: H, r: KNOB_R } = DIMS[size];
  const knobX0 = PAD + KNOB_R + 1;
  const knobTravel = W - PAD - KNOB_R - 1 - knobX0;
  const knobBox = KNOB_R * 2 + 8;

  const track = useSketchBox<HTMLSpanElement>(
    (rc, { w, h }) => {
      // Pill (stadium) path, inset 2px from each edge.
      const R = (h - 4) / 2;
      const d = [
        `M ${2 + R},2`,
        `h ${w - 4 - R * 2}`,
        `a ${R},${R} 0 0,1 ${R},${R}`,
        `a ${R},${R} 0 0,1 -${R},${R}`,
        `h -${w - 4 - R * 2}`,
        `a ${R},${R} 0 0,1 -${R},-${R}`,
        `a ${R},${R} 0 0,1 ${R},-${R}`,
        "Z",
      ].join(" ");
      return rc.path(d, {
        roughness: roughness.surface,
        fill: isChecked ? (disabled ? fills.light : fills.strong) : fills.ghost,
        fillStyle: "solid",
        stroke: colors.fg,
        strokeWidth: invalid ? INVALID_STROKE : strokes.interactive,
        ...(invalid ? { strokeLineDash: INVALID_DASH } : {}),
      });
    },
    [isChecked, invalid, disabled],
  );
  const knob = useSketchBox<HTMLDivElement>(
    (rc, { w, h }) =>
      rc.circle(w / 2, h / 2, KNOB_R * 2, {
        roughness: roughness.line,
        fill: colors.bg,
        fillStyle: "solid",
        stroke: colors.fg,
        strokeWidth: strokes.interactive,
      }),
    [KNOB_R],
  );
  const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const next = e.target.checked;
    if (checked === undefined) setInternal(next);
    onCheckedChange?.(next);
    onChange?.(next);
  };

  const hasLabel = label != null && label !== "";

  return (
    <label
      data-state={isChecked ? "on" : "off"}
      data-size={size}
      data-invalid={invalid ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      onPointerDown={focusBind.onPointerDown}
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: hasLabel ? space[2.5] : 0,
        cursor: disabled ? "default" : "pointer",
        ...(disabled ? { opacity: 0.45 } : {}),
        maxWidth: "100%",
        ...style,
      }}
    >
      {/* Only the switch answers the pointer; the label text stays plain, as on any native switch. */}
      <span className={disabled ? "sketch-toggle-track" : "sketch-toggle-track sketch-interactive"} style={{ position: "relative", display: "inline-block", width: W, height: H, flexShrink: 0 }}>
        <span ref={track.boxRef} aria-hidden style={{ position: "absolute", inset: 0 }}>
          <svg {...track.svgProps} />
        </span>
        {/* Motion owns `x` only; the knob is drawn in its own measured box. */}
        <motion.div
          ref={knob.boxRef}
          aria-hidden
          initial={false}
          animate={{ x: isChecked ? knobTravel : 0 }}
          transition={sketchSpring}
          style={{ position: "absolute", top: 0, left: knobX0 - knobBox / 2, width: knobBox, height: H, pointerEvents: "none" }}
        >
          <svg {...knob.svgProps} />
        </motion.div>
        {!disabled && <SketchFocusHalo visible={keyboardFocus} overhang={3} />}
        <input
          {...rest}
          ref={ref}
          type="checkbox"
          role="switch"
          checked={isChecked}
          disabled={disabled}
          onChange={handleChange}
          onFocus={callAll(focusBind.onFocus, onFocus)}
          onBlur={callAll(focusBind.onBlur, onBlur)}
          onKeyDown={callAll(revealFocus, onKeyDown)}
          aria-label={hasLabel ? undefined : ariaLabel}
          aria-invalid={invalid || rest["aria-invalid"] || undefined}
          data-state={isChecked ? "on" : "off"}
          data-size={size}
          data-invalid={invalid ? "" : undefined}
          data-disabled={disabled ? "" : undefined}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", margin: 0, opacity: 0, cursor: "inherit" }}
        />
      </span>
      {hasLabel ? <span style={{ fontSize: "inherit", color: "inherit", lineHeight: 1.25, userSelect: "none" }}>{label}</span> : null}
    </label>
  );
});
