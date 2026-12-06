import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchPopover, SketchPopoverTrigger, SketchPopoverContent, SketchPopoverClose } from "./SketchPopover";
import { SketchButton } from "../primitives/SketchButton";

function Fixture(props: { onOpenChange?: (o: boolean) => void }) {
  return (
    <SketchPopover onOpenChange={props.onOpenChange}>
      <SketchPopoverTrigger><SketchButton>Open</SketchButton></SketchPopoverTrigger>
      <SketchPopoverContent aria-label="Panel">
        <p>Inside</p>
        <SketchPopoverClose><SketchButton>Done</SketchButton></SketchPopoverClose>
      </SketchPopoverContent>
    </SketchPopover>
  );
}

describe("SketchPopover", () => {
  it("opens from its trigger and reports it", async () => {
    const onOpenChange = vi.fn();
    render(<Fixture onOpenChange={onOpenChange} />);
    const trigger = screen.getByRole("button", { name: "Open" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    await userEvent.click(trigger);
    expect(screen.getByText("Inside")).toBeTruthy();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    render(<Fixture />);
    const trigger = screen.getByRole("button", { name: "Open" });
    await userEvent.click(trigger);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByText("Inside")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("closes from a close button inside", async () => {
    render(<Fixture />);
    await userEvent.click(screen.getByRole("button", { name: "Open" }));
    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByText("Inside")).toBeNull();
  });
});
