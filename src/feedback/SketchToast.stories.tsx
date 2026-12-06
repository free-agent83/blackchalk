import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SketchToast } from "./SketchToast";
import { SketchButton } from "../primitives";
import { space } from "../tokens";

const meta: Meta<typeof SketchToast> = {
  title: "Feedback/SketchToast",
  component: SketchToast,
};
export default meta;

type Story = StoryObj<typeof SketchToast>;

export const Default: Story = {
  render: () => <SketchToast message="Changes saved." visible onClose={() => {}} />,
};

export const Triggered: Story = {
  render: () => {
    const Demo = () => {
      const [visible, setVisible] = useState(false);
      return (
        <div style={{ padding: space[6] }}>
          <SketchButton onClick={() => setVisible(true)}>Show toast</SketchButton>
          <SketchToast
            message="Your draft has been published."
            visible={visible}
            onClose={() => setVisible(false)}
            duration={3000}
          />
        </div>
      );
    };
    return <Demo />;
  },
};
