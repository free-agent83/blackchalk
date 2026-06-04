import type { Meta, StoryObj } from "@storybook/react";
import { SketchSplitLayout } from "./SketchSplitLayout";
import { SketchCard, SketchInput } from "../primitives";

const meta: Meta<typeof SketchSplitLayout> = {
  title: "Patterns/SketchSplitLayout",
  component: SketchSplitLayout,
};
export default meta;

type Story = StoryObj<typeof SketchSplitLayout>;

export const Default: Story = {
  render: () => (
    <SketchSplitLayout
      left={
        <SketchCard style={{ padding: 24 }}>
          <h3 style={{ marginTop: 0 }}>Edit</h3>
          <SketchInput placeholder="Title" />
        </SketchCard>
      }
      right={
        <SketchCard style={{ padding: 24 }}>
          <h3 style={{ marginTop: 0 }}>Preview</h3>
          <p>Live preview of the form on the left.</p>
        </SketchCard>
      }
    />
  ),
};

export const WeightedRatio: Story = {
  render: () => (
    <SketchSplitLayout
      ratio={[2, 1]}
      left={
        <SketchCard style={{ padding: 24 }}>Wide content (2fr)</SketchCard>
      }
      right={<SketchCard style={{ padding: 24 }}>Sidebar (1fr)</SketchCard>}
    />
  ),
};
