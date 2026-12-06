import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { SketchToast } from "./SketchToast";
import { SketchButton } from "../primitives";
import { space } from "../tokens";
import { SketchToaster, toast } from "./SketchToast";

const meta: Meta<typeof SketchToast> = {
  title: "Feedback/SketchToast",
  component: SketchToast,
};
export default meta;

type Story = StoryObj<typeof SketchToast>;

export const Default: Story = {
  render: () => {
    const Demo = () => {
      const [visible, setVisible] = useState(true);
      return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: space[4] }}>
          <SketchButton size="sm" variant="secondary" onClick={() => setVisible(true)}>
            Show toast
          </SketchButton>
          <SketchToast message="Changes saved." visible={visible} onClose={() => setVisible(false)} />
        </div>
      );
    };
    return <Demo />;
  },
};

export const Triggered: Story = {
  render: () => {
    const Demo = () => {
      const [visible, setVisible] = useState(true);
      return (
        <div style={{ padding: space[6] }}>
          <SketchButton onClick={() => setVisible(true)}>Show toast</SketchButton>
          <SketchToast
            message="Your draft has been published."
            visible={visible}
            onClose={() => setVisible(false)}
            duration={600000}
          />
        </div>
      );
    };
    return <Demo />;
  },
};

/** Mount `<SketchToaster />` once, then call `toast()` from anywhere. Hover or focus a toast to hold it. */
function ToasterDemo() {
  // One toast on load, so the story shows what the buttons make.
  useEffect(() => {
    const id = toast.success("Invoice sent", { description: "Ada will get it within the hour.", duration: 600000 });
    return () => void toast.dismiss(id);
  }, []);
  return (
    <div style={{ padding: space[6], display: "flex", flexWrap: "wrap", gap: space[3] }}>
      <SketchToaster />
      <SketchButton onClick={() => toast("Changes saved")}>Default</SketchButton>
      <SketchButton onClick={() => toast.success("Invoice sent", { description: "Ada will get it within the hour." })}>Success</SketchButton>
      <SketchButton onClick={() => toast.error("Payment failed", { description: "The card was declined." })}>Error</SketchButton>
      <SketchButton onClick={() => toast.info("New version available")}>Info</SketchButton>
      <SketchButton
        onClick={() => {
          const id = toast("Message deleted", {
            duration: 8000,
            action: { label: "Undo", onClick: () => toast.success("Restored") },
          });
          void id;
        }}
      >
        With action
      </SketchButton>
      <SketchButton onClick={() => toast.dismiss()}>Dismiss all</SketchButton>
    </div>
  );
}

export const Toaster: Story = { render: () => <ToasterDemo /> };

function TopCenterDemo() {
  useEffect(() => {
    const id = toast.info("Centred at the top", { duration: 600000 });
    return () => void toast.dismiss(id);
  }, []);
  return (
    <div style={{ padding: space[6] }}>
      <SketchToaster position="top-center" />
      <SketchButton onClick={() => toast.info("Centred at the top")}>Show</SketchButton>
    </div>
  );
}

export const ToasterTopCenter: Story = { render: () => <TopCenterDemo /> };
