import { describe, expect, it } from "vitest";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchLabel } from "./SketchLabel";
import { SketchInput } from "./SketchInput";

describe("SketchLabel", () => {
  it("names its control and focuses it on click", async () => {
    render(
      <>
        <SketchLabel htmlFor="n">Name</SketchLabel>
        <SketchInput id="n" />
      </>,
    );
    await userEvent.click(screen.getByText("Name"));
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Name" }));
  });

  it("forwards its ref and passes native props, merging style", () => {
    const ref = createRef<HTMLLabelElement>();
    render(
      <SketchLabel ref={ref} className="mine" data-testid="l" title="t" style={{ marginTop: 4 }}>
        Name
      </SketchLabel>,
    );
    const label = screen.getByTestId("l");
    expect(ref.current).toBe(label);
    expect(label.tagName).toBe("LABEL");
    expect(label.className).toBe("mine");
    expect(label.title).toBe("t");
    expect(label.style.marginTop).toBe("4px");
    expect(label.style.fontWeight).toBe("600");
  });

  it("marks required with an asterisk hidden from screen readers, and shows size and disabled", () => {
    render(
      <SketchLabel required disabled size="lg" data-testid="l">
        Email
      </SketchLabel>,
    );
    const label = screen.getByTestId("l");
    expect(label.querySelector('[aria-hidden="true"]')?.textContent).toBe(" *");
    expect(label.dataset.size).toBe("lg");
    expect(label.hasAttribute("data-disabled")).toBe(true);
  });
});
