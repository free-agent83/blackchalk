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

const layoutsAt = (px: number) => [
  { icon: <SketchIcon name="grid" size={px} />, label: "Grid", value: "grid" },
  { icon: <SketchIcon name="list" size={px} />, label: "List", value: "list" },
  { icon: <SketchIcon name="layout" size={px} />, label: "Cards", value: "cards" },
];
const layouts = layoutsAt(22);

export const Group: Story = {
  render: () => <SketchIconRadioGroup aria-label="Layout" name="layout" defaultValue="grid" options={layouts} />,
};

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

export const GridLayout: Story = {
  render: () => (
    <div style={{ width: 360 }}>
      <SketchIconRadioGroup
        aria-label="Instance size"
        grid
        defaultValue="1"
        options={[
          { label: "1 vCPU", value: "1" },
          { label: "2 vCPU", value: "2" },
          { label: "4 vCPU", value: "4" },
          { label: "8 vCPU", value: "8" },
        ]}
      />
    </div>
  ),
};

const col = { display: "flex", flexDirection: "column", gap: space[4] } as const;

export const Sizes: Story = {
  render: () => (
    <div style={col}>
      <SketchIconRadioGroup size="sm" aria-label="Small" defaultValue="grid" options={layoutsAt(18)} />
      <SketchIconRadioGroup size="md" aria-label="Medium" defaultValue="grid" options={layoutsAt(22)} />
      <SketchIconRadioGroup size="lg" aria-label="Large" defaultValue="grid" options={layoutsAt(26)} />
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
