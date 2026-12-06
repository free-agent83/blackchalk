/**
 * A SketchInput with things attached to it, drawn as one box: text or an icon before or after it
 * (`SketchInputGroupAddon`: a currency sign, a unit, `https://`) and attached actions
 * (`SketchInputGroupButton`: Copy, Show). Put the parts around one `<SketchInput>` in the order
 * they should read.
 *
 * `size`, `invalid` and `disabled` on the group reach the input and the buttons. The group works
 * as the child of SketchFormField: `id`, `required`, `aria-label`, `aria-labelledby` and
 * `aria-describedby` given to the group go to its input. Everything else, `className`, `style` and
 * the ref go to the drawn box; the input takes its own ref, `name` and `value` as usual.
 * An addon is not part of the input's name, so say the unit in the label too ("Price in euros").
 * Not for two related fields (SketchRangeInput) or a search box (SketchSearchInput).
 */
import {
  forwardRef,
  useMemo,
  useState,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type KeyboardEvent,
} from "react";
import { useFieldBox } from "../_forms/optionParts";
import { InputGroupContext, useInputGroup } from "../primitives/_inputGroupContext";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { mergeRefs, useSketchBox } from "../_rough/useSketchBox";
import { colors, control, roughness, space, strokes, type SketchControlSize } from "../tokens";

export type SketchInputGroupSize = SketchControlSize;

export interface SketchInputGroupProps extends ComponentPropsWithoutRef<"div"> {
  /** Default "md". Compact density steps every size down. */
  size?: SketchInputGroupSize;
  /** The input is in error: a heavier dashed outline, `aria-invalid` and `data-invalid`. */
  invalid?: boolean;
  disabled?: boolean;
  /** Passed to the input. */
  required?: boolean;
}

/* @__PURE__ */
export const SketchInputGroup = forwardRef<HTMLDivElement, SketchInputGroupProps>(function SketchInputGroup(
  {
    size = "md",
    invalid,
    disabled,
    required,
    id,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    "aria-describedby": ariaDescribedby,
    className,
    style,
    onFocus,
    onBlur,
    children,
    ...rest
  },
  ref,
) {
  const { boxRef, svgProps } = useFieldBox<HTMLDivElement>(invalid, disabled);
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);
  // The box's halo marks the input only; each button draws its own.
  const [inputFocused, setInputFocused] = useState(false);
  const context = useMemo(
    () => ({
      size,
      invalid,
      disabled,
      required,
      id,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledby,
      "aria-describedby": ariaDescribedby,
    }),
    [size, invalid, disabled, required, id, ariaLabel, ariaLabelledby, ariaDescribedby],
  );
  return (
    <InputGroupContext.Provider value={context}>
      <div
        {...rest}
        ref={setRef}
        data-size={size}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={`sketch-field${className ? ` ${className}` : ""}`}
        onFocus={(e: FocusEvent<HTMLDivElement>) => {
          setInputFocused(e.target.tagName === "INPUT");
          onFocus?.(e);
        }}
        onBlur={(e: FocusEvent<HTMLDivElement>) => {
          setInputFocused(false);
          onBlur?.(e);
        }}
        style={{
          position: "relative",
          display: "flex",
          alignItems: "stretch",
          width: "100%",
          boxSizing: "border-box",
          paddingInline: space[1.5],
          ...(disabled ? { opacity: 0.5, cursor: "not-allowed" } : {}),
          ...style,
        }}
      >
        <svg {...svgProps} />
        {!disabled && <SketchFocusHalo overhang={4} visible={inputFocused} />}
        {children}
      </div>
    </InputGroupContext.Provider>
  );
});

/** The line that sets an attached button apart: a short hand-drawn stroke that bows a little, not a ruled line. */
function Seam({ edge }: { edge: "left" | "right" }) {
  const { boxRef, svgProps } = useSketchBox<HTMLSpanElement>(
    (rc, { h }) =>
      rc.curve(
        [
          [3, 5],
          [4, h * 0.36],
          [2.4, h * 0.68],
          [3.2, h - 5],
        ],
        { disableMultiStroke: true, roughness: roughness.surface, stroke: colors.fg, strokeWidth: strokes.interactive },
      ),
    [],
  );
  return (
    <span ref={boxRef} aria-hidden="true" style={{ position: "absolute", top: 0, bottom: 0, [edge]: -2, width: 6, pointerEvents: "none" }}>
      <svg {...svgProps} />
    </span>
  );
}

export type SketchInputGroupAddonProps = ComponentPropsWithoutRef<"span">;

/* @__PURE__ */
export const SketchInputGroupAddon = forwardRef<HTMLSpanElement, SketchInputGroupAddonProps>(
  function SketchInputGroupAddon({ style, ...rest }, ref) {
    const size = useInputGroup()?.size ?? "md";
    return (
      <span
        {...rest}
        ref={ref}
        style={{
          position: "relative",
          display: "inline-flex",
          alignItems: "center",
          flexShrink: 0,
          gap: space[1],
          paddingInline: space[2],
          fontFamily: "inherit",
          fontSize: control[size].text,
          color: colors.muted,
          whiteSpace: "nowrap",
          userSelect: "none",
          ...style,
        }}
      />
    );
  },
);

export interface SketchInputGroupButtonProps extends ComponentPropsWithoutRef<"button"> {
  /** Which side of the input it sits on, so the dividing line faces the input. Default "end". */
  side?: "start" | "end";
}

/* @__PURE__ */
export const SketchInputGroupButton = forwardRef<HTMLButtonElement, SketchInputGroupButtonProps>(
  function SketchInputGroupButton(
    { side = "end", disabled, className, style, children, onKeyDown, onFocus, onBlur, onPointerDown, ...rest },
    ref,
  ) {
    const group = useInputGroup();
    const size = group?.size ?? "md";
    const inert = disabled ?? group?.disabled;
    const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();
    return (
      <button
        type="button"
        {...rest}
        ref={ref}
        disabled={inert}
        data-disabled={inert ? "" : undefined}
        className={`sketch-interactive${className ? ` ${className}` : ""}`}
        onKeyDown={(e: KeyboardEvent<HTMLButtonElement>) => {
          revealFocus();
          onKeyDown?.(e);
        }}
        onFocus={(e) => {
          focusBind.onFocus();
          onFocus?.(e);
        }}
        onBlur={(e) => {
          focusBind.onBlur();
          onBlur?.(e);
        }}
        onPointerDown={(e) => {
          focusBind.onPointerDown();
          onPointerDown?.(e);
        }}
        style={{
          position: "relative",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          gap: space[1],
          paddingInline: space[2.5],
          border: "none",
          background: "none",
          outline: "none",
          fontFamily: "inherit",
          fontSize: control[size].text,
          fontWeight: 700,
          color: colors.fg,
          whiteSpace: "nowrap",
          cursor: inert ? "not-allowed" : "pointer",
          ...style,
        }}
      >
        <Seam edge={side === "end" ? "left" : "right"} />
        {!inert && <SketchFocusHalo overhang={-3} visible={keyboardFocus} />}
        {children}
      </button>
    );
  },
);
