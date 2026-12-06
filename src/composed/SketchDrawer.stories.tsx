import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SketchDrawer } from "./SketchDrawer";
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
