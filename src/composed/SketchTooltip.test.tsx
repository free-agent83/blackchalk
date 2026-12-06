import { describe, expect, it } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchTooltip, SketchTooltipProvider } from "./SketchTooltip";
import { SketchButton } from "../primitives/SketchButton";

describe("SketchTooltip", () => {
  it("shows on keyboard focus, describes the trigger, and hides on blur", async () => {
    render(
      <SketchTooltip content="Saves your changes">
        <SketchButton>Save</SketchButton>
      </SketchTooltip>,
    );
    expect(screen.queryByRole("tooltip")).toBeNull();
    await userEvent.tab();
    const trigger = screen.getByRole("button", { name: "Save" });
    expect(document.activeElement).toBe(trigger);
    const tip = await screen.findByRole("tooltip");
    expect(tip.textContent).toBe("Saves your changes");
    expect(trigger.getAttribute("aria-describedby")).toBe(tip.id);
    await userEvent.tab();
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
  });

  it("shows after a hover delay and hides on leave", async () => {
    render(
      <SketchTooltipProvider delayDuration={20}>
        <SketchTooltip content="Hover hint"><SketchButton>Hover</SketchButton></SketchTooltip>
      </SketchTooltipProvider>,
    );
    await userEvent.hover(screen.getByRole("button", { name: "Hover" }));
    expect(await screen.findByRole("tooltip")).toBeTruthy();
    await userEvent.unhover(screen.getByRole("button", { name: "Hover" }));
    // Radix keeps a tooltip open while the pointer crosses the gap to it; move well away.
    await userEvent.pointer({ target: document.body, coords: { clientX: 900, clientY: 900 } });
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
  });

  it("closes on Escape", async () => {
    render(<SketchTooltip content="Hint"><SketchButton>Go</SketchButton></SketchTooltip>);
    await userEvent.tab();
    await screen.findByRole("tooltip");
    await act(async () => {
      await userEvent.keyboard("{Escape}");
    });
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
  });

  it("takes a side and carries it as data-side", async () => {
    render(<SketchTooltip content="Below" side="bottom" open><SketchButton>Go</SketchButton></SketchTooltip>);
    const tip = (await screen.findAllByText("Below"))[0].closest("[data-side]");
    expect(tip?.getAttribute("data-side")).toMatch(/bottom|top/); // flips when jsdom reports no room
  });

  it("wraps a plain-text child in a focusable span", async () => {
    render(<SketchTooltip content="About">text trigger</SketchTooltip>);
    await userEvent.tab();
    expect(await screen.findByRole("tooltip")).toBeTruthy();
  });
});
