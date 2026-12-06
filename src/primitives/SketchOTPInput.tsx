/**
 * Cells for a one-time code: `length` drawn boxes, one character each, over a single native input.
 * So there is one thing to name and focus, a code pastes or autofills from a text message in one
 * go, and a form submits it under `name`. Typing fills the cells left to right, Backspace clears
 * and moves back, the arrows, Home and End move between cells, and a click picks one.
 *
 * `value`/`defaultValue`/`onValueChange` take a string (controlled when `value` is defined);
 * `onComplete` is called when the last cell fills. Anything that is not allowed by `charset` is
 * dropped, so "123 456" pastes as 123456. Name it with a `<label>`, SketchFormField or
 * `aria-label`. The ref reaches the `<input>` and native props land on it; `className` and `style`
 * go on the row of cells.
 * Not for a password or a PIN that must stay hidden (SketchInput with `type="password"`).
 */
import {
  forwardRef,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { useFieldBox } from "../_forms/optionParts";
import { useFormReset } from "../_forms/useFormReset";
import { useControllable } from "../_util/useControllable";
import { mergeRefs } from "../_rough/useSketchBox";
import { colors, control, space, type SketchControlSize } from "../tokens";

export type SketchOTPInputSize = SketchControlSize;

export interface SketchOTPInputProps
  extends Omit<ComponentPropsWithoutRef<"input">, "size" | "value" | "defaultValue" | "type" | "maxLength"> {
  /** How many characters the code has. Default 6. */
  length?: number;
  value?: string;
  defaultValue?: string;
  /** Called with the code so far. */
  onValueChange?: (value: string) => void;
  /** Called with the whole code when the last cell is filled. */
  onComplete?: (value: string) => void;
  /** Which characters count. Default "digits". */
  charset?: "digits" | "alphanumeric";
  /** Default "md". Compact density steps every size down. */
  size?: SketchOTPInputSize;
  /** The code is wrong: heavier dashed cells, `aria-invalid` and `data-invalid`. */
  invalid?: boolean;
}

function Cell({ char, size, invalid, disabled, active }: { char: string; size: SketchControlSize; invalid?: boolean; disabled?: boolean; active: boolean }) {
  const { boxRef, svgProps } = useFieldBox<HTMLSpanElement>(invalid, disabled);
  const sizing = control[size];
  return (
    <span
      ref={boxRef}
      aria-hidden="true"
      data-cell=""
      data-state={active ? "active" : "inactive"}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: "2.2em",
        height: "2.4em",
        fontSize: sizing.text,
        fontWeight: 700,
        color: colors.fg,
      }}
    >
      <svg {...svgProps} />
      {!disabled && <SketchFocusHalo overhang={3} visible={active} />}
      <span style={{ position: "relative" }}>{char}</span>
    </span>
  );
}

