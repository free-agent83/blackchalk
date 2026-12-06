import { describe, expect, it, vi } from "vitest";
import { createRef, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchCombobox } from "./SketchCombobox";

const fruit = [
  { label: "Apple", value: "apple" },
  { label: "Apricot", value: "apricot" },
  { label: "Banana", value: "banana" },
  { label: "Cherry", value: "cherry", disabled: true },
  { label: "Date", value: "date" },
];

const input = () => screen.getByRole("combobox") as HTMLInputElement;

describe("SketchCombobox", () => {
  it("forwards its ref to the input and passes native props through", () => {
    const ref = createRef<HTMLInputElement>();
    render(<SketchCombobox ref={ref} options={fruit} id="c" aria-label="Fruit" data-testid="x" className="mine" style={{ width: 222 }} />);
    expect(ref.current?.tagName).toBe("INPUT");
    expect(ref.current?.id).toBe("c");
    expect(ref.current?.getAttribute("data-testid")).toBe("x");
    const box = ref.current!.closest(".sketch-field") as HTMLElement;
    expect(box.className).toContain("mine");
    expect(box.style.width).toBe("222px");
  });

  it("opens on typing, filters, and picks with a click", async () => {
    const onValueChange = vi.fn();
    render(<SketchCombobox options={fruit} onValueChange={onValueChange} aria-label="Fruit" />);
    await userEvent.type(input(), "ap");
    expect(input().getAttribute("aria-expanded")).toBe("true");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Apple", "Apricot"]);
    await userEvent.click(screen.getByRole("option", { name: "Apricot" }));
    expect(onValueChange).toHaveBeenCalledWith("apricot");
    expect(input().value).toBe("Apricot");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("moves with aria-activedescendant, skips disabled options and picks with Enter", async () => {
    const onValueChange = vi.fn();
    render(<SketchCombobox options={fruit} onValueChange={onValueChange} aria-label="Fruit" />);
    input().focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("listbox")).toBeTruthy();
    const active = () => document.getElementById(input().getAttribute("aria-activedescendant")!)?.textContent;
    expect(active()).toBe("Apple");
    expect(document.activeElement).toBe(input());
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(active()).toBe("Banana");
    await userEvent.keyboard("{ArrowDown}"); // Cherry is disabled
    expect(active()).toBe("Date");
    await userEvent.keyboard("{ArrowDown}"); // wraps
    expect(active()).toBe("Apple");
    await userEvent.keyboard("{End}");
    expect(active()).toBe("Date");
    await userEvent.keyboard("{Home}");
    expect(active()).toBe("Apple");
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("apple");
  });

  it("closes on Escape, keeping the chosen label", async () => {
    render(<SketchCombobox options={fruit} defaultValue="banana" aria-label="Fruit" />);
    expect(input().value).toBe("Banana");
    await userEvent.type(input(), "{Backspace}x");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(input().value).toBe("Banana");
  });

  it("shows the empty text when nothing matches", async () => {
    render(<SketchCombobox options={fruit} emptyText="Nothing here" aria-label="Fruit" />);
    await userEvent.type(input(), "zzz");
    expect(screen.getByText("Nothing here")).toBeTruthy();
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("is controlled when `value` is defined", async () => {
    const onValueChange = vi.fn();
    function Demo() {
      const [v, setV] = useState("apple");
      return <SketchCombobox options={fruit} value={v} onValueChange={(n) => (onValueChange(n), setV(n))} aria-label="Fruit" />;
    }
    render(<Demo />);
    expect(input().value).toBe("Apple");
    await userEvent.click(input());
    await userEvent.click(screen.getByRole("option", { name: "Date" }));
    expect(input().value).toBe("Date");
    expect(onValueChange).toHaveBeenCalledWith("date");
  });

  it("does not move when controlled and the parent ignores the change", async () => {
    render(<SketchCombobox options={fruit} value="apple" onValueChange={() => {}} aria-label="Fruit" />);
    await userEvent.click(input());
    await userEvent.click(screen.getByRole("option", { name: "Date" }));
    expect(input().value).toBe("Apple");
  });

  it("submits `name` with a form", async () => {
    let data: FormData | null = null;
    render(
      <form onSubmit={(e) => (e.preventDefault(), (data = new FormData(e.currentTarget)))}>
        <SketchCombobox options={fruit} name="fruit" defaultValue="date" aria-label="Fruit" />
        <button type="submit">Send</button>
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(data!.get("fruit")).toBe("date");
  });

  it("marks invalid, disabled and size", () => {
    render(<SketchCombobox options={fruit} invalid disabled size="sm" aria-label="Fruit" />);
    expect(input().getAttribute("aria-invalid")).toBe("true");
    expect(input().hasAttribute("data-invalid")).toBe(true);
    expect(input().disabled).toBe(true);
    expect(input().getAttribute("data-size")).toBe("sm");
  });

  describe("multiple", () => {
    it("adds chips, keeps the list open and toggles off a chosen option", async () => {
      const onValueChange = vi.fn();
      render(<SketchCombobox multiple options={fruit} onValueChange={onValueChange} aria-label="Fruit" />);
      await userEvent.click(input());
      await userEvent.click(screen.getByRole("option", { name: "Apple" }));
      await userEvent.click(screen.getByRole("option", { name: "Banana" }));
      expect(onValueChange).toHaveBeenLastCalledWith(["apple", "banana"]);
      expect(screen.getByRole("button", { name: "Remove Apple", hidden: true })).toBeTruthy();
      expect(screen.getByRole("button", { name: "Remove Banana", hidden: true })).toBeTruthy();
      expect(screen.getByRole("listbox").getAttribute("aria-multiselectable")).toBe("true");
      expect(screen.getByRole("option", { name: "Apple" }).getAttribute("aria-selected")).toBe("true");
      await userEvent.click(screen.getByRole("option", { name: "Apple" }));
      expect(onValueChange).toHaveBeenLastCalledWith(["banana"]);
    });

    it("removes the last chip on Backspace in an empty input, and a chip with its button", async () => {
      const onValueChange = vi.fn();
      render(<SketchCombobox multiple options={fruit} defaultValue={["apple", "banana", "date"]} onValueChange={onValueChange} aria-label="Fruit" />);
      input().focus();
      await userEvent.keyboard("{Backspace}");
      expect(onValueChange).toHaveBeenLastCalledWith(["apple", "banana"]);
      await userEvent.click(screen.getByRole("button", { name: "Remove Apple", hidden: true }));
      expect(onValueChange).toHaveBeenLastCalledWith(["banana"]);
    });

    it("does not remove a chip on Backspace while there is text to delete", async () => {
      const onValueChange = vi.fn();
      render(<SketchCombobox multiple options={fruit} defaultValue={["apple"]} onValueChange={onValueChange} aria-label="Fruit" />);
      await userEvent.type(input(), "b{Backspace}");
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("submits one value per chip under `name`", async () => {
      let data: FormData | null = null;
      render(
        <form onSubmit={(e) => (e.preventDefault(), (data = new FormData(e.currentTarget)))}>
          <SketchCombobox multiple options={fruit} name="fruit" defaultValue={["apple", "date"]} aria-label="Fruit" />
          <button type="submit">Send</button>
        </form>,
      );
      await userEvent.click(screen.getByRole("button", { name: "Send" }));
      expect(data!.getAll("fruit")).toEqual(["apple", "date"]);
    });

    it("is controlled when `value` is an array", async () => {
      render(<SketchCombobox multiple options={fruit} value={["apple"]} onValueChange={() => {}} aria-label="Fruit" />);
      await userEvent.click(input());
      await userEvent.click(screen.getByRole("option", { name: "Date" }));
      expect(screen.queryByRole("button", { name: "Remove Date", hidden: true })).toBeNull();
    });
  });
});
