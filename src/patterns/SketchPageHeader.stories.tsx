import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchPageHeader } from "./SketchPageHeader";
import { SketchButton } from "../primitives";

const meta: Meta<typeof SketchPageHeader> = {
  title: "Patterns/SketchPageHeader",
  component: SketchPageHeader,
};
export default meta;

type Story = StoryObj<typeof SketchPageHeader>;

export const Default: Story = {
  render: () => <SketchPageHeader title="Projects" />,
};

export const WithDescriptionAndActions: Story = {
  render: () => (
    <SketchPageHeader
      title="Team members"
      description="Manage who has access to this workspace."
      actions={<SketchButton>Invite</SketchButton>}
    />
  ),
};

export const WithBreadcrumbAndActions: Story = {
  render: () => (
    <SketchPageHeader
      breadcrumb={[{ label: "Workspace", href: "#" }, { label: "Team", href: "#" }, { label: "Members" }]}
      title="Team members"
      description="Manage who has access to this workspace."
      actions={
        <>
          <SketchButton>Export</SketchButton>
          <SketchButton variant="primary">Invite</SketchButton>
        </>
      }
    />
  ),
};

export const Compact: Story = {
  render: () => (
    <div data-density="compact">
      <SketchPageHeader
        breadcrumb={[{ label: "Workspace", href: "#" }, { label: "Billing" }]}
        title="Billing"
        description="Plans, invoices and payment methods."
        actions={<SketchButton size="sm" variant="primary">Upgrade</SketchButton>}
      />
    </div>
  ),
};
