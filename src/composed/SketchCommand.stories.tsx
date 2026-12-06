import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import {
  SketchCommand,
  SketchCommandInput,
  SketchCommandList,
  SketchCommandGroup,
  SketchCommandItem,
  SketchCommandEmpty,
  SketchCommandSeparator,
  SketchCommandDialog,
  type SketchCommandSize,
} from "./SketchCommand";
import { SketchButton } from "../primitives/SketchButton";
import { SketchIcon } from "../primitives/SketchIcon";

const meta: Meta<typeof SketchCommand> = {
  title: "Composed/SketchCommand",
  component: SketchCommand,
};
export default meta;

type Story = StoryObj<typeof SketchCommand>;

const Parts = () => (
  <>
    <SketchCommandInput placeholder="Type a command…" />
    <SketchCommandList>
      <SketchCommandEmpty>No results.</SketchCommandEmpty>
      <SketchCommandGroup heading="Project">
        <SketchCommandItem shortcut="⌘N" keywords={["create", "add"]}>
          <SketchIcon name="plus" size={16} />
          New project
        </SketchCommandItem>
        <SketchCommandItem shortcut="⌘O">
          <SketchIcon name="folder-open" size={16} />
          Open project
        </SketchCommandItem>
        <SketchCommandItem disabled>
          <SketchIcon name="trash" size={16} />
          Delete project
        </SketchCommandItem>
      </SketchCommandGroup>
      <SketchCommandSeparator />
      <SketchCommandGroup heading="Account">
        <SketchCommandItem keywords={["preferences"]}>
          <SketchIcon name="settings" size={16} />
          Settings
        </SketchCommandItem>
        <SketchCommandItem keywords={["sign out"]}>
          <SketchIcon name="logout" size={16} />
          Log out
        </SketchCommandItem>
      </SketchCommandGroup>
    </SketchCommandList>
  </>
);

const Inline = ({ size }: { size?: SketchCommandSize }) => (
  <SketchCommand size={size} label={size ? `Commands, ${size}` : "Commands"} style={{ width: 360 }}>
    <Parts />
  </SketchCommand>
);

export const Default: Story = { render: () => <Inline /> };
export const Small: Story = { render: () => <Inline size="sm" /> };
export const Large: Story = { render: () => <Inline size="lg" /> };

export const NoResults: Story = {
  render: () => (
    <SketchCommand style={{ width: 360 }}>
      <SketchCommandInput defaultValue="zzz" />
      <SketchCommandList>
        <SketchCommandEmpty>No results.</SketchCommandEmpty>
        <SketchCommandItem>New project</SketchCommandItem>
      </SketchCommandList>
    </SketchCommand>
  ),
};

/** The ⌘K pattern: the app binds the key, the dialog does the rest. */
export const Dialog: Story = {
  render: () => {
    const Wrapper = () => {
      const [open, setOpen] = useState(true);
      useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
          if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            setOpen((o) => !o);
          }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
      }, []);
      return (
        <>
          <SketchButton onClick={() => setOpen(true)}>Open commands (⌘K)</SketchButton>
          <SketchCommandDialog open={open} onOpenChange={setOpen}>
            <Parts />
          </SketchCommandDialog>
        </>
      );
    };
    return <Wrapper />;
  },
};
