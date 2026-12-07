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
      <SketchTooltip content="Saves your changes">
        <SketchButton>Save</SketchButton>
      </SketchTooltip>
    </div>
  ),
};

/** Open-state story, so the accessibility sweep sees the callout. */
export const Open: Story = {
  render: () => (
    <div style={{ padding: space[10] }}>
      <SketchTooltip content="Saves your changes" open>
        <SketchButton>Save</SketchButton>
      </SketchTooltip>
    </div>
  ),
};

export const Sides: Story = {
  render: () => (
    <div style={{ padding: `${space[10]} ${space[6]}`, display: "grid", gridTemplateColumns: "repeat(2, max-content)", alignItems: "start", justifyItems: "start", gap: `${space[20]} 160px` }}>
      <SketchTooltip content="Above" side="top" open>
        <SketchButton>Top</SketchButton>
      </SketchTooltip>
      <SketchTooltip content="On the right" side="right" open>
        <SketchButton>Right</SketchButton>
      </SketchTooltip>
      <SketchTooltip content="Underneath" side="bottom" open>
        <SketchButton>Bottom</SketchButton>
      </SketchTooltip>
      <SketchTooltip content="On the left" side="left" open>
        <SketchButton>Left</SketchButton>
      </SketchTooltip>
    </div>
  ),
};

/** At the edge of the screen it flips and shifts rather than running off. */
export const AtTheEdge: Story = {
  render: () => (
    <div style={{ display: "flex", justifyContent: "flex-end", padding: space[2] }}>
      <SketchTooltip content="Copy a link anyone in this workspace can open" side="right" open>
        <SketchButton>Share</SketchButton>
      </SketchTooltip>
    </div>
  ),
};

/** With no room on either side, a long tooltip wraps to the room there is and stays on screen. */
export const LongTextInNarrowRoom: Story = {
  render: () => (
    <div style={{ display: "flex", justifyContent: "flex-end", padding: `${space[2]} ${space[2]} ${space[20]}` }}>
      <SketchTooltip
        content="Exports every project in this workspace as CSV files. A large workspace can take a few minutes, and we email you a link when it is ready."
        side="bottom"
        open
      >
        <SketchButton>Export</SketchButton>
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
