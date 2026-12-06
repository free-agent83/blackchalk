import { useState, useRef, useEffect, useMemo, useId, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SketchInput, SketchCard } from "../primitives";
import { sketchPanelSpring } from "../animations";
import { colors, space, typography } from "../tokens";
import { SketchRoughFill } from "../_focus/SketchRoughFill";

export interface SketchComboboxOption {
  label: string;
  value: string;
}

interface SketchComboboxProps {
  options: SketchComboboxOption[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  style?: React.CSSProperties;
  /** Accessible name for the input when there's no visible label. */
  "aria-label"?: string;
}

/** Searchable select (autocomplete): a text field that filters the option list
 *  as you type, with a hand-drawn dropdown panel. */
export const SketchCombobox = ({
  options,
  value,
  onChange,
  placeholder = "Search…",
  style,
  "aria-label": ariaLabel,
}: SketchComboboxProps) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [internalValue, setInternalValue] = useState(value);
  const [activeIndex, setActiveIndex] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId().replace(/:/g, "");
  const listId = `sketch-combobox-list-${id}`;
  const optionId = (i: number) => `${listId}-opt-${i}`;

  // Controlled only when both value and onChange are supplied; otherwise the
  // chosen value is tracked internally so the selection sticks in a static sketch.
  const isControlled = value !== undefined && onChange !== undefined;
  const currentValue = isControlled ? value : internalValue;
  useEffect(() => {
    if (isControlled) setInternalValue(value);
  }, [value, isControlled]);

  const selectedLabel = options.find((o) => o.value === currentValue)?.label ?? "";
  // Show the typed query while open, the chosen label while closed.
  const display = open ? query : selectedLabel;

  const filtered = useMemo(
    () => options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase())),
    [options, query],
  );
  // Keep the highlight inside the (possibly shrunk) filtered list.
  const active = filtered.length ? Math.min(activeIndex, filtered.length - 1) : -1;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const select = (v: string) => {
    if (!isControlled) setInternalValue(v);
    onChange?.(v);
    setOpen(false);
    setQuery("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const last = filtered.length - 1;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!open) setOpen(true);
        setActiveIndex((i) => (i >= last ? 0 : i + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!open) setOpen(true);
        setActiveIndex((i) => (i <= 0 ? last : i - 1));
        break;
      case "Home":
        if (open) {
          e.preventDefault();
          setActiveIndex(0);
        }
        break;
      case "End":
        if (open) {
          e.preventDefault();
          setActiveIndex(last);
        }
        break;
      case "Enter":
        if (open && active >= 0) {
          e.preventDefault();
          select(filtered[active].value);
        }
        break;
      case "Escape":
        if (open) {
          e.preventDefault();
          setOpen(false);
          setQuery("");
        }
        break;
    }
  };

  return (
    <div ref={ref} style={{ position: "relative", width: "100%", fontFamily: "inherit", ...style }}>
      <div onClick={() => setOpen(true)}>
        <SketchInput
          value={display}
          placeholder={placeholder}
          onValueChange={(v) => {
            setQuery(v);
            setActiveIndex(0);
            setOpen(true);
          }}
          inputProps={{
            role: "combobox",
            "aria-expanded": open,
            "aria-controls": listId,
            "aria-autocomplete": "list",
            "aria-activedescendant": open && active >= 0 ? optionId(active) : undefined,
            "aria-label": ariaLabel,
            onKeyDown,
          }}
        />
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={sketchPanelSpring}
            style={{ position: "absolute", top: `calc(100% + ${space[1]})`, left: 0, width: "100%", zIndex: 50 }}
          >
            <SketchCard surface block padding={space[1]} style={{ maxHeight: 220, overflow: "auto" }}>
              {filtered.length === 0 ? (
                <div style={{ padding: `${space[2]} ${space[2.5]}`, color: colors.muted, fontSize: typography.size.sm }}>No matches</div>
              ) : (
                <div id={listId} role="listbox">
                  {filtered.map((opt, i) => (
                    <div
                      key={opt.value}
                      id={optionId(i)}
                      role="option"
                      aria-selected={opt.value === currentValue}
                      className="sketch-interactive"
                      onClick={() => select(opt.value)}
                      onMouseEnter={() => setActiveIndex(i)}
                      style={{
                        position: "relative",
                        padding: `${space[2]} ${space[2.5]}`,
                        cursor: "pointer",
                        fontSize: typography.size.sm,
                        color: opt.value === currentValue ? colors.fg : colors.muted,
                        fontWeight: opt.value === currentValue ? 700 : 400,
                      }}
                    >
                      <SketchRoughFill active={i === active} />
                      <span style={{ position: "relative", zIndex: 1 }}>{opt.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </SketchCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
