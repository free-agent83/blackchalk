import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchRating } from "./SketchRating";

// Layout is not measured in jsdom, so these check what is drawn from the value, via the svg.
describe("SketchRating", () => {
  it("names the value and is a slider unless read-only", () => {
    const { container, rerender } = render(<SketchRating defaultValue={3} />);
    expect(container.querySelector('[role="slider"]')?.getAttribute("aria-valuenow")).toBe("3");
    rerender(<SketchRating value={3} readOnly />);
    expect(container.querySelector('[role="img"]')).toBeTruthy();
  });

  it("moves with the arrow keys and Home/End", async () => {
    const { container } = render(<SketchRating defaultValue={2} />);
    const slider = container.querySelector('[role="slider"]') as HTMLElement;
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    expect(slider.getAttribute("aria-label")).toBe("Rating: 3 of 5");
    await userEvent.keyboard("{End}");
    expect(slider.getAttribute("aria-label")).toBe("Rating: 5 of 5");
  });
});
