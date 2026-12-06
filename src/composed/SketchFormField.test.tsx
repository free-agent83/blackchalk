import { describe, expect, it } from "vitest";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { SketchFormField } from "./SketchFormField";
import { SketchInput } from "../primitives/SketchInput";
import { SketchCheckbox } from "../primitives/SketchCheckbox";

describe("SketchFormField", () => {
  it("forwards its ref to the root div and passes native props", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <SketchFormField ref={ref} label="Name" data-testid="ff" className="mine">
        <SketchInput />
      </SketchFormField>,
    );
    expect(ref.current).toBe(screen.getByTestId("ff"));
    expect(ref.current?.className).toContain("mine");
  });

  it("names the control with the label", () => {
    render(
      <SketchFormField label="Email">
        <SketchInput placeholder="you@example.com" />
      </SketchFormField>,
    );
    expect(screen.getByRole("textbox", { name: "Email" })).toBeTruthy();
  });

  it("an error sets invalid and aria-describedby on the control", () => {
    render(
      <SketchFormField label="Email" description="Used to sign in." error="Enter a valid email">
        <SketchInput />
      </SketchFormField>,
    );
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.hasAttribute("data-invalid")).toBe(true);
    const ids = input.getAttribute("aria-describedby")!.split(" ");
    expect(ids).toHaveLength(2);
    expect(document.getElementById(ids[0])?.textContent).toBe("Used to sign in.");
    expect(document.getElementById(ids[1])?.textContent).toBe("Enter a valid email");
  });

  it("is valid and undescribed without an error or description", () => {
    render(
      <SketchFormField label="Email">
        <SketchInput />
      </SketchFormField>,
    );
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input.hasAttribute("aria-invalid")).toBe(false);
    expect(input.hasAttribute("aria-describedby")).toBe(false);
  });

  it("keeps the control's own id and describedby, and marks it required", () => {
    render(
      <SketchFormField label="Email" required error="Bad">
        <SketchInput id="mine" aria-describedby="extra" />
      </SketchFormField>,
    );
    const input = screen.getByRole("textbox") as HTMLInputElement;
    expect(input.id).toBe("mine");
    expect(input.required).toBe(true);
    expect(input.getAttribute("aria-describedby")!.split(" ")[0]).toBe("extra");
    expect((screen.getByText("Email").closest("label") as HTMLLabelElement).htmlFor).toBe("mine");
  });

  it("wires a checkbox too", () => {
    render(
      <SketchFormField label="Terms" error="Required">
        <SketchCheckbox name="t" />
      </SketchFormField>,
    );
    const c = screen.getByRole("checkbox", { name: "Terms" });
    expect(c.getAttribute("aria-invalid")).toBe("true");
  });

  it("shows an error with a warning mark and no underline", () => {
    render(
      <SketchFormField label="Email" error="Please enter a valid email">
        <SketchInput />
      </SketchFormField>,
    );
    const msg = screen.getByText("Please enter a valid email");
    const row = msg.parentElement as HTMLElement;
    expect(row.querySelector("svg")).not.toBeNull();
    expect(row.style.textDecoration).toBe("");
    expect(screen.getByRole("textbox").getAttribute("aria-invalid")).toBe("true");
  });
});
