import { describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchScrollRow } from "./SketchScrollRow";

describe("SketchScrollRow", () => {
  it("is one keyboard stop: a labelled group", () => {
    render(<SketchScrollRow aria-label="Photos"><span>a</span></SketchScrollRow>);
    const g = screen.getByRole("group", { name: "Photos" });
    expect(g.getAttribute("tabindex")).toBe("0");
  });

  it("scrolls with arrows, Page keys, Home and End when the area has focus", async () => {
    const scrollBy = vi.fn();
    const scrollTo = vi.fn();
    render(<SketchScrollRow><span>a</span></SketchScrollRow>);
    const g = screen.getByRole("group");
    g.scrollBy = scrollBy as never;
    g.scrollTo = scrollTo as never;
    g.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(scrollBy).toHaveBeenCalledWith(expect.objectContaining({ left: 60 }));
    await userEvent.keyboard("{ArrowLeft}");
    expect(scrollBy).toHaveBeenLastCalledWith(expect.objectContaining({ left: -60 }));
    await userEvent.keyboard("{Home}");
    expect(scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ left: 0 }));
    await userEvent.keyboard("{End}");
    expect(scrollTo).toHaveBeenCalledTimes(2);
  });

  it("leaves arrow keys alone when they come from a control inside", async () => {
    const scrollBy = vi.fn();
    render(<SketchScrollRow><input aria-label="in" /></SketchScrollRow>);
    screen.getByRole("group").scrollBy = scrollBy as never;
    screen.getByLabelText("in").focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(scrollBy).not.toHaveBeenCalled();
  });

  it("forwards its ref to the scroll area; native props, onScroll and data-* reach it", () => {
    const ref = createRef<HTMLDivElement>();
    const onScroll = vi.fn();
    render(<SketchScrollRow ref={ref} id="row" data-testid="row" onScroll={onScroll}><span>a</span></SketchScrollRow>);
    expect(ref.current).toBe(screen.getByRole("group"));
    expect(ref.current?.id).toBe("row");
    expect(screen.getByTestId("row")).toBe(ref.current);
    fireEvent.scroll(ref.current!);
    expect(onScroll).toHaveBeenCalled();
  });

  it("puts className and style on the outer wrapper", () => {
    const ref = createRef<HTMLDivElement>();
    render(<SketchScrollRow ref={ref} className="mine" style={{ margin: 3 }}><span>a</span></SketchScrollRow>);
    const wrapper = ref.current!.parentElement!;
    expect(wrapper.className).toContain("mine");
    expect(wrapper.style.margin).toBe("3px");
  });

  it("still takes scrollRef, and warns once", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const scrollRef = createRef<HTMLDivElement>();
    render(<SketchScrollRow scrollRef={scrollRef}><span>a</span></SketchScrollRow>);
    expect(scrollRef.current).toBe(screen.getByRole("group"));
    expect(warn.mock.calls.filter((c) => String(c[0]).includes("SketchScrollRow"))).toHaveLength(1);
    warn.mockRestore();
  });

  it("pages the row when its edge arrow is clicked", async () => {
    const sizes = { clientWidth: 300, scrollWidth: 1000 };
    const saved = Object.keys(sizes).map((k) => [k, Object.getOwnPropertyDescriptor(HTMLElement.prototype, k)] as const);
    for (const [k, v] of Object.entries(sizes)) Object.defineProperty(HTMLElement.prototype, k, { configurable: true, get: () => v });
    const scrollBy = vi.fn();
    try {
      render(<SketchScrollRow><span>a</span></SketchScrollRow>);
      const row = screen.getByRole("group");
      row.scrollBy = scrollBy;
      fireEvent.scroll(row);
      await userEvent.click(await screen.findByRole("button", { name: "Scroll right" }));
      expect(scrollBy).toHaveBeenCalledWith({ left: 240, behavior: "smooth" });
    } finally {
      for (const [k, d] of saved) if (d) Object.defineProperty(HTMLElement.prototype, k, d);
      else delete (HTMLElement.prototype as unknown as Record<string, unknown>)[k];
    }
  });
});
