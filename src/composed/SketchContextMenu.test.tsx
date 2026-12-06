import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  SketchContextMenu,
  SketchContextMenuTrigger,
  SketchContextMenuContent,
  SketchContextMenuItem,
  SketchContextMenuCheckboxItem,
  SketchContextMenuSub,
  SketchContextMenuSubTrigger,
  SketchContextMenuSubContent,
  type SketchContextMenuProps,
} from "./SketchContextMenu";

function Menu({ onCopy, ...root }: SketchContextMenuProps & { onCopy?: () => void }) {
  const [hidden, setHidden] = useState(false);
  return (
    <SketchContextMenu {...root}>
      <SketchContextMenuTrigger><div data-testid="area">report.pdf</div></SketchContextMenuTrigger>
      <SketchContextMenuContent>
        <SketchContextMenuItem onSelect={onCopy} shortcut="⌘C">Copy</SketchContextMenuItem>
        <SketchContextMenuItem disabled>Paste</SketchContextMenuItem>
        <SketchContextMenuCheckboxItem checked={hidden} onCheckedChange={setHidden}>Hidden</SketchContextMenuCheckboxItem>
        <SketchContextMenuSub>
          <SketchContextMenuSubTrigger>Move to</SketchContextMenuSubTrigger>
          <SketchContextMenuSubContent><SketchContextMenuItem>Inbox</SketchContextMenuItem></SketchContextMenuSubContent>
        </SketchContextMenuSub>
      </SketchContextMenuContent>
    </SketchContextMenu>
  );
}

const area = () => screen.getByTestId("area");
const rightClick = () => fireEvent.contextMenu(area(), { clientX: 10, clientY: 10 });

describe("SketchContextMenu", () => {
  it("opens on right-click, names the menu and reports it", async () => {
    const onOpenChange = vi.fn();
    render(<Menu onOpenChange={onOpenChange} />);
    expect(screen.queryByRole("menu")).toBeNull();
    rightClick();
    expect(await screen.findByRole("menu", { name: "Context menu" })).toBeTruthy();
    expect(area().getAttribute("data-state")).toBe("open");
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
  });

  it("moves with the arrow keys, skips disabled items and selects with Enter", async () => {
    const onCopy = vi.fn();
    render(<Menu onCopy={onCopy} />);
    rightClick();
    await screen.findByRole("menu");
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toContain("Copy");
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toBe("Hidden");
    await userEvent.keyboard("{ArrowUp}{Enter}");
    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("closes on Escape and returns focus to the area", async () => {
    render(<Menu />);
    area().focus();
    rightClick();
    await screen.findByRole("menu");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(area()));
  });

  it("shares the dropdown's checkbox and submenu behaviour", async () => {
    render(<Menu />);
    rightClick();
    await userEvent.click(await screen.findByRole("menuitemcheckbox", { name: "Hidden" }));
    rightClick();
    expect((await screen.findByRole("menuitemcheckbox", { name: "Hidden" })).getAttribute("aria-checked")).toBe("true");
    screen.getByRole("menuitem", { name: "Move to" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(await screen.findByRole("menuitem", { name: "Inbox" })).toBeTruthy();
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(screen.queryByRole("menuitem", { name: "Inbox" })).toBeNull());
  });

  it("can be closed from code when controlled", async () => {
    function Fixture() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Menu open={open} onOpenChange={setOpen} onCopy={() => {}} />
          <output>{String(open)}</output>
          <button onClick={() => setOpen(false)}>Close it</button>
        </>
      );
    }
    render(<Fixture />);
    rightClick();
    await screen.findByRole("menu");
    expect(document.querySelector("output")!.textContent).toBe("true");
    fireEvent.click(screen.getByText("Close it"));
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("makes the area focusable with the halo, and forwards refs and native props", async () => {
    const trigger = { current: null as HTMLSpanElement | null };
    const content = { current: null as HTMLDivElement | null };
    render(
      <SketchContextMenu>
        <SketchContextMenuTrigger ref={trigger} id="row"><div className="mine">Row</div></SketchContextMenuTrigger>
        <SketchContextMenuContent ref={content} data-testid="menu" aria-label="Row actions">
          <SketchContextMenuItem>Open</SketchContextMenuItem>
        </SketchContextMenuContent>
      </SketchContextMenu>,
    );
    const row = screen.getByText("Row");
    expect(trigger.current).toBe(row);
    expect(row.id).toBe("row");
    expect(row.tabIndex).toBe(0);
    expect(row.className).toBe("sketch-kb-focus mine");
    expect(row.querySelector(".sketch-focus-halo")).toBeTruthy();
    fireEvent.contextMenu(row);
    expect(await screen.findByRole("menu", { name: "Row actions" })).toBe(content.current);
  });
});
