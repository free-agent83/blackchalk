import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchToast, SketchToaster, toast } from "./SketchToast";

describe("toast queue", () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
  afterEach(() => {
    act(() => toast.dismiss());
    vi.useRealTimers();
  });

  it("shows toasts as role=status and returns distinct ids", () => {
    render(<SketchToaster />);
    let a = "";
    let b = "";
    act(() => {
      a = toast("Saved");
      b = toast.error("Failed", { description: "Try again" });
    });
    expect(a).not.toBe(b);
    const statuses = screen.getAllByRole("status");
    expect(statuses).toHaveLength(2);
    expect(screen.getByText("Saved")).toBeTruthy();
    expect(screen.getByText("Try again")).toBeTruthy();
    // Newest first in the queue.
    expect(statuses[0].dataset.variant).toBe("error");
    expect(statuses[1].dataset.variant).toBe("default");
  });

  it("dismisses itself after its duration", () => {
    render(<SketchToaster duration={1000} />);
    act(() => void toast("Gone soon"));
    expect(screen.getByText("Gone soon")).toBeTruthy();
    act(() => void vi.advanceTimersByTime(999));
    expect(screen.queryByText("Gone soon")).toBeTruthy();
    act(() => void vi.advanceTimersByTime(2));
    expect(screen.queryByText("Gone soon")).toBeNull();
  });

  it("keeps a toast whose duration is Infinity", () => {
    render(<SketchToaster duration={500} />);
    act(() => void toast("Sticky", { duration: Infinity }));
    act(() => void vi.advanceTimersByTime(60_000));
    expect(screen.getByText("Sticky")).toBeTruthy();
  });

  it("pauses while hovered and resumes after", async () => {
    render(<SketchToaster duration={1000} />);
    act(() => void toast("Hold on"));
    const status = screen.getByRole("status");
    act(() => void vi.advanceTimersByTime(600));
    await userEvent.hover(status);
    act(() => void vi.advanceTimersByTime(5000));
    expect(screen.getByText("Hold on")).toBeTruthy();
    await userEvent.unhover(status);
    act(() => void vi.advanceTimersByTime(300));
    expect(screen.getByText("Hold on")).toBeTruthy();
    act(() => void vi.advanceTimersByTime(200));
    expect(screen.queryByText("Hold on")).toBeNull();
  });

  it("pauses while focus is inside", () => {
    render(<SketchToaster duration={1000} />);
    act(() => void toast("Focused"));
    act(() => screen.getByRole("button", { name: "Dismiss" }).focus());
    act(() => void vi.advanceTimersByTime(5000));
    expect(screen.getByText("Focused")).toBeTruthy();
  });

  it("dismisses by id and calls onDismiss; no id clears all", () => {
    render(<SketchToaster />);
    const onDismiss = vi.fn();
    let id = "";
    act(() => {
      id = toast("One", { duration: Infinity, onDismiss });
      toast("Two", { duration: Infinity });
    });
    act(() => toast.dismiss(id));
    expect(screen.queryByText("One")).toBeNull();
    expect(screen.getByText("Two")).toBeTruthy();
    expect(onDismiss).toHaveBeenCalledTimes(1);
    act(() => toast.dismiss());
    expect(screen.queryByText("Two")).toBeNull();
  });

  it("runs an action and dismisses", async () => {
    render(<SketchToaster />);
    const undo = vi.fn();
    act(() => void toast("Deleted", { duration: Infinity, action: { label: "Undo", onClick: undo } }));
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(undo).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Deleted")).toBeNull();
  });

  it("closes from its dismiss button", async () => {
    render(<SketchToaster />);
    act(() => void toast("Bye", { duration: Infinity }));
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByText("Bye")).toBeNull();
  });

  it("replaces a toast that reuses an id, and shows at most `max`", () => {
    render(<SketchToaster max={2} />);
    act(() => {
      toast("v1", { id: "x", duration: Infinity });
      toast("v2", { id: "x", duration: Infinity });
      toast("a", { duration: Infinity });
      toast("b", { duration: Infinity });
    });
    expect(screen.queryByText("v1")).toBeNull();
    expect(screen.getAllByRole("status")).toHaveLength(2);
    expect(screen.queryByText("v2")).toBeNull(); // pushed past max by a and b
  });

  it("forwards the toaster's ref and passes native props", () => {
    const ref = createRef<HTMLElement>();
    render(<SketchToaster ref={ref} data-testid="t" id="stack" />);
    expect(ref.current?.tagName).toBe("SECTION");
    expect(ref.current?.id).toBe("stack");
  });
});

describe("SketchToast (single)", () => {
  it("renders when visible, with its ref and native props, and closes after its duration", () => {
    vi.useFakeTimers();
    const ref = createRef<HTMLDivElement>();
    const onClose = vi.fn();
    render(<SketchToast ref={ref} id="one" message="Hello" visible onClose={onClose} duration={500} />);
    expect(ref.current?.id).toBe("one");
    expect(screen.getByRole("status")).toBeTruthy();
    act(() => void vi.advanceTimersByTime(500));
    expect(onClose).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});
