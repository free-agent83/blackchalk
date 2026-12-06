import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  SketchDropdownMenu,
  SketchDropdownMenuTrigger,
  SketchDropdownMenuContent,
  SketchDropdownMenuItem,
  SketchDropdownMenuCheckboxItem,
  SketchDropdownMenuRadioGroup,
  SketchDropdownMenuRadioItem,
  SketchDropdownMenuSeparator,
  SketchDropdownMenuLabel,
  SketchDropdownMenuSub,
  SketchDropdownMenuSubTrigger,
  SketchDropdownMenuSubContent,
} from "./SketchDropdownMenu";
import { SketchDropdown } from "./SketchDropdown";
import { SketchListItem } from "./SketchListItem";
import { SketchButton } from "../primitives/SketchButton";

function Menu(props: { onEdit?: () => void; onOpenChange?: (o: boolean) => void }) {
  return (
    <SketchDropdownMenu onOpenChange={props.onOpenChange}>
      <SketchDropdownMenuTrigger><SketchButton>Actions</SketchButton></SketchDropdownMenuTrigger>
      <SketchDropdownMenuContent aria-label="Actions menu">
        <SketchDropdownMenuLabel>Project</SketchDropdownMenuLabel>
        <SketchDropdownMenuItem shortcut="⌘E" onSelect={props.onEdit}>Edit</SketchDropdownMenuItem>
        <SketchDropdownMenuItem>Duplicate</SketchDropdownMenuItem>
        <SketchDropdownMenuItem disabled>Archive</SketchDropdownMenuItem>
        <SketchDropdownMenuSeparator />
        <SketchDropdownMenuItem>Delete</SketchDropdownMenuItem>
      </SketchDropdownMenuContent>
    </SketchDropdownMenu>
  );
}

const open = () => userEvent.click(screen.getByRole("button", { name: "Actions" }));

