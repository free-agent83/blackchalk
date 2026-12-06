import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchTooltip, SketchTooltipProvider } from "./SketchTooltip";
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

/** Open-state story, so the accessibility sweep sees the callout. */
export const Open: Story = {
  render: () => (
    <div style={{ padding: space[10] }}>
      <SketchTooltip content="This saves your changes" open>
        <SketchButton>Save</SketchButton>
      </SketchTooltip>
    </div>
  ),
};

export const Sides: Story = {
  render: () => (
    <div style={{ padding: `${space[10]} ${space[20]}`, display: "flex", gap: space[20] }}>
      <SketchTooltip content="On the right" side="right" open>
        <SketchButton>Right</SketchButton>
      </SketchTooltip>
      <SketchTooltip content="Underneath" side="bottom" open>
        <SketchButton>Bottom</SketchButton>
      </SketchTooltip>
    </div>
  ),
};

/** At the edge of the screen it flips and shifts rather than running off. */
export const AtTheEdge: Story = {
  render: () => (
    <div style={{ position: "fixed", top: space[2], right: space[2] }}>
      <SketchTooltip content="This tooltip is wider than the room to its right" side="right" open>
        <SketchButton>Edge</SketchButton>
      </SketchTooltip>
    </div>
  ),
};

export const WithProvider: Story = {
  render: () => (
    <SketchTooltipProvider delayDuration={150}>
      <div style={{ padding: space[10], display: "flex", gap: space[3] }}>
        <SketchTooltip content="Bold"><SketchButton>B</SketchButton></SketchTooltip>
        <SketchTooltip content="Italic"><SketchButton>I</SketchButton></SketchTooltip>
      </div>
    </SketchTooltipProvider>
  ),
};
