import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchLabel } from "./SketchLabel";
import { SketchInput } from "./SketchInput";
import { space } from "../tokens";

const meta: Meta<typeof SketchLabel> = {
  title: "Primitives/SketchLabel",
  component: SketchLabel,
};
export default meta;

type Story = StoryObj<typeof SketchLabel>;

const col = { display: "flex", flexDirection: "column", gap: space[1], width: 320 } as const;

export const Default: Story = {
  render: () => (
    <div style={col}>
      <SketchLabel htmlFor="label-name">Name</SketchLabel>
      <SketchInput id="label-name" placeholder="Ada Lovelace" />
    </div>
  ),
};

export const Required: Story = {
  render: () => (
    <div style={col}>
      <SketchLabel htmlFor="label-email" required>
        Email
      </SketchLabel>
      <SketchInput id="label-email" type="email" required />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ ...col, gap: space[3] }}>
      <SketchLabel size="sm">Small label</SketchLabel>
      <SketchLabel size="md">Medium label</SketchLabel>
      <SketchLabel size="lg">Large label</SketchLabel>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div style={col}>
      <SketchLabel htmlFor="label-locked" disabled>
        Workspace ID
      </SketchLabel>
      <SketchInput id="label-locked" defaultValue="acme" disabled />
    </div>
  ),
};
