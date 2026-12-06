import { describe, expect, it, vi } from "vitest";
import { createRef, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchNumberInput } from "./SketchNumberInput";
import { SketchFormField } from "../composed/SketchFormField";

const spin = () => screen.getByRole("spinbutton") as HTMLInputElement;

describe("SketchNumberInput", () => {
  it("forwards its ref to the input and passes native props", () => {
    const ref = createRef<HTMLInputElement>();
    render(<SketchNumberInput ref={ref} aria-label="Seats" id="s" data-testid="n" placeholder="0" className="mine" />);
    expect(ref.current).toBe(screen.getByTestId("n"));
    expect(ref.current?.id).toBe("s");
    expect(ref.current?.inputMode).toBe("decimal");
    expect(ref.current?.placeholder).toBe("0");
    expect(ref.current?.closest(".sketch-field")?.className).toContain("mine");
  });

  it("steps with arrows and pages, and goes to the ends with Home and End", async () => {
    const onValueChange = vi.fn();
    render(<SketchNumberInput aria-label="Seats" defaultValue={5} min={0} max={100} onValueChange={onValueChange} />);
    await userEvent.click(spin());
    await userEvent.keyboard("{ArrowUp}");
    expect(spin().value).toBe("6");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(spin().value).toBe("4");
    await userEvent.keyboard("{PageUp}");
    expect(spin().value).toBe("14");
    await userEvent.keyboard("{PageDown}{PageDown}");
    expect(spin().value).toBe("0");
    await userEvent.keyboard("{End}");
    expect(spin().value).toBe("100");
    expect(spin().getAttribute("aria-valuenow")).toBe("100");
    await userEvent.keyboard("{Home}");
    expect(onValueChange).toHaveBeenLastCalledWith(0);
    expect(spin().getAttribute("aria-valuemin")).toBe("0");
    expect(spin().getAttribute("aria-valuemax")).toBe("100");
  });

  it("ignores letters while typing", async () => {
    const user = userEvent.setup();
    render(<SketchNumberInput aria-label="Seats" />);
    await user.type(spin(), "1a2b");
    expect(spin().value).toBe("12");
  });

  it("keeps decimal steps exact", async () => {
    render(<SketchNumberInput aria-label="Rate" defaultValue={0.2} step={0.1} />);
    await userEvent.click(spin());
    await userEvent.keyboard("{ArrowUp}");
    expect(spin().value).toBe("0.3");
  });

  it("steps from the buttons, which stay out of the tab order and stop at the ends", async () => {
    render(<SketchNumberInput aria-label="Seats" defaultValue={1} min={1} max={2} />);
    const down = screen.getByRole("button", { name: "Decrease" }) as HTMLButtonElement;
    const up = screen.getByRole("button", { name: "Increase" }) as HTMLButtonElement;
    expect(down.tabIndex).toBe(-1);
    expect(down.disabled).toBe(true);
    await userEvent.click(up);
    expect(spin().value).toBe("2");
    expect(up.disabled).toBe(true);
    await userEvent.tab();
    await userEvent.tab();
    expect(document.activeElement).toBe(document.body);
  });

  it("starts an empty field at the bottom of the range", async () => {
    render(<SketchNumberInput aria-label="Seats" min={3} />);
    expect(spin().hasAttribute("aria-valuenow")).toBe(false);
    await userEvent.click(screen.getByRole("button", { name: "Increase" }));
    expect(spin().value).toBe("3");
  });

  it("reports typed numbers, null when cleared, and clamps on blur", async () => {
    const onValueChange = vi.fn();
    render(<SketchNumberInput aria-label="Seats" min={10} max={50} onValueChange={onValueChange} />);
    await userEvent.type(spin(), "7");
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.tab();
    expect(spin().value).toBe("10");
    await userEvent.clear(spin());
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    await userEvent.type(spin(), "25");
    expect(onValueChange).toHaveBeenLastCalledWith(25);
  });

  it("reads a comma as the decimal mark and drops text that is not a number", async () => {
    render(<SketchNumberInput aria-label="Rate" name="rate" defaultValue={1} />);
    await userEvent.clear(spin());
    await userEvent.type(spin(), "2,5");
    await userEvent.tab();
    expect(spin().value).toBe("2.5");
    await userEvent.type(spin(), "abc");
    await userEvent.tab();
    expect(spin().value).toBe("2.5");
  });

  it("renders from the prop when controlled", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<SketchNumberInput aria-label="Seats" value={4} onValueChange={onValueChange} />);
    await userEvent.click(spin());
    await userEvent.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith(5);
    expect(spin().value).toBe("4");
    rerender(<SketchNumberInput aria-label="Seats" value={9} onValueChange={onValueChange} />);
    expect(spin().value).toBe("9");
    const Demo = () => {
      const [v, setV] = useState<number | null>(1);
      return <SketchNumberInput aria-label="Live" value={v} onValueChange={setV} />;
    };
    render(<Demo />);
    await userEvent.click(screen.getByRole("spinbutton", { name: "Live" }));
    await userEvent.keyboard("{ArrowUp}");
    expect((screen.getByRole("spinbutton", { name: "Live" }) as HTMLInputElement).value).toBe("2");
  });

  it("submits the number under name and returns to its default on reset", async () => {
    const onSubmit = vi.fn();
    render(
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(Object.fromEntries(new FormData(e.currentTarget)));
        }}
      >
        <SketchNumberInput aria-label="Seats" name="seats" defaultValue={3} />
        <button type="submit">Save</button>
        <button type="reset">Reset</button>
      </form>,
    );
    await userEvent.click(spin());
    await userEvent.keyboard("{ArrowUp}");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit).toHaveBeenLastCalledWith({ seats: "4" });
    await userEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(spin().value).toBe("3");
  });

  it("does nothing when read-only or disabled", async () => {
    const { rerender } = render(<SketchNumberInput aria-label="Seats" defaultValue={3} readOnly />);
    await userEvent.click(spin());
    await userEvent.keyboard("{ArrowUp}");
    expect(spin().value).toBe("3");
    rerender(<SketchNumberInput aria-label="Seats" defaultValue={3} disabled />);
    expect(spin().disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Increase" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("takes invalid and its description from SketchFormField", () => {
    render(
      <SketchFormField label="Seats" error="Too many">
        <SketchNumberInput />
      </SketchFormField>,
    );
    const input = screen.getByRole("spinbutton", { name: "Seats" });
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.hasAttribute("data-invalid")).toBe(true);
    expect(input.hasAttribute("aria-describedby")).toBe(true);
  });
});
