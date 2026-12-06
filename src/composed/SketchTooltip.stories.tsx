import type { Meta, StoryObj } from "@storybook/react";
import { SketchTooltip } from "./SketchTooltip";
import { SketchButton } from "../primitives";
import { space } from "../tokens";

const meta: Meta<typeof SketchTooltip> = {
  title: "Composed/SketchTooltip",
  component: SketchTooltip,
};
export default meta;

type Story = StoryObj<typeof SketchTooltip>;

export const Default: Story = {
  render: () => (
    <div style={{ padding: space[10] }}>
      <SketchTooltip content="This saves your changes">
        <SketchButton>Hover me</SketchButton>
      </SketchTooltip>
    </div>
  ),
};
