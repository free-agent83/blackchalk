import { useState, useRef, useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SketchInput, SketchCard } from "../primitives";
import { sketchPanelSpring } from "../animations";
import { colors } from "../tokens";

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
}

/** Searchable select (autocomplete): a text field that filters the option list
 *  as you type, with a hand-drawn dropdown panel. */
export const SketchCombobox = ({ options, value, onChange, placeholder = "Search…", style }: SketchComboboxProps) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [internalValue, setInternalValue] = useState(value);
  const ref = useRef<HTMLDivElement>(null);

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

  return (
    <div ref={ref} role="combobox" aria-expanded={open} aria-haspopup="listbox" style={{ position: "relative", width: "100%", fontFamily: "inherit", ...style }}>
      <div onClick={() => setOpen(true)}>
        <SketchInput
          value={display}
          placeholder={placeholder}
          onChange={(v) => {
            setQuery(v);
            setOpen(true);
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
            style={{ position: "absolute", top: "calc(100% + 4px)", left: 0, width: "100%", zIndex: 50 }}
          >
            <SketchCard surface block padding={4} style={{ maxHeight: 220, overflow: "auto" }}>
              {filtered.length === 0 ? (
                <div style={{ padding: "8px 10px", color: colors.muted, fontSize: 14 }}>No matches</div>
              ) : (
                filtered.map((opt) => (
                  <div
                    key={opt.value}
                    role="option"
                    aria-selected={opt.value === currentValue}
                    className="sketch-interactive"
                    onClick={() => select(opt.value)}
                    style={{
                      padding: "8px 10px",
                      cursor: "pointer",
                      fontSize: 14,
                      color: opt.value === currentValue ? colors.fg : colors.muted,
                      fontWeight: opt.value === currentValue ? 700 : 400,
                    }}
                  >
                    {opt.label}
                  </div>
                ))
              )}
            </SketchCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
