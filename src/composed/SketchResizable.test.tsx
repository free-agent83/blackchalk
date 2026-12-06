import { describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  SketchResizable,
  SketchResizablePanel,
  SketchResizableHandle,
  type SketchResizableProps,
} from "./SketchResizable";
import { defaultLayout, handleRange, resizeAt } from "./_resizableLayout";

const limits = (defaultSize?: number, minSize = 10, maxSize = 100) => ({ defaultSize, minSize, maxSize });

describe("resizable layout sums", () => {
  it("shares what is left among panels without a default, and totals 100", () => {
    expect(defaultLayout([limits(30), limits(), limits()])).toEqual([30, 35, 35]);
    expect(defaultLayout([limits(), limits()])).toEqual([50, 50]);
    expect(defaultLayout([limits(20), limits(20)])).toEqual([50, 50]);
    expect(defaultLayout([])).toEqual([]);
  });

  it("holds both neighbours inside their limits", () => {
    const panels = [limits(undefined, 20, 70), limits(undefined, 40, 100)];
    expect(handleRange([50, 50], panels, 0)).toEqual({ min: 20, max: 60 });
    expect(resizeAt([50, 50], panels, 0, 0)).toEqual([20, 80]);
    expect(resizeAt([50, 50], panels, 0, 99)).toEqual([60, 40]);
  });

  it("moves only the two panels beside the handle", () => {
    expect(resizeAt([25, 50, 25], [limits(), limits(), limits()], 1, 30)).toEqual([25, 30, 45]);
  });
});

const Demo = (props: SketchResizableProps) => (
  <SketchResizable {...props}>
    <SketchResizablePanel defaultSize={30} minSize={20} maxSize={60} data-testid="a">
      list
    </SketchResizablePanel>
    <SketchResizableHandle aria-label="Resize list" />
    <SketchResizablePanel data-testid="b">detail</SketchResizablePanel>
  </SketchResizable>
);
const handle = () => screen.getByRole("separator", { name: "Resize list" });
const grow = (id: string) => screen.getByTestId(id).style.flexGrow;
const value = () => handle().getAttribute("aria-valuenow");

