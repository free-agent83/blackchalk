/**
 * A text field for a date that also opens a calendar: type one (`2026-12-06` by default, or any
 * format you give `format` and `parse`) or press the calendar button, or ArrowDown, to pick one.
 * `SketchDateField` holds one day; `SketchDateRangeField` holds a start and an end and picks them
 * in two presses on a range calendar. `value`/`defaultValue`/`onValueChange` take a `Date` (or
 * `null`), or a `{ from, to }` pair for the range (controlled when `value` is defined).
 * Typing commits as soon as the text is a real date that `min`, `max` and `disabledDates` allow,
 * and a blur restores the text from the value. `name` submits an ISO date (`2026-12-06`) however
 * it is shown (`fromName`/`toName` on the range).
 * The ref reaches the text input and native props land on it; `className` and `style` go on the
 * drawn box. The range field's native props land on its `role="group"` wrapper, `ref` is the
 * start input and `toRef` the end input.
 * Not for a calendar that stays on screen (SketchDatePicker) or a time of day.
 */
import {
  forwardRef,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { Popover } from "../_behaviour";
import { SketchFloatingPanel } from "../_behaviour/SketchFloatingPanel";
import { floatingZIndex } from "../_behaviour/layers";
import { useResolvedPortalContainer } from "../_portal/PortalContainerContext";
import { PortalThemeScope } from "../theme/PortalThemeScope";
import { TextFieldBox, fieldElementStyle } from "../primitives/_TextFieldBox";
import { SketchIcon } from "../primitives/SketchIcon";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { SketchDatePicker } from "./SketchDatePicker";
import { useControllable } from "../_util/useControllable";
import {
  formatISODate,
  isDateBlocked,
  parseISODate,
  sameDay,
  type DisabledDates,
  type SketchDateRange,
} from "../_forms/dates";
import { colors, control, space, type SketchControlSize } from "../tokens";

export type SketchDateFieldSize = SketchControlSize;

interface FieldBase {
  /** The earliest day that can be chosen or typed. */
  min?: Date;
  /** The latest day that can be chosen or typed. */
  max?: Date;
  /** Days that cannot be chosen or typed: a list of dates, or a function that says so for a date. */
  disabledDates?: DisabledDates;
  /** Default "md". Compact density steps every size down. */
  size?: SketchDateFieldSize;
  /** The field is in error: a heavier dashed outline, `aria-invalid` and `data-invalid`. */
  invalid?: boolean;
  /** How a date is shown in the text. Default `YYYY-MM-DD`. */
  format?: (date: Date) => string;
  /** Turns typed text into a date, or null when it is not one. Default: strict `YYYY-MM-DD`. */
  parse?: (text: string) => Date | null;
  /** Controlled open state of the calendar. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Portal target for the calendar; defaults to the nearest SketchPortalProvider, then document.body. */
  container?: Element | null;
}

/** The text of a date field: what is typed, committed when it parses, and restored on blur. */
function useDateText(
  date: Date | null,
  commit: (d: Date | null) => void,
  { format, parse, min, max, disabledDates }: Pick<FieldBase, "format" | "parse" | "min" | "max" | "disabledDates">,
) {
  const fmt = format ?? formatISODate;
  const read = parse ?? parseISODate;
  const [typed, setTyped] = useState<string | null>(null);
  return {
    text: typed ?? (date ? fmt(date) : ""),
    reset: () => setTyped(null),
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      const v = e.target.value;
      setTyped(v);
      if (v.trim() === "") {
        if (date) commit(null);
        return;
      }
      const parsed = read(v);
      if (parsed && !isDateBlocked(parsed, min, max, disabledDates) && !sameDay(parsed, date)) commit(parsed);
    },
  };
}

interface ShellProps extends Pick<FieldBase, "size" | "invalid" | "container" | "min" | "max" | "disabledDates"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
  size: SketchControlSize;
  /** The calendar. */
  picker: ReactNode;
  children: ReactNode;
}

