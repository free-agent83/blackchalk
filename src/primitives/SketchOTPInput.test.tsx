import { describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchOTPInput } from "./SketchOTPInput";
import { SketchFormField } from "../composed/SketchFormField";

const input = () => screen.getByRole("textbox") as HTMLInputElement;
const cells = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>("[data-cell]")];
const shown = (c: HTMLElement) => cells(c).map((x) => x.textContent || "_").join("");
const activeCell = (c: HTMLElement) => cells(c).findIndex((x) => x.dataset.state === "active");

describe("SketchOTPInput", () => {
  it("is one named input over `length` cells, with ref and native props on the input", () => {
    const ref = createRef<HTMLInputElement>();
    const { container } = render(<SketchOTPInput ref={ref} aria-label="Code" length={4} data-testid="otp" name="otp" />);
    expect(screen.getAllByRole("textbox")).toHaveLength(1);
    expect(ref.current).toBe(screen.getByTestId("otp"));
    expect(ref.current?.name).toBe("otp");
    expect(ref.current?.autocomplete).toBe("one-time-code");
    expect(ref.current?.inputMode).toBe("numeric");
    expect(cells(container)).toHaveLength(4);
  });

  it("fills left to right and calls onComplete once the last cell fills", async () => {
    const onValueChange = vi.fn();
    const onComplete = vi.fn();
    const { container } = render(<SketchOTPInput aria-label="Code" length={4} onValueChange={onValueChange} onComplete={onComplete} />);
    await userEvent.tab();
    expect(activeCell(container)).toBe(0);
    await userEvent.keyboard("12x3");
    expect(shown(container)).toBe("123_");
    expect(onComplete).not.toHaveBeenCalled();
    await userEvent.keyboard("4");
    expect(onValueChange).toHaveBeenLastCalledWith("1234");
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith("1234");
  });

  it("Backspace clears and moves back", async () => {
    const { container } = render(<SketchOTPInput aria-label="Code" length={4} defaultValue="123" />);
    await userEvent.tab();
    expect(activeCell(container)).toBe(3);
    await userEvent.keyboard("{Backspace}");
    expect(shown(container)).toBe("12__");
    expect(activeCell(container)).toBe(2);
    await userEvent.keyboard("{Backspace}{Backspace}");
    expect(shown(container)).toBe("____");
    expect(activeCell(container)).toBe(0);
  });

  it("Ctrl+A then Backspace clears the whole code", async () => {
    const { container } = render(<SketchOTPInput aria-label="Code" length={4} defaultValue="1234" />);
    await userEvent.tab();
    await userEvent.keyboard("{Control>}a{/Control}{Backspace}");
    expect(shown(container)).toBe("____");
  });

  it("moves with arrows, Home and End, and typing replaces the cell it is on", async () => {
    const { container } = render(<SketchOTPInput aria-label="Code" length={4} defaultValue="1234" />);
    await userEvent.tab();
    expect(activeCell(container)).toBe(3);
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(activeCell(container)).toBe(1);
    await userEvent.keyboard("9");
    expect(shown(container)).toBe("1934");
    expect(activeCell(container)).toBe(2);
    await userEvent.keyboard("{Home}");
    expect(activeCell(container)).toBe(0);
    await userEvent.keyboard("{End}");
    expect(activeCell(container)).toBe(3);
    await userEvent.keyboard("{ArrowRight}");
    expect(activeCell(container)).toBe(3);
  });

  it("pastes a whole code, dropping what does not belong", async () => {
    const onComplete = vi.fn();
    const { container } = render(<SketchOTPInput aria-label="Code" onComplete={onComplete} defaultValue="9" />);
    await userEvent.tab();
    await userEvent.paste("123-456");
    expect(shown(container)).toBe("123456");
    expect(onComplete).toHaveBeenCalledWith("123456");
  });

  it("pastes part of a code from the current cell", async () => {
    const { container } = render(<SketchOTPInput aria-label="Code" defaultValue="12" />);
    await userEvent.tab();
    await userEvent.paste("34");
    expect(shown(container)).toBe("1234__");
  });

  it("takes an autofilled value in one change", () => {
    const onComplete = vi.fn();
    render(<SketchOTPInput aria-label="Code" onComplete={onComplete} />);
    fireEvent.change(input(), { target: { value: "654321" } });
    expect(onComplete).toHaveBeenCalledWith("654321");
  });

  it("allows letters with charset alphanumeric", async () => {
    const { container } = render(<SketchOTPInput aria-label="Code" length={3} charset="alphanumeric" />);
    await userEvent.tab();
    await userEvent.keyboard("a-1b");
    expect(shown(container)).toBe("a1b");
  });

  it("renders from the prop when controlled", async () => {
    const onValueChange = vi.fn();
    const { container, rerender } = render(<SketchOTPInput aria-label="Code" length={4} value="12" onValueChange={onValueChange} />);
    await userEvent.tab();
    await userEvent.keyboard("3");
    expect(onValueChange).toHaveBeenLastCalledWith("123");
    expect(shown(container)).toBe("12__");
    rerender(<SketchOTPInput aria-label="Code" length={4} value="" onValueChange={onValueChange} />);
    expect(shown(container)).toBe("____");
  });

  it("submits under name and resets to its default", async () => {
    render(
      <form data-testid="f">
        <SketchOTPInput aria-label="Code" name="code" length={4} defaultValue="1" />
        <button type="reset">Reset</button>
      </form>,
    );
    await userEvent.tab();
    await userEvent.keyboard("234");
    expect(new FormData(screen.getByTestId("f") as HTMLFormElement).get("code")).toBe("1234");
    await userEvent.click(screen.getByRole("button"));
    expect(input().value).toBe("1");
  });

  it("is labelled and marked invalid by SketchFormField", () => {
    render(
      <SketchFormField label="Code" error="Wrong code">
        <SketchOTPInput />
      </SketchFormField>,
    );
    const el = screen.getByRole("textbox", { name: "Code" });
    expect(el.getAttribute("aria-invalid")).toBe("true");
    expect(el.hasAttribute("aria-describedby")).toBe(true);
  });

  it("ignores edits when disabled", async () => {
    render(<SketchOTPInput aria-label="Code" disabled />);
    await userEvent.type(input(), "1");
    expect(input().value).toBe("");
  });
});
