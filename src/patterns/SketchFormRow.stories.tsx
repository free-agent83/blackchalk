import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchFormRow } from "./SketchFormRow";
import { SketchInput } from "../primitives";
import { space } from "../tokens";

const meta: Meta<typeof SketchFormRow> = {
  title: "Patterns/SketchFormRow",
  component: SketchFormRow,
};
export default meta;

type Story = StoryObj<typeof SketchFormRow>;

export const Default: Story = {
  render: () => (
    <SketchFormRow label="Full name">
      <SketchInput placeholder="Ada Lovelace" />
    </SketchFormRow>
  ),
};

export const WithDescription: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: space[6] }}>
      <SketchFormRow
        label="Email"
        description="We'll never share your email."
      >
        <SketchInput placeholder="you@example.com" />
      </SketchFormRow>
      <SketchFormRow label="Display name">
        <SketchInput placeholder="ada" />
      </SketchFormRow>
    </div>
  ),
};

export const WithError: Story = {
  render: () => (
    <SketchFormRow label="Email" description="Used to sign in." error="Enter a valid email" required>
      <SketchInput defaultValue="ada@" />
    </SketchFormRow>
  ),
};
