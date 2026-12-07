import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchModal, SketchModalTitle, SketchModalDescription, SketchModalClose } from "./SketchModal";
import { SketchButton, SketchInput } from "../primitives";
import { SketchFormField } from "./SketchFormField";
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
          <SketchButton onClick={() => setOpen(true)}>Archive project</SketchButton>
          <SketchModal open={open} onClose={() => setOpen(false)} title="Archive project?">
            <p style={{ marginTop: 0 }}>This archives the project and hides it from everyone on the team.</p>
            <div style={{ display: "flex", gap: space[2], justifyContent: "flex-end" }}>
              <SketchButton onClick={() => setOpen(false)}>Cancel</SketchButton>
              <SketchButton variant="primary" onClick={() => setOpen(false)}>
                Archive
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
 * `lockScroll={false}`: the modal does not freeze `document.body` scroll, for embeds
 * that shouldn't touch the host page's scrolling. Default (`lockScroll` omitted) locks.
 */
export const NoScrollLock: Story = {
  render: () => {
    const Wrapper = () => {
      const [open, setOpen] = useState(true);
      return (
        <div>
          <SketchButton onClick={() => setOpen(true)}>Rename workspace</SketchButton>
          <SketchModal open={open} onClose={() => setOpen(false)} lockScroll={false} title="Rename workspace">
            <p style={{ marginTop: 0 }}>The new name shows in the sidebar and in invite emails.</p>
            <SketchFormField label="Workspace name">
              <SketchInput defaultValue="Product team" />
            </SketchFormField>
            <div style={{ display: "flex", gap: space[2], justifyContent: "flex-end", marginTop: space[6] }}>
              <SketchButton onClick={() => setOpen(false)}>Cancel</SketchButton>
              <SketchButton variant="primary" onClick={() => setOpen(false)}>
                Save
              </SketchButton>
            </div>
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
          <SketchButton onClick={() => setOpen(true)}>Save changes</SketchButton>
          <SketchModal open={open} onClose={() => setOpen(false)}>
            <p style={{ margin: 0 }}>Your changes were saved. You can close this window.</p>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: space[4] }}>
              <SketchModalClose>
                <SketchButton variant="primary">Done</SketchButton>
              </SketchModalClose>
            </div>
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
      <SketchFormField label="Email address">
        <SketchInput type="email" placeholder="name@example.com" />
      </SketchFormField>
      <div style={{ display: "flex", gap: space[2], justifyContent: "flex-end", marginTop: space[6] }}>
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
    <SketchModal trigger={<SketchButton>View shortcuts</SketchButton>} title="Keyboard shortcuts">
      <p style={{ marginTop: 0 }}>Press ? anywhere to open this list, and Escape to close it.</p>
    </SketchModal>
  ),
};
