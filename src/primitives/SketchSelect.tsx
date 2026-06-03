import { useState, useRef, useEffect, useId } from "react";
import { AnimatePresence, motion } from "motion/react";
import rough from "roughjs";
import { colors, fills, strokes } from "../tokens";
import { sketchPanelSpring, sketchSpring } from "../animations";
import { SketchIcon } from "./SketchIcon";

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
}

const FG = "var(--sketch-fg)";
const MUTED = "var(--sketch-muted)";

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
    const rc = rough.svg(svg);
    svg.appendChild(
      rc.rectangle(2, 2, size.w - 4, size.h - 4, {
        roughness: 1.5,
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

export const SketchSelect = ({ options, selected: controlledSelected, onChange, disabled, className, style }: SketchSelectProps) => {
  const [open, setOpen] = useState(false);
  const [internalSelected, setInternalSelected] = useState(controlledSelected);
  const id = useId().replace(/:/g, "");
  const containerRef = useRef<HTMLDivElement>(null);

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
    const rc = rough.svg(svg);
    svg.appendChild(
      rc.rectangle(2, 2, triggerSize.w - 4, triggerSize.h - 4, {
        roughness: 1.5,
        fill: fills.ghost,
        fillStyle: "solid",
        stroke: disabled ? colors.border : colors.fg,
        strokeWidth: strokes.interactive,
      })
    );
  }, [triggerSize.w, triggerSize.h, disabled]);

  const selected = internalSelected;
  const selectedLabel = options.find((o) => o.value === selected)?.label ?? "";

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const handleSelect = (value: string) => {
    setInternalSelected(value);
    onChange?.(value);
    setOpen(false);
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
        onClick={() => !disabled && setOpen((o) => !o)}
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
        <div
          role="combobox"
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={`sketch-select-list-${id}`}
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "8px 12px",
            fontFamily: "inherit",
            fontSize: 14,
            color: FG,
            userSelect: "none",
            minWidth: 0,
          }}
        >
          <span style={{ overflow: "hidden", whiteSpace: "nowrap", flex: 1 }}>
            {selectedLabel}
          </span>
          <motion.span
            initial={false}
            animate={{ rotate: open ? 180 : 0 }}
            transition={sketchSpring}
            style={{ marginLeft: 8, display: "inline-flex", alignItems: "center" }}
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
              top: "calc(100% + 2px)",
              left: 0,
              zIndex: 50,
              minWidth: "100%",
              transformOrigin: "top center",
            }}
          >
            <RoughPanel>
              <div
                id={`sketch-select-list-${id}`}
                role="listbox"
                style={{ fontFamily: "inherit", fontSize: 14, color: FG }}
              >
                {options.map((opt) => {
                  const isSelected = opt.value === selected;
                  return (
                    <div
                      key={opt.value}
                      role="option"
                      aria-selected={isSelected}
                      className="sketch-interactive"
                      onClick={() => handleSelect(opt.value)}
                      style={{
                        padding: "8px 12px",
                        cursor: "pointer",
                        color: isSelected ? FG : MUTED,
                      }}
                    >
                      {opt.label}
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
