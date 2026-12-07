import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { SketchModal, SketchModalTitle, SketchModalDescription, SketchModalClose } from "./SketchModal";
import { SketchDrawer } from "./SketchDrawer";
import { SketchDialog } from "../primitives/SketchDialog";
import { SketchButton } from "../primitives/SketchButton";
import { SketchPortalProvider } from "../_portal/SketchPortalProvider";

function Controlled({ onClose }: { onClose?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <SketchButton onClick={() => setOpen(true)}>Open</SketchButton>
      <SketchModal open={open} onClose={() => { setOpen(false); onClose?.(); }} title="Delete project?">
        <p>Body text</p>
        <SketchButton>Confirm</SketchButton>
      </SketchModal>
    </>
  );
}

describe("SketchModal", () => {
  it("opens, is named by its title and moves focus inside", async () => {
    render(<Controlled />);
    await userEvent.click(screen.getByRole("button", { name: "Open" }));
    const dialog = screen.getByRole("dialog", { name: "Delete project?" });
    expect(dialog.getAttribute("data-state")).toBe("open");
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it("closes on Escape and returns focus to what opened it", async () => {
    const onClose = vi.fn();
    render(<Controlled onClose={onClose} />);
    const opener = screen.getByRole("button", { name: "Open" });
    await userEvent.click(opener);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(document.activeElement).toBe(opener));
  });

  it("closes on an outside click, and on its close button", async () => {
    render(<Controlled />);
    const opener = screen.getByRole("button", { name: "Open" });
    await userEvent.click(opener);
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    await userEvent.click(opener);
    await userEvent.click(document.querySelector("[data-backdrop]")!);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("keeps Tab inside the dialog", async () => {
    render(<Controlled />);
    await userEvent.click(screen.getByRole("button", { name: "Open" }));
    const dialog = screen.getByRole("dialog");
    for (let i = 0; i < 5; i++) {
      await userEvent.tab();
      expect(dialog.contains(document.activeElement)).toBe(true);
    }
  });

  it("opens from a trigger when uncontrolled and reports onOpenChange", async () => {
    const onOpenChange = vi.fn();
    render(
      <SketchModal trigger={<SketchButton>Launch</SketchButton>} onOpenChange={onOpenChange} aria-label="Launch pad">
        <p>Inside</p>
      </SketchModal>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Launch" }));
    expect(screen.getByRole("dialog", { name: "Launch pad" })).toBeTruthy();
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("wires SketchModalTitle and SketchModalDescription to aria-labelledby and -describedby", async () => {
    render(
      <SketchModal defaultOpen>
        <SketchModalTitle>Invite a teammate</SketchModalTitle>
        <SketchModalDescription>They get an email.</SketchModalDescription>
        <SketchModalClose><SketchButton>Done</SketchButton></SketchModalClose>
      </SketchModal>,
    );
    const dialog = screen.getByRole("dialog", { name: "Invite a teammate" });
    expect(dialog.getAttribute("aria-describedby")).toBe(screen.getByText("They get an email.").id);
    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("points aria-describedby at nothing when there is no description", () => {
    render(<SketchModal defaultOpen aria-label="Plain"><p>Hi</p></SketchModal>);
    expect(screen.getByRole("dialog").hasAttribute("aria-describedby")).toBe(false);
  });

  it("forwards its ref and native props to the panel", () => {
    const ref = { current: null as HTMLDivElement | null };
    render(<SketchModal open ref={ref} aria-label="Ref" data-testid="panel" id="m1"><p>x</p></SketchModal>);
    expect(ref.current).toBe(screen.getByRole("dialog"));
    expect(ref.current?.id).toBe("m1");
  });

  it("portals into `container` and into a SketchPortalProvider", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const { unmount } = render(<SketchModal open container={host} aria-label="A"><p>x</p></SketchModal>);
    expect(host.contains(screen.getByRole("dialog"))).toBe(true);
    unmount();
    const { unmount: u2 } = render(
      <SketchPortalProvider container={host}>
        <SketchModal open aria-label="B"><p>x</p></SketchModal>
      </SketchPortalProvider>,
    );
    expect(host.contains(screen.getByRole("dialog"))).toBe(true);
    u2();
    host.remove();
  });

  it("leaves the page's scroll alone with lockScroll={false}", () => {
    document.body.removeAttribute("style");
    const { unmount } = render(<SketchModal open lockScroll={false} aria-label="Free"><p>x</p></SketchModal>);
    expect(document.body.style.overflow).not.toBe("hidden");
    unmount();
  });
});

describe("SketchDrawer", () => {
  it("opens from a trigger, reports its side and closes on Escape", async () => {
    render(
      <SketchDrawer side="left" title="Filters" trigger={<SketchButton>Filters</SketchButton>}>
        <p>Drawer body</p>
      </SketchDrawer>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Filters" }));
    const dialog = screen.getByRole("dialog", { name: "Filters" });
    expect(dialog.getAttribute("data-side")).toBe("left");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("SketchDialog", () => {
  it("is non-modal: an outside click does not close it, Escape does", async () => {
    const onOpenChange = vi.fn();
    render(
      <>
        <button>Outside</button>
        <SketchDialog open onOpenChange={onOpenChange} aria-label="Quiet"><p>Hi</p></SketchDialog>
      </>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Outside" }));
    expect(onOpenChange).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("locks the page's scroll while a modal dialog is open, backdrop or not", async () => {
    const { rerender } = render(
      <SketchDialog open modal aria-label="Without backdrop">
        <p>Body</p>
      </SketchDialog>,
    );
    await waitFor(() => expect(document.body.hasAttribute("data-scroll-locked")).toBe(true));
    rerender(
      <SketchDialog open={false} modal aria-label="Without backdrop">
        <p>Body</p>
      </SketchDialog>,
    );
    await waitFor(() => expect(document.body.hasAttribute("data-scroll-locked")).toBe(false));
    rerender(
      <SketchDialog open modal lockScroll={false} aria-label="Free scroll">
        <p>Body</p>
      </SketchDialog>,
    );
    await screen.findByRole("dialog");
    expect(document.body.hasAttribute("data-scroll-locked")).toBe(false);
  });
});
