import { describe, expect, it } from "vitest";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { SketchKbd } from "./SketchKbd";

describe("SketchKbd", () => {
  it("is a <kbd> that takes no focus", () => {
    render(<SketchKbd>⌘K</SketchKbd>);
    const kbd = screen.getByText("⌘K").closest("kbd")!;
    expect(kbd).toBeTruthy();
    expect(kbd.getAttribute("tabindex")).toBeNull();
    expect(kbd.getAttribute("data-size")).toBe("md");
  });

  it("forwards its ref and native props, and merges style", () => {
    const ref = createRef<HTMLElement>();
    render(
      <SketchKbd ref={ref} id="k" size="sm" className="mine" data-testid="kbd" style={{ minWidth: 40 }}>
        K
      </SketchKbd>,
    );
    expect(ref.current).toBe(screen.getByTestId("kbd"));
    expect(ref.current?.tagName).toBe("KBD");
    expect(ref.current?.id).toBe("k");
    expect(ref.current?.className).toBe("mine");
    expect(ref.current?.style.minWidth).toBe("40px");
    expect(ref.current?.getAttribute("data-size")).toBe("sm");
  });
});
