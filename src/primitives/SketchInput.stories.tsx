import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchInput } from "./SketchInput";
import { SketchForm, SketchFormField } from "../composed";
import { space } from "../tokens";

const meta: Meta<typeof SketchInput> = {
  title: "Primitives/SketchInput",
  component: SketchInput,
};
export default meta;

type Story = StoryObj<typeof SketchInput>;

export const Default: Story = {
  args: { placeholder: "Project name", "aria-label": "Project name" },
};

export const WithValue: Story = {
  args: { defaultValue: "Q3 launch plan", "aria-label": "Project name" },
};

export const Disabled: Story = {
  args: { defaultValue: "acme-workspace", disabled: true, "aria-label": "Workspace URL" },
};

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState("");
    return (
      <div style={{ width: 280 }}>
        <SketchInput value={value} placeholder="Your name" onValueChange={setValue} aria-label="Your name" />
      </div>
    );
  },
};

const col = { display: "flex", flexDirection: "column", gap: space[4], width: 320 } as const;

export const Sizes: Story = {
  render: () => (
    <div style={col}>
      <SketchInput size="sm" placeholder="Small" />
      <SketchInput size="md" placeholder="Medium" />
      <SketchInput size="lg" placeholder="Large" />
    </div>
  ),
};

export const Invalid: Story = {
  render: () => (
    <div style={col}>
      <SketchInput invalid defaultValue="not-an-email" aria-label="Email" />
    </div>
  ),
};

export const WithForm: Story = {
  render: () => (
    <div style={{ width: 360 }}>
      <SketchForm>
        <SketchFormField label="Email" description="We only use it to sign you in." error="Enter a valid email">
          <SketchInput name="email" type="email" defaultValue="ada@" />
        </SketchFormField>
        <SketchFormField label="Name">
          <SketchInput name="name" placeholder="Ada Lovelace" />
        </SketchFormField>
      </SketchForm>
    </div>
  ),
};
