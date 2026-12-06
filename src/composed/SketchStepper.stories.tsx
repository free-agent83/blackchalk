import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchStepper } from "./SketchStepper";

const meta: Meta<typeof SketchStepper> = {
  title: "Composed/SketchStepper",
  component: SketchStepper,
};
export default meta;

type Story = StoryObj<typeof SketchStepper>;

const steps = [
  { label: "Cart", sublabel: "Review items" },
  { label: "Shipping", sublabel: "Enter address" },
  { label: "Payment", sublabel: "Add card" },
  { label: "Confirm", sublabel: "Place order" },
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
