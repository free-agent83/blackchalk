import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchSearchInput } from "./SketchSearchInput";
import { space } from "../tokens";

const meta: Meta<typeof SketchSearchInput> = {
  title: "Primitives/SketchSearchInput",
  component: SketchSearchInput,
};
export default meta;

type Story = StoryObj<typeof SketchSearchInput>;

export const Default: Story = {
  args: { placeholder: "Search…" },
  render: (args) => (
    <div style={{ width: 280 }}>
      <SketchSearchInput {...args} />
    </div>
  ),
};

export const WithValue: Story = {
  args: { defaultValue: "invoices" },
  render: (args) => (
    <div style={{ width: 280 }}>
      <SketchSearchInput {...args} />
    </div>
  ),
};

export const Disabled: Story = {
  args: { defaultValue: "archived projects", disabled: true },
  render: (args) => (
    <div style={{ width: 280 }}>
      <SketchSearchInput {...args} />
    </div>
  ),
};

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState("");
    return (
      <div style={{ width: 280 }}>
        <SketchSearchInput value={value} onValueChange={setValue} placeholder="Filter results" />
      </div>
    );
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: space[4], width: 280 }}>
      <SketchSearchInput size="sm" />
      <SketchSearchInput size="md" />
      <SketchSearchInput size="lg" />
    </div>
  ),
};

export const Invalid: Story = {
  render: () => (
    <div style={{ width: 280 }}>
      <SketchSearchInput invalid defaultValue="no results" aria-label="Search" />
    </div>
  ),
};
