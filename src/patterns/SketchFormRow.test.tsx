import { describe, expect, it } from "vitest";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { SketchFormRow } from "./SketchFormRow";
import { SketchInput } from "../primitives/SketchInput";

describe("SketchFormRow", () => {
  it("forwards its ref and passes native props", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <SketchFormRow ref={ref} label="Name" data-testid="row" id="r">
        <SketchInput />
      </SketchFormRow>,
    );
    expect(ref.current).toBe(screen.getByTestId("row"));
    expect(ref.current?.id).toBe("r");
  });

  it("labels the control and describes it", () => {
    render(
      <SketchFormRow label="Email" description="Used to sign in.">
        <SketchInput />
      </SketchFormRow>,
    );
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(document.getElementById(input.getAttribute("aria-describedby")!)?.textContent).toBe("Used to sign in.");
  });

  it("an error sets invalid on the control", () => {
    render(
      <SketchFormRow label="Email" error="Bad email">
        <SketchInput />
      </SketchFormRow>,
    );
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBeTruthy();
  });
});
