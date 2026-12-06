/**
 * A checkbox with an animated hand-drawn tick. A visually hidden native `<input type="checkbox">`
 * backs it: the ref reaches that input, `name`, `id`, `required`, `onBlur`, `aria-*` and `data-*`
 * pass through, and a form submits it. `checked`/`defaultChecked`/`onCheckedChange(checked)`;
 * Space or Enter toggles it. `indeterminate` draws a dash for "some of them" (a select-all box). `invalid` draws a dashed outline and sets `aria-invalid`.
 * `className` and `style` go on the drawn box. `label` is its accessible name when no visible label exists.
 * Not for an instant on/off switch (SketchToggle).
 */
import { forwardRef, useLayoutEffect, useMemo, useRef, useState, type ChangeEvent, type ComponentPropsWithoutRef, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useSketchBox, mergeRefs } from "../_rough/useSketchBox";
import { colors, fills, strokes, roughness } from "../tokens";
import { sketchSpring } from "../animations";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { callAll, warnOnce } from "../_forms/helpers";
import { INVALID_DASH, INVALID_STROKE } from "./_TextFieldBox";

export type SketchCheckboxSize = "sm" | "md" | "lg";

export interface SketchCheckboxProps extends Omit<ComponentPropsWithoutRef<"input">, "size" | "type" | "onChange" | "value"> {
  /** Controlled when defined. */
  checked?: boolean;
  /** Initial state when uncontrolled. */
  defaultChecked?: boolean;
  /** Called with the new state. */
  onCheckedChange?: (checked: boolean) => void;
  /** @deprecated Use `onCheckedChange`. Still called with the new boolean for 0.x; removed at 1.0. */
  onChange?: (checked: boolean) => void;
  /** The value a form submits when checked (native `value`). */
  value?: string;
  /** Neither on nor off, e.g. some rows of a table selected. Drawn as a dash; announced as mixed. */
  indeterminate?: boolean;
  /** Default "md". */
  size?: SketchCheckboxSize;
  /** A field in error: draws a dashed outline and sets `aria-invalid` and `data-invalid`. */
  invalid?: boolean;
  /** Accessible name when there is no visible label. `aria-label` overrides it. */
  label?: string;
}

const BOX = { sm: 18, md: 24, lg: 30 } as const;

/* @__PURE__ */
export const SketchCheckbox = forwardRef<HTMLInputElement, SketchCheckboxProps>(function SketchCheckbox(
  {
    checked,
    defaultChecked,
    onCheckedChange,
    onChange,
    indeterminate = false,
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
    "aria-labelledby": ariaLabelledby,
    ...rest
  },
  ref,
) {
  if (onChange) warnOnce("SketchCheckbox.onChange", "SketchCheckbox `onChange` is deprecated; use `onCheckedChange`. It is removed at 1.0.");
  const [internal, setInternal] = useState(!!defaultChecked);
  const isChecked = checked !== undefined ? checked : internal;
  const dim = BOX[size];
  const state = indeterminate ? "indeterminate" : isChecked ? "checked" : "unchecked";

  // `indeterminate` is a DOM property with no attribute, so it is set by hand.
  const inputRef = useRef<HTMLInputElement>(null);
  const setInputRef = useMemo(() => mergeRefs<HTMLInputElement>(inputRef, ref), [ref]);
  useLayoutEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  });

  const { boxRef, svgProps } = useSketchBox<HTMLSpanElement>(
    (rc, { w, h }) =>
      rc.rectangle(2, 2, w - 4, h - 4, {
        roughness: roughness.interactive,
        fill: fills.ghost,
        fillStyle: "solid",
        stroke: disabled ? colors.border : colors.fg,
        strokeWidth: invalid ? INVALID_STROKE : strokes.interactive,
        ...(invalid ? { strokeLineDash: INVALID_DASH } : {}),
      }),
    [invalid, disabled],
  );
  const tick = useSketchBox<HTMLSpanElement>(
    (rc, { w, h }) =>
      [
        // Centred in the box and spanning about 60% of it, so it reads at every size.
        rc.linearPath(
          [
            [w * 0.2, h * 0.53],
            [w * 0.42, h * 0.75],
            [w * 0.8, h * 0.25],
          ],
          { roughness: roughness.line, stroke: colors.fg, strokeWidth: strokes.interactive },
        ),
      ],
    [],
  );
  const dash = useSketchBox<HTMLSpanElement>(
    (rc, { w, h }) =>
      rc.line(w * 0.27, h * 0.5, w * 0.73, h * 0.5, { roughness: roughness.interactive, stroke: colors.fg, strokeWidth: strokes.interactive + 0.5 }),
    [],
  );
  const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const next = e.target.checked;
    if (checked === undefined) setInternal(next);
    onCheckedChange?.(next);
    onChange?.(next);
    // A click clears the property; hold it until the owner says otherwise.
    e.target.indeterminate = indeterminate;
  };
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    revealFocus();
    if (e.key === "Enter" && !disabled) {
      e.preventDefault();
      e.currentTarget.click();
    }
  };

  return (
    <span
      ref={boxRef}
      onPointerDown={focusBind.onPointerDown}
      data-state={state}
      data-size={size}
      data-invalid={invalid ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      className={`sketch-interactive${className ? ` ${className}` : ""}`}
      style={{
        position: "relative",
        display: "inline-block",
        verticalAlign: "middle",
        width: dim,
        height: dim,
        flexShrink: 0,
        cursor: disabled ? "default" : "pointer",
        ...(disabled ? { opacity: 0.45 } : {}),
        ...style,
      }}
    >
      <svg {...svgProps} />
      <AnimatePresence>
        {isChecked && !indeterminate && (
          <motion.span
            key="tick"
            ref={tick.boxRef}
            initial={{ opacity: 0, scale: 0.55, rotate: -8 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.7, rotate: 5 }}
            transition={sketchSpring}
            style={{ position: "absolute", inset: 0, transformOrigin: "50% 50%", pointerEvents: "none" }}
          >
            <svg {...tick.svgProps} />
          </motion.span>
        )}
      </AnimatePresence>
      {indeterminate && (
        <span ref={dash.boxRef} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <svg {...dash.svgProps} />
        </span>
      )}
      {!disabled && <SketchFocusHalo visible={keyboardFocus} overhang={3} />}
      <input
        {...rest}
        ref={setInputRef}
        type="checkbox"
        checked={isChecked}
        disabled={disabled}
        onChange={handleChange}
        onFocus={callAll(focusBind.onFocus, onFocus)}
        onBlur={callAll(focusBind.onBlur, onBlur)}
        onKeyDown={callAll(handleKeyDown, onKeyDown)}
        aria-label={ariaLabel ?? (ariaLabelledby ? undefined : label)}
        aria-labelledby={ariaLabelledby}
        aria-invalid={invalid || rest["aria-invalid"] || undefined}
        data-state={state}
        data-size={size}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", margin: 0, opacity: 0, cursor: "inherit" }}
      />
    </span>
  );
});
