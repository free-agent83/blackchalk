import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchIcon } from "../primitives";
import { SketchIconRadio, SketchIconRadioGroup } from "./SketchIconRadio";
import { space } from "../tokens";

const meta: Meta<typeof SketchIconRadio> = {
  title: "Composed/SketchIconRadio",
  component: SketchIconRadio,
};
export default meta;

type Story = StoryObj<typeof SketchIconRadio>;

const layouts = [
  { icon: <SketchIcon name="grid" size={22} />, label: "Grid", value: "grid" },
  { icon: <SketchIcon name="list" size={22} />, label: "List", value: "list" },
  { icon: <SketchIcon name="layout" size={22} />, label: "Cards", value: "cards" },
];

// A single, standalone tile. Tab to focus, Space to choose.
export const Single: Story = {
  render: () => (
    <div style={{ width: 120 }}>
      <SketchIconRadio icon={<SketchIcon name="star" size={28} />} label="Starred" value="a" defaultChecked />
    </div>
  ),
};

// Tab to the chosen tile, then the arrow keys move the choice and the focus (roving).
export const Pair: Story = {
  render: () => {
    const [value, setValue] = useState("a");
    return (
      <SketchIconRadioGroup
        aria-label="Bookmark type"
        value={value}
        onValueChange={setValue}
        options={[
          { icon: <SketchIcon name="star" size={22} />, label: "Starred", value: "a" },
          { icon: <SketchIcon name="bookmark" size={22} />, label: "Saved", value: "b" },
        ]}
      />
    );
  },
};

export const Group: Story = {
  render: () => <SketchIconRadioGroup aria-label="Layout" name="layout" defaultValue="grid" options={layouts} />,
};

export const GridLayout: Story = {
  render: () => (
    <div style={{ width: 360 }}>
      <SketchIconRadioGroup
        aria-label="Size"
        grid
        defaultValue="xs"
        options={[
          { label: "Small", value: "xs" },
          { label: "Medium", value: "s" },
          { label: "Large", value: "m" },
          { label: "Huge", value: "l" },
        ]}
      />
    </div>
  ),
};

const col = { display: "flex", flexDirection: "column", gap: space[4] } as const;

export const Sizes: Story = {
  render: () => (
    <div style={col}>
      <SketchIconRadioGroup size="sm" aria-label="Small" defaultValue="grid" options={layouts} />
      <SketchIconRadioGroup size="md" aria-label="Medium" defaultValue="grid" options={layouts} />
      <SketchIconRadioGroup size="lg" aria-label="Large" defaultValue="grid" options={layouts} />
    </div>
  ),
};

export const Invalid: Story = {
  render: () => <SketchIconRadioGroup invalid aria-label="Layout" options={layouts} />,
};

export const Disabled: Story = {
  render: () => <SketchIconRadioGroup disabled aria-label="Layout" defaultValue="list" options={layouts} />,
};

export const Compact: Story = {
  render: () => (
    <div data-density="compact">
      <SketchIconRadioGroup aria-label="Layout" defaultValue="grid" options={layouts} />
    </div>
  ),
};
