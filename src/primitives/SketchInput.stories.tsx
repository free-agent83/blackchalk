import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SketchInput } from "./SketchInput";

const meta: Meta<typeof SketchInput> = {
  title: "Primitives/SketchInput",
  component: SketchInput,
};
export default meta;

type Story = StoryObj<typeof SketchInput>;

export const Default: Story = {
  args: { placeholder: "Type something…" },
};

export const WithValue: Story = {
  args: { value: "Hello world", "aria-label": "Greeting" },
};

export const Disabled: Story = {
  args: { value: "Can't touch this", disabled: true, "aria-label": "Locked field" },
};

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState("");
    return (
      <div style={{ width: 280 }}>
        <SketchInput value={value} placeholder="Your name" onChange={setValue} aria-label="Your name" />
      </div>
    );
  },
};
