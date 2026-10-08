import { useState, useRef, useEffect, useId, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, fills, strokes, roughness, space, typography } from "../tokens";
import { sketchPanelSpring, sketchSpring } from "../animations";
import { SketchIcon } from "./SketchIcon";
import { useKeyboardFocus } from "../_focus/useKeyboardFocus";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { SketchRoughFill } from "../_focus/SketchRoughFill";

interface SketchSelectOption {
  value: string;
  label: string;
}

interface SketchSelectProps {
  options: SketchSelectOption[];
  selected?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
  /** Accessible name for the control when there's no visible label. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

const FG = colors.fg;
const MUTED = colors.muted;

/** Rough.js filled panel — used for the dropdown list */
function RoughPanel({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setSize({ w: Math.round(entry.contentRect.width), h: Math.round(entry.contentRect.height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || size.w === 0 || size.h === 0) return;
    svg.innerHTML = "";
    const rc = sketchSvg(svg);
    svg.appendChild(
      rc.rectangle(2, 2, size.w - 4, size.h - 4, {
        roughness: roughness.interactive,
        fill: colors.bg,
        fillStyle: "solid",
        stroke: colors.fg,
        strokeWidth: strokes.surface,
      })
    );
  }, [size.w, size.h]);

  return (
    <div ref={ref} style={{ position: "relative", ...style }}>
      <svg
        ref={svgRef}
        width={size.w}
        height={size.h}
        style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
      />
      <div style={{ position: "relative" }}>{children}</div>
    </div>
  );
}

export const SketchSelect = ({
  options,
  selected: controlledSelected,
  onChange,
  disabled,
  className,
  style,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: SketchSelectProps) => {
  const [open, setOpen] = useState(false);
  const [internalSelected, setInternalSelected] = useState(controlledSelected);
  // Highlighted option while open (aria-activedescendant pattern — focus stays
  // on the trigger; the listbox itself never takes focus).
  const [activeIndex, setActiveIndex] = useState(-1);
  const id = useId().replace(/:/g, "");
  const listId = `sketch-select-list-${id}`;
  const optionId = (i: number) => `${listId}-opt-${i}`;
  const containerRef = useRef<HTMLDivElement>(null);
  const comboRef = useRef<HTMLDivElement>(null);

  const { keyboardFocus, focusBind, revealFocus } = useKeyboardFocus();

  // Trigger rough.js refs
  const triggerRef = useRef<HTMLDivElement>(null);
  const triggerSvgRef = useRef<SVGSVGElement>(null);
  const [triggerSize, setTriggerSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    setInternalSelected(controlledSelected);
  }, [controlledSelected]);

  useEffect(() => {
    const el = triggerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setTriggerSize({ w: Math.round(entry.contentRect.width), h: Math.round(entry.contentRect.height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svg = triggerSvgRef.current;
    if (!svg || triggerSize.w === 0 || triggerSize.h === 0) return;
    svg.innerHTML = "";
    const rc = sketchSvg(svg);
    svg.appendChild(
      rc.rectangle(2, 2, triggerSize.w - 4, triggerSize.h - 4, {
        roughness: roughness.interactive,
        fill: fills.ghost,
        fillStyle: "solid",
        stroke: disabled ? colors.border : colors.fg,
        strokeWidth: strokes.interactive,
      })
    );
  }, [triggerSize.w, triggerSize.h, disabled]);

  const selected = internalSelected;
  const selectedIndex = options.findIndex((o) => o.value === selected);
  const selectedLabel = options.find((o) => o.value === selected)?.label ?? "";

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const openMenu = () => {
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  };
  const closeMenu = (refocus = true) => {
    setOpen(false);
    if (refocus) comboRef.current?.focus();
  };

  const handleSelect = (value: string) => {
    setInternalSelected(value);
    onChange?.(value);
    closeMenu();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    revealFocus();
    const last = options.length - 1;
    if (!open) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((i) => (i >= last ? 0 : i + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((i) => (i <= 0 ? last : i - 1));
        break;
      case "Home":
        e.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        e.preventDefault();
        setActiveIndex(last);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (activeIndex >= 0) handleSelect(options[activeIndex].value);
        break;
      case "Escape":
        e.preventDefault();
        closeMenu();
        break;
      case "Tab":
        closeMenu(false);
        break;
    }
  };

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ position: "relative", display: "block", width: "100%", ...style }}
    >
      {/* Trigger */}
      <div
        ref={triggerRef}
        className={disabled ? undefined : "sketch-interactive"}
        onClick={() => {
          if (disabled) return;
          open ? closeMenu(false) : openMenu();
        }}
        style={{
          position: "relative",
          display: "block",
          cursor: disabled ? "not-allowed" : "pointer",
          ...(disabled ? { opacity: 0.5 } : {}),
        }}
      >
        <svg
          ref={triggerSvgRef}
          width={triggerSize.w}
          height={triggerSize.h}
          style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
        />
        <SketchFocusHalo visible={keyboardFocus} overhang={2} />
        <div
          ref={comboRef}
          role="combobox"
          tabIndex={disabled ? -1 : 0}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={listId}
          aria-activedescendant={open && activeIndex >= 0 ? optionId(activeIndex) : undefined}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-disabled={disabled || undefined}
          onKeyDown={onKeyDown}
          {...focusBind}
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: `${space[2]} ${space[3]}`,
            fontFamily: "inherit",
            fontSize: typography.size.sm,
            color: FG,
            userSelect: "none",
            minWidth: 0,
            outline: "none",
          }}
        >
          <span style={{ overflow: "hidden", whiteSpace: "nowrap", flex: 1 }}>
            {selectedLabel}
          </span>
          <motion.span
            initial={false}
            animate={{ rotate: open ? 180 : 0 }}
            transition={sketchSpring}
            style={{ marginLeft: space[2], display: "inline-flex", alignItems: "center" }}
          >
            <SketchIcon name="chevron-down" size={14} />
          </motion.span>
        </div>
      </div>

      {/* Dropdown — rough.js filled panel with surface border */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scaleY: 0.94 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -4, scaleY: 0.96 }}
            transition={sketchPanelSpring}
            style={{
              position: "absolute",
              top: `calc(100% + ${space[0.5]})`,
              left: 0,
              zIndex: 50,
              minWidth: "100%",
              transformOrigin: "top center",
            }}
          >
            <RoughPanel>
              <div
                id={listId}
                role="listbox"
                style={{ fontFamily: "inherit", fontSize: typography.size.sm, color: FG }}
              >
                {options.map((opt, i) => {
                  const isSelected = opt.value === selected;
                  const isActive = i === activeIndex;
                  return (
                    <div
                      key={opt.value}
                      id={optionId(i)}
                      role="option"
                      aria-selected={isSelected}
                      className="sketch-interactive"
                      onClick={() => handleSelect(opt.value)}
                      onMouseEnter={() => setActiveIndex(i)}
                      style={{
                        position: "relative",
                        padding: `${space[2]} ${space[3]}`,
                        cursor: "pointer",
                        color: isSelected ? FG : MUTED,
                        fontWeight: isSelected ? 700 : 400,
                      }}
                    >
                      <SketchRoughFill active={isActive} />
                      <span style={{ position: "relative", zIndex: 1 }}>{opt.label}</span>
                    </div>
                  );
                })}
              </div>
            </RoughPanel>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
