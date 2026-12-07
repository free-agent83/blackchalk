/**
 * A text field that filters a list as you type and lets you pick from it: an autocomplete, a
 * searchable select, and (with `multiple`) a multi-select or tag input. The list floats on the
 * shared panel, positioned against the field with collision handling, so it is never clipped by
 * a scrolling parent. Focus stays in the input the whole time (the `aria-activedescendant`
 * pattern): ArrowDown/ArrowUp move through the options, Home/End jump, Enter picks, Escape closes.
 *
 *   <SketchCombobox options={fruit} defaultValue="apple" name="fruit" />
 *   <SketchCombobox multiple options={tags} defaultValue={["a", "b"]} onValueChange={setTags} />
 *
 * `value`/`defaultValue`/`onValueChange` (a string, or a string array with `multiple`; controlled
 * when `value` is defined). With `multiple` each choice becomes a chip in the field, Backspace on an
 * empty input removes the last one, and the list stays open. `name` makes a form submit the value
 * (one hidden input per chosen value). The ref reaches the `<input>`; native props land on it;
 * `className` and `style` go on the drawn box (use them for width).
 * Not for a short fixed list with no typing (SketchSelect).
 */
import {
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
} from "react";
import { Popover } from "../_behaviour";
import { SketchFloatingPanel } from "../_behaviour/SketchFloatingPanel";
import { floatingZIndex } from "../_behaviour/layers";
import { useResolvedPortalContainer } from "../_portal/PortalContainerContext";
import { PortalThemeScope } from "../theme/PortalThemeScope";
import { TextFieldBox } from "../primitives/_TextFieldBox";
import { SketchIcon } from "../primitives/SketchIcon";
import { mergeRefs, useSketchBox } from "../_rough/useSketchBox";
import { CheckMark, MarkSlot, optionLabelStyle, optionRowStyle, useActiveWash } from "../_forms/optionParts";
import { useControllable } from "../_util/useControllable";
import { warnOnce } from "../_util/warnOnce";
import { colors, control, fills, roughness, space, strokes, typography, type SketchControlSize } from "../tokens";

export type SketchComboboxSize = SketchControlSize;

export interface SketchComboboxOption {
  label: string;
  value: string;
  disabled?: boolean;
}

interface BaseProps
  extends Omit<
    ComponentPropsWithoutRef<"input">,
    "size" | "value" | "defaultValue" | "onChange" | "type" | "role" | "multiple" | "list"
  > {
  options: SketchComboboxOption[];
  /** Default "md". Compact density steps every size down. */
  size?: SketchComboboxSize;
  /** The field is in error: a heavier dashed outline, `aria-invalid` and `data-invalid`. */
  invalid?: boolean;
  /** Shown in the list when nothing matches. Default "No matches". */
  emptyText?: string;
  /** Decide which options show for what is typed. Default: the label contains it, ignoring case. */
  filter?: (option: SketchComboboxOption, query: string) => boolean;
  /** Called with the typed text, e.g. to fetch options as the user types. */
  onQueryChange?: (query: string) => void;
  /** Controlled open state of the list. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The native name: a form submits the chosen value(s) under it. */
  name?: string;
  /** Portal target for the list; defaults to the nearest SketchPortalProvider, then document.body. */
  container?: Element | null;
}

export interface SketchComboboxSingleProps extends BaseProps {
  multiple?: false;
  /** The chosen value ("" for none). Controlled when defined. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** @deprecated Use `onValueChange`. Still called with the value for 0.x; removed at 1.0. */
  onChange?: (value: string) => void;
}

