import { describe, expect, it, vi } from "vitest";
import { createRef, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchIconRadio, SketchIconRadioGroup } from "./SketchIconRadio";

const layouts = [
  { label: "Grid", value: "grid" },
  { label: "List", value: "list" },
  { label: "Cards", value: "cards", disabled: true },
  { label: "Board", value: "board" },
];

const radio = (name: string) => screen.getByRole("radio", { name }) as HTMLInputElement;

describe("SketchIconRadioGroup", () => {
  it("forwards its ref to the first input and native props to the radiogroup", () => {
    const ref = createRef<HTMLInputElement>();
    render(<SketchIconRadioGroup ref={ref} options={layouts} aria-label="Layout" id="g" data-testid="grp" />);
    expect(ref.current).toBe(radio("Grid"));
    const group = screen.getByRole("radiogroup", { name: "Layout" });
    expect(group.id).toBe("g");
    expect(group.getAttribute("data-testid")).toBe("grp");
    expect(radio("Grid").type).toBe("radio");
  });

  it("is uncontrolled with defaultValue and reports changes", async () => {
    const onValueChange = vi.fn();
    render(<SketchIconRadioGroup options={layouts} defaultValue="grid" onValueChange={onValueChange} aria-label="Layout" />);
    expect(radio("Grid").checked).toBe(true);
    await userEvent.click(radio("List"));
    expect(radio("List").checked).toBe(true);
    expect(radio("Grid").checked).toBe(false);
    expect(onValueChange).toHaveBeenCalledWith("list");
  });

  it("renders from `value` when controlled", async () => {
    const onValueChange = vi.fn();
    render(<SketchIconRadioGroup options={layouts} value="grid" onValueChange={onValueChange} aria-label="Layout" />);
    await userEvent.click(radio("List"));
    expect(onValueChange).toHaveBeenCalledWith("list");
    expect(radio("Grid").checked).toBe(true);
  });

  it("works controlled through state", async () => {
    function Demo() {
      const [v, setV] = useState("grid");
      return <SketchIconRadioGroup options={layouts} value={v} onValueChange={setV} aria-label="Layout" />;
    }
    render(<Demo />);
    await userEvent.click(radio("Board"));
    expect(radio("Board").checked).toBe(true);
  });

  it("is one tab stop and the arrow keys move the choice and the focus, skipping disabled tiles", async () => {
    const onValueChange = vi.fn();
    render(
      <>
        <button>before</button>
        <SketchIconRadioGroup options={layouts} defaultValue="list" onValueChange={onValueChange} aria-label="Layout" />
        <button>after</button>
      </>,
    );
    await userEvent.tab(); // before
    await userEvent.tab(); // the checked tile
    expect(document.activeElement).toBe(radio("List"));
    await userEvent.keyboard("{ArrowRight}"); // Cards is disabled
    expect(document.activeElement).toBe(radio("Board"));
    expect(onValueChange).toHaveBeenLastCalledWith("board");
    await userEvent.keyboard("{ArrowRight}"); // wraps
    expect(document.activeElement).toBe(radio("Grid"));
    await userEvent.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(radio("Board"));
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "after" }));
  });

  it("submits `name` with a form", async () => {
    let data: FormData | null = null;
    render(
      <form onSubmit={(e) => (e.preventDefault(), (data = new FormData(e.currentTarget)))}>
        <SketchIconRadioGroup name="layout" options={layouts} defaultValue="list" />
        <button type="submit">Send</button>
      </form>,
    );
    await userEvent.click(radio("Board"));
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(data!.get("layout")).toBe("board");
  });

  it("marks invalid, disabled and size on the group and the tiles", () => {
    render(<SketchIconRadioGroup options={layouts} invalid disabled size="sm" aria-label="Layout" />);
    const group = screen.getByRole("radiogroup");
    expect(group.getAttribute("aria-invalid")).toBe("true");
    expect(group.hasAttribute("data-disabled")).toBe(true);
    expect(radio("Grid").disabled).toBe(true);
    expect(radio("Grid").closest("label")!.getAttribute("data-size")).toBe("sm");
  });

  it("still calls the deprecated onChange", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const onChange = vi.fn();
    render(<SketchIconRadioGroup options={layouts} onChange={onChange} aria-label="Layout" />);
    await userEvent.click(radio("List"));
    expect(onChange).toHaveBeenCalledWith("list");
    warn.mockRestore();
  });
});

describe("SketchIconRadio", () => {
  it("forwards its ref to the input; className and style go on the tile", () => {
    const ref = createRef<HTMLInputElement>();
    render(<SketchIconRadio ref={ref} label="Starred" value="a" className="mine" style={{ width: 120 }} data-testid="x" />);
    expect(ref.current).toBe(radio("Starred"));
    expect(ref.current!.getAttribute("data-testid")).toBe("x");
    const tile = ref.current!.closest("label")!;
    expect(tile.className).toContain("mine");
    expect(tile.style.width).toBe("120px");
  });

  it("checks itself standalone and reports it", async () => {
    const onCheckedChange = vi.fn();
    render(<SketchIconRadio label="Starred" value="a" onCheckedChange={onCheckedChange} />);
    await userEvent.click(radio("Starred"));
    expect(radio("Starred").checked).toBe(true);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("renders from `checked` when controlled", async () => {
    render(<SketchIconRadio label="Starred" value="a" checked={false} onCheckedChange={() => {}} />);
    await userEvent.click(radio("Starred"));
    expect(radio("Starred").checked).toBe(false);
  });

  it("selects with Space", async () => {
    render(<SketchIconRadio label="Starred" value="a" defaultChecked={false} />);
    radio("Starred").focus();
    await userEvent.keyboard(" ");
    expect(radio("Starred").checked).toBe(true);
  });
});
