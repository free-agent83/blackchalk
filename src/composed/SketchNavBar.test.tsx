import { describe, expect, it } from "vitest";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { SketchNavBar } from "./SketchNavBar";

describe("SketchNavBar", () => {
  it("shows the title and the action slot", () => {
    render(<SketchNavBar title="Inbox"><button>New</button></SketchNavBar>);
    expect(screen.getByText("Inbox")).toBeTruthy();
    expect(screen.getByRole("button", { name: "New" })).toBeTruthy();
  });

  it("forwards its ref, passes native props, and merges className and style", () => {
    const ref = createRef<HTMLDivElement>();
    render(<SketchNavBar ref={ref} title="T" id="nb" data-testid="nb" className="mine" style={{ color: "red" }} />);
    expect(ref.current).toBe(screen.getByTestId("nb"));
    expect(ref.current?.id).toBe("nb");
    expect(ref.current?.className).toContain("mine");
    expect(ref.current?.style.color).toBe("red");
  });
});
