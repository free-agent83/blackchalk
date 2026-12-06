import { describe, expect, it, vi } from "vitest";
import { createRef, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchTimeField } from "./SketchTimeField";
import { SketchFormField } from "../composed/SketchFormField";

const seg = (name: string) => screen.getByRole("spinbutton", { name }) as HTMLInputElement;
const shown = () => screen.getAllByRole("spinbutton").map((s) => (s as HTMLInputElement).value || "--").join(" ");

describe("SketchTimeField", () => {
  it("forwards its ref and id to the hours input and other native props to the group", () => {
    const ref = createRef<HTMLInputElement>();
    render(<SketchTimeField ref={ref} id="t" aria-label="Start" data-testid="g" className="mine" />);
    expect(ref.current).toBe(seg("Hours"));
    expect(ref.current?.id).toBe("t");
    const group = screen.getByRole("group", { name: "Start" });
    expect(group).toBe(screen.getByTestId("g"));
    expect(group.className).toBe("mine");
  });

  it("takes typed digits, moves on by itself and reports HH:mm", async () => {
    const onValueChange = vi.fn();
    render(<SketchTimeField aria-label="Start" onValueChange={onValueChange} />);
    await userEvent.tab();
    await userEvent.keyboard("9");
    expect(document.activeElement).toBe(seg("Minutes"));
    await userEvent.keyboard("05");
    expect(shown()).toBe("09 05");
    expect(onValueChange).toHaveBeenLastCalledWith("09:05");
  });

  it("accepts a two-digit hour", async () => {
    const onValueChange = vi.fn();
    render(<SketchTimeField aria-label="Start" onValueChange={onValueChange} />);
    await userEvent.tab();
    await userEvent.keyboard("2345");
    expect(onValueChange).toHaveBeenLastCalledWith("23:45");
  });

  it("steps, wraps, jumps and moves between segments by keyboard", async () => {
    const onValueChange = vi.fn();
    render(<SketchTimeField aria-label="Start" defaultValue="23:50" minuteStep={15} onValueChange={onValueChange} />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith("00:50");
    await userEvent.keyboard("{ArrowRight}{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith("00:05");
    await userEvent.keyboard("{ArrowDown}{PageUp}");
    expect(onValueChange).toHaveBeenLastCalledWith("00:05");
    await userEvent.keyboard("{Home}");
    expect(onValueChange).toHaveBeenLastCalledWith("00:00");
    await userEvent.keyboard("{End}");
    expect(onValueChange).toHaveBeenLastCalledWith("00:59");
    await userEvent.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(seg("Hours"));
  });

  it("reports null when a segment is emptied and keeps the rest", async () => {
    const onValueChange = vi.fn();
    render(<SketchTimeField aria-label="Start" defaultValue="10:30" onValueChange={onValueChange} />);
    await userEvent.tab();
    await userEvent.keyboard("{Backspace}");
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(shown()).toBe("-- 30");
    await userEvent.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith("00:30");
  });

  it("shows a 12-hour clock but keeps 24-hour values", async () => {
    const onValueChange = vi.fn();
    render(<SketchTimeField aria-label="Start" hourCycle={12} defaultValue="00:15" onValueChange={onValueChange} />);
    expect(shown()).toBe("12 15 AM");
    await userEvent.tab();
    await userEvent.keyboard("0");
    expect(document.activeElement).toBe(seg("Hours"));
    await userEvent.keyboard("3");
    expect(onValueChange).toHaveBeenLastCalledWith("03:15");
    seg("AM or PM").focus();
    await userEvent.keyboard("p");
    expect(onValueChange).toHaveBeenLastCalledWith("15:15");
    expect(seg("AM or PM").getAttribute("aria-valuetext")).toBe("PM");
    await userEvent.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith("03:15");
  });

  it("renders from the prop when controlled", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<SketchTimeField aria-label="Start" value="08:00" onValueChange={onValueChange} />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith("09:00");
    expect(shown()).toBe("08 00");
    rerender(<SketchTimeField aria-label="Start" value="17:45" onValueChange={onValueChange} />);
    expect(shown()).toBe("17 45");
    rerender(<SketchTimeField aria-label="Start" value={null} onValueChange={onValueChange} />);
    expect(shown()).toBe("-- --");
  });

  it("keeps a half-typed time while a controlled value is still null", async () => {
    const Demo = () => {
      const [v, setV] = useState<string | null>(null);
      return (
        <>
          <SketchTimeField aria-label="Start" value={v} onValueChange={setV} />
          <output>{v ?? "none"}</output>
        </>
      );
    };
    render(<Demo />);
    await userEvent.tab();
    await userEvent.keyboard("7");
    expect(shown()).toBe("07 --");
    await userEvent.keyboard("30");
    expect(screen.getByRole("status").textContent).toBe("07:30");
  });

  it("submits HH:mm under name and resets to its default", async () => {
    render(
      <form data-testid="f">
        <SketchTimeField aria-label="Start" name="start" defaultValue="09:30" />
        <button type="reset">Reset</button>
      </form>,
    );
    const form = screen.getByTestId("f") as HTMLFormElement;
    await userEvent.tab();
    await userEvent.keyboard("{ArrowUp}");
    expect(new FormData(form).get("start")).toBe("10:30");
    await userEvent.click(screen.getByRole("button"));
    expect(new FormData(form).get("start")).toBe("09:30");
  });

  it("calls onBlur only when focus leaves the field", async () => {
    const onBlur = vi.fn();
    render(
      <>
        <SketchTimeField aria-label="Start" onBlur={onBlur} />
        <button>next</button>
      </>,
    );
    await userEvent.tab();
    await userEvent.tab();
    expect(onBlur).not.toHaveBeenCalled();
    await userEvent.tab();
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it("is named, described and marked invalid by SketchFormField; the label focuses hours", async () => {
    render(
      <SketchFormField label="Opens" error="Too early">
        <SketchTimeField />
      </SketchFormField>,
    );
    expect(screen.getByRole("group", { name: "Opens" })).toBeTruthy();
    for (const s of screen.getAllByRole("spinbutton")) {
      expect(s.getAttribute("aria-invalid")).toBe("true");
      expect(s.hasAttribute("aria-describedby")).toBe(true);
    }
    await userEvent.click(screen.getByText("Opens"));
    expect(document.activeElement).toBe(seg("Hours"));
  });

  it("ignores keys when read-only", async () => {
    render(<SketchTimeField aria-label="Start" defaultValue="09:30" readOnly />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowUp}5{Backspace}");
    expect(shown()).toBe("09 30");
  });
});
