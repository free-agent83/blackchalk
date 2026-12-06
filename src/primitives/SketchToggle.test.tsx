import { describe, expect, it, vi } from "vitest";
import { createRef, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchToggle } from "./SketchToggle";

describe("SketchToggle", () => {
  it("forwards its ref to the native input, which is a switch", () => {
    const ref = createRef<HTMLInputElement>();
    render(<SketchToggle ref={ref} label="Dark mode" />);
    expect(ref.current?.tagName).toBe("INPUT");
    expect(screen.getByRole("switch", { name: "Dark mode" })).toBe(ref.current);
  });

  it("passes native props through", () => {
    render(<SketchToggle aria-label="T" id="t" name="notify" required data-testid="sw" />);
    const s = screen.getByTestId("sw") as HTMLInputElement;
    expect(s.id).toBe("t");
    expect(s.name).toBe("notify");
    expect(s.required).toBe(true);
  });

  it("is uncontrolled with defaultChecked and toggles with Space and click", async () => {
    const onCheckedChange = vi.fn();
    render(<SketchToggle label="On" defaultChecked onCheckedChange={onCheckedChange} />);
    const s = screen.getByRole("switch") as HTMLInputElement;
    expect(s.checked).toBe(true);
    expect(s.dataset.state).toBe("on");
    s.focus();
    await userEvent.keyboard(" ");
    expect(s.checked).toBe(false);
    expect(s.dataset.state).toBe("off");
    await userEvent.click(screen.getByText("On"));
    expect(s.checked).toBe(true);
    expect(onCheckedChange.mock.calls.map((a) => a[0])).toEqual([false, true]);
  });

  it("renders from the prop when controlled", async () => {
    const Demo = () => {
      const [v, setV] = useState(false);
      return <SketchToggle aria-label="T" checked={v} onCheckedChange={setV} />;
    };
    render(<Demo />);
    const s = screen.getByRole("switch") as HTMLInputElement;
    await userEvent.click(s);
    expect(s.checked).toBe(true);
  });

  it("stays put when controlled and the parent does not update", async () => {
    render(<SketchToggle aria-label="T" checked onCheckedChange={() => {}} />);
    const s = screen.getByRole("switch") as HTMLInputElement;
    await userEvent.click(s);
    expect(s.checked).toBe(true);
  });

  it("does not toggle when disabled", async () => {
    const onCheckedChange = vi.fn();
    render(<SketchToggle aria-label="T" disabled onCheckedChange={onCheckedChange} />);
    await userEvent.click(screen.getByRole("switch"));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it("still calls the deprecated onChange(checked) alias and warns once", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const onChange = vi.fn();
    const { rerender } = render(<SketchToggle aria-label="T" onChange={onChange} />);
    await userEvent.click(screen.getByRole("switch"));
    expect(onChange).toHaveBeenCalledWith(true);
    rerender(<SketchToggle aria-label="T" onChange={onChange} />);
    expect(warn.mock.calls.filter((c) => String(c[0]).includes("SketchToggle"))).toHaveLength(1);
    warn.mockRestore();
  });

  it("shows invalid and size state", () => {
    render(<SketchToggle aria-label="T" invalid size="sm" />);
    const s = screen.getByRole("switch");
    expect(s.getAttribute("aria-invalid")).toBe("true");
    expect(s.hasAttribute("data-invalid")).toBe(true);
    expect(s.dataset.size).toBe("sm");
  });

  it("only the switch answers hover, not the label text, and clicking the label still toggles", async () => {
    const onCheckedChange = vi.fn();
    render(<SketchToggle label="Notify me" onCheckedChange={onCheckedChange} />);
    const text = screen.getByText("Notify me");
    expect(text.closest(".sketch-interactive")).toBeNull();
    expect(screen.getByRole("switch").closest(".sketch-interactive")).not.toBeNull();
    await userEvent.click(text);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });
});
