/**
 * Shared parts of the charts (internal, not exported from the barrel): the frame that names a
 * chart for assistive tech, the legend, a keyboard-reachable point with its tooltip, and the
 * helpers every chart draws with. A chart draws through `useSketchBox` (seeded, so it keeps its
 * shape across re-renders), and its points are real elements laid over the drawing.
 */
import { forwardRef, useMemo, type ComponentPropsWithoutRef, type CSSProperties, type ReactNode } from "react";
import { SketchOutline } from "../primitives/SketchOutline";
import { SketchTooltip } from "../composed/SketchTooltip";
import { SketchFocusHalo } from "../_focus/SketchFocusHalo";
import { colors, fills, space, typography } from "../tokens";

/** Fills for the series of a stacked bar and the slices of a pie, strongest first. */
export const SERIES_FILLS = [fills.strong, fills.mid, fills.light, fills.faint, fills.ghost];

/** Room around the plot for the axes and labels. Layout geometry, in px. */
export const PAD = { top: 20, right: 20, bottom: 40, left: 50 };

export interface ChartBaseProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * A sentence that replaces the generated summary of the data ("5 bars: Jan 42, Feb 68…") that is
   * read after the chart's `aria-label`.
   */
  summary?: string;
  /** Hover and keyboard-focus tooltips with each value. Default true. */
  tooltip?: boolean;
  /** Formats a value in the tooltip, the axes and the summary. Default `String`. */
  formatValue?: (value: number) => string;
}

/** A stable string for a data array, so an inline `data={[…]}` redraws only when its content changes. */
export function useDataKey(data: unknown): string {
  return useMemo(() => JSON.stringify(data), [data]);
}

/** Up to `max` entries joined, with "and N more". */
export function summarise(parts: string[], max = 12): string {
  if (parts.length === 0) return "No data.";
  const shown = parts.slice(0, max).join(", ");
  return parts.length > max ? `${shown} and ${parts.length - max} more.` : `${shown}.`;
}

/** An svg `<text>` for axis and slice labels. */
export function svgText(x: number, y: number, anchor: string, fill: string, content: string, size: string = typography.size.xs) {
  const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
  t.setAttribute("x", String(x));
  t.setAttribute("y", String(y));
  t.setAttribute("text-anchor", anchor);
  t.style.fontSize = size;
  t.setAttribute("fill", fill);
  t.setAttribute("font-family", "inherit");
  t.textContent = content;
  return t;
}

export const SVG_FONT: CSSProperties = { display: "block", fontFamily: "inherit", overflow: "visible" };

interface FrameProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  kind: string;
  summary: string;
  interactive: boolean;
  children: ReactNode;
}

/**
 * The chart's root. A chart with no focusable points is an image named by its label and its
 * summary; one with points is a group (an image may not hold focusable parts).
 */
export const ChartFrame = forwardRef<HTMLDivElement, FrameProps>(function ChartFrame(
  { kind, summary, interactive, children, style, "aria-label": label, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      role={interactive ? "group" : "img"}
      aria-label={`${label ?? kind}. ${summary}`}
      {...rest}
      style={{ width: "100%", ...style }}
    >
      {children}
    </div>
  );
});

export interface LegendItem {
  label: string;
  fill: string;
}

/** Swatch and name for each series. */
export const ChartLegend = ({ items }: { items: LegendItem[] }) => (
  <ul
    aria-label="Legend"
    style={{
      display: "flex",
      flexWrap: "wrap",
      gap: `${space[1]} ${space[4]}`,
      margin: `${space[2]} 0 0`,
      padding: 0,
      listStyle: "none",
      justifyContent: "center",
      fontFamily: "inherit",
      fontSize: typography.size.sm,
      color: colors.fg,
    }}
  >
    {items.map((item) => (
      <li key={item.label} style={{ display: "inline-flex", alignItems: "center", gap: space[1.5] }}>
        <SketchOutline fill={item.fill} aria-hidden="true" style={{ width: 14, height: 14, display: "inline-block", flexShrink: 0 }} />
        {item.label}
      </li>
    ))}
  </ul>
);

interface PointProps {
  x: number;
  y: number;
  w: number;
  h: number;
  /** The tooltip text, also the point's accessible name. */
  label: string;
  side?: "top" | "bottom";
}

/** A point of the chart: reachable by Tab, showing its value in a tooltip on hover and on focus. */
export const ChartPoint = ({ x, y, w, h, label, side = "top" }: PointProps) => (
  <SketchTooltip content={label} side={side}>
    <span
      role="img"
      tabIndex={0}
      aria-label={label}
      className="sketch-kb-focus"
      style={{ position: "absolute", left: x, top: y, width: w, height: h, outline: "none", cursor: "default" }}
    >
      <SketchFocusHalo overhang={2} />
    </span>
  </SketchTooltip>
);

/** Width of the box a pie or axis chart is drawn in, for a chart that has not measured yet. */
export const minDrawable = 60;
