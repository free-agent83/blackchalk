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
      <SketchCard block style={{ padding: space[6] }}>Email me when someone mentions me or assigns me an issue.</SketchCard>
    </SketchSection>
  ),
};

export const TitleOnly: Story = {
  render: () => (
    <SketchSection title="Danger zone">
      <SketchCard block style={{ padding: space[6] }}>Deleting the workspace removes every project in it, for good.</SketchCard>
    </SketchSection>
  ),
};
