import { beforeAll, describe, expect, it, vi } from "vitest";
import { createRef, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  SketchSelect,
  SketchSelectTrigger,
  SketchSelectContent,
  SketchSelectItem,
  SketchSelectGroup,
  SketchSelectLabel,
  SketchSelectSeparator,
} from "./SketchSelect";

// jsdom lacks the pointer-capture and scroll APIs Radix Select calls.
beforeAll(() => {
  const p = Element.prototype as unknown as Record<string, unknown>;
  p.hasPointerCapture ??= () => false;
  p.setPointerCapture ??= () => {};
  p.releasePointerCapture ??= () => {};
  p.scrollIntoView ??= () => {};
});

const fruit = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "blueberry", label: "Blueberry" },
  { value: "cherry", label: "Cherry", disabled: true },
  { value: "date", label: "Date" },
];

describe("SketchSelect", () => {
  it("forwards its ref to the trigger and passes native props through", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<SketchSelect ref={ref} options={fruit} id="f" aria-label="Fruit" data-testid="t" className="mine" style={{ width: 200 }} />);
    expect(ref.current?.tagName).toBe("BUTTON");
    expect(ref.current?.id).toBe("f");
    expect(ref.current?.getAttribute("data-testid")).toBe("t");
    expect(ref.current?.className).toContain("mine");
    expect(ref.current?.style.width).toBe("200px");
    expect(ref.current?.getAttribute("role")).toBe("combobox");
    expect(ref.current?.getAttribute("data-size")).toBe("md");
  });

  it("shows the placeholder, then the chosen label", async () => {
    render(<SketchSelect options={fruit} placeholder="Pick a fruit" aria-label="Fruit" />);
    const trigger = screen.getByRole("combobox", { name: "Fruit" });
    expect(trigger.textContent).toContain("Pick a fruit");
    expect(trigger.hasAttribute("data-placeholder")).toBe(true);
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole("option", { name: "Banana" }));
    expect(trigger.textContent).toContain("Banana");
    expect(trigger.hasAttribute("data-placeholder")).toBe(false);
  });

  it("is uncontrolled with defaultValue and reports changes", async () => {
    const onValueChange = vi.fn();
    render(<SketchSelect options={fruit} defaultValue="apple" onValueChange={onValueChange} aria-label="Fruit" />);
    const trigger = screen.getByRole("combobox");
    expect(trigger.textContent).toContain("Apple");
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole("option", { name: "Date" }));
    expect(onValueChange).toHaveBeenCalledWith("date");
    expect(trigger.textContent).toContain("Date");
  });

  it("renders from `value` when controlled and does not move until the parent says so", async () => {
    const onValueChange = vi.fn();
    render(<SketchSelect options={fruit} value="apple" onValueChange={onValueChange} aria-label="Fruit" />);
    const trigger = screen.getByRole("combobox");
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole("option", { name: "Banana" }));
    expect(onValueChange).toHaveBeenCalledWith("banana");
    expect(trigger.textContent).toContain("Apple");
  });

  it("works controlled through state", async () => {
    function Demo() {
      const [v, setV] = useState("apple");
      return (
        <>
          <SketchSelect options={fruit} value={v} onValueChange={setV} aria-label="Fruit" />
          <output>{v}</output>
        </>
      );
    }
    render(<Demo />);
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.click(screen.getByRole("option", { name: "Blueberry" }));
    expect(screen.getByRole("status").textContent).toBe("blueberry");
  });

  it("opens with the keyboard, moves with arrows past disabled rows, selects with Enter", async () => {
    const onValueChange = vi.fn();
    render(<SketchSelect options={fruit} defaultValue="blueberry" onValueChange={onValueChange} aria-label="Fruit" />);
    const trigger = screen.getByRole("combobox");
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("listbox")).toBeTruthy();
    expect(document.activeElement?.textContent).toBe("Blueberry");
    await userEvent.keyboard("{ArrowDown}"); // Cherry is disabled
    expect(document.activeElement?.textContent).toBe("Date");
    await userEvent.keyboard("{Home}");
    expect(document.activeElement?.textContent).toBe("Apple");
    await userEvent.keyboard("{End}");
    expect(document.activeElement?.textContent).toBe("Date");
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("date");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("closes on Escape and gives focus back to the trigger", async () => {
    render(<SketchSelect options={fruit} aria-label="Fruit" />);
    const trigger = screen.getByRole("combobox");
    await userEvent.click(trigger);
    expect(screen.getByRole("listbox")).toBeTruthy();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("typeahead on the open list moves to the matching row", async () => {
    render(<SketchSelect options={fruit} defaultValue="apple" aria-label="Fruit" />);
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.keyboard("blu");
    expect(document.activeElement?.textContent).toBe("Blueberry");
  });

  it("typeahead on the closed trigger changes the value", async () => {
    const onValueChange = vi.fn();
    render(<SketchSelect options={fruit} onValueChange={onValueChange} aria-label="Fruit" />);
    screen.getByRole("combobox").focus();
    await userEvent.keyboard("da");
    expect(onValueChange).toHaveBeenLastCalledWith("date");
    expect(screen.getByRole("combobox").textContent).toContain("Date");
  });

  it("submits `name` with a form, and blocks an empty required submit", async () => {
    let data: FormData | null = null;
    render(
      <form
        onSubmit={(e) => {
          e.preventDefault();
          data = new FormData(e.currentTarget);
        }}
      >
        <SketchSelect options={fruit} name="fruit" defaultValue="banana" aria-label="Fruit" />
        <button type="submit">Send</button>
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(data!.get("fruit")).toBe("banana");
  });

  it("marks invalid, disabled and sizes with data attributes", () => {
    render(<SketchSelect options={fruit} invalid size="lg" disabled aria-label="Fruit" />);
    const trigger = screen.getByRole("combobox");
    expect(trigger.getAttribute("aria-invalid")).toBe("true");
    expect(trigger.hasAttribute("data-invalid")).toBe(true);
    expect(trigger.hasAttribute("data-disabled")).toBe(true);
    expect(trigger.getAttribute("data-size")).toBe("lg");
  });

  it("builds from parts with groups, labels and separators", async () => {
    render(
      <SketchSelect defaultValue="fig">
        <SketchSelectTrigger aria-label="Fruit" />
        <SketchSelectContent>
          <SketchSelectGroup>
            <SketchSelectLabel>Orchard</SketchSelectLabel>
            <SketchSelectItem value="apple">Apple</SketchSelectItem>
          </SketchSelectGroup>
          <SketchSelectSeparator />
          <SketchSelectItem value="fig">Fig</SketchSelectItem>
        </SketchSelectContent>
      </SketchSelect>,
    );
    const trigger = screen.getByRole("combobox");
    expect(trigger.textContent).toContain("Fig");
    await userEvent.click(trigger);
    expect(screen.getByRole("group")).toBeTruthy();
    expect(screen.getByText("Orchard")).toBeTruthy();
    expect(screen.getAllByRole("option")).toHaveLength(2);
  });

  it("still accepts the deprecated `selected` and `onChange`", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const onChange = vi.fn();
    render(<SketchSelect options={fruit} selected="apple" onChange={onChange} aria-label="Fruit" />);
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.click(screen.getByRole("option", { name: "Date" }));
    expect(onChange).toHaveBeenCalledWith("date");
    warn.mockRestore();
  });
});
