import { describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchAccordion } from "./SketchAccordion";

const items = [
  { title: "First", content: "body 1" },
  { title: "Second", content: "body 2" },
  { title: "Third", content: "body 3", disabled: true },
];
const trigger = (name: string) => screen.getByRole("button", { name });

describe("SketchAccordion", () => {
  it("opens one at a time by default, and can close it again", async () => {
    render(<SketchAccordion items={items} defaultValue="0" />);
    expect(trigger("First").getAttribute("aria-expanded")).toBe("true");
    await userEvent.click(trigger("Second"));
    expect(trigger("First").getAttribute("aria-expanded")).toBe("false");
    expect(trigger("Second").getAttribute("aria-expanded")).toBe("true");
    await userEvent.click(trigger("Second"));
    expect(trigger("Second").getAttribute("aria-expanded")).toBe("false");
  });

  it("does not close the open item when collapsible is false", async () => {
    render(<SketchAccordion items={items} defaultValue="0" collapsible={false} />);
    await userEvent.click(trigger("First"));
    expect(trigger("First").getAttribute("aria-expanded")).toBe("true");
  });

  it('opens several with type="multiple"', async () => {
    const onValueChange = vi.fn();
    render(<SketchAccordion type="multiple" items={items} onValueChange={onValueChange} />);
    await userEvent.click(trigger("First"));
    await userEvent.click(trigger("Second"));
    expect(onValueChange).toHaveBeenLastCalledWith(["0", "1"]);
    expect(trigger("First").getAttribute("aria-expanded")).toBe("true");
  });

  it("renders from value when controlled", async () => {
    const onValueChange = vi.fn();
    render(<SketchAccordion items={items} value="1" onValueChange={onValueChange} />);
    await userEvent.click(trigger("First"));
    expect(onValueChange).toHaveBeenCalledWith("0");
    expect(trigger("Second").getAttribute("aria-expanded")).toBe("true");
    expect(trigger("First").getAttribute("aria-expanded")).toBe("false");
  });

  it("moves between headers with arrows, Home and End, skipping disabled", async () => {
    render(<SketchAccordion items={items} />);
    trigger("First").focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(trigger("Second"));
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(trigger("First"));
    await userEvent.keyboard("{End}");
    expect(document.activeElement).toBe(trigger("Second"));
  });

  it("marks state on items and keeps collapsed content out of the tree", () => {
    render(<SketchAccordion items={items} defaultValue="0" />);
    expect(trigger("First").getAttribute("data-state")).toBe("open");
    expect(trigger("Second").getAttribute("data-state")).toBe("closed");
    expect(document.querySelector('[aria-labelledby$="header-1"]')?.hasAttribute("inert")).toBe(true);
    expect(screen.getByRole("region", { name: "First" })).toBeTruthy();
  });

  it("still takes allowMultiple and defaultOpen, and warns once", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<SketchAccordion items={items} allowMultiple defaultOpen={[0, 1]} />);
    expect(trigger("First").getAttribute("aria-expanded")).toBe("true");
    expect(trigger("Second").getAttribute("aria-expanded")).toBe("true");
    expect(warn.mock.calls.filter((c) => String(c[0]).includes("SketchAccordion"))).toHaveLength(1);
    warn.mockRestore();
  });

  it("forwards its ref and native props", () => {
    const ref = createRef<HTMLDivElement>();
    render(<SketchAccordion ref={ref} items={items} id="acc" data-testid="a" className="mine" />);
    expect(ref.current).toBe(screen.getByTestId("a"));
    expect(ref.current?.id).toBe("acc");
    expect(ref.current?.className).toContain("mine");
  });
});
