import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  SketchMenubar,
  SketchMenubarMenu,
  SketchMenubarTrigger,
  SketchMenubarContent,
  SketchMenubarItem,
  type SketchMenubarProps,
} from "./SketchMenubar";

function Bar({ onNew, ...root }: SketchMenubarProps & { onNew?: () => void }) {
  return (
    <SketchMenubar aria-label="Editor" {...root}>
      <SketchMenubarMenu value="file">
        <SketchMenubarTrigger>File</SketchMenubarTrigger>
        <SketchMenubarContent>
          <SketchMenubarItem onSelect={onNew}>New</SketchMenubarItem>
          <SketchMenubarItem>Open</SketchMenubarItem>
        </SketchMenubarContent>
      </SketchMenubarMenu>
      <SketchMenubarMenu value="edit">
        <SketchMenubarTrigger>Edit</SketchMenubarTrigger>
        <SketchMenubarContent>
          <SketchMenubarItem>Undo</SketchMenubarItem>
        </SketchMenubarContent>
      </SketchMenubarMenu>
    </SketchMenubar>
  );
}

const name = (n: string) => screen.getByRole("menuitem", { name: n });

describe("SketchMenubar", () => {
  it("is a menubar that is one tab stop, with arrow keys between menus", async () => {
    render(<><Bar /><button>After</button></>);
    expect(screen.getByRole("menubar", { name: "Editor" })).toBeTruthy();
    await userEvent.tab();
    expect(document.activeElement).toBe(name("File"));
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(document.activeElement).toBe(name("Edit")));
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe("After");
  });

  it("opens with ArrowDown, carries the open menu with ArrowRight and names it by its trigger", async () => {
    const onValueChange = vi.fn();
    render(<Bar onValueChange={onValueChange} />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    expect(await screen.findByRole("menu", { name: "File" })).toBeTruthy();
    expect(onValueChange).toHaveBeenLastCalledWith("file");
    await waitFor(() => expect(document.activeElement?.textContent).toBe("New"));
    await userEvent.keyboard("{ArrowRight}");
    expect(await screen.findByRole("menu", { name: "Edit" })).toBeTruthy();
    expect(screen.queryByRole("menu", { name: "File" })).toBeNull();
    expect(onValueChange).toHaveBeenLastCalledWith("edit");
  });

  it("closes on Escape back to the menu's name, and selects with Enter", async () => {
    const onNew = vi.fn();
    render(<Bar onNew={onNew} />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    await screen.findByRole("menu");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(name("File")));
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("menu");
    await userEvent.keyboard("{Enter}");
    expect(onNew).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("follows a controlled value", async () => {
    function Fixture() {
      const [value, setValue] = useState("edit");
      return (
        <>
          <Bar value={value} onValueChange={setValue} />
          <output>{value}</output>
        </>
      );
    }
    render(<Fixture />);
    expect(screen.getByRole("menu", { name: "Edit" })).toBeTruthy();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(document.querySelector("output")!.textContent).toBe(""));
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("forwards refs, native props and size", () => {
    const bar = { current: null as HTMLDivElement | null };
    const trigger = { current: null as HTMLButtonElement | null };
    render(
      <SketchMenubar ref={bar} aria-label="Bar" id="bar" size="sm">
        <SketchMenubarMenu>
          <SketchMenubarTrigger ref={trigger} data-testid="t">File</SketchMenubarTrigger>
          <SketchMenubarContent><SketchMenubarItem>New</SketchMenubarItem></SketchMenubarContent>
        </SketchMenubarMenu>
      </SketchMenubar>,
    );
    expect(bar.current).toBe(screen.getByRole("menubar"));
    expect(bar.current?.id).toBe("bar");
    expect(bar.current?.getAttribute("data-size")).toBe("sm");
    expect(trigger.current).toBe(screen.getByTestId("t"));
    expect(trigger.current?.getAttribute("data-state")).toBe("closed");
  });
});