describe("SketchDropdownMenu", () => {
  it("opens from its trigger, exposes menu semantics and reports it", async () => {
    const onOpenChange = vi.fn();
    render(<Menu onOpenChange={onOpenChange} />);
    const trigger = screen.getByRole("button", { name: "Actions" });
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
    await open();
    expect(screen.getByRole("menu", { name: "Actions menu" })).toBeTruthy();
    expect(screen.getAllByRole("menuitem").map((i) => i.textContent)).toEqual(["Edit⌘E", "Duplicate", "Archive", "Delete"]);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
  });

  it("moves with the arrow keys, skips disabled items and selects with Enter", async () => {
    const onEdit = vi.fn();
    render(<Menu onEdit={onEdit} />);
    await open();
    await userEvent.keyboard("{ArrowDown}"); // first item
    expect(document.activeElement?.textContent).toContain("Edit");
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toBe("Duplicate");
    await userEvent.keyboard("{ArrowDown}"); // Archive is disabled
    expect(document.activeElement?.textContent).toBe("Delete");
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    expect(document.activeElement?.textContent).toContain("Edit");
    await userEvent.keyboard("{Enter}");
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("jumps to a matching item as you type", async () => {
    render(<Menu />);
    await open();
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("del");
    expect(document.activeElement?.textContent).toBe("Delete");
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    render(<Menu />);
    await open();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Actions" })));
  });

  it("closes on an outside click", async () => {
    render(<><Menu /><p>Elsewhere</p></>);
    await open();
    // Radix makes the page inert while a modal menu is open, so click the way a user does: pointer down on the page.
    document.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("toggles checkbox items", async () => {
    const onCheckedChange = vi.fn();
    function Fixture() {
      const [pinned, setPinned] = useState(true);
      return (
        <SketchDropdownMenu>
          <SketchDropdownMenuTrigger><SketchButton>Actions</SketchButton></SketchDropdownMenuTrigger>
          <SketchDropdownMenuContent>
            <SketchDropdownMenuCheckboxItem checked={pinned} onCheckedChange={(v) => { setPinned(v); onCheckedChange(v); }}>Pinned</SketchDropdownMenuCheckboxItem>
            <SketchDropdownMenuCheckboxItem checked={false} onCheckedChange={() => {}}>Locked</SketchDropdownMenuCheckboxItem>
          </SketchDropdownMenuContent>
        </SketchDropdownMenu>
      );
    }
    render(<Fixture />);
    await open();
    const pinned = screen.getByRole("menuitemcheckbox", { name: "Pinned" });
    expect(pinned.getAttribute("aria-checked")).toBe("true");
    expect(pinned.getAttribute("data-state")).toBe("checked");
    expect(screen.getByRole("menuitemcheckbox", { name: "Locked" }).getAttribute("aria-checked")).toBe("false");
    await userEvent.click(pinned);
    expect(onCheckedChange).toHaveBeenCalledWith(false);
    await open();
    expect(screen.getByRole("menuitemcheckbox", { name: "Pinned" }).getAttribute("aria-checked")).toBe("false");
    // A controlled item that never updates stays put.
    await userEvent.click(screen.getByRole("menuitemcheckbox", { name: "Locked" }));
    await open();
    expect(screen.getByRole("menuitemcheckbox", { name: "Locked" }).getAttribute("aria-checked")).toBe("false");
  });

  it("selects one radio item at a time", async () => {
    const onValueChange = vi.fn();
    function Fixture() {
      const [view, setView] = useState("grid");
      return (
        <SketchDropdownMenu>
          <SketchDropdownMenuTrigger><SketchButton>Actions</SketchButton></SketchDropdownMenuTrigger>
          <SketchDropdownMenuContent>
            <SketchDropdownMenuRadioGroup value={view} onValueChange={(v) => { setView(v); onValueChange(v); }}>
              <SketchDropdownMenuRadioItem value="grid">Grid</SketchDropdownMenuRadioItem>
              <SketchDropdownMenuRadioItem value="list">List</SketchDropdownMenuRadioItem>
            </SketchDropdownMenuRadioGroup>
          </SketchDropdownMenuContent>
        </SketchDropdownMenu>
      );
    }
    render(<Fixture />);
    await open();
    expect(screen.getByRole("menuitemradio", { name: "Grid" }).getAttribute("aria-checked")).toBe("true");
    await userEvent.click(screen.getByRole("menuitemradio", { name: "List" }));
    expect(onValueChange).toHaveBeenCalledWith("list");
    await open();
    expect(screen.getByRole("menuitemradio", { name: "List" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("menuitemradio", { name: "Grid" }).getAttribute("aria-checked")).toBe("false");
  });

  it("opens a submenu with ArrowRight and closes it with ArrowLeft", async () => {
    render(
      <SketchDropdownMenu>
        <SketchDropdownMenuTrigger><SketchButton>Actions</SketchButton></SketchDropdownMenuTrigger>
        <SketchDropdownMenuContent>
          <SketchDropdownMenuSub>
            <SketchDropdownMenuSubTrigger>Move to</SketchDropdownMenuSubTrigger>
            <SketchDropdownMenuSubContent>
              <SketchDropdownMenuItem>Inbox</SketchDropdownMenuItem>
            </SketchDropdownMenuSubContent>
          </SketchDropdownMenuSub>
        </SketchDropdownMenuContent>
      </SketchDropdownMenu>,
    );
    await open();
    await userEvent.keyboard("{ArrowDown}{ArrowRight}");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Inbox" })).toBeTruthy());
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(screen.queryByRole("menuitem", { name: "Inbox" })).toBeNull());
  });

  it("forwards refs and native props on items", async () => {
    const ref = { current: null as HTMLDivElement | null };
    render(
      <SketchDropdownMenu defaultOpen>
        <SketchDropdownMenuTrigger><SketchButton>Actions</SketchButton></SketchDropdownMenuTrigger>
        <SketchDropdownMenuContent>
          <SketchDropdownMenuItem ref={ref} data-testid="edit" id="edit-item">Edit</SketchDropdownMenuItem>
        </SketchDropdownMenuContent>
      </SketchDropdownMenu>,
    );
    expect(ref.current).toBe(screen.getByTestId("edit"));
    expect(ref.current?.id).toBe("edit-item");
  });
});

describe("SketchDropdown (simple wrapper)", () => {
  it("opens from its trigger, names it with aria-label and takes legacy SketchListItem entries", async () => {
    const onClick = vi.fn();
    render(
      <SketchDropdown aria-label="Options" trigger={<SketchButton>Options</SketchButton>}>
        <SketchListItem onClick={onClick}>Edit</SketchListItem>
        <SketchDropdownMenuItem>Delete</SketchDropdownMenuItem>
      </SketchDropdown>,
    );
    const trigger = screen.getByRole("button", { name: "Options" });
    await userEvent.click(trigger);
    expect(screen.getAllByRole("menuitem")).toHaveLength(2);
    await userEvent.click(screen.getByRole("menuitem", { name: "Edit" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("wraps a plain-text trigger in a button", async () => {
    render(
      <SketchDropdown trigger="More">
        <SketchDropdownMenuItem>One</SketchDropdownMenuItem>
      </SketchDropdown>,
    );
    await userEvent.click(screen.getByRole("button", { name: "More" }));
    expect(screen.getByRole("menuitem", { name: "One" })).toBeTruthy();
  });
});

describe("SketchDropdownMenu naming", () => {
  it("is named by its trigger when it has no aria-label", () => {
    render(
      <SketchDropdownMenu defaultOpen>
        <SketchDropdownMenuTrigger><SketchButton>Actions</SketchButton></SketchDropdownMenuTrigger>
        <SketchDropdownMenuContent><SketchDropdownMenuItem>Edit</SketchDropdownMenuItem></SketchDropdownMenuContent>
      </SketchDropdownMenu>,
    );
    expect(screen.getByRole("menu", { name: "Actions" })).toBeTruthy();
  });
});
