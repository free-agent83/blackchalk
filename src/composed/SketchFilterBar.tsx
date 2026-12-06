/**
 * A wrapping row of toggle chips for narrowing a product listing; each chip is a button with
 * `aria-pressed`, drawn with a thicker line and a bold label when active.
 * Not for choosing one value from a list (SketchSelect) or switching views (SketchTab).
 * Forwards its ref to the root `<div>` and passes native props through (`docs/contract.md`).
 */
import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { useSketchBox } from "../_rough/useSketchBox";
import { colors, strokes, roughness, space, typography } from "../tokens";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";

export interface SketchFilterChip {
  label: string;
  active?: boolean;
  onClick?: () => void;
}

export interface SketchFilterBarProps extends ComponentPropsWithoutRef<"div"> {
  filters: SketchFilterChip[];
}

/** A hand-drawn chip on a real <button>. Active = bold label + thicker stroke. */
function ChipButton({ label, active, onClick }: SketchFilterChip) {
  const { boxRef, svgProps } = useSketchBox<HTMLButtonElement>(
    (rc, { w, h }) =>
      rc.rectangle(2, 2, w - 4, h - 4, {
        roughness: roughness.interactive,
        fill: "none",
        stroke: colors.fg,
        strokeWidth: active ? strokes.interactive : strokes.surface,
      }),
    [active],
  );

  return (
    // eslint-disable-next-line no-restricted-syntax
    <button
      ref={boxRef}
      type="button"
      onClick={onClick}
      aria-pressed={!!active}
      data-state={active ? "on" : "off"}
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
      <svg {...svgProps} />
      <SketchFocusHalo overhang={3} />
      <span
        style={{
          position: "relative",
          display: "inline-flex",
          alignItems: "center",
          // One height for on and off: the bold label must not make its chip taller.
          height: "2.2em",
          lineHeight: typography.leading.snug,
          padding: `0 ${space[3.5]}`,
          fontWeight: active ? 700 : 400,
        }}
      >
        {label}
      </span>
    </button>
  );
}

/* @__PURE__ */
export const SketchFilterBar = forwardRef<HTMLDivElement, SketchFilterBarProps>(function SketchFilterBar(
  { filters, style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      role="group"
      {...rest}
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: space[2],
        alignItems: "center",
        fontFamily: "inherit",
        ...style,
      }}
    >
      {filters.map((filter) => (
        <ChipButton key={filter.label} label={filter.label} active={filter.active} onClick={filter.onClick} />
      ))}
    </div>
  );
});
