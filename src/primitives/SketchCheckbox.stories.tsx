import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ComponentProps } from "react";
import { SketchCheckbox } from "./SketchCheckbox";
import { SketchLabel } from "./SketchLabel";
import { space } from "../tokens";
import { SketchText } from "./SketchText";

const meta: Meta<typeof SketchCheckbox> = {
  title: "Primitives/SketchCheckbox",
  component: SketchCheckbox,
};
export default meta;

type Story = StoryObj<typeof SketchCheckbox>;

/** A checkbox with its visible label: the label names the box and a click on the text toggles it. */
function Labelled({ text, size = "md", ...rest }: ComponentProps<typeof SketchCheckbox> & { text: string }) {
  return (
    <SketchLabel
      size={size}
      disabled={rest.disabled}
      style={{ display: "inline-flex", alignItems: "center", gap: space[2.5], cursor: rest.disabled ? "not-allowed" : "pointer" }}
    >
      <SketchCheckbox size={size} {...rest} />
      {text}
    </SketchLabel>
  );
}

export const Unchecked: Story = {
  render: () => <Labelled defaultChecked={false} text="Subscribe to newsletter" />,
};

export const Checked: Story = {
  render: () => <Labelled defaultChecked text="Subscribe to newsletter" />,
};

export const Disabled: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: space[3], alignItems: "flex-start" }}>
      <Labelled defaultChecked disabled text="Subscribe to newsletter" />
      <Labelled disabled text="Share usage data" />
    </div>
  ),
};

export const Controlled: Story = {
  render: () => {
    const [checked, setChecked] = useState(false);
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: space[2], alignItems: "flex-start" }}>
        <Labelled checked={checked} onCheckedChange={setChecked} text="Accept terms" />
        <SketchLabel size="sm" style={{ opacity: 0.7 }}>
          {checked ? "Accepted" : "Not accepted yet"}
        </SketchLabel>
      </div>
    );
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", gap: space[6], alignItems: "center" }}>
      <Labelled size="sm" defaultChecked text="Small" />
      <Labelled size="md" defaultChecked text="Medium" />
      <Labelled size="lg" defaultChecked text="Large" />
    </div>
  ),
};

export const Invalid: Story = {
  render: () => <Labelled invalid text="Accept terms" />,
};

export const WithForm: Story = {
  render: () => (
    <div style={{ width: 360 }}>
      <Labelled name="terms" invalid aria-describedby="terms-error" text="I accept the terms" />
      <SketchText id="terms-error" variant="caption" role="alert" style={{ marginTop: space[1.5] }}>
        You must accept to continue
      </SketchText>
    </div>
  ),
};
