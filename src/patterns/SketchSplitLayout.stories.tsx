import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchSplitLayout } from "./SketchSplitLayout";
import { SketchCard, SketchInput } from "../primitives";
import { space } from "../tokens";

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
        <SketchCard block style={{ padding: space[6] }}>
          <h3 style={{ marginTop: 0 }}>Edit</h3>
          <SketchInput aria-label="Title" defaultValue="Spring launch" />
        </SketchCard>
      }
      right={
        <SketchCard block style={{ padding: space[6] }}>
          <h3 style={{ marginTop: 0 }}>Preview</h3>
          <p style={{ marginBottom: 0 }}>Spring launch: the announcement as your readers will see it.</p>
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
        <SketchCard block style={{ padding: space[6] }}>Release notes for version 4.2, with the full list of changes.</SketchCard>
      }
      right={<SketchCard block style={{ padding: space[6] }}>Contributors and links</SketchCard>}
    />
  ),
};
