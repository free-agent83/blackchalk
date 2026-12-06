import { describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchCollapsible, SketchCollapsibleTrigger, SketchCollapsibleContent } from "./SketchCollapsible";
import { SketchButton } from "../primitives/SketchButton";

const Demo = (props: React.ComponentProps<typeof SketchCollapsible>) => (
  <SketchCollapsible {...props}>
    <SketchCollapsibleTrigger>
      <SketchButton>Advanced</SketchButton>
    </SketchCollapsibleTrigger>
    <SketchCollapsibleContent data-testid="content">
      <input aria-label="Timeout" />
    </SketchCollapsibleContent>
  </SketchCollapsible>
);
const trigger = () => screen.getByRole("button", { name: "Advanced" });
// The inner box is the caller's; its parent is the region that opens and closes.
const region = () => screen.getByTestId("content").parentElement!;

describe("SketchCollapsible", () => {
  it("starts closed, with the content mounted but inert", () => {
    render(<Demo />);
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    expect(trigger().getAttribute("data-state")).toBe("closed");
    expect(region().hasAttribute("inert")).toBe(true);
    expect(region().hasAttribute("hidden")).toBe(false);
  });

  it("toggles with click, Enter and Space, and points the trigger at the region", async () => {
    const onOpenChange = vi.fn();
    render(<Demo onOpenChange={onOpenChange} />);
    await userEvent.click(trigger());
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(region().hasAttribute("inert")).toBe(false);
    expect(trigger().getAttribute("aria-controls")).toBe(region().id);
    trigger().focus();
    await userEvent.keyboard("{Enter}");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    await userEvent.keyboard(" ");
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
  });

  it("keeps what was typed while closed", async () => {
    render(<Demo defaultOpen />);
    await userEvent.type(screen.getByLabelText("Timeout"), "30");
    await userEvent.click(trigger());
    await userEvent.click(trigger());
    expect((screen.getByLabelText("Timeout") as HTMLInputElement).value).toBe("30");
  });

  it("renders from open when controlled", async () => {
    const onOpenChange = vi.fn();
    render(<Demo open={false} onOpenChange={onOpenChange} />);
    await userEvent.click(trigger());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
  });

  it("does not open when disabled", async () => {
    render(<Demo disabled />);
    await userEvent.click(trigger());
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    expect((trigger() as HTMLButtonElement).disabled).toBe(true);
  });

  it("forwards refs and native props on all three parts", () => {
    const root = createRef<HTMLDivElement>();
    const button = createRef<HTMLButtonElement>();
    const content = createRef<HTMLDivElement>();
    render(
      <SketchCollapsible ref={root} id="c" data-testid="root" className="mine">
        <SketchCollapsibleTrigger ref={button}>
          <button type="button">More</button>
        </SketchCollapsibleTrigger>
        <SketchCollapsibleContent ref={content} id="inner" className="body">
          text
        </SketchCollapsibleContent>
      </SketchCollapsible>,
    );
    expect(root.current).toBe(screen.getByTestId("root"));
    expect(root.current?.id).toBe("c");
    expect(root.current?.className).toBe("mine");
    expect(button.current).toBe(screen.getByRole("button", { name: "More" }));
    expect(content.current?.id).toBe("inner");
    expect(content.current?.className).toBe("body");
  });
});
