import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, fills, strokes, roughness } from "../tokens";
import { sketchSpring } from "../animations";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";

interface SketchCheckboxProps {
  checked?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  className?: string;
  style?: React.CSSProperties;
  /** Accessible name for the checkbox. `label` is the friendly source (a static
   *  sketch with a label is named for free); `aria-label` is an explicit override. */
  label?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

export const SketchCheckbox = ({ checked, disabled, onChange, className, style, label, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby }: SketchCheckboxProps) => {
  const boxRef = useRef<SVGSVGElement>(null);
  const checkRef = useRef<SVGSVGElement>(null);
  // Controlled only when both `checked` and `onChange` are supplied; otherwise
  // the checkbox manages its own state so it stays clickable in a static sketch.
  const [internalChecked, setInternalChecked] = useState(!!checked);
  const isControlled = checked !== undefined && onChange !== undefined;
  const isChecked = isControlled ? !!checked : internalChecked;

  useEffect(() => {
    if (isControlled) setInternalChecked(!!checked);
  }, [checked, isControlled]);

  useEffect(() => {
    const svg = boxRef.current;
    if (!svg) return;
    svg.replaceChildren();
    const rc = sketchSvg(svg);
    svg.appendChild(
      rc.rectangle(2, 2, 20, 20, {
        roughness: roughness.interactive,
        fill: fills.ghost,
        fillStyle: "solid",
        stroke: colors.fg,
        strokeWidth: strokes.interactive,
      }),
    );
  }, []);

  useEffect(() => {
    const svg = checkRef.current;
    if (!svg || !isChecked) return;
    svg.replaceChildren();
    const rc = sketchSvg(svg);
    svg.appendChild(
      rc.line(7, 11, 11, 16, {
        roughness: roughness.interactive,
        stroke: colors.fg,
        strokeWidth: strokes.interactive + 0.5,
      }),
    );
    svg.appendChild(
      rc.line(11, 16, 20, 5, {
        roughness: roughness.interactive,
        stroke: colors.fg,
        strokeWidth: strokes.interactive + 0.5,
      }),
    );
  }, [isChecked]);

  const toggle = () => {
    if (disabled) return;
    const next = !isChecked;
    if (!isControlled) setInternalChecked(next);
    onChange?.(next);
  };

  const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    revealFocus();
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      toggle();
    }
  };

  return (
    <div
      role="checkbox"
      aria-checked={isChecked}
      aria-label={ariaLabel ?? (ariaLabelledby ? undefined : label)}
      aria-labelledby={ariaLabelledby}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : 0}
      onClick={toggle}
      onKeyDown={onKeyDown}
      {...focusBind}
      className={`sketch-interactive${className ? ` ${className}` : ""}`}
      style={{
        position: "relative",
        display: "inline-block",
        width: 24,
        height: 24,
        cursor: disabled ? "default" : "pointer",
        outline: "none",
        ...(disabled ? { opacity: 0.45 } : {}),
        ...style,
      }}
    >
      {!disabled && <SketchFocusHalo visible={keyboardFocus} overhang={3} />}
      <svg
        ref={boxRef}
        width={24}
        height={24}
        aria-hidden
        focusable="false"
        style={{ display: "block" }}
      />
      <AnimatePresence>
        {isChecked && (
          <motion.svg
            key="check"
            ref={checkRef}
            width={24}
            height={24}
            initial={{ opacity: 0, scale: 0.55, rotate: -8 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.7, rotate: 5 }}
            transition={sketchSpring}
            aria-hidden
            focusable="false"
            style={{
              position: "absolute",
              inset: 0,
              transformOrigin: "50% 50%",
              pointerEvents: "none",
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
