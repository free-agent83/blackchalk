import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SketchSearchInput } from "./SketchSearchInput";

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
  args: { value: "invoices" },
  render: (args) => (
    <div style={{ width: 280 }}>
      <SketchSearchInput {...args} />
    </div>
  ),
};

export const Disabled: Story = {
  args: { value: "disabled search", disabled: true },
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
        <SketchSearchInput value={value} onChange={setValue} placeholder="Filter results" />
      </div>
    );
  },
};
