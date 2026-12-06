import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import {
  SketchMenubar,
  SketchMenubarMenu,
  SketchMenubarTrigger,
  SketchMenubarContent,
  SketchMenubarItem,
  SketchMenubarCheckboxItem,
  SketchMenubarSeparator,
  SketchMenubarSub,
  SketchMenubarSubTrigger,
  SketchMenubarSubContent,
  type SketchMenubarSize,
} from "./SketchMenubar";
import { space } from "../tokens";

const meta: Meta<typeof SketchMenubar> = {
  title: "Composed/SketchMenubar",
  component: SketchMenubar,
};
export default meta;
type Story = StoryObj<typeof SketchMenubar>;

function Example({ defaultValue, size, label = "Editor" }: { defaultValue?: string; size?: SketchMenubarSize; label?: string }) {
  const [ruler, setRuler] = useState(true);
  return (
    <SketchMenubar aria-label={label} defaultValue={defaultValue} size={size}>
      <SketchMenubarMenu value="file">
        <SketchMenubarTrigger>File</SketchMenubarTrigger>
        <SketchMenubarContent>
          <SketchMenubarItem shortcut="⌘N">New</SketchMenubarItem>
          <SketchMenubarItem shortcut="⌘O">Open</SketchMenubarItem>
          <SketchMenubarSeparator />
          <SketchMenubarSub>
            <SketchMenubarSubTrigger>Export</SketchMenubarSubTrigger>
            <SketchMenubarSubContent>
              <SketchMenubarItem>PNG</SketchMenubarItem>
              <SketchMenubarItem>PDF</SketchMenubarItem>
            </SketchMenubarSubContent>
          </SketchMenubarSub>
        </SketchMenubarContent>
      </SketchMenubarMenu>
      <SketchMenubarMenu value="edit">
        <SketchMenubarTrigger>Edit</SketchMenubarTrigger>
        <SketchMenubarContent>
          <SketchMenubarItem shortcut="⌘Z">Undo</SketchMenubarItem>
          <SketchMenubarItem disabled>Redo</SketchMenubarItem>
        </SketchMenubarContent>
      </SketchMenubarMenu>
      <SketchMenubarMenu value="view">
        <SketchMenubarTrigger>View</SketchMenubarTrigger>
        <SketchMenubarContent>
          <SketchMenubarCheckboxItem checked={ruler} onCheckedChange={setRuler}>
            Ruler
          </SketchMenubarCheckboxItem>
        </SketchMenubarContent>
      </SketchMenubarMenu>
    </SketchMenubar>
  );
}

/** Closed: Tab to the bar, Left and Right to choose a menu, Down to open it. */
export const Default: Story = {
  render: () => (
    <div style={{ padding: space[6] }}>
      <Example />
    </div>
  ),
};

/** The File menu open. */
export const Open: Story = {
  render: () => (
    <div style={{ padding: space[6], minHeight: 320 }}>
      <Example defaultValue="file" />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ padding: space[6], display: "flex", flexDirection: "column", alignItems: "flex-start", gap: space[4] }}>
      <Example size="sm" label="Small editor" />
      <Example size="md" label="Medium editor" />
      <Example size="lg" label="Large editor" />
    </div>
  ),
};
