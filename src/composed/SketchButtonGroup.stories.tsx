import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchButtonGroup } from "./SketchButtonGroup";
import { SketchButton } from "../primitives";
import { SketchToaster, toast } from "../feedback";
import { space } from "../tokens";

const meta: Meta<typeof SketchButtonGroup> = {
  title: "Composed/SketchButtonGroup",
  component: SketchButtonGroup,
};
export default meta;

type Story = StoryObj<typeof SketchButtonGroup>;

export const Default: Story = {
  render: () => (
    <div style={{ width: 360 }}>
      <SketchToaster />
      <SketchButtonGroup>
        <SketchButton onClick={() => toast("Changes discarded")}>Cancel</SketchButton>
        <SketchButton variant="primary" onClick={() => toast("Saved")}>Save</SketchButton>
      </SketchButtonGroup>
    </div>
  ),
};

export const Capped: Story = {
  render: () => (
    <>
      <SketchToaster />
      <SketchButtonGroup maxWidth={280} gap={space[3]}>
        <SketchButton onClick={() => toast("Draft saved")}>Save draft</SketchButton>
        <SketchButton onClick={() => toast("Preview opened")}>Preview</SketchButton>
        <SketchButton variant="primary" onClick={() => toast("Published")}>Publish</SketchButton>
      </SketchButtonGroup>
    </>
  ),
};
