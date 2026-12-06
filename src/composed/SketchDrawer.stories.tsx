import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchDrawer, SketchDrawerTitle, SketchDrawerDescription, SketchDrawerClose } from "./SketchDrawer";
import { SketchButton } from "../primitives";
import { space } from "../tokens";

const meta: Meta<typeof SketchDrawer> = {
  title: "Composed/SketchDrawer",
  component: SketchDrawer,
};
export default meta;
type Story = StoryObj<typeof SketchDrawer>;

/** Realistic panel content: a short list of filters. */
const FilterList = () => (
  <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: space[2] }}>
    <li>Status: open</li>
    <li>Assigned to: me</li>
    <li>Updated: last 7 days</li>
  </ul>
);

const Demo = ({ side }: { side?: "left" | "right" | "bottom" }) => {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ padding: space[6] }}>
      <SketchButton onClick={() => setOpen(true)}>Open {side ?? "right"} drawer</SketchButton>
      <SketchDrawer open={open} onClose={() => setOpen(false)} side={side} title="Filters">
        <FilterList />
      </SketchDrawer>
    </div>
  );
};

export const Right: Story = { render: () => <Demo side="right" /> };
export const Left: Story = { render: () => <Demo side="left" /> };
export const Bottom: Story = { render: () => <Demo side="bottom" /> };

/** Open-state stories, so the accessibility sweep sees the panel. */
export const OpenRight: Story = {
  render: () => (
    <SketchDrawer defaultOpen title="Filters">
      <FilterList />
    </SketchDrawer>
  ),
};

export const OpenBottom: Story = {
  render: () => (
    <SketchDrawer defaultOpen side="bottom" size={280} title="Share">
      <p style={{ marginTop: 0 }}>Anyone with the link can view this board. Copy the link to share it.</p>
    </SketchDrawer>
  ),
};

/** The parts, with a trigger of its own. */
export const WithParts: Story = {
  render: () => (
    <SketchDrawer trigger={<SketchButton>Open details</SketchButton>} side="left">
      <SketchDrawerTitle>Invoice #1042</SketchDrawerTitle>
      <SketchDrawerDescription>Issued 3 March, due in 14 days.</SketchDrawerDescription>
      <SketchDrawerClose>
        <SketchButton>Close</SketchButton>
      </SketchDrawerClose>
    </SketchDrawer>
  ),
};
