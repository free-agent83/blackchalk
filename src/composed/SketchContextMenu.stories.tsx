import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, useState } from "react";
import {
  SketchContextMenu,
  SketchContextMenuTrigger,
  SketchContextMenuContent,
  SketchContextMenuItem,
  SketchContextMenuCheckboxItem,
  SketchContextMenuRadioGroup,
  SketchContextMenuRadioItem,
  SketchContextMenuLabel,
  SketchContextMenuSeparator,
  SketchContextMenuSub,
  SketchContextMenuSubTrigger,
  SketchContextMenuSubContent,
} from "./SketchContextMenu";
import { SketchOutline } from "../primitives";
import { space } from "../tokens";

const meta: Meta<typeof SketchContextMenu> = {
  title: "Composed/SketchContextMenu",
  component: SketchContextMenu,
};
export default meta;
type Story = StoryObj<typeof SketchContextMenu>;

/** `openOnMount` right-clicks the area for the story, so the open menu can be seen and scanned. */
function Example({ openOnMount }: { openOnMount?: boolean }) {
  const [hidden, setHidden] = useState(false);
  const [view, setView] = useState("grid");
  const area = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = area.current;
    if (!openOnMount || !el) return;
    const r = el.getBoundingClientRect();
    el.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, clientX: r.left + r.width * 0.8, clientY: r.top + r.height * 0.75 }));
  }, [openOnMount]);
  return (
    <div style={{ padding: space[6], paddingBottom: space[10], minHeight: 460 }}>
      <SketchContextMenu modal={!openOnMount}>
        <SketchContextMenuTrigger ref={area}>
          <div style={{ width: 280 }}>
            <SketchOutline style={{ display: "block", padding: space[8], textAlign: "center" }}>Shared files · 24 items</SketchOutline>
          </div>
        </SketchContextMenuTrigger>
        <SketchContextMenuContent aria-label="Folder actions">
          <SketchContextMenuLabel>Folder</SketchContextMenuLabel>
          <SketchContextMenuItem shortcut="⌘C">Copy</SketchContextMenuItem>
          <SketchContextMenuItem disabled>Paste</SketchContextMenuItem>
          <SketchContextMenuSeparator />
          <SketchContextMenuCheckboxItem checked={hidden} onCheckedChange={setHidden}>
            Show hidden files
          </SketchContextMenuCheckboxItem>
          <SketchContextMenuRadioGroup value={view} onValueChange={setView} aria-label="View">
            <SketchContextMenuRadioItem value="grid">Grid</SketchContextMenuRadioItem>
            <SketchContextMenuRadioItem value="list">List</SketchContextMenuRadioItem>
          </SketchContextMenuRadioGroup>
          <SketchContextMenuSeparator />
          <SketchContextMenuSub>
            <SketchContextMenuSubTrigger>Move to</SketchContextMenuSubTrigger>
            <SketchContextMenuSubContent>
              <SketchContextMenuItem>Inbox</SketchContextMenuItem>
              <SketchContextMenuItem>Archive</SketchContextMenuItem>
            </SketchContextMenuSubContent>
          </SketchContextMenuSub>
        </SketchContextMenuContent>
      </SketchContextMenu>
    </div>
  );
}

/** Closed: right-click the area, or Tab to it and press Shift+F10. */
export const Default: Story = { render: () => <Example /> };

/** The menu open at the pointer, with the same rows as SketchDropdownMenu. */
export const Open: Story = { render: () => <Example openOnMount /> };
