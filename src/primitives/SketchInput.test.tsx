import { describe, expect, it, vi } from "vitest";
import { createRef, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchInput } from "./SketchInput";

describe("SketchInput", () => {
  it("forwards its ref to the native input", () => {
    const ref = createRef<HTMLInputElement>();
    render(<SketchInput ref={ref} aria-label="Name" />);
    expect(ref.current?.tagName).toBe("INPUT");
  });

  it("passes native props through; className and style go on the drawn box", () => {
    render(
      <SketchInput
        aria-label="Email"
        id="e"
        name="email"
        type="email"
        required
        autoComplete="email"
        data-testid="in"
        className="mine"
        style={{ width: 123 }}
      />,
    );
    const input = screen.getByTestId("in") as HTMLInputElement;
    expect(input.id).toBe("e");
    expect(input.name).toBe("email");
    expect(input.type).toBe("email");
    expect(input.required).toBe(true);
    expect(input.autocomplete).toBe("email");
    const box = input.parentElement!;
    expect(box.className).toContain("mine");
    expect(box.style.width).toBe("123px");
  });

  it("is uncontrolled with defaultValue and reports value changes", async () => {
    const onChange = vi.fn();
    const onValueChange = vi.fn();
    render(<SketchInput aria-label="Name" defaultValue="Ad" onChange={onChange} onValueChange={onValueChange} />);
    const input = screen.getByLabelText("Name") as HTMLInputElement;
    await userEvent.type(input, "a");
    expect(input.value).toBe("Ada");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].target).toBe(input);
    expect(onValueChange).toHaveBeenLastCalledWith("Ada");
  });

  it("renders from the prop when controlled", async () => {
    const Demo = () => {
      const [v, setV] = useState("a");
      return <SketchInput aria-label="C" value={v} onValueChange={(x) => setV(x.toUpperCase())} />;
    };
    render(<Demo />);
    const input = screen.getByLabelText("C") as HTMLInputElement;
    await userEvent.type(input, "b");
    expect(input.value).toBe("AB");
  });

  it("holds a controlled value that never changes", async () => {
    render(<SketchInput aria-label="Fixed" value="fixed" onChange={() => {}} />);
    const input = screen.getByLabelText("Fixed") as HTMLInputElement;
    await userEvent.type(input, "x");
    expect(input.value).toBe("fixed");
  });

  it("works with what react-hook-form's register() passes (ref, name, onChange(event), onBlur)", async () => {
    // Simulates register(): the form library reads the value off the event and the element.
    const store: Record<string, string> = {};
    let el: HTMLInputElement | null = null;
    const touched = vi.fn();
    const registered = {
      name: "email",
      ref: (node: HTMLInputElement | null) => {
        el = node;
      },
      onChange: async (e: { target: { name: string; value: string } }) => {
        store[e.target.name] = e.target.value;
      },
      onBlur: async () => touched(),
    };
    render(<SketchInput aria-label="Email" {...registered} />);
    expect(el).toBeInstanceOf(HTMLInputElement);
    await userEvent.type(screen.getByLabelText("Email"), "a@b");
    expect(store.email).toBe("a@b");
    await userEvent.tab();
    expect(touched).toHaveBeenCalled();
  });

  it("keeps the deprecated inputProps working", async () => {
    const onKeyDown = vi.fn();
    render(<SketchInput aria-label="Old" inputProps={{ role: "combobox", onKeyDown }} />);
    const input = screen.getByRole("combobox");
    await userEvent.type(input, "a");
    expect(onKeyDown).toHaveBeenCalled();
  });

  it("shows size and invalid state", () => {
    render(<SketchInput aria-label="Bad" size="lg" invalid disabled />);
    const input = screen.getByLabelText("Bad");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.hasAttribute("data-invalid")).toBe(true);
    expect(input.dataset.size).toBe("lg");
    expect(input.hasAttribute("data-disabled")).toBe(true);
    expect(input.parentElement!.hasAttribute("data-invalid")).toBe(true);
  });

  it("has no aria-invalid when valid", () => {
    render(<SketchInput aria-label="Ok" />);
    expect(screen.getByLabelText("Ok").hasAttribute("aria-invalid")).toBe(false);
  });
});
