import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchBreadcrumb } from "./SketchBreadcrumb";
import { SketchToaster, toast } from "../feedback";

const meta: Meta<typeof SketchBreadcrumb> = {
  title: "Composed/SketchBreadcrumb",
  component: SketchBreadcrumb,
};
export default meta;

type Story = StoryObj<typeof SketchBreadcrumb>;

export const Default: Story = {
  render: () => (
    <>
      <SketchToaster />
      <SketchBreadcrumb
        items={[
          { label: "Home", onClick: () => toast("Go to Home") },
          { label: "Projects", onClick: () => toast("Go to Projects") },
          { label: "Blackchalk" },
        ]}
      />
    </>
  ),
};

export const PlainLabels: Story = {
  render: () => (
    <SketchBreadcrumb
      items={[{ label: "Docs" }, { label: "Components" }, { label: "Breadcrumb" }]}
    />
  ),
};

export const WithLinks: Story = {
  render: () => (
    <SketchBreadcrumb
      items={[
        { label: "Home", href: "#home" },
        { label: "Projects", href: "#projects" },
        { label: "Blackchalk" },
      ]}
    />
  ),
};
