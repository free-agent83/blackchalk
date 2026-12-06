import { describe, expect, it, vi } from "vitest";
import { createRef, useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchSlider } from "./SketchSlider";
import { SketchRangeSlider } from "./SketchRangeSlider";

/** The track is the thumb's grandparent; give it a 200px-wide box so a pointer maps to a value. */
function sizeTrack(el: HTMLElement) {
  const track = el.parentElement!.parentElement!;
  track.getBoundingClientRect = () => ({ left: 0, top: 0, right: 200, bottom: 28, width: 200, height: 28, x: 0, y: 0, toJSON() {} }) as DOMRect;
  return track;
}

describe("SketchSlider", () => {
  it("forwards its ref and native props to the slider thumb", () => {
    const ref = createRef<HTMLDivElement>();
    render(<SketchSlider ref={ref} id="s" aria-label="Volume" data-testid="v" defaultValue={30} className="mine" style={{ width: 300 }} />);
    const thumb = screen.getByRole("slider", { name: "Volume" });
    expect(ref.current).toBe(thumb);
    expect(thumb.id).toBe("s");
    expect(thumb.getAttribute("data-testid")).toBe("v");
    expect(thumb.getAttribute("aria-valuenow")).toBe("30");
    expect(thumb.getAttribute("aria-valuemin")).toBe("0");
    expect(thumb.getAttribute("aria-valuemax")).toBe("100");
    const track = thumb.parentElement!.parentElement!;
    expect(track.className).toContain("mine");
    expect(track.style.width).toBe("300px");
    expect(track.getAttribute("data-size")).toBe("md");
  });

  it("moves with the keys, snapping to the step", async () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    render(<SketchSlider aria-label="V" defaultValue={50} step={5} onValueChange={onValueChange} onValueCommit={onValueCommit} />);
    const thumb = screen.getByRole("slider");
    thumb.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(thumb.getAttribute("aria-valuenow")).toBe("55");
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(thumb.getAttribute("aria-valuenow")).toBe("45");
    await userEvent.keyboard("{PageUp}");
    expect(thumb.getAttribute("aria-valuenow")).toBe("95");
    await userEvent.keyboard("{PageUp}");
    expect(thumb.getAttribute("aria-valuenow")).toBe("100");
    await userEvent.keyboard("{Home}");
    expect(thumb.getAttribute("aria-valuenow")).toBe("0");
    await userEvent.keyboard("{PageDown}");
    expect(thumb.getAttribute("aria-valuenow")).toBe("0");
    await userEvent.keyboard("{End}");
    expect(thumb.getAttribute("aria-valuenow")).toBe("100");
    await userEvent.keyboard("{Shift>}{ArrowDown}{/Shift}");
    expect(thumb.getAttribute("aria-valuenow")).toBe("50");
    expect(onValueChange).toHaveBeenLastCalledWith(50);
    expect(onValueCommit).toHaveBeenLastCalledWith(50);
  });

  it("does not move when disabled", async () => {
    render(<SketchSlider aria-label="V" defaultValue={50} disabled />);
    const thumb = screen.getByRole("slider");
    expect(thumb.getAttribute("aria-disabled")).toBe("true");
    thumb.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(thumb.getAttribute("aria-valuenow")).toBe("50");
  });

  it("is controlled when `value` is defined", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<SketchSlider aria-label="V" value={20} onValueChange={onValueChange} />);
    const thumb = screen.getByRole("slider");
    thumb.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenCalledWith(21);
    expect(thumb.getAttribute("aria-valuenow")).toBe("20");
    rerender(<SketchSlider aria-label="V" value={70} onValueChange={onValueChange} />);
    expect(thumb.getAttribute("aria-valuenow")).toBe("70");
  });

  it("works controlled through state", async () => {
    function Demo() {
      const [v, setV] = useState(10);
      return <SketchSlider aria-label="V" value={v} onValueChange={setV} />;
    }
    render(<Demo />);
    screen.getByRole("slider").focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(screen.getByRole("slider").getAttribute("aria-valuenow")).toBe("12");
  });

  it("sets the value from a pointer press and commits when it lifts", () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    render(<SketchSlider aria-label="V" defaultValue={0} onValueChange={onValueChange} onValueCommit={onValueCommit} />);
    const thumb = screen.getByRole("slider");
    const track = sizeTrack(thumb);
    fireEvent.pointerDown(track, { clientX: 100, button: 0 });
    expect(thumb.getAttribute("aria-valuenow")).toBe("50");
    fireEvent.pointerMove(window, { clientX: 150 });
    expect(thumb.getAttribute("aria-valuenow")).toBe("75");
    fireEvent.pointerUp(window);
    expect(onValueCommit).toHaveBeenCalledWith(75);
    expect(onValueChange).toHaveBeenLastCalledWith(75);
  });

  it("submits `name` with a form", async () => {
    let data: FormData | null = null;
    render(
      <form onSubmit={(e) => (e.preventDefault(), (data = new FormData(e.currentTarget)))}>
        <SketchSlider aria-label="V" name="volume" defaultValue={42} />
        <button type="submit">Send</button>
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(data!.get("volume")).toBe("42");
  });

  it("still calls the deprecated onChange", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const onChange = vi.fn();
    render(<SketchSlider aria-label="V" defaultValue={1} onChange={onChange} />);
    screen.getByRole("slider").focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenCalledWith(2);
    warn.mockRestore();
  });

  it("takes a size", () => {
    render(<SketchSlider aria-label="V" size="lg" />);
    expect(screen.getByRole("slider").parentElement!.parentElement!.getAttribute("data-size")).toBe("lg");
  });
});

