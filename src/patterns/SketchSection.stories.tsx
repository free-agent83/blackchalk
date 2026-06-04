import type { Meta, StoryObj } from "@storybook/react";
import { SketchSection } from "./SketchSection";
import { SketchCard } from "../primitives";

const meta: Meta<typeof SketchSection> = {
  title: "Patterns/SketchSection",
  component: SketchSection,
};
export default meta;

type Story = StoryObj<typeof SketchSection>;

export const Default: Story = {
  render: () => (
    <SketchSection
      title="Notifications"
      description="Choose how you want to be notified."
    >
      <SketchCard style={{ padding: 24 }}>Section body content.</SketchCard>
    </SketchSection>
  ),
};

export const TitleOnly: Story = {
  render: () => (
    <SketchSection title="Danger zone">
      <SketchCard style={{ padding: 24 }}>Delete this workspace.</SketchCard>
    </SketchSection>
  ),
};
