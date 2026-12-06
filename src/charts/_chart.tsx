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

/** Slice fills for a pie: every one reads against the paper (a ghost wash would vanish), neighbours differ. */
export const PIE_FILLS = [fills.strong, fills.light, fills.mid, fills.light, fills.strong, fills.mid];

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
      gap: `${space[1.5]} ${space[4]}`,
      margin: `${space[2]} 0 0`,
      padding: `0 ${space[2]}`,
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
  /** What the tooltip shows, when it should differ from the one-line `label` (several lines, say). */
  content?: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
}

/** A point of the chart: reachable by Tab, showing its value in a tooltip on hover and on focus. */
export const ChartPoint = ({ x, y, w, h, label, content, side = "top" }: PointProps) => (
  <SketchTooltip content={content ?? label} side={side}>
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

/**
 * The y position of `value` on an axis that runs from 0 at the baseline to `max` at the top of the
 * plot. A column's top and its total on the axis share this one function, so they line up.
 */
export function valueToY(value: number, max: number, chartH: number): number {
  return PAD.top + chartH - (max <= 0 ? 0 : (Math.max(value, 0) / max) * chartH);
}

/**
 * Round values to mark on an axis between 0 and `max`: at most `count` steps of 1, 2, 2.5 or 5
 * times a power of ten, leaving out any within `minGap` (in the axis's own units) of `max` or
 * of 0, where the axis already prints a label. Returns the ticks in ascending order.
 */
export function axisTicks(max: number, count = 4, minGap = 0): number[] {
  if (!(max > 0)) return [];
  const raw = max / count;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw) ?? raw;
  const ticks: number[] = [];
  for (let v = step; v < max; v += step) if (max - v >= minGap && v >= minGap) ticks.push(v);
  return ticks;
}

/** Gap kept between two axis labels, in px. */
const LABEL_GAP = 8;

/**
 * Widths of axis labels as drawn in `svg`, in px. Measured from real text where the browser can
 * (the fonts are the theme's), estimated from the character count where it cannot.
 */
export function measureLabels(svg: SVGSVGElement, labels: string[]): number[] {
  return labels.map((label) => {
    try {
      const t = svgText(0, 0, "start", colors.fg, label);
      svg.appendChild(t);
      const w = t.getBBox?.().width;
      t.remove();
      if (w) return w;
    } catch {
      /* fall through to the estimate */
    }
    return label.length * 8;
  });
}

/**
 * Which of `n` labels to print so none collides: all of them when each has room, else every 2nd,
 * 3rd… counting from the first. The last is added when there is room left for it beside the last
 * one printed. `slot` is the distance in px between neighbouring labels' centres.
 */
export function visibleLabels(widths: number[], slot: number): boolean[] {
  const n = widths.length;
  if (n === 0) return [];
  const needed = Math.max(...widths) + LABEL_GAP;
  const step = slot > 0 ? Math.max(1, Math.ceil(needed / slot)) : n;
  const shown = widths.map((_, i) => i % step === 0);
  const last = n - 1;
  if (!shown[last]) {
    const prev = Math.floor(last / step) * step;
    if ((last - prev) * slot >= needed) shown[last] = true;
  }
  return shown;
}

/** The svg a rough.js surface draws into (rough.js keeps it private). */
export const svgOf = (rc: unknown): SVGSVGElement => (rc as { svg: SVGSVGElement }).svg;
