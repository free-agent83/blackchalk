import { describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchToggleGroup, SketchToggleGroupItem, type SketchToggleGroupProps } from "./SketchToggleGroup";

const Demo = (props: SketchToggleGroupProps) => (
  <SketchToggleGroup aria-label="View" {...props}>
    <SketchToggleGroupItem value="list">List</SketchToggleGroupItem>
    <SketchToggleGroupItem value="board">Board</SketchToggleGroupItem>
    <SketchToggleGroupItem value="gantt" disabled>
      Gantt
    </SketchToggleGroupItem>
    <SketchToggleGroupItem value="map">Map</SketchToggleGroupItem>
  </SketchToggleGroup>
);
const radio = (name: string) => screen.getByRole("radio", { name });
const button = (name: string) => screen.getByRole("button", { name });

describe("SketchToggleGroup", () => {
  it("is a radio group in single mode, and one stays chosen", async () => {
    const onValueChange = vi.fn();
    render(<Demo type="single" defaultValue="list" onValueChange={onValueChange} />);
    expect(screen.getByRole("radiogroup", { name: "View" })).toBeTruthy();
    expect(radio("List").getAttribute("aria-checked")).toBe("true");
    await userEvent.click(radio("Board"));
    expect(onValueChange).toHaveBeenLastCalledWith("board");
    expect(radio("Board").getAttribute("data-state")).toBe("on");
    expect(radio("List").getAttribute("data-state")).toBe("off");
    await userEvent.click(radio("Board"));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(radio("Board").getAttribute("aria-checked")).toBe("true");
  });

  it("can be cleared when deselectable", async () => {
    const onValueChange = vi.fn();
    render(<Demo type="single" deselectable defaultValue="list" onValueChange={onValueChange} />);
    await userEvent.click(radio("List"));
    expect(onValueChange).toHaveBeenLastCalledWith("");
    expect(radio("List").getAttribute("aria-checked")).toBe("false");
  });

  it("takes several in multiple mode", async () => {
    const onValueChange = vi.fn();
    render(<Demo type="multiple" onValueChange={onValueChange} />);
    expect(screen.getByRole("toolbar", { name: "View" })).toBeTruthy();
    await userEvent.click(button("List"));
    await userEvent.click(button("Map"));
    expect(onValueChange).toHaveBeenLastCalledWith(["list", "map"]);
    await userEvent.click(button("List"));
    expect(onValueChange).toHaveBeenLastCalledWith(["map"]);
    expect(button("Map").getAttribute("aria-pressed")).toBe("true");
    expect(button("List").getAttribute("aria-pressed")).toBe("false");
  });

  it("renders from value when controlled", async () => {
    const onValueChange = vi.fn();
    render(<Demo type="single" value="list" onValueChange={onValueChange} />);
    await userEvent.click(radio("Board"));
    expect(onValueChange).toHaveBeenCalledWith("board");
    expect(radio("List").getAttribute("aria-checked")).toBe("true");
    expect(radio("Board").getAttribute("aria-checked")).toBe("false");
  });

  it("is one tab stop; arrows, Home and End move, skipping disabled; Space chooses", async () => {
    const onValueChange = vi.fn();
    render(
      <>
        <Demo type="single" defaultValue="board" onValueChange={onValueChange} />
        <button type="button">after</button>
      </>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(radio("Board"));
    await userEvent.keyboard("{ArrowRight}");
    await vi.waitFor(() => expect(document.activeElement).toBe(radio("Map")));
    await userEvent.keyboard("{ArrowLeft}");
    await vi.waitFor(() => expect(document.activeElement).toBe(radio("Board")));
    await userEvent.keyboard("{Home}");
    await vi.waitFor(() => expect(document.activeElement).toBe(radio("List")));
    await userEvent.keyboard("{End}");
    await vi.waitFor(() => expect(document.activeElement).toBe(radio("Map")));
    await userEvent.keyboard(" ");
    expect(onValueChange).toHaveBeenLastCalledWith("map");
    await userEvent.tab();
    expect(document.activeElement).toBe(button("after"));
  });

  it("disables every item when the group is disabled", async () => {
    const onValueChange = vi.fn();
    render(<Demo type="single" disabled onValueChange={onValueChange} />);
    await userEvent.click(radio("List"));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("radiogroup").hasAttribute("data-disabled")).toBe(true);
  });

  it("forwards refs and native props, and passes size down", () => {
    const group = createRef<HTMLDivElement>();
    const item = createRef<HTMLButtonElement>();
    const onClick = vi.fn();
    render(
      <SketchToggleGroup ref={group} type="single" size="sm" id="g" data-testid="g" aria-label="Size">
        <SketchToggleGroupItem ref={item} value="a" id="a" className="mine" onClick={onClick}>
          A
        </SketchToggleGroupItem>
      </SketchToggleGroup>,
    );
    expect(group.current).toBe(screen.getByTestId("g"));
    expect(group.current?.id).toBe("g");
    expect(group.current?.getAttribute("data-size")).toBe("sm");
    expect(item.current).toBe(radio("A"));
    expect(item.current?.id).toBe("a");
    expect(item.current?.type).toBe("button");
    expect(item.current?.className).toContain("mine");
    expect(item.current?.getAttribute("data-size")).toBe("sm");
    item.current?.click();
    expect(onClick).toHaveBeenCalled();
  });
});
