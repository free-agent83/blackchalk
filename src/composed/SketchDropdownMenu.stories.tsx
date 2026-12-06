import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import {
  SketchDropdownMenu,
  SketchDropdownMenuTrigger,
  SketchDropdownMenuContent,
  SketchDropdownMenuItem,
  SketchDropdownMenuCheckboxItem,
  SketchDropdownMenuRadioGroup,
  SketchDropdownMenuRadioItem,
  SketchDropdownMenuLabel,
  SketchDropdownMenuSeparator,
  SketchDropdownMenuSub,
  SketchDropdownMenuSubTrigger,
  SketchDropdownMenuSubContent,
} from "./SketchDropdownMenu";
import { SketchButton } from "../primitives";
import { space } from "../tokens";

const meta: Meta<typeof SketchDropdownMenu> = {
  title: "Composed/SketchDropdownMenu",
  component: SketchDropdownMenu,
};
export default meta;
type Story = StoryObj<typeof SketchDropdownMenu>;

/** Closed: click, or Tab to the button and press Enter or ArrowDown. */
export const Default: Story = {
  render: () => (
    <div style={{ padding: space[6] }}>
      <SketchDropdownMenu>
        <SketchDropdownMenuTrigger>
          <SketchButton>Actions</SketchButton>
        </SketchDropdownMenuTrigger>
        <SketchDropdownMenuContent>
          <SketchDropdownMenuItem shortcut="⌘E">Edit</SketchDropdownMenuItem>
          <SketchDropdownMenuItem shortcut="⌘D">Duplicate</SketchDropdownMenuItem>
          <SketchDropdownMenuSeparator />
          <SketchDropdownMenuItem>Delete</SketchDropdownMenuItem>
        </SketchDropdownMenuContent>
      </SketchDropdownMenu>
    </div>
  ),
};

function Everything({ subOpen }: { subOpen?: boolean }) {
  const [pinned, setPinned] = useState(true);
  const [view, setView] = useState("grid");
  return (
    <div style={{ padding: space[6], minHeight: 360 }}>
      <SketchDropdownMenu defaultOpen>
        <SketchDropdownMenuTrigger>
          <SketchButton>Project</SketchButton>
        </SketchDropdownMenuTrigger>
        <SketchDropdownMenuContent aria-label="Project menu">
          <SketchDropdownMenuLabel>Project</SketchDropdownMenuLabel>
          <SketchDropdownMenuItem shortcut="⌘E">Edit</SketchDropdownMenuItem>
          <SketchDropdownMenuItem shortcut="⌘D">Duplicate</SketchDropdownMenuItem>
          <SketchDropdownMenuItem disabled>Archive</SketchDropdownMenuItem>
          <SketchDropdownMenuSeparator />
          <SketchDropdownMenuCheckboxItem checked={pinned} onCheckedChange={setPinned}>
            Pinned
          </SketchDropdownMenuCheckboxItem>
          <SketchDropdownMenuSeparator />
          <SketchDropdownMenuLabel>View</SketchDropdownMenuLabel>
          <SketchDropdownMenuRadioGroup value={view} onValueChange={setView} aria-label="View">
            <SketchDropdownMenuRadioItem value="grid">Grid</SketchDropdownMenuRadioItem>
            <SketchDropdownMenuRadioItem value="list">List</SketchDropdownMenuRadioItem>
          </SketchDropdownMenuRadioGroup>
          <SketchDropdownMenuSeparator />
          {/* Held open for the story: Radix would close a merely default-open submenu as focus settles. */}
          <SketchDropdownMenuSub {...(subOpen ? { open: true } : {})}>
            <SketchDropdownMenuSubTrigger>Move to</SketchDropdownMenuSubTrigger>
            <SketchDropdownMenuSubContent>
              <SketchDropdownMenuItem>Inbox</SketchDropdownMenuItem>
              <SketchDropdownMenuItem>Archive</SketchDropdownMenuItem>
            </SketchDropdownMenuSubContent>
          </SketchDropdownMenuSub>
        </SketchDropdownMenuContent>
      </SketchDropdownMenu>
    </div>
  );
}

/** Label, shortcuts, a disabled item, a checkbox item, radio items and a submenu, open. */
export const Open: Story = { render: () => <Everything /> };

/** The submenu open beside its trigger. */
export const WithSubmenuOpen: Story = { render: () => <Everything subOpen /> };

/** At the bottom-right corner of the screen the menu flips up and shifts left to stay in view. */
export const AtTheEdge: Story = {
  render: () => (
    <div style={{ position: "fixed", right: space[2], bottom: space[2] }}>
      <SketchDropdownMenu defaultOpen>
        <SketchDropdownMenuTrigger>
          <SketchButton>Account</SketchButton>
        </SketchDropdownMenuTrigger>
        <SketchDropdownMenuContent aria-label="Account menu" align="end">
          <SketchDropdownMenuItem>Profile</SketchDropdownMenuItem>
          <SketchDropdownMenuItem>Billing</SketchDropdownMenuItem>
          <SketchDropdownMenuSeparator />
          <SketchDropdownMenuItem>Sign out</SketchDropdownMenuItem>
        </SketchDropdownMenuContent>
      </SketchDropdownMenu>
    </div>
  ),
};
