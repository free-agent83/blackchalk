import { describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchTab } from "./SketchTab";

describe("SketchTab", () => {
  it("is a tab button that reflects `active` on its own", () => {
    render(<SketchTab active>One</SketchTab>);
    const t = screen.getByRole("tab", { name: "One" });
    expect(t.tagName).toBe("BUTTON");
    expect(t.getAttribute("aria-selected")).toBe("true");
    expect(t.getAttribute("data-state")).toBe("active");
  });

  it("calls onClick with the event, and activates with Enter and Space", async () => {
    const onClick = vi.fn();
    render(<SketchTab onClick={onClick}>One</SketchTab>);
    await userEvent.click(screen.getByRole("tab"));
    screen.getByRole("tab").focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(3);
    expect(onClick.mock.calls[0][0]).toBeTruthy();
  });

  it("forwards its ref, passes native props and merges className and style", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<SketchTab ref={ref} id="x" title="Hi" className="mine" style={{ color: "red" }} disabled>One</SketchTab>);
    expect(ref.current?.id).toBe("x");
    expect(ref.current?.title).toBe("Hi");
    expect(ref.current?.className).toContain("mine");
    expect(ref.current?.style.color).toBe("red");
    expect(ref.current?.disabled).toBe(true);
    expect(ref.current?.hasAttribute("data-disabled")).toBe(true);
  });

  it("reserves its bold width so the active tab does not resize", () => {
    render(<SketchTab>Archived</SketchTab>);
    const label = screen.getByRole("tab", { name: "Archived" }).querySelector(".sketch-tab-label");
    expect(label?.getAttribute("data-text")).toBe("Archived");
  });
});
