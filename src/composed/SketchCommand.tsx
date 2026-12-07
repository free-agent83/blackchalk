/**
 * A command palette: type to filter a list of actions, pick one with the keyboard. Inline, or in a
 * dialog (`SketchCommandDialog`, the ⌘K pattern).
 *
 *   <SketchCommand label="Commands">
 *     <SketchCommandInput placeholder="Type a command…" />
 *     <SketchCommandList>
 *       <SketchCommandEmpty>No results.</SketchCommandEmpty>
 *       <SketchCommandGroup heading="Project">
 *         <SketchCommandItem shortcut="⌘N" keywords={["create"]} onSelect={add}>New project</SketchCommandItem>
 *       </SketchCommandGroup>
 *       <SketchCommandSeparator />
 *     </SketchCommandList>
 *   </SketchCommand>
 *
 * Focus stays in the input (the ARIA combobox pattern, `aria-activedescendant`): ArrowUp/ArrowDown
 * move through the items (wrapping, skipping disabled ones), Home/End jump, Enter selects, Escape
 * clears what was typed. Typing keeps the items whose text or `keywords` contain it, ignoring case;
 * groups with nothing left are hidden. An item's text is read from its children; give `textValue`
 * when they are not plain text. `filter` replaces the matching (return true always when a server
 * does the searching).
 *
 * The dialog takes `open`/`defaultOpen`/`onOpenChange` or a `trigger`, closes when an item is
 * selected (`closeOnSelect={false}` keeps it open) and starts empty each time. It does not bind a
 * key itself: the app owns its shortcuts.
 * Not for choosing a form value (SketchCombobox) or a short menu on a button (SketchDropdownMenu).
 */
import {
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { SketchDialogLayer } from "../_behaviour/SketchDialogLayer";
import { useOpenState } from "../_behaviour/useOpenState";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { optionLabelStyle, optionRowStyle, useActiveWash } from "../_forms/optionParts";
import { mergeRefs, useSketchBox } from "../_rough/useSketchBox";
import { drawnRect } from "../_rough/drawnSurface";
import { SketchCard } from "../primitives/SketchCard";
import { DrawnRule } from "../_behaviour/DrawnRule";
import { SketchIcon } from "../primitives/SketchIcon";
import { SketchKbd } from "../primitives/SketchKbd";
import { SketchText } from "../primitives/SketchText";
import { colors, control, roughness, space, strokes, type SketchControlSize } from "../tokens";

export type SketchCommandSize = SketchControlSize;

/** What `filter` is given to decide whether an item stays. */
export interface SketchCommandSearchable {
  text: string;
  keywords: string[];
}

interface ItemRecord {
  group: string | null;
  matches: boolean;
}

interface CommandContextValue {
  size: SketchControlSize;
  label: string;
  listId: string;
  query: string;
  setQuery: (query: string) => void;
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  filter: (item: SketchCommandSearchable, query: string) => boolean;
  register: (id: string, record: ItemRecord) => () => void;
  items: ReadonlyMap<string, ItemRecord>;
  /** False until the items have registered, so nothing is hidden on the first (or server) render. */
  mounted: boolean;
  listRef: React.RefObject<HTMLDivElement | null>;
  selected: () => void;
}

const CommandContext = createContext<CommandContextValue | null>(null);
const GroupContext = createContext<string | null>(null);
/** Provided by the dialog, so selecting an item can close it. */
const SelectedContext = createContext<(() => void) | undefined>(undefined);

function useCommand(part: string) {
  const context = useContext(CommandContext);
  if (!context) throw new Error(`blackchalk: ${part} must be inside SketchCommand`);
  return context;
}

const defaultFilter = ({ text, keywords }: SketchCommandSearchable, query: string) => {
  const q = query.trim().toLowerCase();
  return !q || [text, ...keywords].some((s) => s.toLowerCase().includes(q));
};

const textOf = (node: ReactNode): string => {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
};

const OPTIONS = '[role="option"]:not([aria-disabled="true"])';

/* ------------------------------------------------------------------ root */

export interface SketchCommandProps extends ComponentPropsWithoutRef<"div"> {
  /** Names the list (and, unless it has its own, the input) for assistive tech. Default "Commands". */
  label?: string;
  /** Default "md". Compact density steps every size down. */
  size?: SketchCommandSize;
  /** Which items stay for what is typed. Default: text or a keyword contains it, ignoring case. */
  filter?: (item: SketchCommandSearchable, query: string) => boolean;
  /** No box of its own, for use inside a surface that already draws one. */
  bare?: boolean;
}

/* @__PURE__ */
export const SketchCommand = forwardRef<HTMLDivElement, SketchCommandProps>(function SketchCommand(
  { label = "Commands", size = "md", filter = defaultFilter, bare, children, style, ...rest },
  ref,
) {
  const listId = `${useId()}-list`;
  const [query, setQueryState] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [items, setItems] = useState<ReadonlyMap<string, ItemRecord>>(() => new Map());
  const [mounted, setMounted] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const selected = useContext(SelectedContext);

  const setQuery = useCallback((next: string) => {
    setQueryState(next);
    // Back to the first match.
    setActiveId(null);
    if (listRef.current) listRef.current.scrollTop = 0;
  }, []);

  const register = useCallback((id: string, record: ItemRecord) => {
    setItems((prev) => new Map(prev).set(id, record));
    return () =>
      setItems((prev) => {
        const next = new Map(prev);
        next.delete(id);
        return next;
      });
  }, []);

  useLayoutEffect(() => setMounted(true), []);

  // The active item is always one that is on screen: the first, unless a key or pointer chose another.
  useLayoutEffect(() => {
    const options = Array.from(listRef.current?.querySelectorAll<HTMLElement>(OPTIONS) ?? []);
    if (!options.some((o) => o.id === activeId)) setActiveId(options[0]?.id ?? null);
  });

  const { boxRef, svgProps } = useSketchBox<HTMLDivElement>(
    (rc, { w, h }) =>
      !bare && drawnRect(rc, w, h, { line: { roughness: roughness.surface, stroke: colors.fg, strokeWidth: strokes.interactive } }),
    [bare],
  );
  const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);

  const context: CommandContextValue = {
    size,
    label,
    listId,
    query,
    setQuery,
    activeId,
    setActiveId,
    filter,
    register,
    items,
    mounted,
    listRef,
    selected: () => selected?.(),
  };

  return (
    <CommandContext.Provider value={context}>
      <div
        ref={setRef}
        data-size={size}
        {...rest}
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          gap: space[2],
          padding: bare ? 0 : space[2],
          boxSizing: "border-box",
          color: colors.fg,
          ...style,
        }}
      >
        {!bare && <svg {...svgProps} />}
        {children}
      </div>
    </CommandContext.Provider>
  );
});

