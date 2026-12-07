import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchNavBar } from "./SketchNavBar";
import { SketchButton } from "../primitives";
import { SketchToaster, toast } from "../feedback";

const meta: Meta<typeof SketchNavBar> = {
  title: "Composed/SketchNavBar",
  component: SketchNavBar,
};
export default meta;

type Story = StoryObj<typeof SketchNavBar>;

export const Default: Story = {
  render: () => <SketchNavBar title="Blackchalk" />,
};

export const WithActions: Story = {
  render: () => (
    <>
      <SketchToaster />
      <SketchNavBar title="Blackchalk">
        <SketchButton onClick={() => toast("Log in")}>Log in</SketchButton>
        <SketchButton variant="primary" onClick={() => toast("Create an account")}>Sign up</SketchButton>
      </SketchNavBar>
    </>
  ),
};