export interface SketchComboboxMultipleProps extends BaseProps {
  /** Pick several: each choice is a chip in the field. */
  multiple: true;
  /** The chosen values. Controlled when defined. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

export type SketchComboboxProps = SketchComboboxSingleProps | SketchComboboxMultipleProps;

const defaultFilter = (o: SketchComboboxOption, q: string) => o.label.toLowerCase().includes(q.toLowerCase());
const NONE: string[] = [];

function Chip({ label, onRemove, disabled }: { label: string; onRemove: () => void; disabled?: boolean }) {
  const { boxRef, svgProps } = useSketchBox<HTMLSpanElement>(
    (rc, { w, h }) =>
      rc.rectangle(1.5, 1.5, w - 3, h - 3, {
        roughness: roughness.surface,
        fill: fills.light,
        fillStyle: "solid",
        stroke: colors.fg,
        strokeWidth: strokes.surface,
      }),
    [],
  );
  return (
    <span
      ref={boxRef}
      data-chip=""
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        gap: space[2],
        padding: `${space[0.5]} ${space[1.5]} ${space[0.5]} ${space[2.5]}`,
        fontSize: typography.size.sm,
        color: colors.fg,
        maxWidth: "100%",
      }}
    >
      <svg {...svgProps} />
      <span style={{ position: "relative", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
      {!disabled && (
        <button
          type="button"
          tabIndex={-1}
          aria-label={`Remove ${label}`}
          onMouseDown={(e) => e.preventDefault()}
          onClick={onRemove}
          className="sketch-interactive"
          style={{ position: "relative", display: "inline-flex", padding: 0, border: "none", background: "none", color: "inherit", cursor: "pointer" }}
        >
          <SketchIcon name="close" size={18} />
        </button>
      )}
    </span>
  );
}

function Row({
  id,
  option,
  active,
  selected,
  size,
  onPick,
  onActivate,
}: {
  id: string;
  option: SketchComboboxOption;
  active: boolean;
  selected: boolean;
  size: SketchControlSize;
  onPick: () => void;
  onActivate: () => void;
}) {
  const { boxRef, svgProps } = useActiveWash<HTMLDivElement>(active && !option.disabled);
  return (
    <div
      ref={boxRef}
      id={id}
      role="option"
      aria-selected={selected}
      aria-disabled={option.disabled || undefined}
      data-active={active ? "" : undefined}
      data-state={selected ? "checked" : "unchecked"}
      onPointerMove={onActivate}
      onClick={option.disabled ? undefined : onPick}
      style={optionRowStyle(size, option.disabled)}
    >
      <svg {...svgProps} />
      <MarkSlot>{selected && <CheckMark />}</MarkSlot>
      <span style={optionLabelStyle}>{option.label}</span>
    </div>
  );
}

/* @__PURE__ */
export const SketchCombobox = forwardRef<HTMLInputElement, SketchComboboxProps>(function SketchCombobox(props, ref) {
  const {
    options,
    size = "md",
    invalid,
    emptyText = "No matches",
    filter = defaultFilter,
    onQueryChange,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    name,
    container,
    placeholder = "Search…",
    disabled,
    required,
    className,
    style,
    onKeyDown,
    onFocus,
    onBlur,
    onClick,
    // value props are read from `props` below, so the union stays narrow
    multiple: _m,
    value: _v,
    defaultValue: _d,
    onValueChange: _o,
    onChange: _c,
    ...rest
  } = props as SketchComboboxSingleProps & { multiple?: boolean; value?: unknown; defaultValue?: unknown };

  const multiple = props.multiple === true;
  if (!multiple && (props as SketchComboboxSingleProps).onChange) {
    warnOnce("SketchCombobox.onChange", "SketchCombobox `onChange` is deprecated; use `onValueChange`.");
  }

  // Both modes keep an array inside.
  const toArray = (v: string | string[] | undefined): string[] | undefined =>
    v === undefined ? undefined : Array.isArray(v) ? v : v === "" ? [] : [v];
  const [chosen, setChosen] = useControllable<string[]>(toArray(props.value), toArray(props.defaultValue) ?? NONE, (next) => {
    if (props.multiple === true) props.onValueChange?.(next);
    else {
      const single = props as SketchComboboxSingleProps;
      single.onValueChange?.(next[0] ?? "");
      single.onChange?.(next[0] ?? "");
    }
  });
  const [open, setOpen] = useControllable<boolean>(openProp, defaultOpen, onOpenChange);

  const [query, setQuery] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const anchorRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const setRef = useMemo(() => mergeRefs(inputRef, ref), [ref]);
  const id = useId();
  const listId = `${id}-list`;
  const optionId = (i: number) => `${id}-opt-${i}`;
  const target = useResolvedPortalContainer(container);

  const labelOf = (v: string) => options.find((o) => o.value === v)?.label ?? v;
  const filtered = useMemo(
    () => (query ? options.filter((o) => filter(o, query)) : options),
    [options, query, filter],
  );
  const firstEnabled = (list: SketchComboboxOption[], from = 0, dir: 1 | -1 = 1) => {
    for (let i = from; i >= 0 && i < list.length; i += dir) if (!list[i].disabled) return i;
    return -1;
  };
  const active = filtered[activeIndex] && !filtered[activeIndex].disabled ? activeIndex : firstEnabled(filtered);

  const showList = open && !disabled;
  useEffect(() => {
    if (showList && active >= 0) document.getElementById(optionId(active))?.scrollIntoView?.({ block: "nearest" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, showList]);

  const close = () => {
    setOpen(false);
    setQuery(null);
  };
  const openList = () => {
    if (disabled || open) return;
    setOpen(true);
    const selectedIndex = multiple ? -1 : filtered.findIndex((o) => o.value === chosen[0]);
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : Math.max(firstEnabled(filtered), 0));
  };

  const pick = (option: SketchComboboxOption) => {
    if (option.disabled) return;
    if (multiple) {
      setChosen(chosen.includes(option.value) ? chosen.filter((v) => v !== option.value) : [...chosen, option.value]);
      setQuery("");
      onQueryChange?.("");
      inputRef.current?.focus();
    } else {
      setChosen([option.value]);
      close();
    }
  };
  const remove = (value: string) => setChosen(chosen.filter((v) => v !== value));

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || disabled) return;
    const move = (dir: 1 | -1) => {
      if (!showList) return openList();
      const from = (active < 0 ? (dir === 1 ? -1 : filtered.length) : active) + dir;
      let next = firstEnabled(filtered, from, dir);
      if (next < 0) next = firstEnabled(filtered, dir === 1 ? 0 : filtered.length - 1, dir);
      if (next >= 0) setActiveIndex(next);
    };
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        move(1);
        break;
      case "ArrowUp":
        e.preventDefault();
        move(-1);
        break;
      case "Home":
        if (showList) {
          e.preventDefault();
          setActiveIndex(Math.max(firstEnabled(filtered), 0));
        }
        break;
      case "End":
        if (showList) {
          e.preventDefault();
          setActiveIndex(Math.max(firstEnabled(filtered, filtered.length - 1, -1), 0));
        }
        break;
      case "Enter":
        if (showList && active >= 0) {
          e.preventDefault();
          pick(filtered[active]);
        }
        break;
      case "Escape":
        if (showList) {
          e.preventDefault();
          close();
        }
        break;
      case "Tab":
        close();
        break;
      case "Backspace":
        if (multiple && e.currentTarget.value === "" && chosen.length) remove(chosen[chosen.length - 1]);
        break;
    }
  };