/* ------------------------------------------------------------------ input */

export interface SketchCommandInputProps
  extends Omit<ComponentPropsWithoutRef<"input">, "size" | "type" | "role" | "value" | "defaultValue"> {
  /** The typed text. Controlled when defined. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

/* @__PURE__ */
export const SketchCommandInput = forwardRef<HTMLInputElement, SketchCommandInputProps>(function SketchCommandInput(
  { value, defaultValue = "", onValueChange, onChange, onKeyDown, className, style, ...rest },
  ref,
) {
  const command = useCommand("SketchCommandInput");
  const { setQuery, listRef, activeId, setActiveId, size } = command;
  const text = value ?? command.query;

  // A controlled or seeded value drives the filtering too.
  useLayoutEffect(() => {
    if (value !== undefined) setQuery(value);
  }, [value, setQuery]);
  useLayoutEffect(() => {
    if (value === undefined && defaultValue) setQuery(defaultValue);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const change = (next: string) => {
    if (value === undefined) setQuery(next);
    onValueChange?.(next);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || e.nativeEvent.isComposing) return;
    const options = Array.from(listRef.current?.querySelectorAll<HTMLElement>(OPTIONS) ?? []);
    const at = options.findIndex((o) => o.id === activeId);
    const go = (index: number) => {
      e.preventDefault();
      const next = options[(index + options.length) % options.length];
      if (!next) return;
      setActiveId(next.id);
      next.scrollIntoView?.({ block: "nearest" });
    };
    switch (e.key) {
      case "ArrowDown":
        go(at + 1);
        break;
      case "ArrowUp":
        go(at < 0 ? -1 : at - 1);
        break;
      case "Home":
        go(0);
        break;
      case "End":
        go(-1);
        break;
      case "Enter":
        e.preventDefault();
        options[at]?.click();
        break;
      case "Escape":
        if (text) {
          e.preventDefault();
          change("");
        }
        break;
    }
  };

  const sizing = control[size];
  return (
    <div
      className="sketch-kb-focus"
      style={{ position: "relative", display: "flex", alignItems: "center", gap: space[2], padding: `${sizing.paddingY} ${sizing.paddingX}` }}
    >
      <SketchFocusHalo overhang={0} />
      <span aria-hidden="true" style={{ display: "inline-flex", color: colors.muted }}>
        <SketchIcon name="search" size={22} />
      </span>
      <input
        ref={ref}
        type="text"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        placeholder="Search…"
        aria-label={rest["aria-labelledby"] ? undefined : command.label}
        {...rest}
        role="combobox"
        aria-expanded
        aria-controls={command.listId}
        aria-autocomplete="list"
        aria-activedescendant={activeId ?? undefined}
        value={text}
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          onChange?.(e);
          change(e.target.value);
        }}
        onKeyDown={handleKeyDown}
        className={className}
        style={{
          flex: 1,
          minWidth: 0,
          padding: 0,
          border: "none",
          outline: "none",
          background: "transparent",
          fontFamily: "inherit",
          fontSize: sizing.text,
          color: colors.fg,
          caretColor: colors.fg,
          ...style,
        }}
      />
    </div>
  );
});