describe("SketchResizable", () => {
  it("lays panels out from their defaults and describes the handle", () => {
    render(<Demo />);
    expect(grow("a")).toBe("30");
    expect(grow("b")).toBe("70");
    expect(value()).toBe("30");
    expect(handle().getAttribute("aria-valuemin")).toBe("20");
    expect(handle().getAttribute("aria-valuemax")).toBe("60");
    expect(handle().getAttribute("aria-orientation")).toBe("vertical");
    expect(handle().getAttribute("aria-controls")).toBe(screen.getByTestId("a").id);
    expect(handle().tabIndex).toBe(0);
  });

  it("moves with the arrows, Home and End, within the limits", async () => {
    const onLayoutChange = vi.fn();
    render(<Demo onLayoutChange={onLayoutChange} />);
    expect(onLayoutChange).not.toHaveBeenCalled();
    await userEvent.tab();
    expect(document.activeElement).toBe(handle());
    await userEvent.keyboard("{ArrowRight}");
    expect(onLayoutChange).toHaveBeenLastCalledWith([35, 65]);
    expect(grow("a")).toBe("35");
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(value()).toBe("25");
    await userEvent.keyboard("{ArrowUp}");
    expect(value()).toBe("25");
    await userEvent.keyboard("{End}");
    expect(value()).toBe("60");
    await userEvent.keyboard("{Home}");
    expect(value()).toBe("20");
    onLayoutChange.mockClear();
    await userEvent.keyboard("{ArrowLeft}");
    expect(onLayoutChange).not.toHaveBeenCalled();
  });

  it("uses up and down when vertical", async () => {
    render(<Demo orientation="vertical" />);
    expect(handle().getAttribute("aria-orientation")).toBe("horizontal");
    handle().focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(value()).toBe("35");
    await userEvent.keyboard("{ArrowUp}{ArrowRight}");
    expect(value()).toBe("30");
  });

  it("renders from sizes when controlled", async () => {
    const onLayoutChange = vi.fn();
    const { rerender } = render(<Demo sizes={[40, 60]} onLayoutChange={onLayoutChange} />);
    expect(grow("a")).toBe("40");
    handle().focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onLayoutChange).toHaveBeenCalledWith([45, 55]);
    expect(grow("a")).toBe("40");
    rerender(<Demo sizes={[45, 55]} onLayoutChange={onLayoutChange} />);
    expect(grow("a")).toBe("45");
  });

  it("follows a pointer drag, and stops when it is released", () => {
    const onLayoutChange = vi.fn();
    render(<Demo onLayoutChange={onLayoutChange} />);
    // jsdom has no layout: give the panels the 400px they would share.
    screen.getByTestId("a").getBoundingClientRect = () => ({ width: 120 }) as DOMRect;
    screen.getByTestId("b").getBoundingClientRect = () => ({ width: 280 }) as DOMRect;
    const pointer = (type: string, clientX: number) =>
      fireEvent(handle(), new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, clientX }));
    pointer("pointerdown", 100);
    expect(handle().getAttribute("data-state")).toBe("dragging");
    pointer("pointermove", 140);
    expect(onLayoutChange).toHaveBeenLastCalledWith([40, 60]);
    pointer("pointermove", 900);
    expect(onLayoutChange).toHaveBeenLastCalledWith([60, 40]);
    pointer("pointerup", 900);
    expect(handle().getAttribute("data-state")).toBe("idle");
    onLayoutChange.mockClear();
    pointer("pointermove", 100);
    expect(onLayoutChange).not.toHaveBeenCalled();
  });

  it("cannot be moved or tabbed to when the handle is disabled", async () => {
    render(
      <SketchResizable>
        <SketchResizablePanel>a</SketchResizablePanel>
        <SketchResizableHandle disabled />
        <SketchResizablePanel>b</SketchResizablePanel>
      </SketchResizable>,
    );
    const separator = screen.getByRole("separator", { name: "Resize panels" });
    expect(separator.tabIndex).toBe(-1);
    expect(separator.getAttribute("aria-disabled")).toBe("true");
    fireEvent.keyDown(separator, { key: "ArrowRight" });
    expect(separator.getAttribute("aria-valuenow")).toBe("50");
  });

  it("gives each handle the panel before it, and recounts when panels change", async () => {
    const Three = ({ last }: { last: boolean }) => (
      <SketchResizable>
        <SketchResizablePanel defaultSize={20}>a</SketchResizablePanel>
        <SketchResizableHandle aria-label="one" />
        <SketchResizablePanel defaultSize={30}>b</SketchResizablePanel>
        {last && <SketchResizableHandle aria-label="two" />}
        {last && <SketchResizablePanel defaultSize={50}>c</SketchResizablePanel>}
      </SketchResizable>
    );
    const { rerender } = render(<Three last />);
    const now = (name: string) => screen.getByRole("separator", { name }).getAttribute("aria-valuenow");
    expect(now("one")).toBe("20");
    expect(now("two")).toBe("30");
    rerender(<Three last={false} />);
    expect(now("one")).toBe("40");
  });

  it("forwards refs and native props on all three parts", () => {
    const root = createRef<HTMLDivElement>();
    const panel = createRef<HTMLDivElement>();
    const separator = createRef<HTMLDivElement>();
    render(
      <SketchResizable ref={root} id="r" data-testid="root">
        <SketchResizablePanel ref={panel} id="side" className="mine">
          a
        </SketchResizablePanel>
        <SketchResizableHandle ref={separator} data-testid="h" />
        <SketchResizablePanel>b</SketchResizablePanel>
      </SketchResizable>,
    );
    expect(root.current).toBe(screen.getByTestId("root"));
    expect(root.current?.id).toBe("r");
    expect(root.current?.getAttribute("data-orientation")).toBe("horizontal");
    expect(panel.current?.id).toBe("side");
    expect(panel.current?.className).toBe("mine");
    expect(separator.current).toBe(screen.getByTestId("h"));
    expect(separator.current?.getAttribute("aria-controls")).toBe("side");
  });
});