describe("SketchRangeSlider", () => {
  const thumbs = () => [screen.getByRole("slider", { name: "Minimum" }), screen.getByRole("slider", { name: "Maximum" })];

  it("forwards its ref to the low thumb; native props go on the group", () => {
    const ref = createRef<HTMLDivElement>();
    render(<SketchRangeSlider ref={ref} aria-label="Price" id="r" data-testid="g" defaultValue={[20, 80]} />);
    expect(ref.current).toBe(thumbs()[0]);
    const group = screen.getByRole("group", { name: "Price" });
    expect(group.id).toBe("r");
    expect(group.getAttribute("data-testid")).toBe("g");
  });

  it("moves each thumb with the keys and keeps them from crossing", async () => {
    const onValueChange = vi.fn();
    render(<SketchRangeSlider defaultValue={[20, 30]} onValueChange={onValueChange} />);
    const [lo, hi] = thumbs();
    lo.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(lo.getAttribute("aria-valuenow")).toBe("21");
    await userEvent.keyboard("{End}");
    expect(lo.getAttribute("aria-valuenow")).toBe("30");
    expect(hi.getAttribute("aria-valuenow")).toBe("30");
    hi.focus();
    await userEvent.keyboard("{Home}");
    expect(hi.getAttribute("aria-valuenow")).toBe("30");
    await userEvent.keyboard("{PageUp}");
    expect(hi.getAttribute("aria-valuenow")).toBe("40");
    expect(onValueChange).toHaveBeenLastCalledWith([30, 40]);
  });

  it("is controlled when `value` is defined, and orders a reversed pair", async () => {
    const onValueChange = vi.fn();
    render(<SketchRangeSlider value={[70, 30]} onValueChange={onValueChange} />);
    const [lo, hi] = thumbs();
    expect(lo.getAttribute("aria-valuenow")).toBe("30");
    expect(hi.getAttribute("aria-valuenow")).toBe("70");
    lo.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenCalledWith([31, 70]);
    expect(lo.getAttribute("aria-valuenow")).toBe("30");
  });

  it("grabs the nearer thumb on a pointer press", () => {
    const onValueCommit = vi.fn();
    render(<SketchRangeSlider defaultValue={[20, 80]} onValueCommit={onValueCommit} />);
    const [lo, hi] = thumbs();
    const track = sizeTrack(lo);
    fireEvent.pointerDown(track, { clientX: 180, button: 0 }); // 90 -> nearer to the high thumb
    expect(hi.getAttribute("aria-valuenow")).toBe("90");
    expect(lo.getAttribute("aria-valuenow")).toBe("20");
    fireEvent.pointerMove(window, { clientX: 20 }); // dragging the same thumb down, held at the low one
    expect(hi.getAttribute("aria-valuenow")).toBe("20");
    fireEvent.pointerUp(window);
    expect(onValueCommit).toHaveBeenCalledWith([20, 20]);
  });

  it("submits the pair under `name`", async () => {
    let data: FormData | null = null;
    render(
      <form onSubmit={(e) => (e.preventDefault(), (data = new FormData(e.currentTarget)))}>
        <SketchRangeSlider name="price" defaultValue={[10, 90]} />
        <button type="submit">Send</button>
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(data!.getAll("price")).toEqual(["10", "90"]);
  });

  it("still calls the deprecated onChange", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const onChange = vi.fn();
    render(<SketchRangeSlider defaultValue={[1, 9]} onChange={onChange} />);
    thumbs()[0].focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenCalledWith([2, 9]);
    warn.mockRestore();
  });
});
