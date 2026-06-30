import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SketchTextarea } from "./SketchTextarea";

const meta: Meta<typeof SketchTextarea> = {
  title: "Primitives/SketchTextarea",
  component: SketchTextarea,
};
export default meta;

type Story = StoryObj<typeof SketchTextarea>;

export const Default: Story = {
  args: { placeholder: "Write your message…" },
};

export const WithValue: Story = {
  args: { value: "The quick brown fox jumps over the lazy dog.", rows: 4, "aria-label": "Message" },
};

export const Disabled: Story = {
  args: { value: "Read only content", disabled: true, "aria-label": "Read only field" },
};

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState("");
    return (
      <div style={{ width: 320 }}>
        <SketchTextarea value={value} placeholder="Notes" rows={5} onChange={setValue} aria-label="Notes" />
      </div>
    );
  },
};
