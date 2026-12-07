import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchPageContainer } from "./SketchPageContainer";
import { SketchCard } from "../primitives";
import { space } from "../tokens";

const meta: Meta<typeof SketchPageContainer> = {
  title: "Patterns/SketchPageContainer",
  component: SketchPageContainer,
};
export default meta;

type Story = StoryObj<typeof SketchPageContainer>;

export const Default: Story = {
  render: () => (
    <SketchPageContainer>
      <h1 style={{ marginTop: 0 }}>Settings</h1>
      <SketchCard block style={{ padding: space[6] }}>
        Workspace name, default language and the time zone used for reports.
      </SketchCard>
    </SketchPageContainer>
  ),
};

export const Narrow: Story = {
  render: () => (
    <SketchPageContainer maxWidth={560}>
      <h1 style={{ marginTop: 0 }}>Onboarding</h1>
      <SketchCard block style={{ padding: space[6] }}>Three short steps and your workspace is ready.</SketchCard>
    </SketchPageContainer>
  ),
};
