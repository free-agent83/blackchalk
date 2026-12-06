import { describe, expect, it, vi } from "vitest";
import { createRef, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchCheckbox } from "./SketchCheckbox";

describe("SketchCheckbox", () => {
  it("forwards its ref to the native checkbox input", () => {
    const ref = createRef<HTMLInputElement>();
    render(<SketchCheckbox ref={ref} label="Agree" />);
    expect(ref.current?.tagName).toBe("INPUT");
    expect(ref.current?.type).toBe("checkbox");
    expect(screen.getByRole("checkbox", { name: "Agree" })).toBe(ref.current);
  });

  it("passes native props through", () => {
    const onBlur = vi.fn();
    render(<SketchCheckbox label="A" id="a" name="terms" value="yes" required data-testid="c" onBlur={onBlur} />);
    const c = screen.getByTestId("c") as HTMLInputElement;
    expect(c.id).toBe("a");
    expect(c.name).toBe("terms");
    expect(c.value).toBe("yes");
    expect(c.required).toBe(true);
  });

  it("is uncontrolled with defaultChecked and toggles with Space and Enter", async () => {
    const onCheckedChange = vi.fn();
    render(<SketchCheckbox label="A" defaultChecked onCheckedChange={onCheckedChange} />);
    const c = screen.getByRole("checkbox") as HTMLInputElement;
    expect(c.checked).toBe(true);
    c.focus();
    await userEvent.keyboard(" ");
    expect(c.checked).toBe(false);
    await userEvent.keyboard("{Enter}");
    expect(c.checked).toBe(true);
    expect(onCheckedChange.mock.calls.map((a) => a[0])).toEqual([false, true]);
    expect(c.dataset.state).toBe("checked");
  });

  it("renders from the prop when controlled", async () => {
    const Demo = () => {
      const [v, setV] = useState(false);
      return <SketchCheckbox label="A" checked={v} onCheckedChange={setV} />;
    };
    render(<Demo />);
    const c = screen.getByRole("checkbox") as HTMLInputElement;
    await userEvent.click(c);
    expect(c.checked).toBe(true);
  });

  it("stays put when controlled and the parent does not update", async () => {
    render(<SketchCheckbox label="A" checked={false} onCheckedChange={() => {}} />);
    const c = screen.getByRole("checkbox") as HTMLInputElement;
    await userEvent.click(c);
    expect(c.checked).toBe(false);
  });

  it("does not toggle when disabled", async () => {
    const onCheckedChange = vi.fn();
    render(<SketchCheckbox label="A" disabled onCheckedChange={onCheckedChange} />);
    await userEvent.click(screen.getByRole("checkbox"));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it("still calls the deprecated onChange(checked) alias and warns once", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const onChange = vi.fn();
    const { rerender } = render(<SketchCheckbox label="A" onChange={onChange} />);
    await userEvent.click(screen.getByRole("checkbox"));
    expect(onChange).toHaveBeenCalledWith(true);
    rerender(<SketchCheckbox label="A" onChange={onChange} />);
    expect(warn.mock.calls.filter((c) => String(c[0]).includes("SketchCheckbox"))).toHaveLength(1);
    warn.mockRestore();
  });

  it("submits with a form", () => {
    render(
      <form data-testid="f">
        <SketchCheckbox label="A" name="terms" defaultChecked />
      </form>,
    );
    expect(new FormData(screen.getByTestId("f") as HTMLFormElement).get("terms")).toBe("on");
  });

  it("shows invalid and size state", () => {
    render(<SketchCheckbox label="A" invalid size="lg" />);
    const c = screen.getByRole("checkbox");
    expect(c.getAttribute("aria-invalid")).toBe("true");
    expect(c.hasAttribute("data-invalid")).toBe(true);
    expect(c.dataset.size).toBe("lg");
  });
});

describe("SketchCheckbox indeterminate", () => {
  it("is mixed until its owner says otherwise", async () => {
    const onCheckedChange = vi.fn();
    const { rerender } = render(<SketchCheckbox label="All" checked={false} indeterminate onCheckedChange={onCheckedChange} />);
    const box = screen.getByRole("checkbox", { name: "All" }) as HTMLInputElement;
    expect(box.indeterminate).toBe(true);
    expect(box.getAttribute("data-state")).toBe("indeterminate");
    await userEvent.click(box);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(box.indeterminate).toBe(true);
    rerender(<SketchCheckbox label="All" checked />);
    expect([box.checked, box.indeterminate]).toEqual([true, false]);
  });
});
