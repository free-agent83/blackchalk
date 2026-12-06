import { describe, expect, it, vi } from "vitest";
import { createRef, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchDatePicker } from "./SketchDatePicker";
import type { SketchDateRange } from "../_forms/dates";

const day = (d: Date) => screen.getByRole("button", { name: d.toDateString() });
const dec = (n: number) => new Date(2026, 11, n);

describe("SketchDatePicker", () => {
  it("forwards its ref and native props to the root and shows the month of the value", () => {
    const ref = createRef<HTMLDivElement>();
    render(<SketchDatePicker ref={ref} id="d" data-testid="dp" defaultValue={dec(6)} style={{ width: 300 }} />);
    expect(ref.current?.id).toBe("d");
    expect(ref.current?.getAttribute("data-testid")).toBe("dp");
    expect(ref.current?.style.width).toBe("300px");
    expect(screen.getByText("December 2026")).toBeTruthy();
    expect(screen.getByRole("grid", { name: "December 2026" })).toBeTruthy();
    expect(day(dec(6)).closest("[role=gridcell]")!.getAttribute("aria-selected")).toBe("true");
  });

  it("is uncontrolled with defaultValue and reports a pick", async () => {
    const onValueChange = vi.fn();
    render(<SketchDatePicker defaultValue={dec(6)} onValueChange={onValueChange} />);
    await userEvent.click(day(dec(15)));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange.mock.calls[0][0].toDateString()).toBe(dec(15).toDateString());
    expect(day(dec(15)).closest("[role=gridcell]")!.getAttribute("aria-selected")).toBe("true");
    expect(day(dec(6)).closest("[role=gridcell]")!.getAttribute("aria-selected")).toBe("false");
  });

  it("renders from `value` when controlled, including null", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<SketchDatePicker value={dec(6)} onValueChange={onValueChange} />);
    await userEvent.click(day(dec(15)));
    expect(onValueChange).toHaveBeenCalled();
    expect(day(dec(6)).closest("[role=gridcell]")!.getAttribute("aria-selected")).toBe("true");
    rerender(<SketchDatePicker value={null} onValueChange={onValueChange} defaultMonth={dec(1)} />);
    expect(day(dec(6)).closest("[role=gridcell]")!.getAttribute("aria-selected")).toBe("false");
  });

  it("changes month with the buttons and follows an outside value change", async () => {
    function Demo() {
      const [v, setV] = useState<Date | null>(dec(6));
      return (
        <>
          <SketchDatePicker value={v} onValueChange={setV} />
          <button onClick={() => setV(new Date(2027, 2, 9))}>jump</button>
        </>
      );
    }
    render(<Demo />);
    await userEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByText("January 2027")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Previous month" }));
    await userEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByText("November 2026")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "jump" }));
    expect(screen.getByText("March 2027")).toBeTruthy();
  });

  it("is one tab stop and moves by day, week and month with the keys", async () => {
    render(<SketchDatePicker defaultValue={dec(10)} />);
    day(dec(10)).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(day(dec(11)));
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(day(dec(18)));
    await userEvent.keyboard("{ArrowLeft}{ArrowUp}");
    expect(document.activeElement).toBe(day(dec(10)));
    await userEvent.keyboard("{Home}");
    expect(document.activeElement).toBe(day(dec(1)));
    await userEvent.keyboard("{End}");
    expect(document.activeElement).toBe(day(dec(31)));
    await userEvent.keyboard("{ArrowRight}"); // crosses into January
    expect(screen.getByText("January 2027")).toBeTruthy();
    expect(document.activeElement).toBe(day(new Date(2027, 0, 1)));
    await userEvent.keyboard("{PageDown}");
    expect(screen.getByText("February 2027")).toBeTruthy();
    expect(document.activeElement).toBe(day(new Date(2027, 1, 1)));
    await userEvent.keyboard("{Shift>}{PageUp}{/Shift}");
    expect(screen.getByText("February 2026")).toBeTruthy();
    const stops = screen.getAllByRole("button").filter((b) => b.tabIndex === 0 && b.getAttribute("aria-label")?.includes("2026"));
    expect(stops).toHaveLength(1);
  });

  it("chooses with Enter and Space", async () => {
    const onValueChange = vi.fn();
    render(<SketchDatePicker defaultValue={dec(10)} onValueChange={onValueChange} />);
    day(dec(10)).focus();
    await userEvent.keyboard("{ArrowRight}{Enter}");
    expect(onValueChange.mock.lastCall![0].toDateString()).toBe(dec(11).toDateString());
    await userEvent.keyboard("{ArrowRight} ");
    expect(onValueChange.mock.lastCall![0].toDateString()).toBe(dec(12).toDateString());
  });

  it("will not pick days outside min/max or in disabledDates, but still focuses them", async () => {
    const onValueChange = vi.fn();
    render(
      <SketchDatePicker defaultValue={dec(10)} min={dec(5)} max={dec(25)} disabledDates={[dec(12)]} onValueChange={onValueChange} />,
    );
    for (const blocked of [dec(3), dec(12), dec(30)]) {
      expect(day(blocked).getAttribute("aria-disabled")).toBe("true");
      await userEvent.click(day(blocked));
    }
    expect(onValueChange).not.toHaveBeenCalled();
    day(dec(11)).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(day(dec(12)));
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("takes a function for disabledDates, e.g. weekends", () => {
    render(<SketchDatePicker defaultValue={dec(10)} disabledDates={(d) => d.getDay() === 0 || d.getDay() === 6} />);
    expect(day(dec(5)).getAttribute("aria-disabled")).toBe("true"); // Saturday
    expect(day(dec(7)).getAttribute("aria-disabled")).toBeNull(); // Monday
  });

  it("still calls the deprecated onChange with the date", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const onChange = vi.fn();
    render(<SketchDatePicker defaultValue={dec(10)} onChange={onChange} />);
    await userEvent.click(day(dec(20)));
    expect(onChange.mock.calls[0][0].toDateString()).toBe(dec(20).toDateString());
    warn.mockRestore();
  });

  describe("mode=range", () => {
    const selected = (n: number) => day(dec(n)).closest("[role=gridcell]")!.getAttribute("aria-selected") === "true";

    it("picks from, then to, then starts over", async () => {
      const onValueChange = vi.fn();
      render(<SketchDatePicker mode="range" defaultValue={{ from: dec(1), to: null }} onValueChange={onValueChange} />);
      await userEvent.click(day(dec(10)));
      let last: SketchDateRange = onValueChange.mock.lastCall![0];
      expect([last.from!.getDate(), last.to!.getDate()]).toEqual([1, 10]);
      expect([1, 5, 10, 11].map(selected)).toEqual([true, true, true, false]); // the whole stretch is selected
      await userEvent.click(day(dec(20)));
      last = onValueChange.mock.lastCall![0];
      expect([last.from!.getDate(), last.to]).toEqual([20, null]);
      expect([1, 5, 10, 20].map(selected)).toEqual([false, false, false, true]);
    });

    it("orders the pair when the second press is earlier", async () => {
      const onValueChange = vi.fn();
      render(<SketchDatePicker mode="range" defaultValue={{ from: dec(15), to: null }} onValueChange={onValueChange} />);
      await userEvent.click(day(dec(4)));
      const last: SketchDateRange = onValueChange.mock.lastCall![0];
      expect([last.from!.getDate(), last.to!.getDate()]).toEqual([4, 15]);
    });

    it("renders from `value` when controlled", async () => {
      render(<SketchDatePicker mode="range" value={{ from: dec(2), to: dec(4) }} onValueChange={() => {}} />);
      await userEvent.click(day(dec(20)));
      expect([2, 3, 4, 20].map(selected)).toEqual([true, true, true, false]);
    });
  });
});
