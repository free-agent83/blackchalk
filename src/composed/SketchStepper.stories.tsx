import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchStepper } from "./SketchStepper";

const meta: Meta<typeof SketchStepper> = {
  title: "Composed/SketchStepper",
  component: SketchStepper,
};
export default meta;

type Story = StoryObj<typeof SketchStepper>;

const steps = [
  { label: "Account", sublabel: "Your details" },
  { label: "Workspace", sublabel: "Name it" },
  { label: "Team", sublabel: "Invite people" },
  { label: "Done", sublabel: "Start working" },
];

export const Horizontal: Story = {
  render: () => (
    <div style={{ width: 520 }}>
      <SketchStepper steps={steps} currentStep={1} />
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <SketchStepper steps={steps} currentStep={2} orientation="vertical" />
  ),
};

export const DotNodes: Story = {
  render: () => (
    <div style={{ width: 520 }}>
      <SketchStepper steps={steps} currentStep={1} nodeContent="dot" />
    </div>
  ),
};
