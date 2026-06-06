import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import rough from "roughjs";
import { colors, fills, strokes } from "../tokens";
import { sketchSpring } from "../animations";

interface SketchCheckboxProps {
  checked?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  className?: string;
  style?: React.CSSProperties;
}

export const SketchCheckbox = ({ checked, disabled, onChange, className, style }: SketchCheckboxProps) => {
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
    const rc = rough.svg(svg);
    svg.appendChild(
      rc.rectangle(2, 2, 20, 20, {
        roughness: 1.35,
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
    const rc = rough.svg(svg);
    svg.appendChild(
      rc.line(7, 11, 11, 16, {
        roughness: 1.55,
        stroke: colors.fg,
        strokeWidth: strokes.interactive + 0.5,
      }),
    );
    svg.appendChild(
      rc.line(11, 16, 20, 5, {
        roughness: 1.55,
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

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      toggle();
    }
  };

  return (
    <div
      role="checkbox"
      aria-checked={isChecked}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : 0}
      onClick={toggle}
      onKeyDown={onKeyDown}
      className={`sketch-interactive${className ? ` ${className}` : ""}`}
      style={{
        position: "relative",
        display: "inline-block",
        width: 24,
        height: 24,
        cursor: disabled ? "default" : "pointer",
        ...(disabled ? { opacity: 0.45 } : {}),
        ...style,
      }}
    >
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
