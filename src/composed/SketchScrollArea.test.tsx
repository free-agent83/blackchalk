import { describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchScrollArea } from "./SketchScrollArea";

// jsdom has no layout, so what scrolls (and the drawn thumb) is checked in the browser sweeps;
// these cover which element is focusable, named and handed to the caller, and which axes scroll.
describe("SketchScrollArea", () => {
  it("is one named tab stop around its content", async () => {
    render(
      <SketchScrollArea aria-label="Log">
        <p>line</p>
      </SketchScrollArea>,
    );
    const area = screen.getByRole("group", { name: "Log" });
    await userEvent.tab();
    expect(document.activeElement).toBe(area);
    expect(area.textContent).toContain("line");
  });

  it("has a default name, which aria-labelledby replaces", () => {
    render(
      <>
        <SketchScrollArea>a</SketchScrollArea>
        <h2 id="t">Files</h2>
        <SketchScrollArea aria-labelledby="t">b</SketchScrollArea>
      </>,
    );
    expect(screen.getByRole("group", { name: "Scrollable area" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Files" }).hasAttribute("aria-label")).toBe(false);
  });

  it.each([
    ["vertical", "hidden", "scroll"],
    ["horizontal", "scroll", "hidden"],
    ["both", "scroll", "scroll"],
  ] as const)("scrolls %s", (orientation, x, y) => {
    render(<SketchScrollArea orientation={orientation}>content</SketchScrollArea>);
    const area = screen.getByRole("group");
    expect(area.style.overflowX).toBe(x);
    expect(area.style.overflowY).toBe(y);
    expect(area.parentElement?.getAttribute("data-orientation")).toBe(orientation);
  });

  it("gives the ref and native handlers to the scrolling element, className and style to the box", () => {
    const ref = createRef<HTMLDivElement>();
    const onScroll = vi.fn();
    const onKeyDown = vi.fn();
    render(
      <SketchScrollArea
        ref={ref}
        id="area"
        data-testid="area"
        className="mine"
        style={{ height: 100 }}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
      >
        content
      </SketchScrollArea>,
    );
    expect(ref.current).toBe(screen.getByTestId("area"));
    expect(ref.current?.id).toBe("area");
    expect(ref.current?.parentElement?.className).toContain("mine");
    expect(ref.current?.parentElement?.style.height).toBe("100px");
    fireEvent.scroll(ref.current!);
    fireEvent.keyDown(ref.current!, { key: "ArrowDown" });
    expect(onScroll).toHaveBeenCalled();
    expect(onKeyDown).toHaveBeenCalled();
    // Arrows are left to the browser, which scrolls the focused element.
    expect(onKeyDown.mock.calls[0][0].defaultPrevented).toBe(false);
  });
});
