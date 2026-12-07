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
    <h3 style={{ marginTop: 0 }}>Delete this project?</h3>
    <p>Its boards and comments go too. This cannot be undone.</p>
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

/** A reopen button beside the dialog, so every story can be closed and opened again. */
function Demo({ initiallyOpen, modal }: { initiallyOpen?: boolean; modal?: boolean }) {
  const [open, setOpen] = useState(!!initiallyOpen);
  return (
    <>
      <SketchButton onClick={() => setOpen(true)}>Open dialog</SketchButton>
      <SketchDialog open={open} onOpenChange={setOpen} modal={modal} aria-label="Delete this project">
        <DialogBody onClose={() => setOpen(false)} />
      </SketchDialog>
    </>
  );
}

export const Open: Story = {
  render: () => <Demo initiallyOpen />,
};

/** Controlled: the button opens it; Cancel, Delete and Escape close it. */
export const Toggleable: Story = {
  render: () => <Demo />,
};

/** `modal` blocks the page, freezes its scroll and closes on an outside click. */
export const Modal: Story = {
  render: () => <Demo initiallyOpen modal />,
};
