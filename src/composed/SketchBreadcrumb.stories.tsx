import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchBreadcrumb } from "./SketchBreadcrumb";

const meta: Meta<typeof SketchBreadcrumb> = {
  title: "Composed/SketchBreadcrumb",
  component: SketchBreadcrumb,
};
export default meta;

type Story = StoryObj<typeof SketchBreadcrumb>;

export const Default: Story = {
  render: () => (
    <SketchBreadcrumb
      items={[
        { label: "Home", onClick: () => {} },
        { label: "Projects", onClick: () => {} },
        { label: "Blackchalk" },
      ]}
    />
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
