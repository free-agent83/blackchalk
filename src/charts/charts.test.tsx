// Charts: seeded drawing, accessible naming, legend and keyboard-reachable tooltips
// (docs/contract.md, sections 1 and 5). jsdom has no layout, so every box is given a size.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cloneElement, createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchBarChart } from "./SketchBarChart";
import { SketchLineChart } from "./SketchLineChart";
import { SketchPieChart } from "./SketchPieChart";
import { SketchSparkline } from "./SketchSparkline";
import { SketchStackedBarChart, layout as stackedLayout } from "./SketchStackedBarChart";
import { PAD, axisTicks, valueToY, visibleLabels } from "./_chart";

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    const h = Number.parseFloat(this.style.height) || 200;
    return { x: 0, y: 0, top: 0, left: 0, right: 400, bottom: h, width: 400, height: h, toJSON() {} } as DOMRect;
  });
});
afterEach(() => vi.restoreAllMocks());

const bars = () => [
  { label: "Jan", value: 42 },
  { label: "Feb", value: 68 },
  { label: "Mar", value: 31 },
];
const stacked = () => [
  { label: "Q1", segments: [10, 20] },
  { label: "Q2", segments: [15, 5] },
];
const slices = () => [
  { label: "Cats", value: 3 },
  { label: "Dogs", value: 1 },
];

const paths = (root: Element) => [...root.querySelectorAll("svg path")].map((p) => p.getAttribute("d"));

const cases: [string, () => React.ReactElement][] = [
  ["bar", () => <SketchBarChart data={bars()} />],
  ["line", () => <SketchLineChart data={bars()} area />],
  ["pie", () => <SketchPieChart data={slices()} donut />],
  ["stacked", () => <SketchStackedBarChart data={stacked()} />],
  ["sparkline", () => <SketchSparkline data={[1, 3, 2, 5]} />],
];

describe("chart drawing is seeded", () => {
  it.each(cases)("%s draws something, and an inline data array does not re-scribble it", (_n, make) => {
    const { container, rerender } = render(make());
    const before = paths(container);
    expect(before.length).toBeGreaterThan(0);
    // A fresh array with the same content, and then a fresh element tree: identical lines.
    rerender(make());
    rerender(make());
    expect(paths(container)).toEqual(before);
  });

  it("redraws when the data changes", () => {
    const { container, rerender } = render(<SketchBarChart data={bars()} />);
    const before = paths(container);
    rerender(<SketchBarChart data={[...bars(), { label: "Apr", value: 90 }]} />);
    expect(paths(container)).not.toEqual(before);
  });
});

describe("chart root: ref, native props, name", () => {
  it.each(cases)("%s forwards its ref and passes className, style, id and data-*", (_n, make) => {
    const ref = createRef<HTMLDivElement>();
    const el = make();
    const { container } = render(cloneElement(el, { ref, id: "c", "data-x": "1", className: "mine", style: { color: "rgb(1, 2, 3)" } } as object));
    const root = container.firstElementChild as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root.id).toBe("c");
    expect(root.getAttribute("data-x")).toBe("1");
    expect(root.className).toContain("mine");
    expect(root.style.color).toBe("rgb(1, 2, 3)");
  });

  it("names the chart with its aria-label and a summary of the values", () => {
    render(<SketchBarChart data={bars()} aria-label="Visits" tooltip={false} />);
    const img = screen.getByRole("img", { name: /^Visits\. 3 bars: Jan 42, Feb 68, Mar 31\.$/ });
    expect(img).toBeTruthy();
  });

  it("takes its own summary and formats values", () => {
    render(<SketchSparkline data={[1, 2]} summary="Rising." aria-label="Orders" />);
    expect(screen.getByRole("img", { name: "Orders. Rising." })).toBeTruthy();
    render(<SketchLineChart data={bars()} tooltip={false} formatValue={(n) => `$${n}`} />);
    expect(screen.getByRole("img", { name: /Jan \$42/ })).toBeTruthy();
  });
});

describe("legend", () => {
  it("lists the named series of a stacked bar chart", () => {
    render(<SketchStackedBarChart data={stacked()} series={["Paid", "Free"]} />);
    const legend = screen.getByRole("list", { name: "Legend" });
    expect(legend.textContent).toBe("PaidFree");
  });

  it("falls back to numbered series, and can be switched off", () => {
    const { rerender } = render(<SketchStackedBarChart data={stacked()} />);
    expect(screen.getByRole("list", { name: "Legend" }).textContent).toBe("Series 1Series 2");
    rerender(<SketchStackedBarChart data={stacked()} legend={false} />);
    expect(screen.queryByRole("list", { name: "Legend" })).toBeNull();
  });

  it("names every pie slice, with percentages in the summary", () => {
    render(<SketchPieChart data={slices()} tooltip={false} />);
    expect(screen.getByRole("list", { name: "Legend" }).textContent).toBe("CatsDogs");
    expect(screen.getByRole("img", { name: /Cats: 3 \(75%\)/ })).toBeTruthy();
  });
});

