import { describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchForm } from "./SketchForm";
import { SketchInput } from "../primitives/SketchInput";
import { SketchButton } from "../primitives/SketchButton";

describe("SketchForm", () => {
  it("forwards its ref to the native form and passes native props", () => {
    const ref = createRef<HTMLFormElement>();
    render(
      <SketchForm ref={ref} id="f" name="signup" noValidate data-testid="form" className="mine">
        <SketchInput aria-label="x" />
      </SketchForm>,
    );
    const f = screen.getByTestId("form") as HTMLFormElement;
    expect(ref.current).toBe(f);
    expect(f.tagName).toBe("FORM");
    expect(f.id).toBe("f");
    expect(f.name).toBe("signup");
    expect(f.noValidate).toBe(true);
    expect(f.className).toContain("mine");
  });

  it("calls onSubmit with the default already prevented", async () => {
    const onSubmit = vi.fn();
    render(
      <SketchForm onSubmit={onSubmit}>
        <SketchInput aria-label="x" defaultValue="a" name="x" />
        <SketchButton type="submit">Save</SketchButton>
      </SketchForm>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].defaultPrevented).toBe(true);
  });

  it("submits on Enter inside a field", async () => {
    const onSubmit = vi.fn();
    render(
      <SketchForm onSubmit={onSubmit}>
        <SketchInput aria-label="x" />
        <SketchButton type="submit">Save</SketchButton>
      </SketchForm>,
    );
    await userEvent.type(screen.getByLabelText("x"), "hi{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