  const text = query ?? (multiple ? "" : chosen[0] ? labelOf(chosen[0]) : "");
  const sizing = control[size];
  const listLabel = rest["aria-label"] ?? undefined;

  return (
    <Popover.Root open={showList} onOpenChange={(next) => !next && close()}>
      <Popover.Anchor asChild>
        <div ref={anchorRef} style={{ position: "relative", width: "100%" }}>
          <TextFieldBox size={size} invalid={invalid} disabled={disabled} className={className} style={style}>
            <div
              style={{
                position: "relative",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: space[2],
                padding: `${sizing.paddingY} ${sizing.paddingX}`,
                cursor: disabled ? "not-allowed" : "text",
              }}
              onMouseDown={(e) => {
                if (e.target !== inputRef.current && !disabled) {
                  e.preventDefault();
                  inputRef.current?.focus();
                }
              }}
            >
              {multiple &&
                chosen.map((v) => <Chip key={v} label={labelOf(v)} disabled={disabled} onRemove={() => remove(v)} />)}
              <input
                {...rest}
                ref={setRef}
                role="combobox"
                aria-expanded={showList}
                aria-controls={listId}
                aria-autocomplete="list"
                aria-haspopup="listbox"
                aria-activedescendant={showList && active >= 0 ? optionId(active) : undefined}
                aria-invalid={invalid || rest["aria-invalid"] || undefined}
                autoComplete="off"
                placeholder={multiple && chosen.length ? undefined : placeholder}
                disabled={disabled}
                required={required && chosen.length === 0}
                value={text}
                data-size={size}
                data-invalid={invalid ? "" : undefined}
                data-disabled={disabled ? "" : undefined}
                data-state={showList ? "open" : "closed"}
                onChange={(e) => {
                  setQuery(e.target.value);
                  onQueryChange?.(e.target.value);
                  setActiveIndex(0);
                  if (!open) setOpen(true);
                }}
                onFocus={(e) => {
                  if (!multiple) e.currentTarget.select();
                  onFocus?.(e);
                }}
                onBlur={(e) => {
                  close();
                  onBlur?.(e);
                }}
                onClick={(e) => {
                  openList();
                  onClick?.(e);
                }}
                onKeyDown={handleKeyDown}
                style={{
                  flex: 1,
                  minWidth: multiple ? "6ch" : 0,
                  padding: 0,
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  fontFamily: "inherit",
                  fontSize: sizing.text,
                  color: colors.fg,
                  caretColor: colors.fg,
                  cursor: disabled ? "not-allowed" : "text",
                }}
              />
              {/* Kept when disabled, as a disabled select and date field keep theirs: the field
                  stays recognisable as a picker, only quieter. */}
              <span aria-hidden="true" style={{ position: "relative", display: "inline-flex", flexShrink: 0, color: colors.muted }}>
                <SketchIcon name="chevron-down" size={14} />
              </span>
            </div>
          </TextFieldBox>
          {name &&
            chosen.map((v) => <input key={v} type="hidden" name={name} value={v} disabled={disabled} />)}
          {name && chosen.length === 0 && !multiple && <input type="hidden" name={name} value="" disabled={disabled} />}
        </div>
      </Popover.Anchor>
      <Popover.Portal container={target as HTMLElement | null}>
        <PortalThemeScope>
          <Popover.Content
            asChild
            side="bottom"
            align="start"
            sideOffset={8}
            collisionPadding={8}
            role="presentation"
            onOpenAutoFocus={(e) => e.preventDefault()}
            onCloseAutoFocus={(e) => e.preventDefault()}
            onInteractOutside={(e) => {
              if (anchorRef.current?.contains(e.target as Node)) e.preventDefault();
            }}
          >
            <SketchFloatingPanel
              padding={space[1]}
              onMouseDown={(e) => e.preventDefault()}
              style={{ width: "var(--radix-popover-trigger-width)", zIndex: floatingZIndex }}
            >
              {filtered.length > 0 && (
              <div
                id={listId}
                role="listbox"
                aria-label={listLabel ?? "Options"}
                aria-labelledby={rest["aria-labelledby"]}
                aria-multiselectable={multiple || undefined}
                style={{ maxHeight: "min(280px, var(--radix-popover-content-available-height))", overflowY: "auto" }}
              >
                {filtered.map((o, i) => (
                  <Row
                    key={o.value}
                    id={optionId(i)}
                    option={o}
                    active={i === active}
                    selected={chosen.includes(o.value)}
                    size={size}
                    onPick={() => pick(o)}
                    onActivate={() => !o.disabled && setActiveIndex(i)}
                  />
                ))}
              </div>
              )}
              {filtered.length === 0 && (
                <div style={{ padding: `${space[2]} ${space[2.5]}`, color: colors.muted, fontSize: sizing.text }}>{emptyText}</div>
              )}
            </SketchFloatingPanel>
          </Popover.Content>
        </PortalThemeScope>
      </Popover.Portal>
    </Popover.Root>
  );
});