/* ------------------------------------------------------------------ list */

export type SketchCommandListProps = ComponentPropsWithoutRef<"div">;

/* @__PURE__ */
export const SketchCommandList = forwardRef<HTMLDivElement, SketchCommandListProps>(function SketchCommandList(
  { style, children, ...rest },
  ref,
) {
  const command = useCommand("SketchCommandList");
  const setRef = useMemo(() => mergeRefs(command.listRef, ref), [command.listRef, ref]);
  return (
    <>
      <DrawnRule role="presentation" aria-hidden="true" />
      <div
        ref={setRef}
        aria-label={rest["aria-labelledby"] ? undefined : command.label}
        {...rest}
        id={command.listId}
        role="listbox"
        // Focus stays in the input; the scrolling list is not a tab stop of its own.
        tabIndex={-1}
        // A click on the list must not take focus from the input.
        onMouseDown={(e) => {
          e.preventDefault();
          rest.onMouseDown?.(e);
        }}
        style={{ maxHeight: 320, overflowY: "auto", ...style }}
      >
        {children}
      </div>
    </>
  );
});

/* ------------------------------------------------------------------ group, empty, separator */

export interface SketchCommandGroupProps extends ComponentPropsWithoutRef<"div"> {
  /** A title shown above the group's items; it names the group. */
  heading?: ReactNode;
}

/* @__PURE__ */
export const SketchCommandGroup = forwardRef<HTMLDivElement, SketchCommandGroupProps>(function SketchCommandGroup(
  { heading, style, children, ...rest },
  ref,
) {
  const command = useCommand("SketchCommandGroup");
  const id = useId();
  const empty = command.mounted && ![...command.items.values()].some((i) => i.group === id && i.matches);
  return (
    <GroupContext.Provider value={id}>
      <div
        ref={ref}
        role="group"
        aria-labelledby={heading ? `${id}-heading` : undefined}
        {...rest}
        // The items stay mounted while hidden, so they can come back.
        hidden={empty || rest.hidden}
        style={style}
      >
        {heading && (
          <SketchText
            id={`${id}-heading`}
            role="presentation"
            variant="label"
            as="div"
            style={{ padding: `${space[2]} ${space[2.5]} ${space[1]}`, color: colors.muted }}
          >
            {heading}
          </SketchText>
        )}
        {children}
      </div>
    </GroupContext.Provider>
  );
});

export type SketchCommandEmptyProps = ComponentPropsWithoutRef<"div">;

/** Shown when nothing matches. */
/* @__PURE__ */
export const SketchCommandEmpty = forwardRef<HTMLDivElement, SketchCommandEmptyProps>(function SketchCommandEmpty(
  { style, ...rest },
  ref,
) {
  const command = useCommand("SketchCommandEmpty");
  if (!command.mounted || [...command.items.values()].some((i) => i.matches)) return null;
  return (
    // A listbox may only hold options and groups, so the message is an option nobody can choose.
    <div
      ref={ref}
      {...rest}
      role="option"
      aria-disabled="true"
      aria-selected={false}
      style={{ padding: `${space[3]} ${space[2.5]}`, textAlign: "center", color: colors.muted, fontSize: control[command.size].text, ...style }}
    />
  );
});

export type SketchCommandSeparatorProps = ComponentPropsWithoutRef<"div">;

/** A drawn line between groups. Decorative, and gone while the list is being filtered. */
/* @__PURE__ */
export const SketchCommandSeparator = forwardRef<HTMLDivElement, SketchCommandSeparatorProps>(
  function SketchCommandSeparator({ style, ...props }, ref) {
    const command = useCommand("SketchCommandSeparator");
    if (command.query) return null;
    // Even room above and below, as a menu's separator has, so the line sits between the
    // groups and not on the last row.
    return (
      <DrawnRule
        ref={ref}
        {...props}
        role="presentation"
        aria-hidden="true"
        style={{ margin: `${space[1.5]} 0 ${space[0.5]}`, ...style }}
      />
    );
  },
);

/* ------------------------------------------------------------------ item */

