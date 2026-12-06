import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ReactNode } from "react";
import { SketchAlert } from "./SketchAlert";
import { toast, SketchToaster } from "./SketchToast";
import { SketchButton } from "../primitives/SketchButton";

const meta: Meta<typeof SketchAlert> = {
  title: "Feedback/SketchAlert",
  component: SketchAlert,
};
export default meta;
type Story = StoryObj<typeof SketchAlert>;

/** Dismissing hides the alert; a Show again button brings it back. */
function Dismissible({ children }: { children: (close: () => void) => ReactNode }) {
  const [shown, setShown] = useState(true);
  return shown ? (
    <>{children(() => setShown(false))}</>
  ) : (
    <SketchButton size="sm" variant="secondary" onClick={() => setShown(true)}>
      Show again
    </SketchButton>
  );
}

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
    <Dismissible>
      {(close) => (
        <SketchAlert title="Something went wrong" variant="error" onClose={close}>
          We couldn’t save your changes. Try again.
        </SketchAlert>
      )}
    </Dismissible>
  ),
};

export const TitleDescriptionAction: Story = {
  render: () => (
    <>
      <Dismissible>
        {(close) => (
          <SketchAlert
            variant="warning"
            title="Your card expires soon"
            description="Update your payment method to keep the Team plan."
            action={
              <SketchButton size="sm" onClick={() => toast("Payment method updated")}>
                Update card
              </SketchButton>
            }
            onClose={close}
          />
        )}
      </Dismissible>
      <SketchToaster />
    </>
  ),
};
