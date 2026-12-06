import { describe, expect, it, vi } from "vitest";
import { createRef, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchRadioGroup } from "./SketchRadioGroup";

const options = [
  { label: "Free", value: "free" },
  { label: "Pro", value: "pro" },
  { label: "Team", value: "team", disabled: true },
];

describe("SketchRadioGroup", () => {
  it("forwards its ref to the first option's native radio input", () => {
    const ref = createRef<HTMLInputElement>();
    render(<SketchRadioGroup ref={ref} name="plan" options={options} />);
    expect(ref.current?.type).toBe("radio");
    expect(ref.current?.value).toBe("free");
  });

  it("passes native div props to the radiogroup and names it", () => {
    render(<SketchRadioGroup name="plan" options={options} id="g" data-testid="grp" aria-describedby="help" />);
    const g = screen.getByRole("radiogroup");
    expect(g.id).toBe("g");
    expect(g.getAttribute("aria-describedby")).toBe("help");
    expect(g.getAttribute("aria-label")).toBe("plan");
  });

  it("is uncontrolled with defaultValue and reports changes", async () => {
    const onValueChange = vi.fn();
    render(<SketchRadioGroup name="plan" options={options} defaultValue="free" onValueChange={onValueChange} />);
    expect((screen.getByRole("radio", { name: "Free" }) as HTMLInputElement).checked).toBe(true);
    await userEvent.click(screen.getByText("Pro"));
    expect((screen.getByRole("radio", { name: "Pro" }) as HTMLInputElement).checked).toBe(true);
    expect(onValueChange).toHaveBeenCalledWith("pro");
  });

  it("renders from the prop when controlled", async () => {
    const Demo = () => {
      const [v, setV] = useState("free");
      return <SketchRadioGroup name="plan" options={options} value={v} onValueChange={setV} />;
    };
    render(<Demo />);
    await userEvent.click(screen.getByText("Pro"));
    expect((screen.getByRole("radio", { name: "Pro" }) as HTMLInputElement).checked).toBe(true);
  });

  it("stays put when controlled and the parent does not update", async () => {
    render(<SketchRadioGroup name="plan" options={options} value="free" onValueChange={() => {}} />);
    await userEvent.click(screen.getByText("Pro"));
    expect((screen.getByRole("radio", { name: "Free" }) as HTMLInputElement).checked).toBe(true);
  });

  it("moves with the arrow keys and skips disabled options", async () => {
    render(<SketchRadioGroup name="plan" options={options} defaultValue="free" />);
    screen.getByRole("radio", { name: "Free" }).focus();
    await userEvent.keyboard("{ArrowDown}");
    expect((screen.getByRole("radio", { name: "Pro" }) as HTMLInputElement).checked).toBe(true);
    await userEvent.keyboard("{ArrowDown}");
    expect((screen.getByRole("radio", { name: "Free" }) as HTMLInputElement).checked).toBe(true);
  });

  it("still calls the deprecated onChange(value) alias and warns once", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const onChange = vi.fn();
    const { rerender } = render(<SketchRadioGroup name="plan" options={options} onChange={onChange} />);
    await userEvent.click(screen.getByText("Pro"));
    expect(onChange).toHaveBeenCalledWith("pro");
    rerender(<SketchRadioGroup name="plan" options={options} onChange={onChange} />);
    expect(warn.mock.calls.filter((c) => String(c[0]).includes("SketchRadioGroup"))).toHaveLength(1);
    warn.mockRestore();
  });

  it("submits the chosen value with a form", () => {
    render(
      <form data-testid="f">
        <SketchRadioGroup name="plan" options={options} defaultValue="pro" />
      </form>,
    );
    expect(new FormData(screen.getByTestId("f") as HTMLFormElement).get("plan")).toBe("pro");
  });

  it("shows invalid and size state", () => {
    render(<SketchRadioGroup name="plan" options={options} invalid size="lg" />);
    const g = screen.getByRole("radiogroup");
    expect(g.getAttribute("aria-invalid")).toBe("true");
    expect(g.hasAttribute("data-invalid")).toBe(true);
    expect(g.dataset.size).toBe("lg");
  });
});
