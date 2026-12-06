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
  { label: "Apple", value: "apple" },
  { label: "Apricot", value: "apricot" },
  { label: "Banana", value: "banana" },
  { label: "Blackberry", value: "blackberry" },
  { label: "Cherry", value: "cherry", disabled: true },
  { label: "Grapefruit", value: "grapefruit" },
];

const col = { display: "flex", flexDirection: "column", gap: space[4], width: 300 } as const;

export const Default: Story = {
  render: () => {
    const [v, setV] = useState("");
    return (
      <div style={{ width: 280 }}>
        <SketchCombobox options={options} value={v} onValueChange={setV} placeholder="Search fruit…" aria-label="Fruit" />
      </div>
    );
  },
};

export const Multiple: Story = {
  render: () => {
    const [v, setV] = useState(["apple", "banana"]);
    return (
      <div style={{ width: 320 }}>
        <SketchCombobox multiple options={options} value={v} onValueChange={setV} placeholder="Add fruit…" aria-label="Fruit" />
      </div>
    );
  },
};

export const Disabled: Story = {
  render: () => (
    <div style={{ width: 280 }}>
      <SketchCombobox options={options} defaultValue="apple" disabled aria-label="Fruit" />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={col}>
      <SketchCombobox size="sm" options={options} defaultValue="apple" aria-label="Small" />
      <SketchCombobox size="md" options={options} defaultValue="apple" aria-label="Medium" />
      <SketchCombobox size="lg" options={options} defaultValue="apple" aria-label="Large" />
    </div>
  ),
};

export const Invalid: Story = {
  render: () => (
    <div style={col}>
      <SketchCombobox invalid options={options} aria-label="Fruit" />
      <SketchCombobox invalid multiple options={options} defaultValue={["apple"]} aria-label="Fruits" />
    </div>
  ),
};

export const Compact: Story = {
  render: () => (
    <div data-density="compact" style={col}>
      <SketchCombobox options={options} defaultValue="apple" aria-label="Fruit" />
      <SketchCombobox multiple options={options} defaultValue={["apple", "banana"]} aria-label="Fruits" />
    </div>
  ),
};

/** Open on load, for the visual sweep. */
export const Open: Story = {
  render: () => (
    <div style={{ width: 300, minHeight: 300 }}>
      <SketchCombobox multiple defaultOpen options={options} defaultValue={["banana"]} aria-label="Fruit" />
    </div>
  ),
};

/** Pinned to the bottom-right corner of the viewport: the list flips up and shifts to stay on screen. */
export const AtTheEdge: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div style={{ position: "fixed", right: space[2], bottom: space[2], width: 220 }}>
      <SketchCombobox defaultOpen options={options} aria-label="Fruit" />
    </div>
  ),
};

export const NoMatches: Story = {
  render: () => (
    <div style={{ width: 280, minHeight: 140 }}>
      <SketchCombobox defaultOpen options={[]} emptyText="Nothing to pick" aria-label="Fruit" />
    </div>
  ),
};