/* @__PURE__ */
export const SketchOTPInput = forwardRef<HTMLInputElement, SketchOTPInputProps>(function SketchOTPInput(
  {
    length = 6,
    value,
    defaultValue,
    onValueChange,
    onComplete,
    charset = "digits",
    size = "md",
    invalid,
    disabled,
    readOnly,
    className,
    style,
    onChange,
    onKeyDown,
    onPaste,
    onFocus,
    onBlur,
    onMouseDown,
    ...rest
  },
  ref,
) {
  const clean = (text: string) =>
    text.replace(charset === "digits" ? /\D/g : /[^a-z0-9]/gi, "").slice(0, length);
  const [raw, setRaw] = useControllable<string>(value, clean(defaultValue ?? ""), onValueChange);
  const code = clean(raw);
  const [active, setActive] = useState(() => Math.min(code.length, length - 1));
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const setRef = useMemo(() => mergeRefs(inputRef, ref), [ref]);
  const initial = useRef(clean(defaultValue ?? ""));
  useFormReset(inputRef, () => {
    setActive(Math.min(initial.current.length, length - 1));
    if (value === undefined) setRaw(initial.current);
  });

  // The cell being edited: never past the first empty one.
  const cell = Math.max(0, Math.min(active, code.length, length - 1));

  // A filled cell is selected, so typing replaces it; an empty one takes the caret.
  const selectCell = () => {
    const el = inputRef.current;
    if (!el || el.ownerDocument.activeElement !== el) return;
    el.setSelectionRange(cell, cell < code.length ? cell + 1 : cell);
  };
  useLayoutEffect(selectCell);
  /** Set by Ctrl or Cmd + A, so the next edit acts on the whole code. */
  const wholeCode = useRef(false);

  const update = (next: string, at: number) => {
    setActive(Math.max(0, Math.min(at, next.length, length - 1)));
    if (next === code) return;
    setRaw(next);
    if (next.length === length) onComplete?.(next);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") wholeCode.current = true;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const to = { ArrowLeft: cell - 1, ArrowRight: cell + 1, Home: 0, End: code.length }[e.key];
    if (to === undefined) {
      if (e.key === "Shift") return;
      // Tabbing in selects everything after focus; put the selection back before the edit lands.
      if (!wholeCode.current) selectCell();
      wholeCode.current = false;
      return;
    }
    wholeCode.current = false;
    e.preventDefault();
    setActive(Math.max(0, Math.min(to, code.length, length - 1)));
  };

  return (
    <span
      data-size={size}
      data-invalid={invalid ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      className={className}
      style={{
        position: "relative",
        display: "inline-flex",
        gap: space[2],
        ...(disabled ? { opacity: 0.6 } : {}),
        ...style,
      }}
    >
      {Array.from({ length }, (_, i) => (
        <Cell key={i} char={code[i] ?? ""} size={size} invalid={invalid} disabled={disabled} active={focused && i === cell} />
      ))}
      <input
        inputMode={charset === "digits" ? "numeric" : "text"}
        autoComplete="one-time-code"
        autoCapitalize="off"
        spellCheck={false}
        {...rest}
        ref={setRef}
        type="text"
        value={code}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={invalid || rest["aria-invalid"] || undefined}
        data-size={size}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className="sketch-otp-input"
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          onChange?.(e);
          const el = e.target;
          const next = clean(el.value);
          // A character that is not allowed leaves the cell, and its selection, where it was.
          if (next === code && el.value.length !== code.length) {
            el.value = code;
            el.setSelectionRange(cell, cell < code.length ? cell + 1 : cell);
            return;
          }
          update(next, el.selectionStart ?? next.length);
        }}
        onPaste={(e: ClipboardEvent<HTMLInputElement>) => {
          onPaste?.(e);
          if (e.defaultPrevented) return;
          e.preventDefault();
          const text = clean(e.clipboardData.getData("text"));
          if (!text || disabled || readOnly) return;
          // A whole code replaces what is there; part of one fills from the current cell.
          const next = text.length === length ? text : clean(code.slice(0, cell) + text + code.slice(cell + text.length));
          update(next, cell + text.length);
        }}
        onKeyDown={handleKeyDown}
        onFocus={(e: FocusEvent<HTMLInputElement>) => {
          setFocused(true);
          setActive(Math.min(code.length, length - 1));
          onFocus?.(e);
        }}
        onBlur={(e: FocusEvent<HTMLInputElement>) => {
          setFocused(false);
          onBlur?.(e);
        }}
        onMouseDown={(e: MouseEvent<HTMLInputElement>) => {
          onMouseDown?.(e);
          if (e.defaultPrevented || disabled) return;
          // The hidden text does not line up with the cells, so the cell comes from the pointer.
          e.preventDefault();
          const box = e.currentTarget.getBoundingClientRect();
          const at = box.width ? Math.floor(((e.clientX - box.left) / box.width) * length) : code.length;
          e.currentTarget.focus();
          setActive(Math.max(0, Math.min(at, code.length, length - 1)));
        }}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          boxSizing: "border-box",
          border: "none",
          outline: "none",
          padding: 0,
          background: "transparent",
          color: "transparent",
          caretColor: "transparent",
          fontFamily: "inherit",
          fontSize: control[size].text,
          cursor: disabled ? "not-allowed" : "text",
        }}
      />
    </span>
  );
});
