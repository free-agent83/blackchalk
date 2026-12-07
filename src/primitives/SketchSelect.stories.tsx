import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import {
  SketchSelect,
  SketchSelectTrigger,
  SketchSelectContent,
  SketchSelectItem,
  SketchSelectGroup,
  SketchSelectLabel,
  SketchSelectSeparator,
} from "./SketchSelect";
import { space } from "../tokens";

const meta: Meta<typeof SketchSelect> = {
  title: "Primitives/SketchSelect",
  component: SketchSelect,
};
export default meta;

type Story = StoryObj<typeof SketchSelect>;

const options = [
  { value: "admin", label: "Admin" },
  { value: "editor", label: "Editor" },
  { value: "owner", label: "Owner", disabled: true },
  { value: "viewer", label: "Viewer" },
];

const col = { display: "flex", flexDirection: "column", gap: space[4], width: 280 } as const;

export const Default: Story = {
  render: () => (
    <div style={{ width: 240 }}>
      <SketchSelect options={options} defaultValue="editor" aria-label="Role" />
    </div>
  ),
};

export const Placeholder: Story = {
  render: () => (
    <div style={{ width: 240 }}>
      <SketchSelect options={options} placeholder="Choose a role" aria-label="Role" />
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div style={{ width: 240 }}>
      <SketchSelect options={options} defaultValue="viewer" disabled aria-label="Role" />
    </div>
  ),
};

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState("billing");
    return (
      <div style={{ width: 240 }}>
        <SketchSelect options={[...options, { value: "billing", label: "Billing admin" }]} value={value} onValueChange={setValue} aria-label="Role" />
      </div>
    );
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={col}>
      <SketchSelect size="sm" options={options} defaultValue="editor" aria-label="Small" />
      <SketchSelect size="md" options={options} defaultValue="editor" aria-label="Medium" />
      <SketchSelect size="lg" options={options} defaultValue="editor" aria-label="Large" />
    </div>
  ),
};

export const Invalid: Story = {
  render: () => (
    <div style={col}>
      <SketchSelect invalid options={options} placeholder="Choose a role" aria-label="Role" />
    </div>
  ),
};

export const Compact: Story = {
  render: () => (
    <div data-density="compact" style={col}>
      <SketchSelect options={options} defaultValue="editor" aria-label="Role" />
      <SketchSelect options={options} placeholder="Choose a role" aria-label="Role again" />
    </div>
  ),
};

/** Open on load, for the visual sweep. */
export const Open: Story = {
  render: () => (
    <div style={{ width: 280, minHeight: 260 }}>
      <SketchSelect options={options} defaultValue="viewer" defaultOpen aria-label="Role" />
    </div>
  ),
};

/** Grouped and custom rows, built from parts. */
export const Parts: Story = {
  render: () => (
    <div style={{ width: 280, minHeight: 340 }}>
      <SketchSelect defaultValue="weekly" defaultOpen name="digest">
        <SketchSelectTrigger aria-label="Notifications" />
        <SketchSelectContent>
          <SketchSelectGroup>
            <SketchSelectLabel>Email</SketchSelectLabel>
            <SketchSelectItem value="daily">Daily digest</SketchSelectItem>
            <SketchSelectItem value="weekly">Weekly digest</SketchSelectItem>
          </SketchSelectGroup>
          <SketchSelectSeparator />
          <SketchSelectGroup>
            <SketchSelectLabel>In the app</SketchSelectLabel>
            <SketchSelectItem value="instant">Every update</SketchSelectItem>
            <SketchSelectItem value="mentions" disabled>
              Mentions only
            </SketchSelectItem>
          </SketchSelectGroup>
        </SketchSelectContent>
      </SketchSelect>
    </div>
  ),
};

/** Pinned to the bottom-right corner of the viewport: the list flips up and shifts to stay on screen. */
export const AtTheEdge: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div style={{ position: "fixed", right: space[2], bottom: space[2], width: 200 }}>
      <SketchSelect options={options} defaultValue="editor" defaultOpen aria-label="Role" />
    </div>
  ),
};
