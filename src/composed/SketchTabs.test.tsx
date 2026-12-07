import { describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchTabs, SketchTabsList, SketchTabsContent } from "./SketchTabs";
import { SketchTab } from "../primitives/SketchTab";

const tabs = [
  { label: "One", content: <p>Panel one</p> },
  { label: "Two", content: <p>Panel two</p> },
  { label: "Three", content: <p>Panel three</p>, disabled: true },
  { label: "Four", content: <p>Panel four</p> },
];

describe("SketchTabs", () => {
  it("selects the first tab and shows its panel, uncontrolled", async () => {
    render(<SketchTabs tabs={tabs} />);
    expect(screen.getByRole("tab", { name: "One" }).getAttribute("data-state")).toBe("active");
    expect(screen.getByText("Panel one")).toBeTruthy();
    await userEvent.click(screen.getByRole("tab", { name: "Two" }));
    expect(await screen.findByText("Panel two")).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Two" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel").getAttribute("aria-labelledby")).toBe(screen.getByRole("tab", { name: "Two" }).id);
  });

  it("moves and selects with arrows, Home and End, skipping disabled tabs", async () => {
    render(<SketchTabs tabs={tabs} />);
    screen.getByRole("tab", { name: "One" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Two" }));
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Four" }));
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "One" }));
    await userEvent.keyboard("{End}");
    expect(await screen.findByText("Panel four")).toBeTruthy();
    await userEvent.keyboard("{Home}");
    expect(await screen.findByText("Panel one")).toBeTruthy();
  });

  it("uses Up and Down when vertical, and ignores Left and Right", async () => {
    render(<SketchTabs tabs={tabs} orientation="vertical" data-testid="root" />);
    expect(screen.getByTestId("root").getAttribute("data-orientation")).toBe("vertical");
    expect(screen.getByRole("tablist").getAttribute("aria-orientation")).toBe("vertical");
    screen.getByRole("tab", { name: "One" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "One" }));
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Two" }));
  });

  it("is controlled when value is given: it renders from the prop", async () => {
    const onValueChange = vi.fn();
    render(<SketchTabs tabs={tabs} value="0" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("tab", { name: "Two" }));
    expect(onValueChange).toHaveBeenCalledWith("1");
    expect(screen.getByText("Panel one")).toBeTruthy();
    expect(screen.queryByText("Panel two")).toBeNull();
  });

  it("takes defaultValue and named values", async () => {
    render(<SketchTabs defaultValue="b" tabs={[{ value: "a", label: "A", content: "pa" }, { value: "b", label: "B", content: "pb" }]} />);
    expect(screen.getByText("pb")).toBeTruthy();
  });

  it("still takes activeIndex and onChange(index), and warns once", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const onChange = vi.fn();
    render(<SketchTabs tabs={tabs} activeIndex={1} onChange={onChange} />);
    expect(await screen.findByText("Panel two")).toBeTruthy();
    await userEvent.click(screen.getByRole("tab", { name: "Four" }));
    expect(onChange).toHaveBeenCalledWith(3);
    expect(warn.mock.calls.filter((c) => String(c[0]).includes("SketchTabs"))).toHaveLength(1);
    warn.mockRestore();
  });

  it("forwards its ref and passes native props, merging className and style", () => {
    const ref = createRef<HTMLDivElement>();
    render(<SketchTabs ref={ref} tabs={tabs} id="t" data-testid="root" className="mine" style={{ color: "red" }} />);
    expect(ref.current).toBe(screen.getByTestId("root"));
    expect(ref.current?.id).toBe("t");
    expect(ref.current?.className).toContain("mine");
    expect(ref.current?.style.color).toBe("red");
  });

  it("composes from parts with SketchTabsContent", async () => {
    render(
      <SketchTabs defaultValue="a">
        <SketchTabsList aria-label="Parts">
          <SketchTab value="a">A</SketchTab>
          <SketchTab value="b">B</SketchTab>
        </SketchTabsList>
        <SketchTabsContent value="a">content a</SketchTabsContent>
        <SketchTabsContent value="b">content b</SketchTabsContent>
      </SketchTabs>,
    );
    expect(screen.getByText("content a")).toBeTruthy();
    expect(screen.queryByText("content b")).toBeNull();
    await userEvent.click(screen.getByRole("tab", { name: "B" }));
    expect(screen.getByText("content b")).toBeTruthy();
    expect(screen.getByRole("tabpanel").getAttribute("aria-labelledby")).toBe(screen.getByRole("tab", { name: "B" }).id);
  });

  it("keeps two tab sets on one page separate", async () => {
    render(
      <>
        <SketchTabs aria-label="first" tabs={[{ label: "A", content: "first-a" }, { label: "B", content: "first-b" }]} />
        <SketchTabs aria-label="second" tabs={[{ label: "A", content: "second-a" }, { label: "B", content: "second-b" }]} />
      </>,
    );
    const [firstB, secondB] = screen.getAllByRole("tab", { name: "B" });
    await userEvent.click(firstB);
    expect(await screen.findByText("first-b")).toBeTruthy();
    expect(screen.getByText("second-a")).toBeTruthy();
    // Ids are unique per set, so aria links never cross.
    const ids = screen.getAllByRole("tab").map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    await userEvent.click(secondB);
    expect(await screen.findByText("first-b")).toBeTruthy();
    expect(await screen.findByText("second-b")).toBeTruthy();
  });

  it("draws the strip's underside in the parts form too, so both forms read the same", () => {
    const { container } = render(
      <SketchTabs defaultValue="a">
        <SketchTabsList aria-label="Parts">
          <SketchTab value="a">A</SketchTab>
        </SketchTabsList>
        <SketchTabsContent value="a">panel</SketchTabsContent>
      </SketchTabs>,
    );
    expect(container.querySelector('[role="separator"]')).toBeTruthy();
  });

  it("has no underside rule when vertical", () => {
    const { container } = render(<SketchTabs orientation="vertical" tabs={tabs} />);
    expect(container.querySelector('[role="separator"]')).toBeNull();
  });
});
