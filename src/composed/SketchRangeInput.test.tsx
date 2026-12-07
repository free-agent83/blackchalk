import { describe, expect, it, vi } from "vitest";
import { createRef, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchRangeInput } from "./SketchRangeInput";

const min = () => screen.getByRole("textbox", { name: "Minimum" }) as HTMLInputElement;
const max = () => screen.getByRole("textbox", { name: "Maximum" }) as HTMLInputElement;

describe("SketchRangeInput", () => {
  it("forwards refs to the two inputs and native props to the group", () => {
    const ref = createRef<HTMLInputElement>();
    const maxRef = createRef<HTMLInputElement>();
    render(<SketchRangeInput ref={ref} maxRef={maxRef} id="r" aria-label="Price" data-testid="g" style={{ width: 300 }} />);
    expect(ref.current).toBe(min());
    expect(maxRef.current).toBe(max());
    const group = screen.getByRole("group", { name: "Price" });
    expect(group.id).toBe("r");
    expect(group.getAttribute("data-testid")).toBe("g");
    expect(group.style.width).toBe("300px");
  });

  it("is uncontrolled with defaultValue and reports the pair on every edit", async () => {
    const onValueChange = vi.fn();
    render(<SketchRangeInput defaultValue={["10", "20"]} onValueChange={onValueChange} />);
    expect(min().value).toBe("10");
    await userEvent.type(max(), "5");
    expect(max().value).toBe("205");
    expect(onValueChange).toHaveBeenLastCalledWith(["10", "205"]);
    await userEvent.clear(min());
    expect(onValueChange).toHaveBeenLastCalledWith(["", "205"]);
  });

  it("renders from `value` when controlled", async () => {
    const onValueChange = vi.fn();
    render(<SketchRangeInput value={["1", "9"]} onValueChange={onValueChange} />);
    await userEvent.type(min(), "2");
    expect(onValueChange).toHaveBeenCalledWith(["12", "9"]);
    expect(min().value).toBe("1");
  });

  it("works controlled through state", async () => {
    function Demo() {
      const [v, setV] = useState<[string, string]>(["", ""]);
      return <SketchRangeInput value={v} onValueChange={setV} />;
    }
    render(<Demo />);
    await userEvent.type(min(), "3");
    await userEvent.type(max(), "7");
    expect([min().value, max().value]).toEqual(["3", "7"]);
  });

  it("submits `minName` and `maxName` with a form", async () => {
    let data: FormData | null = null;
    render(
      <form onSubmit={(e) => (e.preventDefault(), (data = new FormData(e.currentTarget)))}>
        <SketchRangeInput minName="from" maxName="to" defaultValue={["5", "50"]} />
        <button type="submit">Send</button>
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect([data!.get("from"), data!.get("to")]).toEqual(["5", "50"]);
  });

  it("applies disabled, required, invalid, size and unit to both fields", () => {
    render(<SketchRangeInput disabled required invalid size="sm" unit="kg" />);
    for (const input of [min(), max()]) {
      expect(input.disabled).toBe(true);
      expect(input.required).toBe(true);
      expect(input.getAttribute("aria-invalid")).toBe("true");
      expect(input.getAttribute("data-size")).toBe("sm");
    }
    expect(screen.getAllByText("kg")).toHaveLength(2);
  });

  it("passes inputProps to both inputs and the own props to one", () => {
    render(<SketchRangeInput inputProps={{ inputMode: "decimal" }} minInputProps={{ placeholder: "From" }} />);
    expect(min().inputMode).toBe("decimal");
    expect(max().inputMode).toBe("decimal");
    expect(min().placeholder).toBe("From");
    expect(max().placeholder).toBe("Max");
  });

  it("still takes the deprecated min/max with onMinChange/onMaxChange", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const onMinChange = vi.fn();
    render(<SketchRangeInput min="4" max="8" onMinChange={onMinChange} />);
    expect(min().value).toBe("4");
    await userEvent.type(min(), "2");
    expect(onMinChange).toHaveBeenCalledWith("42");
    warn.mockRestore();
  });

  it("puts a backwards pair in order when focus leaves it, not while moving between the fields", async () => {
    const onValueChange = vi.fn();
    render(<SketchRangeInput defaultValue={["5", "1"]} onValueChange={onValueChange} />);
    await userEvent.click(min());
    await userEvent.tab();
    expect([min().value, max().value]).toEqual(["5", "1"]);
    await userEvent.tab();
    expect([min().value, max().value]).toEqual(["1", "5"]);
    expect(onValueChange).toHaveBeenLastCalledWith(["1", "5"]);
  });
});
