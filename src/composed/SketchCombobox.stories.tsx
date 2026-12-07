import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchCombobox } from "./SketchCombobox";
import { space } from "../tokens";

const meta: Meta<typeof SketchCombobox> = {
  title: "Composed/SketchCombobox",
  component: SketchCombobox,
};
export default meta;
type Story = StoryObj<typeof SketchCombobox>;

const options = [
  { label: "Bug", value: "bug" },
  { label: "Design", value: "design" },
  { label: "Docs", value: "docs" },
  { label: "Feature", value: "feature" },
  { label: "Legacy", value: "legacy", disabled: true },
  { label: "Research", value: "research" },
];

const col = { display: "flex", flexDirection: "column", gap: space[4], width: 300 } as const;

export const Default: Story = {
  render: () => {
    const [v, setV] = useState("");
    return (
      <div style={{ width: 280 }}>
        <SketchCombobox options={options} value={v} onValueChange={setV} placeholder="Search labels…" aria-label="Label" />
      </div>
    );
  },
};

export const Multiple: Story = {
  render: () => {
    const [v, setV] = useState(["bug", "docs"]);
    return (
      <div style={{ width: 320 }}>
        <SketchCombobox multiple options={options} value={v} onValueChange={setV} placeholder="Add labels…" aria-label="Label" />
      </div>
    );
  },
};

export const Disabled: Story = {
  render: () => (
    <div style={{ width: 280 }}>
      <SketchCombobox options={options} defaultValue="bug" disabled aria-label="Label" />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={col}>
      <SketchCombobox size="sm" options={options} defaultValue="bug" aria-label="Small" />
      <SketchCombobox size="md" options={options} defaultValue="bug" aria-label="Medium" />
      <SketchCombobox size="lg" options={options} defaultValue="bug" aria-label="Large" />
    </div>
  ),
};

export const Invalid: Story = {
  render: () => (
    <div style={col}>
      <SketchCombobox invalid options={options} aria-label="Label" />
      <SketchCombobox invalid multiple options={options} defaultValue={["bug"]} aria-label="Labels" />
    </div>
  ),
};

export const Compact: Story = {
  render: () => (
    <div data-density="compact" style={col}>
      <SketchCombobox options={options} defaultValue="bug" aria-label="Label" />
      <SketchCombobox multiple options={options} defaultValue={["bug", "docs"]} aria-label="Labels" />
    </div>
  ),
};

/** Open on load, for the visual sweep. */
export const Open: Story = {
  render: () => (
    <div style={{ width: 300, minHeight: 300 }}>
      <SketchCombobox multiple defaultOpen options={options} defaultValue={["docs"]} aria-label="Label" />
    </div>
  ),
};

/** Pinned to the bottom-right corner of the viewport: the list flips up and shifts to stay on screen. */
export const AtTheEdge: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div style={{ position: "fixed", right: space[2], bottom: space[2], width: 220 }}>
      <SketchCombobox defaultOpen options={options} aria-label="Label" />
    </div>
  ),
};

export const NoMatches: Story = {
  render: () => (
    <div style={{ width: 280, minHeight: 140 }}>
      <SketchCombobox defaultOpen options={[]} emptyText="No labels yet" aria-label="Label" />
    </div>
  ),
};
