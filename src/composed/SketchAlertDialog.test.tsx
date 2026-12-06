import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  SketchAlertDialog,
  SketchAlertDialogTrigger,
  SketchAlertDialogContent,
  SketchAlertDialogTitle,
  SketchAlertDialogDescription,
  SketchAlertDialogFooter,
  SketchAlertDialogCancel,
  SketchAlertDialogAction,
  type SketchAlertDialogProps,
} from "./SketchAlertDialog";
import { SketchButton } from "../primitives/SketchButton";
import { SketchPortalProvider } from "../_portal/SketchPortalProvider";

function Confirm({ onAction, ...root }: SketchAlertDialogProps & { onAction?: () => void }) {
  return (
    <SketchAlertDialog {...root}>
      <SketchAlertDialogTrigger><SketchButton>Delete project</SketchButton></SketchAlertDialogTrigger>
      <SketchAlertDialogContent>
        <SketchAlertDialogTitle>Delete this project?</SketchAlertDialogTitle>
        <SketchAlertDialogDescription>This cannot be undone.</SketchAlertDialogDescription>
        <SketchAlertDialogFooter>
          <SketchAlertDialogCancel>Cancel</SketchAlertDialogCancel>
          <SketchAlertDialogAction onClick={onAction}>Delete</SketchAlertDialogAction>
        </SketchAlertDialogFooter>
      </SketchAlertDialogContent>
    </SketchAlertDialog>
  );
}

const trigger = () => screen.getByRole("button", { name: "Delete project" });
const dialog = () => screen.queryByRole("alertdialog");

describe("SketchAlertDialog", () => {
  it("is a named, described alertdialog with focus on Cancel", async () => {
    const onOpenChange = vi.fn();
    render(<Confirm onOpenChange={onOpenChange} />);
    await userEvent.click(trigger());
    const panel = screen.getByRole("alertdialog", { name: "Delete this project?" });
    const description = document.getElementById(panel.getAttribute("aria-describedby")!);
    expect(description?.textContent).toBe("This cannot be undone.");
    await waitFor(() => expect(document.activeElement?.textContent).toBe("Cancel"));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
  });

  it("stays open on an outside click", async () => {
    render(<Confirm />);
    await userEvent.click(trigger());
    await userEvent.click(document.querySelector<HTMLElement>("[data-backdrop]")!);
    expect(dialog()).toBeTruthy();
  });

  it("cancels on Escape and returns focus to the trigger", async () => {
    const onAction = vi.fn();
    render(<Confirm onAction={onAction} />);
    await userEvent.click(trigger());
    await userEvent.keyboard("{Escape}");
    expect(dialog()).toBeNull();
    expect(onAction).not.toHaveBeenCalled();
    await waitFor(() => expect(document.activeElement).toBe(trigger()));
  });

  it("closes from either button, running the action only from the action", async () => {
    const onAction = vi.fn();
    render(<Confirm onAction={onAction} />);
    await userEvent.click(trigger());
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(dialog()).toBeNull();
    expect(onAction).not.toHaveBeenCalled();
    await userEvent.click(trigger());
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(dialog()).toBeNull();
  });

  it("stays open when the action's click is prevented", async () => {
    render(
      <SketchAlertDialog defaultOpen>
        <SketchAlertDialogContent>
          <SketchAlertDialogTitle>Publish?</SketchAlertDialogTitle>
          <SketchAlertDialogDescription>Everyone will see it.</SketchAlertDialogDescription>
          <SketchAlertDialogCancel>Cancel</SketchAlertDialogCancel>
          <SketchAlertDialogAction onClick={(e) => e.preventDefault()}>Publish</SketchAlertDialogAction>
        </SketchAlertDialogContent>
      </SketchAlertDialog>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Publish" }));
    expect(dialog()).toBeTruthy();
  });

  it("follows a controlled open prop and gives focus back without a trigger", async () => {
    const onOpenChange = vi.fn();
    function Fixture() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button onClick={() => setOpen(true)}>Ask</button>
          <SketchAlertDialog open={open} onOpenChange={(v) => { onOpenChange(v); setOpen(v); }}>
            <SketchAlertDialogContent>
              <SketchAlertDialogTitle>Sign out?</SketchAlertDialogTitle>
              <SketchAlertDialogDescription>You can sign back in.</SketchAlertDialogDescription>
              <SketchAlertDialogCancel>Cancel</SketchAlertDialogCancel>
            </SketchAlertDialogContent>
          </SketchAlertDialog>
        </>
      );
    }
    render(<Fixture />);
    const ask = screen.getByRole("button", { name: "Ask" });
    await userEvent.click(ask);
    expect(dialog()).toBeTruthy();
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    await waitFor(() => expect(document.activeElement).toBe(ask));
  });

  it("does not close while controlled open stays true", async () => {
    render(<Confirm open />);
    await userEvent.keyboard("{Escape}");
    expect(dialog()).toBeTruthy();
  });

  it("forwards refs and native props, and portals into the provider's container", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const content = { current: null as HTMLDivElement | null };
    const cancel = { current: null as HTMLElement | null };
    render(
      <SketchPortalProvider container={host}>
        <SketchAlertDialog defaultOpen>
          <SketchAlertDialogContent ref={content} data-testid="panel">
            <SketchAlertDialogTitle>Title</SketchAlertDialogTitle>
            <SketchAlertDialogDescription>Text</SketchAlertDialogDescription>
            <SketchAlertDialogCancel ref={cancel} id="no">No</SketchAlertDialogCancel>
          </SketchAlertDialogContent>
        </SketchAlertDialog>
      </SketchPortalProvider>,
    );
    expect(content.current).toBe(screen.getByTestId("panel"));
    expect(host.contains(content.current)).toBe(true);
    expect(cancel.current?.id).toBe("no");
    host.remove();
  });
});
