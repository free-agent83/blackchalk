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
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry", disabled: true },
  { value: "date", label: "Date" },
];

const col = { display: "flex", flexDirection: "column", gap: space[4], width: 280 } as const;

export const Default: Story = {
  render: () => (
    <div style={{ width: 240 }}>
      <SketchSelect options={options} defaultValue="apple" aria-label="Fruit" />
    </div>
  ),
};

export const Placeholder: Story = {
  render: () => (
    <div style={{ width: 240 }}>
      <SketchSelect options={options} placeholder="Pick a fruit" aria-label="Fruit" />
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div style={{ width: 240 }}>
      <SketchSelect options={options} defaultValue="banana" disabled aria-label="Fruit" />
    </div>
  ),
};

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState("cherry-pick");
    return (
      <div style={{ width: 240 }}>
        <SketchSelect options={[...options, { value: "cherry-pick", label: "Cherry-pick" }]} value={value} onValueChange={setValue} aria-label="Fruit" />
      </div>
    );
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={col}>
      <SketchSelect size="sm" options={options} defaultValue="apple" aria-label="Small" />
      <SketchSelect size="md" options={options} defaultValue="apple" aria-label="Medium" />
      <SketchSelect size="lg" options={options} defaultValue="apple" aria-label="Large" />
    </div>
  ),
};

export const Invalid: Story = {
  render: () => (
    <div style={col}>
      <SketchSelect invalid options={options} placeholder="Pick a fruit" aria-label="Fruit" />
    </div>
  ),
};

export const Compact: Story = {
  render: () => (
    <div data-density="compact" style={col}>
      <SketchSelect options={options} defaultValue="apple" aria-label="Fruit" />
      <SketchSelect options={options} placeholder="Pick a fruit" aria-label="Fruit again" />
    </div>
  ),
};

/** Open on load, for the visual sweep. */
export const Open: Story = {
  render: () => (
    <div style={{ width: 280, minHeight: 260 }}>
      <SketchSelect options={options} defaultValue="banana" defaultOpen aria-label="Fruit" />
    </div>
  ),
};

/** Grouped and custom rows, built from parts. */
export const Parts: Story = {
  render: () => (
    <div style={{ width: 280, minHeight: 340 }}>
      <SketchSelect defaultValue="fig" defaultOpen name="fruit">
        <SketchSelectTrigger aria-label="Fruit" />
        <SketchSelectContent>
          <SketchSelectGroup>
            <SketchSelectLabel>Orchard</SketchSelectLabel>
            <SketchSelectItem value="apple">Apple</SketchSelectItem>
            <SketchSelectItem value="pear">Pear</SketchSelectItem>
          </SketchSelectGroup>
          <SketchSelectSeparator />
          <SketchSelectGroup>
            <SketchSelectLabel>Tree</SketchSelectLabel>
            <SketchSelectItem value="fig">Fig</SketchSelectItem>
            <SketchSelectItem value="date" disabled>
              Date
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
      <SketchSelect options={options} defaultValue="apple" defaultOpen aria-label="Fruit" />
    </div>
  ),
};
