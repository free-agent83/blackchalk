import { describe, expect, it, vi } from "vitest";
import { createRef, useState } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  SketchCommand,
  SketchCommandInput,
  SketchCommandList,
  SketchCommandGroup,
  SketchCommandItem,
  SketchCommandEmpty,
  SketchCommandDialog,
  SketchCommandSeparator,
} from "./SketchCommand";
import { SketchButton } from "../primitives/SketchButton";

function Parts({ onSelect = () => {} }: { onSelect?: (name: string) => void }) {
  return (
    <>
      <SketchCommandInput />
      <SketchCommandList>
        <SketchCommandEmpty>No results.</SketchCommandEmpty>
        <SketchCommandGroup heading="Files">
          <SketchCommandItem onSelect={() => onSelect("new")} keywords={["create"]} shortcut="⌘N">
            New file
          </SketchCommandItem>
          <SketchCommandItem onSelect={() => onSelect("open")}>
            <b>Open</b> file
          </SketchCommandItem>
          <SketchCommandItem onSelect={() => onSelect("delete")} disabled>
            Delete file
          </SketchCommandItem>
        </SketchCommandGroup>
        <SketchCommandSeparator data-testid="separator" />
        <SketchCommandGroup heading="Account">
          <SketchCommandItem onSelect={() => onSelect("logout")} textValue="Log out">
            <span>Bye</span>
          </SketchCommandItem>
        </SketchCommandGroup>
      </SketchCommandList>
    </>
  );
}

const input = () => screen.getByRole("combobox") as HTMLInputElement;
const options = () => screen.queryAllByRole("option").map((o) => o.textContent);
const active = () => document.getElementById(input().getAttribute("aria-activedescendant") ?? "")?.textContent;

