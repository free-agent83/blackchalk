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