describe("tooltips", () => {
  it("each bar is reachable by Tab and shows its value on focus", async () => {
    render(<SketchBarChart data={bars()} aria-label="Visits" />);
    await userEvent.tab();
    const first = screen.getByRole("img", { name: "Jan: 42" });
    expect(document.activeElement).toBe(first);
    expect(await screen.findByRole("tooltip")).toBeTruthy();
    expect(screen.getAllByText("Jan: 42").length).toBeGreaterThan(0);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("img", { name: "Feb: 68" }));
  });

  it("closes on Escape", async () => {
    render(<SketchLineChart data={bars()} />);
    await userEvent.tab();
    await screen.findByRole("tooltip");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("stacked and pie points describe each segment and slice", async () => {
    render(<SketchStackedBarChart data={stacked()} series={["Paid", "Free"]} />);
    expect(screen.getByRole("img", { name: "Q1: Paid 10, Free 20 (total 30)" })).toBeTruthy();
    render(<SketchPieChart data={slices()} />);
    expect(screen.getByRole("img", { name: "Dogs: 1 (25%)" })).toBeTruthy();
  });

  it("tooltip={false} leaves nothing focusable and the chart an image", () => {
    const { container } = render(<SketchBarChart data={bars()} tooltip={false} />);
    expect(container.querySelector("[tabindex]")).toBeNull();
    expect(container.firstElementChild?.getAttribute("role")).toBe("img");
  });

  it("is a group, not an image, while it holds focusable points", () => {
    const { container } = render(<SketchBarChart data={bars()} />);
    expect(container.firstElementChild?.getAttribute("role")).toBe("group");
  });
});

describe("chart scale and labels", () => {
  const texts = (root: Element) => [...root.querySelectorAll("svg text")].map((t) => t.textContent);

  it("puts a column's top at its total on the axis", () => {
    const { chartH, top, totals, maxValue } = stackedLayout(
      [
        { label: "A", segments: [10, 20] },
        { label: "B", segments: [25, 5, 10] },
      ],
      400,
      250,
    );
    // The tallest column reaches the top of the plot, zero sits on the baseline, and the scale is linear.
    expect(maxValue).toBe(40);
    expect(top(40)).toBe(PAD.top);
    expect(top(0)).toBe(PAD.top + chartH);
    expect(top(totals[0])).toBeCloseTo(PAD.top + chartH * (1 - 30 / 40), 6);
    expect(top(20)).toBe(valueToY(20, 40, chartH));
  });

  it("marks round values on the stacked chart's axis, clear of the top and the baseline", () => {
    expect(axisTicks(100, 4)).toEqual([25, 50, 75]);
    expect(axisTicks(42, 4)).toEqual([20, 40]);
    // 40 sits right under 42: left out, so its label does not run into the top one.
    expect(axisTicks(42, 4, 5)).toEqual([20]);
    expect(axisTicks(0)).toEqual([]);
    const { container } = render(<SketchStackedBarChart data={[{ label: "A", segments: [30, 70] }]} />);
    expect(texts(container)).toEqual(expect.arrayContaining(["100", "0", "25", "50", "75", "A"]));
  });

  it("draws one outline per column, however many segments it has", () => {
    const inkLines = (root: Element) =>
      [...root.querySelectorAll("svg path")].filter((p) => p.getAttribute("stroke") === "var(--sketch-fg)" && p.getAttribute("fill") === "none").length;
    const columns = (segments: number[]) => [
      { label: "A", segments },
      { label: "B", segments },
    ];
    const one = render(<SketchStackedBarChart data={columns([18])} legend={false} />);
    const lines = inkLines(one.container);
    expect(lines).toBeGreaterThan(0);
    one.unmount();
    const three = render(<SketchStackedBarChart data={columns([5, 6, 7])} legend={false} />);
    expect(inkLines(three.container)).toBe(lines);
  });

  it("prints every label when each has room, and thins them when they would collide", () => {
    expect(visibleLabels([20, 20, 20], 60)).toEqual([true, true, true]);
    // 20px labels and an 8px gap need 28px; slots of 14px print every 2nd one.
    expect(visibleLabels([20, 20, 20, 20, 20], 14)).toEqual([true, false, true, false, true]);
    expect(visibleLabels([20, 20, 20, 20], 14)).toEqual([true, false, true, false]);
    expect(visibleLabels([], 10)).toEqual([]);
  });

  it("thins the labels of a bar chart and a line chart squeezed for room, and keeps them all with room", () => {
    const months = ["January", "February", "March", "April", "May", "June", "July", "August"].map((label, i) => ({ label, value: i + 1 }));
    const labelsOf = (root: Element) => texts(root).filter((t) => months.some((m) => m.label === t));
    const makers = [
      (data: typeof months) => <SketchBarChart data={data} />,
      (data: typeof months) => <SketchLineChart data={data} />,
    ];
    for (const make of makers) {
      const crowded = render(make(months));
      const printed = labelsOf(crowded.container);
      expect(printed.length).toBeLessThan(months.length);
      expect(printed[0]).toBe("January");
      crowded.unmount();
      const roomy = render(make(months.slice(0, 2)));
      expect(labelsOf(roomy.container)).toEqual(["January", "February"]);
      roomy.unmount();
    }
  });
});
