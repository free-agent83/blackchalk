import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchModal, SketchModalTitle, SketchModalDescription, SketchModalClose } from "./SketchModal";
import { SketchButton } from "../primitives";
import { space } from "../tokens";

const meta: Meta<typeof SketchModal> = {
  title: "Composed/SketchModal",
  component: SketchModal,
};
export default meta;

type Story = StoryObj<typeof SketchModal>;

export const Default: Story = {
  render: () => {
    const Wrapper = () => {
      const [open, setOpen] = useState(true);
      return (
        <div>
          <SketchButton onClick={() => setOpen(true)}>Open modal</SketchButton>
          <SketchModal open={open} onClose={() => setOpen(false)} title="Confirm action">
            <p style={{ marginTop: 0 }}>Are you sure you want to continue?</p>
            <div style={{ display: "flex", gap: space[2], justifyContent: "flex-end" }}>
              <SketchButton onClick={() => setOpen(false)}>Cancel</SketchButton>
              <SketchButton variant="primary" onClick={() => setOpen(false)}>
                Confirm
              </SketchButton>
            </div>
          </SketchModal>
        </div>
      );
    };
    return <Wrapper />;
  },
};

/**
 * `lockScroll={false}` — the modal does NOT freeze `document.body` scroll. For embeds
 * that shouldn't touch the host page's scrolling. Default (`lockScroll` omitted) locks.
 */
export const NoScrollLock: Story = {
  render: () => {
    const Wrapper = () => {
      const [open, setOpen] = useState(true);
      return (
        <div>
          <SketchButton onClick={() => setOpen(true)}>Open modal</SketchButton>
          <SketchModal open={open} onClose={() => setOpen(false)} lockScroll={false} title="Scroll stays free">
            <p style={{ marginTop: 0 }}>The page behind this modal can still scroll.</p>
            <SketchButton onClick={() => setOpen(false)}>Close</SketchButton>
          </SketchModal>
        </div>
      );
    };
    return <Wrapper />;
  },
};

export const NoTitle: Story = {
  render: () => {
    const Wrapper = () => {
      const [open, setOpen] = useState(true);
      return (
        <div>
          <SketchButton onClick={() => setOpen(true)}>Open modal</SketchButton>
          <SketchModal open={open} onClose={() => setOpen(false)}>
            <p style={{ margin: 0 }}>A bare modal with no header.</p>
          </SketchModal>
        </div>
      );
    };
    return <Wrapper />;
  },
};

/** The parts: a title that names the dialog, a description that describes it, a close button. */
export const WithParts: Story = {
  render: () => (
    <SketchModal defaultOpen>
      <SketchModalTitle>Invite a teammate</SketchModalTitle>
      <SketchModalDescription>They will get an email with a link to join this workspace.</SketchModalDescription>
      <div style={{ display: "flex", gap: space[2], justifyContent: "flex-end" }}>
        <SketchModalClose>
          <SketchButton>Cancel</SketchButton>
        </SketchModalClose>
        <SketchModalClose>
          <SketchButton variant="primary">Send invite</SketchButton>
        </SketchModalClose>
      </div>
    </SketchModal>
  ),
};

/** Uncontrolled: it opens from its own `trigger`, and focus returns to it on close. */
export const WithTrigger: Story = {
  render: () => (
    <SketchModal trigger={<SketchButton>Open modal</SketchButton>} title="Opened from a trigger">
      <p style={{ marginTop: 0 }}>Press Escape or the close button, and focus goes back to the trigger.</p>
    </SketchModal>
  ),
};