/** The drawn field, its calendar button and the floating calendar. */
function FieldShell({ open, onOpenChange, disabled, className, style, size, invalid, container, picker, children }: ShellProps) {
  const target = useResolvedPortalContainer(container);
  const content = useRef<HTMLDivElement | null>(null);
  const sizing = control[size];
  return (
    <Popover.Root open={open && !disabled} onOpenChange={onOpenChange}>
      <Popover.Anchor asChild>
        <div style={{ position: "relative", width: "100%" }}>
          <TextFieldBox size={size} invalid={invalid} disabled={disabled} className={className} style={style}>
            <div style={{ position: "relative", display: "flex", alignItems: "center", gap: space[1.5], paddingRight: sizing.paddingX }}>
              {children}
              <Popover.Trigger asChild>
                <button
                  type="button"
                  disabled={disabled}
                  aria-label="Choose date"
                  className="sketch-interactive sketch-kb-focus"
                  style={{ position: "relative", display: "inline-flex", flexShrink: 0, padding: space[0.5], border: "none", background: "none", color: colors.fg, cursor: disabled ? "not-allowed" : "pointer", outline: "none" }}
                >
                  <SketchFocusHalo shape="circle" overhang={3} />
                  <SketchIcon name="calendar" size={18} />
                </button>
              </Popover.Trigger>
            </div>
          </TextFieldBox>
        </div>
      </Popover.Anchor>
      <Popover.Portal container={target as HTMLElement | null}>
        <PortalThemeScope>
          <Popover.Content
            asChild
            side="bottom"
            align="start"
            sideOffset={6}
            collisionPadding={8}
            aria-label="Choose date"
            onOpenAutoFocus={(e) => {
              // Land on the day that is the grid's tab stop, not on "Previous month".
              e.preventDefault();
              content.current?.querySelector<HTMLElement>('[role="grid"] button[tabindex="0"]')?.focus();
            }}
          >
            <SketchFloatingPanel ref={content} padding={space[2]} style={{ zIndex: floatingZIndex }}>
              {picker}
            </SketchFloatingPanel>
          </Popover.Content>
        </PortalThemeScope>
      </Popover.Portal>
    </Popover.Root>
  );
}

const inputStyle = (size: SketchControlSize, disabled?: boolean, extra?: React.CSSProperties): React.CSSProperties => ({
  ...fieldElementStyle(size, disabled),
  flex: 1,
  minWidth: 0,
  width: "auto",
  ...extra,
});

/* ------------------------------------------------------------------ one day */

export interface SketchDateFieldProps
  extends FieldBase,
    Omit<ComponentPropsWithoutRef<"input">, "size" | "value" | "defaultValue" | "onChange" | "type" | "min" | "max" | "name"> {
  /** The chosen day, or `null` for none. Controlled when defined. */
  value?: Date | null;
  defaultValue?: Date | null;
  /** Called with the new day, or `null` when the text is cleared. */
  onValueChange?: (value: Date | null) => void;
  /** The native name: a hidden input submits the day as `YYYY-MM-DD`. */
  name?: string;
}

/* @__PURE__ */
export const SketchDateField = forwardRef<HTMLInputElement, SketchDateFieldProps>(function SketchDateField(
  {
    value,
    defaultValue,
    onValueChange,
    min,
    max,
    disabledDates,
    size = "md",
    invalid,
    format,
    parse,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    container,
    name,
    disabled,
    className,
    style,
    placeholder = "YYYY-MM-DD",
    onKeyDown,
    onBlur,
    ...rest
  },
  ref,
) {
  const [date, setDate] = useControllable<Date | null>(value, defaultValue ?? null, onValueChange);
  const [open, setOpen] = useControllable<boolean>(openProp, defaultOpen, onOpenChange);
  const field = useDateText(date, setDate, { format, parse, min, max, disabledDates });

  return (
    <FieldShell
      open={open}
      onOpenChange={setOpen}
      disabled={disabled}
      className={className}
      style={style}
      size={size}
      invalid={invalid}
      container={container}
      picker={
        <SketchDatePicker
          bare
          size={size}
          min={min}
          max={max}
          disabledDates={disabledDates}
          value={date}
          onValueChange={(d) => {
            field.reset();
            setDate(d);
            setOpen(false);
          }}
        />
      }
    >
      <input
        {...rest}
        ref={ref}
        type="text"
        autoComplete="off"
        placeholder={placeholder}
        disabled={disabled}
        value={field.text}
        aria-invalid={invalid || rest["aria-invalid"] || undefined}
        data-size={size}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        onChange={field.onChange}
        onBlur={(e: FocusEvent<HTMLInputElement>) => {
          field.reset();
          onBlur?.(e);
        }}
        onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
          onKeyDown?.(e);
          if (e.defaultPrevented) return;
          if (e.key === "ArrowDown" && !disabled) {
            e.preventDefault();
            setOpen(true);
          } else if (e.key === "Enter") field.reset();
        }}
        style={inputStyle(size, disabled)}
      />
      {name && <input type="hidden" name={name} value={date ? formatISODate(date) : ""} disabled={disabled} />}
    </FieldShell>
  );
});

