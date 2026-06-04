import type { Meta, StoryObj } from "@storybook/react";
import { SketchFormField } from "./SketchFormField";
import { SketchInput } from "../primitives";

const meta: Meta<typeof SketchFormField> = {
  title: "Composed/SketchFormField",
  component: SketchFormField,
};
export default meta;

type Story = StoryObj<typeof SketchFormField>;

export const Default: Story = {
  render: () => (
    <SketchFormField label="Email address">
      <SketchInput placeholder="you@example.com" />
    </SketchFormField>
  ),
};

export const WithError: Story = {
  render: () => (
    <SketchFormField label="Email address" error="Please enter a valid email">
      <SketchInput placeholder="you@example.com" />
    </SketchFormField>
  ),
};
