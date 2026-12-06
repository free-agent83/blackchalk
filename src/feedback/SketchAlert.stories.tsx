import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchAlert } from "./SketchAlert";
import { SketchButton } from "../primitives/SketchButton";

const meta: Meta<typeof SketchAlert> = {
  title: "Feedback/SketchAlert",
  component: SketchAlert,
};
export default meta;
type Story = StoryObj<typeof SketchAlert>;

export const Info: Story = {
  render: () => <SketchAlert title="Heads up" variant="info">Your trial ends in 3 days.</SketchAlert>,
};
export const Success: Story = {
  render: () => <SketchAlert title="Saved" variant="success">Your changes have been published.</SketchAlert>,
};
export const Warning: Story = {
  render: () => <SketchAlert title="Low on credits" variant="warning">You have 2 generations left.</SketchAlert>,
};
export const ErrorDismissible: Story = {
  render: () => (
    <SketchAlert title="Something went wrong" variant="error" onClose={() => {}}>
      We couldn’t save your changes. Try again.
    </SketchAlert>
  ),
};

export const TitleDescriptionAction: Story = {
  render: () => (
    <SketchAlert
      variant="warning"
      title="Your card expires soon"
      description="Update your payment method to keep the Team plan."
      action={<SketchButton size="sm">Update card</SketchButton>}
      onClose={() => {}}
    />
  ),
};
