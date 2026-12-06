import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  SketchHoverCard,
  SketchHoverCardTrigger,
  SketchHoverCardContent,
  type SketchHoverCardProps,
} from "./SketchHoverCard";
import { SketchPortalProvider } from "../_portal/SketchPortalProvider";

function Card(props: SketchHoverCardProps) {
  return (
    <SketchHoverCard openDelay={0} closeDelay={0} {...props}>
      <SketchHoverCardTrigger><a href="#sam">Sam</a></SketchHoverCardTrigger>
      <SketchHoverCardContent>Profile preview</SketchHoverCardContent>
    </SketchHoverCard>
  );
}

const card = () => screen.queryByText("Profile preview");

describe("SketchHoverCard", () => {
  it("opens on keyboard focus without taking it, and closes on blur", async () => {
    const onOpenChange = vi.fn();
    render(<><Card onOpenChange={onOpenChange} /><button>Next</button></>);
    await userEvent.tab();
    await waitFor(() => expect(card()).toBeTruthy());
    expect(document.activeElement?.textContent).toBe("Sam");
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    await userEvent.tab();
    await waitFor(() => expect(card()).toBeNull());
  });

  it("opens on hover and closes on Escape, leaving focus alone", async () => {
    render(<Card />);
    const link = screen.getByRole("link", { name: "Sam" });
    await userEvent.hover(link);
    await waitFor(() => expect(card()).toBeTruthy());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(card()).toBeNull());
    expect(document.activeElement).toBe(document.body);
  });

  it("waits for its delay", async () => {
    render(<Card openDelay={60_000} />);
    fireEvent.focus(screen.getByRole("link"));
    expect(card()).toBeNull();
  });

  it("is controlled by open", async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(<Card open={false} onOpenChange={onOpenChange} />);
    await userEvent.tab();
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(true));
    expect(card()).toBeNull();
    rerender(<Card open onOpenChange={onOpenChange} />);
    expect(card()).toBeTruthy();
  });

  it("forwards refs and native props and portals into the provider's container", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const trigger = { current: null as HTMLAnchorElement | null };
    const content = { current: null as HTMLDivElement | null };
    render(
      <SketchPortalProvider container={host}>
        <SketchHoverCard defaultOpen>
          <SketchHoverCardTrigger ref={trigger} data-testid="who"><a href="#sam">Sam</a></SketchHoverCardTrigger>
          <SketchHoverCardContent ref={content} id="preview" className="mine">Preview</SketchHoverCardContent>
        </SketchHoverCard>
      </SketchPortalProvider>,
    );
    expect(trigger.current).toBe(screen.getByTestId("who"));
    expect(content.current?.id).toBe("preview");
    expect(content.current?.className).toBe("mine");
    expect(host.contains(content.current)).toBe(true);
    host.remove();
  });
});
