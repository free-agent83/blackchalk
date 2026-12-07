import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchPopover, SketchPopoverTrigger, SketchPopoverContent, SketchPopoverClose } from "./SketchPopover";
import { SketchButton } from "../primitives/SketchButton";
import { SketchInput } from "../primitives/SketchInput";
import { SketchText } from "../primitives/SketchText";
import { space } from "../tokens";

const meta: Meta<typeof SketchPopover> = {
  title: "Overlays/SketchPopover",
  component: SketchPopover,
};
export default meta;
type Story = StoryObj<typeof SketchPopover>;

const Body = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: space[2], width: 240 }}>
    <SketchText variant="heading" size="md">Rename project</SketchText>
    <SketchInput aria-label="Project name" defaultValue="Untitled" />
    <div style={{ display: "flex", justifyContent: "flex-end", gap: space[3], marginTop: space[2] }}>
      <SketchPopoverClose><SketchButton size="sm">Cancel</SketchButton></SketchPopoverClose>
      <SketchPopoverClose><SketchButton size="sm" variant="primary">Save</SketchButton></SketchPopoverClose>
    </div>
  </div>
);

export const Default: Story = {
  render: () => (
    <div style={{ padding: space[10] }}>
      <SketchPopover>
        <SketchPopoverTrigger><SketchButton>Rename</SketchButton></SketchPopoverTrigger>
        <SketchPopoverContent align="start"><Body /></SketchPopoverContent>
      </SketchPopover>
    </div>
  ),
};

/** Open from the start, for the a11y sweep and screenshots. */
export const Open: Story = {
  render: () => (
    <div style={{ padding: space[10], minHeight: 260 }}>
      <SketchPopover defaultOpen>
        <SketchPopoverTrigger><SketchButton>Rename</SketchButton></SketchPopoverTrigger>
        <SketchPopoverContent align="start" aria-label="Rename project"><Body /></SketchPopoverContent>
      </SketchPopover>
    </div>
  ),
};

/** Near the right edge it shifts back on screen instead of clipping. */
export const AtTheEdge: Story = {
  render: () => (
    <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "flex-start", padding: space[2], minHeight: 260 }}>
      <SketchPopover defaultOpen>
        <SketchPopoverTrigger><SketchButton>Rename</SketchButton></SketchPopoverTrigger>
        <SketchPopoverContent aria-label="Rename project"><Body /></SketchPopoverContent>
      </SketchPopover>
    </div>
  ),
};