describe("SketchCommand", () => {
  it("follows the combobox pattern, with named groups", () => {
    render(
      <SketchCommand label="Actions">
        <Parts />
      </SketchCommand>,
    );
    const list = screen.getByRole("listbox", { name: "Actions" });
    expect(input().getAttribute("aria-controls")).toBe(list.id);
    expect(input().getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("group", { name: "Files" })).toBeTruthy();
    expect(active()).toBe("New file⌘N");
    expect(screen.getAllByRole("option")[0].getAttribute("aria-selected")).toBe("true");
  });

  it("filters on text and keywords, ignoring case, and hides empty groups", async () => {
    render(
      <SketchCommand>
        <Parts />
      </SketchCommand>,
    );
    await userEvent.type(input(), "CREATE");
    expect(options()).toEqual(["New file⌘N"]);
    expect(screen.queryByRole("group", { name: "Account" })).toBeNull();
    expect(screen.queryByTestId("separator")).toBeNull();

    await userEvent.clear(input());
    await userEvent.type(input(), "open f");
    expect(options()).toEqual(["Open file"]);

    await userEvent.clear(input());
    await userEvent.type(input(), "log out");
    expect(options()).toEqual(["Bye"]);
    expect(screen.queryByRole("group", { name: "Files" })).toBeNull();

    await userEvent.type(input(), "zzz");
    expect(options()).toEqual(["No results."]);
    expect(input().getAttribute("aria-activedescendant")).toBeNull();
  });

  it("moves with the arrows, Home and End, skipping disabled items, and selects with Enter", async () => {
    const onSelect = vi.fn();
    render(
      <SketchCommand>
        <Parts onSelect={onSelect} />
      </SketchCommand>,
    );
    await userEvent.click(input());
    await userEvent.keyboard("{ArrowDown}");
    expect(active()).toBe("Open file");
    await userEvent.keyboard("{ArrowDown}");
    expect(active()).toBe("Bye");
    await userEvent.keyboard("{ArrowDown}");
    expect(active()).toBe("New file⌘N");
    await userEvent.keyboard("{ArrowUp}");
    expect(active()).toBe("Bye");
    await userEvent.keyboard("{Home}");
    expect(active()).toBe("New file⌘N");
    await userEvent.keyboard("{End}{Enter}");
    expect(onSelect).toHaveBeenCalledWith("logout");
    expect(document.activeElement).toBe(input());
  });

  it("selects on click, not when disabled, and keeps focus in the input", async () => {
    const onSelect = vi.fn();
    render(
      <SketchCommand>
        <Parts onSelect={onSelect} />
      </SketchCommand>,
    );
    await userEvent.click(input());
    await userEvent.click(screen.getByRole("option", { name: "Delete file" }));
    expect(onSelect).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("option", { name: "Open file" }));
    expect(onSelect).toHaveBeenCalledWith("open");
    expect(document.activeElement).toBe(input());
  });

  it("clears the text on Escape", async () => {
    render(
      <SketchCommand>
        <Parts />
      </SketchCommand>,
    );
    await userEvent.type(input(), "new{Escape}");
    expect(input().value).toBe("");
    expect(options()).toHaveLength(4);
  });

  it("takes a controlled or seeded value, and a custom filter", async () => {
    const onValueChange = vi.fn();
    const item = (name: string) => <SketchCommandItem>{name}</SketchCommandItem>;
    const { rerender, unmount } = render(
      <SketchCommand>
        <SketchCommandInput value="be" onValueChange={onValueChange} />
        <SketchCommandList>
          {item("Alpha")}
          {item("Beta")}
        </SketchCommandList>
      </SketchCommand>,
    );
    expect(options()).toEqual(["Beta"]);
    await userEvent.type(input(), "x");
    expect(onValueChange).toHaveBeenCalledWith("bex");
    expect(input().value).toBe("be");
    rerender(
      <SketchCommand>
        <SketchCommandInput value="al" />
        <SketchCommandList>
          {item("Alpha")}
          {item("Beta")}
        </SketchCommandList>
      </SketchCommand>,
    );
    expect(options()).toEqual(["Alpha"]);
    expect(active()).toBe("Alpha");
    unmount();

    render(
      <SketchCommand filter={() => true}>
        <SketchCommandInput defaultValue="nothing like it" />
        <SketchCommandList>{item("Alpha")}</SketchCommandList>
      </SketchCommand>,
    );
    expect(input().value).toBe("nothing like it");
    expect(options()).toEqual(["Alpha"]);
  });

  it("forwards refs and passes native props through", () => {
    const root = createRef<HTMLDivElement>();
    const field = createRef<HTMLInputElement>();
    const list = createRef<HTMLDivElement>();
    const item = createRef<HTMLDivElement>();
    render(
      <SketchCommand ref={root} data-testid="root" size="sm">
        <SketchCommandInput ref={field} name="q" />
        <SketchCommandList ref={list}>
          <SketchCommandItem ref={item} data-testid="item">
            One
          </SketchCommandItem>
        </SketchCommandList>
      </SketchCommand>,
    );
    expect(root.current).toBe(screen.getByTestId("root"));
    expect(root.current?.getAttribute("data-size")).toBe("sm");
    expect(field.current).toBe(input());
    expect(field.current?.name).toBe("q");
    expect(list.current).toBe(screen.getByRole("listbox"));
    expect(item.current).toBe(screen.getByTestId("item"));
  });
});

describe("SketchCommandDialog", () => {
  it("opens from a trigger with the input focused, closes on a choice and starts empty again", async () => {
    const onSelect = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <SketchCommandDialog trigger={<SketchButton>Open</SketchButton>} onOpenChange={onOpenChange}>
        <Parts onSelect={onSelect} />
      </SketchCommandDialog>,
    );
    const opener = screen.getByRole("button", { name: "Open" });
    await userEvent.click(opener);
    expect(screen.getByRole("dialog", { name: "Commands" })).toBeTruthy();
    await waitFor(() => expect(document.activeElement).toBe(input()));
    await userEvent.keyboard("open{Enter}");
    expect(onSelect).toHaveBeenCalledWith("open");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    await waitFor(() => expect(document.activeElement).toBe(opener));
    await userEvent.click(opener);
    expect(input().value).toBe("");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("renders from open when controlled, and can stay open after a choice", async () => {
    function Controlled() {
      const [open, setOpen] = useState(true);
      return (
        <SketchCommandDialog open={open} onOpenChange={setOpen} closeOnSelect={false}>
          <Parts />
        </SketchCommandDialog>
      );
    }
    const { unmount } = render(<Controlled />);
    await userEvent.click(screen.getByRole("option", { name: "Open file" }));
    expect(screen.getByRole("dialog")).toBeTruthy();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    unmount();

    const onOpenChange = vi.fn();
    render(
      <SketchCommandDialog open onOpenChange={onOpenChange}>
        <Parts />
      </SketchCommandDialog>,
    );
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole("dialog")).toBeTruthy();
  });
});
