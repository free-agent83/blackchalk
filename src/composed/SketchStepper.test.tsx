import { describe, expect, it } from "vitest";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { SketchStepper } from "./SketchStepper";

const steps = [{ label: "Cart" }, { label: "Address", sublabel: "Where to" }, { label: "Pay" }];

describe("SketchStepper", () => {
  it("marks complete, current and upcoming steps", () => {
    render(<SketchStepper steps={steps} currentStep={1} />);
    const [a, b, c] = screen.getAllByRole("listitem");
    expect(a.getAttribute("data-state")).toBe("complete");
    expect(b.getAttribute("data-state")).toBe("active");
    expect(b.getAttribute("aria-current")).toBe("step");
    expect(c.getAttribute("data-state")).toBe("inactive");
    expect(screen.getByText("Where to")).toBeTruthy();
  });

  it("exposes orientation, in both layouts", () => {
    const { rerender } = render(<SketchStepper steps={steps} data-testid="s" />);
    expect(screen.getByTestId("s").getAttribute("data-orientation")).toBe("horizontal");
    rerender(<SketchStepper steps={steps} orientation="vertical" data-testid="s" />);
    expect(screen.getByTestId("s").getAttribute("data-orientation")).toBe("vertical");
  });

  it("forwards its ref, passes native props, and merges className and style", () => {
    const ref = createRef<HTMLDivElement>();
    render(<SketchStepper ref={ref} steps={steps} id="st" aria-label="Checkout" className="mine" style={{ color: "red" }} />);
    expect(ref.current?.id).toBe("st");
    expect(ref.current?.getAttribute("aria-label")).toBe("Checkout");
    expect(ref.current?.className).toContain("mine");
    expect(ref.current?.style.color).toBe("red");
  });

  it("copes with a single step", () => {
    render(<SketchStepper steps={[{ label: "Only" }]} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });
});