/* ------------------------------------------------------------------ a stretch of days */

export interface SketchDateRangeFieldProps
  extends FieldBase,
    Omit<ComponentPropsWithoutRef<"div">, "onChange" | "defaultValue" | "role"> {
  /** The chosen stretch. Controlled when defined. */
  value?: SketchDateRange;
  defaultValue?: SketchDateRange;
  onValueChange?: (value: SketchDateRange) => void;
  disabled?: boolean;
  required?: boolean;
  fromPlaceholder?: string;
  toPlaceholder?: string;
  /** Native names: hidden inputs submit the two days as `YYYY-MM-DD`. */
  fromName?: string;
  toName?: string;
  /** The ref of the end input; `ref` is the start input's. */
  toRef?: Ref<HTMLInputElement>;
}

const EMPTY: SketchDateRange = { from: null, to: null };

/* @__PURE__ */
export const SketchDateRangeField = forwardRef<HTMLInputElement, SketchDateRangeFieldProps>(function SketchDateRangeField(
  {
    value,
    defaultValue,
    onValueChange,
    min,
    max,
    disabledDates,
    size = "md",
    invalid,
    format,
    parse,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    container,
    fromName,
    toName,
    disabled,
    required,
    fromPlaceholder = "Start",
    toPlaceholder = "End",
    toRef,
    className,
    style,
    ...rest
  },
  ref,
) {
  const [range, setRange] = useControllable<SketchDateRange>(value, defaultValue ?? EMPTY, onValueChange);
  const [open, setOpen] = useControllable<boolean>(openProp, defaultOpen, onOpenChange);
  const opts = { format, parse, min, max, disabledDates };
  const from = useDateText(range.from, (d) => setRange({ from: d, to: d && range.to && d > range.to ? null : range.to }), opts);
  const to = useDateText(range.to, (d) => setRange({ from: d && range.from && d < range.from ? null : range.from, to: d }), opts);

  const cell = (which: "from" | "to") => {
    const f = which === "from" ? from : to;
    return (
      <input
        ref={which === "from" ? ref : toRef}
        type="text"
        autoComplete="off"
        aria-label={which === "from" ? "Start date" : "End date"}
        placeholder={which === "from" ? fromPlaceholder : toPlaceholder}
        disabled={disabled}
        required={required}
        value={f.text}
        aria-invalid={invalid || undefined}
        data-size={size}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        onChange={f.onChange}
        onBlur={f.reset}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !disabled) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        style={inputStyle(size, disabled)}
      />
    );
  };

  return (
    <div role="group" {...rest} data-size={size} data-invalid={invalid ? "" : undefined} data-disabled={disabled ? "" : undefined} style={{ width: "100%" }}>
      <FieldShell
        open={open}
        onOpenChange={setOpen}
        disabled={disabled}
        className={className}
        style={style}
        size={size}
        invalid={invalid}
        container={container}
        picker={
          <SketchDatePicker
            bare
            mode="range"
            size={size}
            min={min}
            max={max}
            disabledDates={disabledDates}
            value={range}
            onValueChange={(r) => {
              from.reset();
              to.reset();
              setRange(r);
              if (r.from && r.to) setOpen(false);
            }}
          />
        }
      >
        {cell("from")}
        <span aria-hidden="true" style={{ position: "relative", color: colors.muted, flexShrink: 0 }}>
          –
        </span>
        {cell("to")}
        {fromName && <input type="hidden" name={fromName} value={range.from ? formatISODate(range.from) : ""} disabled={disabled} />}
        {toName && <input type="hidden" name={toName} value={range.to ? formatISODate(range.to) : ""} disabled={disabled} />}
      </FieldShell>
    </div>
  );
});
