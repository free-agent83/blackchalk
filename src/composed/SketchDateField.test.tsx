import { describe, expect, it, vi } from "vitest";
import { createRef, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchDateField, SketchDateRangeField } from "./SketchDateField";
import type { SketchDateRange } from "../_forms/dates";

const dec = (n: number) => new Date(2026, 11, n);
const field = () => screen.getByRole("textbox") as HTMLInputElement;
const day = (d: Date) => screen.getByRole("button", { name: d.toDateString() });
const openButton = () => screen.getByRole("button", { name: "Choose date" });

describe("SketchDateField", () => {
  it("forwards its ref to the input; className and style go on the drawn box", () => {
    const ref = createRef<HTMLInputElement>();
    render(<SketchDateField ref={ref} id="d" aria-label="Due" data-testid="x" className="mine" style={{ width: 240 }} />);
    expect(ref.current).toBe(field());
    expect(ref.current!.id).toBe("d");
    expect(ref.current!.getAttribute("data-testid")).toBe("x");
    expect(ref.current!.placeholder).toBe("YYYY-MM-DD");
    const box = ref.current!.closest(".sketch-field") as HTMLElement;
    expect(box.className).toContain("mine");
    expect(box.style.width).toBe("240px");
  });

  it("shows the value as text and commits a typed date", async () => {
    const onValueChange = vi.fn();
    render(<SketchDateField aria-label="Due" defaultValue={dec(6)} onValueChange={onValueChange} />);
    expect(field().value).toBe("2026-12-06");
    await userEvent.clear(field());
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    await userEvent.type(field(), "2026-12-24");
    expect(onValueChange.mock.lastCall![0].toDateString()).toBe(dec(24).toDateString());
  });

  it("does not commit half-typed or impossible dates, and restores the text on blur", async () => {
    const onValueChange = vi.fn();
    render(<SketchDateField aria-label="Due" defaultValue={dec(6)} onValueChange={onValueChange} />);
    await userEvent.clear(field());
    onValueChange.mockClear();
    await userEvent.type(field(), "2026-02-31");
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.tab();
    expect(field().value).toBe(""); // the value was cleared above; nothing real was typed
  });

  it("restores the value's text on blur after a bad edit", async () => {
    render(<SketchDateField aria-label="Due" defaultValue={dec(6)} />);
    await userEvent.type(field(), "x");
    expect(field().value).toBe("2026-12-06x");
    await userEvent.tab();
    expect(field().value).toBe("2026-12-06");
  });

  it("refuses typed dates outside min/max or in disabledDates", async () => {
    const onValueChange = vi.fn();
    render(<SketchDateField aria-label="Due" min={dec(5)} max={dec(25)} disabledDates={[dec(12)]} onValueChange={onValueChange} />);
    for (const text of ["2026-12-03", "2026-12-12", "2026-12-30"]) {
      await userEvent.clear(field());
      await userEvent.type(field(), text);
    }
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.clear(field());
    await userEvent.type(field(), "2026-12-13");
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it("opens the calendar from the button and picks a day", async () => {
    const onValueChange = vi.fn();
    render(<SketchDateField aria-label="Due" defaultValue={dec(6)} onValueChange={onValueChange} />);
    await userEvent.click(openButton());
    expect(screen.getByRole("dialog", { name: "Choose date" })).toBeTruthy();
    expect(document.activeElement).toBe(day(dec(6))); // focus lands on the grid's tab stop
    await userEvent.click(day(dec(15)));
    expect(onValueChange.mock.lastCall![0].toDateString()).toBe(dec(15).toDateString());
    expect(field().value).toBe("2026-12-15");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("opens with ArrowDown, chooses with Enter and closes with Escape", async () => {
    render(<SketchDateField aria-label="Due" defaultValue={dec(6)} />);
    field().focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("dialog")).toBeTruthy();
    await userEvent.keyboard("{ArrowRight}{Enter}");
    expect(field().value).toBe("2026-12-07");
    expect(screen.queryByRole("dialog")).toBeNull();
    await userEvent.click(openButton());
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("is controlled when `value` is defined", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<SketchDateField aria-label="Due" value={dec(6)} onValueChange={onValueChange} />);
    await userEvent.click(openButton());
    await userEvent.click(day(dec(15)));
    expect(onValueChange).toHaveBeenCalled();
    expect(field().value).toBe("2026-12-06");
    rerender(<SketchDateField aria-label="Due" value={dec(20)} onValueChange={onValueChange} />);
    expect(field().value).toBe("2026-12-20");
  });

  it("works controlled through state with a custom format and parse", async () => {
    function Demo() {
      const [v, setV] = useState<Date | null>(null);
      return (
        <SketchDateField
          aria-label="Due"
          value={v}
          onValueChange={setV}
          format={(d) => `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`}
          parse={(t) => {
            const m = /^(\d+)\/(\d+)\/(\d{4})$/.exec(t);
            return m ? new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])) : null;
          }}
        />
      );
    }
    render(<Demo />);
    await userEvent.type(field(), "24/12/2026");
    await userEvent.tab();
    expect(field().value).toBe("24/12/2026");
  });

  it("submits `name` as an ISO date", async () => {
    let data: FormData | null = null;
    render(
      <form onSubmit={(e) => (e.preventDefault(), (data = new FormData(e.currentTarget)))}>
        <SketchDateField aria-label="Due" name="due" defaultValue={dec(6)} format={(d) => d.toDateString()} />
        <button type="submit">Send</button>
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(data!.get("due")).toBe("2026-12-06");
  });

  it("marks invalid, disabled and size", () => {
    render(<SketchDateField aria-label="Due" invalid disabled size="lg" />);
    expect(field().getAttribute("aria-invalid")).toBe("true");
    expect(field().disabled).toBe(true);
    expect(field().getAttribute("data-size")).toBe("lg");
    expect((openButton() as HTMLButtonElement).disabled).toBe(true);
  });
});

describe("SketchDateRangeField", () => {
  const start = () => screen.getByRole("textbox", { name: "Start date" }) as HTMLInputElement;
  const end = () => screen.getByRole("textbox", { name: "End date" }) as HTMLInputElement;

  it("forwards refs to the inputs and native props to the group", () => {
    const ref = createRef<HTMLInputElement>();
    const toRef = createRef<HTMLInputElement>();
    render(<SketchDateRangeField ref={ref} toRef={toRef} aria-label="Stay" id="r" />);
    expect(ref.current).toBe(start());
    expect(toRef.current).toBe(end());
    expect(screen.getByRole("group", { name: "Stay" }).id).toBe("r");
  });

  it("shows the pair and commits typed dates", async () => {
    const onValueChange = vi.fn();
    render(<SketchDateRangeField aria-label="Stay" defaultValue={{ from: dec(6), to: dec(9) }} onValueChange={onValueChange} />);
    expect([start().value, end().value]).toEqual(["2026-12-06", "2026-12-09"]);
    await userEvent.clear(end());
    await userEvent.type(end(), "2026-12-20");
    const last: SketchDateRange = onValueChange.mock.lastCall![0];
    expect([last.from!.getDate(), last.to!.getDate()]).toEqual([6, 20]);
  });

  it("picks both days on the calendar and closes after the second", async () => {
    const onValueChange = vi.fn();
    render(<SketchDateRangeField aria-label="Stay" defaultValue={{ from: dec(1), to: null }} onValueChange={onValueChange} />);
    await userEvent.click(openButton());
    await userEvent.click(day(dec(4)));
    expect([start().value, end().value]).toEqual(["2026-12-01", "2026-12-04"]);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("stays open after only the first press of a new range", async () => {
    render(<SketchDateRangeField aria-label="Stay" defaultValue={{ from: dec(1), to: dec(4) }} />);
    await userEvent.click(openButton());
    await userEvent.click(day(dec(10)));
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect([start().value, end().value]).toEqual(["2026-12-10", ""]);
  });

  it("renders from `value` when controlled", async () => {
    render(<SketchDateRangeField aria-label="Stay" value={{ from: dec(2), to: dec(3) }} onValueChange={() => {}} />);
    await userEvent.click(openButton());
    await userEvent.click(day(dec(10)));
    expect([start().value, end().value]).toEqual(["2026-12-02", "2026-12-03"]);
  });

  it("submits `fromName` and `toName`", async () => {
    let data: FormData | null = null;
    render(
      <form onSubmit={(e) => (e.preventDefault(), (data = new FormData(e.currentTarget)))}>
        <SketchDateRangeField aria-label="Stay" fromName="in" toName="out" defaultValue={{ from: dec(6), to: dec(9) }} />
        <button type="submit">Send</button>
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect([data!.get("in"), data!.get("out")]).toEqual(["2026-12-06", "2026-12-09"]);
  });
});
