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

const Demo = ({ side }: { side?: "left" | "right" | "bottom" }) => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ padding: space[6] }}>
      <SketchButton onClick={() => setOpen(true)}>Open {side ?? "right"} drawer</SketchButton>
      <SketchDrawer open={open} onClose={() => setOpen(false)} side={side} title="Filters">
        <p style={{ marginTop: 0 }}>Drawer content goes here — filters, details, or mobile navigation.</p>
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
      <p style={{ marginTop: 0 }}>Filters, details or navigation.</p>
    </SketchDrawer>
  ),
};

export const OpenBottom: Story = {
  render: () => (
    <SketchDrawer defaultOpen side="bottom" size={280} title="Share">
      <p style={{ marginTop: 0 }}>A bottom sheet.</p>
    </SketchDrawer>
  ),
};

/** The parts, with a trigger of its own. */
export const WithParts: Story = {
  render: () => (
    <SketchDrawer trigger={<SketchButton>Open details</SketchButton>} side="left">
      <SketchDrawerTitle>Order #1042</SketchDrawerTitle>
      <SketchDrawerDescription>Placed 3 March, shipping to Dublin.</SketchDrawerDescription>
      <SketchDrawerClose>
        <SketchButton>Close</SketchButton>
      </SketchDrawerClose>
    </SketchDrawer>
  ),
};