export interface SketchCommandItemProps extends Omit<ComponentPropsWithoutRef<"div">, "onSelect"> {
  /** Called when the item is chosen, by click or Enter. */
  onSelect?: () => void;
  /** Extra words that find this item. */
  keywords?: string[];
  /** The text to match, when the children are not plain text. */
  textValue?: string;
  disabled?: boolean;
  /** Key hint at the end of the row, e.g. "⌘N". Display only: it does not bind the key. */
  shortcut?: ReactNode;
}

const NO_KEYWORDS: string[] = [];

const ItemRow = forwardRef<HTMLDivElement, Omit<SketchCommandItemProps, "keywords" | "textValue"> & { id: string }>(
  function ItemRow({ id, onSelect, disabled, shortcut, children, style, onClick, onPointerMove, ...rest }, ref) {
    const command = useCommand("SketchCommandItem");
    const active = command.activeId === id;
    const { boxRef, svgProps } = useActiveWash<HTMLDivElement>(active);
    const setRef = useMemo(() => mergeRefs(boxRef, ref), [boxRef, ref]);
    return (
      <div
        ref={setRef}
        {...rest}
        id={id}
        role="option"
        aria-selected={active}
        aria-disabled={disabled || undefined}
        data-state={active ? "active" : "inactive"}
        data-disabled={disabled ? "" : undefined}
        onPointerMove={(e: PointerEvent<HTMLDivElement>) => {
          onPointerMove?.(e);
          if (!disabled && !active) command.setActiveId(id);
        }}
        onClick={(e) => {
          if (disabled) return;
          onClick?.(e);
          onSelect?.();
          command.selected();
        }}
        style={{ ...optionRowStyle(command.size, disabled), ...style }}
      >
        <svg {...svgProps} />
        <span style={{ ...optionLabelStyle, gap: space[2.5] }}>{children}</span>
        {/* A string becomes a key cap; anything else is drawn as given. */}
        {typeof shortcut === "string" ? (
          <SketchKbd size="sm" style={{ position: "relative" }}>
            {shortcut}
          </SketchKbd>
        ) : (
          shortcut != null && (
            <span style={{ position: "relative", whiteSpace: "nowrap" }}>{shortcut}</span>
          )
        )}
      </div>
    );
  },
);

/* @__PURE__ */
export const SketchCommandItem = forwardRef<HTMLDivElement, SketchCommandItemProps>(function SketchCommandItem(
  { keywords = NO_KEYWORDS, textValue, id: idProp, ...rest },
  ref,
) {
  const command = useCommand("SketchCommandItem");
  const group = useContext(GroupContext);
  const autoId = useId();
  const id = idProp ?? autoId;
  const matches = command.filter({ text: textValue ?? textOf(rest.children), keywords }, command.query);
  const { register } = command;
  useLayoutEffect(() => register(id, { group, matches }), [register, id, group, matches]);
  return matches ? <ItemRow ref={ref} id={id} {...rest} /> : null;
});

/* ------------------------------------------------------------------ dialog */

export interface SketchCommandDialogProps
  extends Omit<ComponentPropsWithoutRef<"div">, "title" | "dir">,
    Pick<SketchCommandProps, "label" | "size" | "filter"> {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** One element that opens it, usually a SketchButton. */
  trigger?: ReactElement;
  /** Close once an item is selected. Default true. */
  closeOnSelect?: boolean;
  /** Portal target; defaults to the nearest SketchPortalProvider, then document.body. */
  container?: Element | null;
  /** Freeze the page's scroll while open. Default true. */
  lockScroll?: boolean;
}

/** SketchCommand in a dialog near the top of the page. Its children are the command parts. */
/* @__PURE__ */
export const SketchCommandDialog = forwardRef<HTMLDivElement, SketchCommandDialogProps>(function SketchCommandDialog(
  { open, defaultOpen, onOpenChange, closeOnSelect = true, label = "Commands", size, filter, children, ...rest },
  ref,
) {
  const [isOpen, setOpen] = useOpenState({ open, defaultOpen, onOpenChange });
  const selected = useCallback(() => {
    if (closeOnSelect) setOpen(false);
  }, [closeOnSelect, setOpen]);
  return (
    <SketchDialogLayer
      ref={ref}
      open={isOpen}
      onOpenChange={setOpen}
      aria-label={label}
      zIndex={9999}
      panelStyle={{ top: "15vh", left: 0, right: 0, margin: "0 auto", width: "min(560px, 90vw)" }}
      panelMotion={{
        initial: { opacity: 0, y: -12, scale: 0.96 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: -8, scale: 0.97 },
      }}
      {...rest}
    >
      <SketchCard surface block padding={space[3]}>
        <SelectedContext.Provider value={selected}>
          <SketchCommand bare label={label} size={size} filter={filter}>
            {children}
          </SketchCommand>
        </SelectedContext.Provider>
      </SketchCard>
    </SketchDialogLayer>
  );
});
