import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchButton } from "./SketchButton";
import { SketchToaster, toast } from "../feedback/SketchToast";
import { space } from "../tokens";
import { SketchIcon } from "./SketchIcon";

const meta: Meta<typeof SketchButton> = {
  title: "Primitives/SketchButton",
  component: SketchButton,
  argTypes: {
    variant: { control: "inline-radio", options: ["primary", "secondary", "tertiary"] },
    disabled: { control: "boolean" },
  },
  args: { children: "Save changes", variant: "secondary" },
};
export default meta;

type Story = StoryObj<typeof SketchButton>;

export const Secondary: Story = {};
export const Primary: Story = { args: { variant: "primary", children: "Create project" } };
/** Tertiary is the quiet one: text with no box. Shown beside a secondary, it reads as a button style. */
export const Tertiary: Story = {
  render: () => (
    <div style={{ display: "flex", gap: space[4], alignItems: "center" }}>
      <SketchButton variant="secondary">Save draft</SketchButton>
      <SketchButton variant="tertiary">Cancel</SketchButton>
    </div>
  ),
};
export const Disabled: Story = { args: { disabled: true, children: "Publish" } };
export const AllVariants: Story = {
  render: () => (
    <div style={{ display: "flex", gap: space[4], alignItems: "center" }}>
      <SketchButton variant="primary">Publish</SketchButton>
      <SketchButton variant="secondary">Save draft</SketchButton>
      <SketchButton variant="tertiary">Discard</SketchButton>
    </div>
  ),
};

const row = { display: "flex", gap: space[4], alignItems: "center", flexWrap: "wrap" as const };

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: space[4] }}>
      {(["primary", "secondary", "tertiary"] as const).map((variant) => (
        <div key={variant} style={row}>
          <SketchButton variant={variant} size="sm">Small</SketchButton>
          <SketchButton variant={variant} size="md">Medium</SketchButton>
          <SketchButton variant={variant} size="lg">Large</SketchButton>
        </div>
      ))}
    </div>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <div style={row}>
      <SketchButton variant="primary" startIcon={<SketchIcon name="plus" size={16} />}>New project</SketchButton>
      <SketchButton endIcon={<SketchIcon name="chevron-right" size={16} />}>Next</SketchButton>
    </div>
  ),
};

export const Loading: Story = {
  render: () => (
    <div style={row}>
      <SketchButton variant="primary" loading>Saving</SketchButton>
      <SketchButton loading>Saving</SketchButton>
    </div>
  ),
};

export const AsLink: Story = {
  render: () => (
    <SketchButton as="a" href="#pricing" variant="primary">See pricing</SketchButton>
  ),
};

/** Inside a form only the submit button submits; Cancel is `type="button"` by default. */
export const InAForm: Story = {
  render: () => (
    <>
      <form onSubmit={(e) => { e.preventDefault(); toast("Saved"); }} style={row}>
        <SketchButton>Cancel</SketchButton>
        <SketchButton variant="primary" type="submit">Save</SketchButton>
      </form>
      <SketchToaster />
    </>
  ),
};

export const Compact: Story = {
  render: () => (
    <div data-density="compact" style={row}>
      <SketchButton variant="primary">Save</SketchButton>
      <SketchButton>Cancel</SketchButton>
      <SketchButton size="sm">Edit</SketchButton>
    </div>
  ),
};
