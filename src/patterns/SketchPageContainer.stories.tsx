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
      <SketchCard style={{ padding: space[6] }}>
        Centred, max-width content with consistent page padding.
      </SketchCard>
    </SketchPageContainer>
  ),
};

export const Narrow: Story = {
  render: () => (
    <SketchPageContainer maxWidth={560}>
      <h1 style={{ marginTop: 0 }}>Onboarding</h1>
      <SketchCard style={{ padding: space[6] }}>A narrower reading width.</SketchCard>
    </SketchPageContainer>
  ),
};
