import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchSection } from "./SketchSection";
import { SketchCard } from "../primitives";
import { space } from "../tokens";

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
      <SketchCard style={{ padding: space[6] }}>Section body content.</SketchCard>
    </SketchSection>
  ),
};

export const TitleOnly: Story = {
  render: () => (
    <SketchSection title="Danger zone">
      <SketchCard style={{ padding: space[6] }}>Delete this workspace.</SketchCard>
    </SketchSection>
  ),
};
