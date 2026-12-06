import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchDialog } from "./SketchDialog";
import { SketchButton } from "./SketchButton";
import { space } from "../tokens";

const meta: Meta<typeof SketchDialog> = {
  title: "Primitives/SketchDialog",
  component: SketchDialog,
};
export default meta;

type Story = StoryObj<typeof SketchDialog>;

const DialogBody = ({ onClose }: { onClose: () => void }) => (
  <div style={{ padding: space[6], width: 320, fontFamily: "inherit" }}>
    <h3 style={{ marginTop: 0 }}>Delete item?</h3>
    <p>This action cannot be undone.</p>
    <div style={{ display: "flex", gap: space[3], justifyContent: "flex-end", marginTop: space[4] }}>
      <SketchButton variant="tertiary" onClick={onClose}>
        Cancel
      </SketchButton>
      <SketchButton variant="primary" onClick={onClose}>
        Delete
      </SketchButton>
    </div>
  </div>
);

export const Open: Story = {
  render: () => (
    <SketchDialog open>
      <DialogBody onClose={() => {}} />
    </SketchDialog>
  ),
};

export const Toggleable: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <SketchButton onClick={() => setOpen(true)}>Open dialog</SketchButton>
        <SketchDialog open={open}>
          <DialogBody onClose={() => setOpen(false)} />
        </SketchDialog>
      </>
    );
  },
};

/** `modal` blocks the page and closes on an outside click. */
export const Modal: Story = {
  render: () => (
    <SketchDialog defaultOpen modal aria-label="Delete item">
      <DialogBody onClose={() => {}} />
    </SketchDialog>
  ),
};
