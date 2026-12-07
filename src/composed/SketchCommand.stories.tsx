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
import { SketchToaster, toast } from "../feedback";

const meta: Meta<typeof SketchCommand> = {
  title: "Composed/SketchCommand",
  component: SketchCommand,
};
export default meta;

type Story = StoryObj<typeof SketchCommand>;

/** Picking an option runs it (a toast stands in for the action) and clears the search. */
const Parts = ({ query, onQueryChange }: { query?: string; onQueryChange?: (q: string) => void }) => {
  const run = (name: string) => () => {
    toast(name);
    onQueryChange?.("");
  };
  return (
  <>
    <SketchCommandInput placeholder="Type a command…" {...(query !== undefined ? { value: query, onValueChange: onQueryChange } : {})} />
    <SketchCommandList>
      <SketchCommandEmpty>No results.</SketchCommandEmpty>
      <SketchCommandGroup heading="Project">
        <SketchCommandItem shortcut="⌘N" keywords={["create", "add"]} onSelect={run("New project created")}>
          <SketchIcon name="plus" size={22} />
          New project
        </SketchCommandItem>
        <SketchCommandItem shortcut="⌘O" onSelect={run("Opening project")}>
          <SketchIcon name="folder-open" size={22} />
          Open project
        </SketchCommandItem>
        <SketchCommandItem disabled>
          <SketchIcon name="trash" size={22} />
          Delete project
        </SketchCommandItem>
      </SketchCommandGroup>
      <SketchCommandSeparator />
      <SketchCommandGroup heading="Account">
        <SketchCommandItem keywords={["preferences"]} onSelect={run("Opening settings")}>
          <SketchIcon name="settings" size={22} />
          Settings
        </SketchCommandItem>
        <SketchCommandItem keywords={["sign out"]} onSelect={run("Logged out")}>
          <SketchIcon name="logout" size={22} />
          Log out
        </SketchCommandItem>
      </SketchCommandGroup>
    </SketchCommandList>
  </>
  );
};

const Inline = ({ size }: { size?: SketchCommandSize }) => {
  const [query, setQuery] = useState("");
  return (
    <>
      <SketchToaster />
      <SketchCommand size={size} label={size ? `Commands, ${size}` : "Commands"} style={{ width: 360 }}>
        <Parts query={query} onQueryChange={setQuery} />
      </SketchCommand>
    </>
  );
};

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
          <SketchToaster />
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
