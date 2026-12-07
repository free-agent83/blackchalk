import { describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchButton } from "./SketchButton";

describe("SketchButton", () => {
  it("is a button that does not submit a form unless asked", async () => {
    const onSubmit = vi.fn((e: Event) => e.preventDefault());
    render(
      <form onSubmit={(e) => onSubmit(e.nativeEvent)}>
        <SketchButton>Cancel</SketchButton>
        <SketchButton type="submit">Save</SketchButton>
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("forwards its ref to the button element", () => {
    const ref = createRef<HTMLElement>();
    render(<SketchButton ref={ref}>Go</SketchButton>);
    expect(ref.current?.tagName).toBe("BUTTON");
  });

  it("passes native props through and merges className", () => {
    render(
      <SketchButton id="go" name="intent" data-testid="b" title="Go now" className="mine">
        Go
      </SketchButton>,
    );
    const b = screen.getByTestId("b");
    expect(b.id).toBe("go");
    expect(b.getAttribute("name")).toBe("intent");
    expect(b.title).toBe("Go now");
    expect(b.className).toContain("mine");
    expect(b.className).toContain("sketch-interactive");
  });

  it("shows variant, size and state as data attributes", () => {
    render(
      <SketchButton variant="primary" size="lg" disabled>
        Go
      </SketchButton>,
    );
    const b = screen.getByRole("button");
    expect(b.dataset.variant).toBe("primary");
    expect(b.dataset.size).toBe("lg");
    expect(b.hasAttribute("data-disabled")).toBe(true);
  });

  it("is activated by Enter and Space", async () => {
    const onClick = vi.fn();
    render(<SketchButton onClick={onClick}>Go</SketchButton>);
    screen.getByRole("button").focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("blocks clicks while loading and says it is busy", async () => {
    const onClick = vi.fn();
    render(<SketchButton loading onClick={onClick}>Save</SketchButton>);
    const b = screen.getByRole("button");
    await userEvent.click(b);
    expect(onClick).not.toHaveBeenCalled();
    expect(b.getAttribute("aria-busy")).toBe("true");
  });

  it("renders as a link with as='a'", () => {
    render(
      <SketchButton as="a" href="/pricing">
        Pricing
      </SketchButton>,
    );
    const a = screen.getByRole("link", { name: "Pricing" });
    expect(a.getAttribute("href")).toBe("/pricing");
    expect(a.hasAttribute("type")).toBe(false);
  });

  it("looks pressed while the overlay it opens is open", () => {
    const { rerender } = render(<SketchButton aria-haspopup="menu" aria-expanded="false">Menu</SketchButton>);
    const b = screen.getByRole("button", { name: "Menu" });
    expect(b.hasAttribute("data-pressed")).toBe(false);
    rerender(<SketchButton aria-haspopup="menu" aria-expanded="true">Menu</SketchButton>);
    expect(b.hasAttribute("data-pressed")).toBe(true);
    // A disclosure button (no popup) stays unpressed while expanded.
    rerender(<SketchButton aria-expanded="true">Menu</SketchButton>);
    expect(b.hasAttribute("data-pressed")).toBe(false);
    rerender(<SketchButton data-state="open">Menu</SketchButton>);
    expect(b.hasAttribute("data-pressed")).toBe(true);
    rerender(<SketchButton data-state="closed">Menu</SketchButton>);
    expect(b.hasAttribute("data-pressed")).toBe(false);
  });
});
