import { useRef, useEffect, useState } from "react";
import { sketchSvg } from "../_rough/sketchSvg";
import { colors, strokes, roughness, space, typography } from "../tokens";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";

interface FilterChip {
  label: string;
  active?: boolean;
  onClick?: () => void;
}

interface SketchFilterBarProps {
  filters: FilterChip[];
}

/** A hand-drawn chip on a real <button>. Active = bold label + thicker stroke. */
function ChipButton({ label, active, onClick }: FilterChip) {
  const ref = useRef<HTMLButtonElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: Math.round(width), h: Math.round(height) });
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
        fill: "none",
        stroke: colors.fg,
        strokeWidth: active ? strokes.interactive : strokes.surface,
      }),
    );
  }, [size.w, size.h, active]);

  return (
    // eslint-disable-next-line no-restricted-syntax
    <button
      ref={ref}
      onClick={onClick}
      aria-pressed={active}
      className="sketch-interactive sketch-kb-focus"
      style={{
        position: "relative",
        border: "none",
        background: "none",
        cursor: "pointer",
        padding: 0,
        fontFamily: "inherit",
        fontSize: typography.size.sm,
        color: colors.fg,
        whiteSpace: "nowrap",
      }}
    >
      <svg
        ref={svgRef}
        width={size.w || 0}
        height={size.h || 0}
        style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
      />
      <SketchFocusHalo overhang={3} />
      <span style={{ position: "relative", display: "inline-block", padding: `${space[1.5]} ${space[3.5]}`, fontWeight: active ? 700 : 400 }}>
        {label}
      </span>
    </button>
  );
}

export const SketchFilterBar = ({ filters }: SketchFilterBarProps) => {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: space[2],
        alignItems: "center",
        fontFamily: "inherit",
      }}
    >
      {filters.map((filter) => (
        <ChipButton key={filter.label} label={filter.label} active={filter.active} onClick={filter.onClick} />
      ))}
    </div>
  );
};
