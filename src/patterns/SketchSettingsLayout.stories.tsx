import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchSettingsLayout } from "./SketchSettingsLayout";
import { SketchCard } from "../primitives";
import { SketchSidebar } from "../composed/SketchSidebar";
import { space } from "../tokens";

const meta: Meta<typeof SketchSettingsLayout> = {
  title: "Patterns/SketchSettingsLayout",
  component: SketchSettingsLayout,
};
export default meta;

type Story = StoryObj<typeof SketchSettingsLayout>;

const Nav = () => (
  <SketchSidebar
    aria-label="Settings"
    defaultValue="profile"
    items={[
      { label: "Profile", value: "profile" },
      { label: "Account", value: "account" },
      { label: "Billing", value: "billing" },
      { label: "Notifications", value: "notifications" },
    ]}
  />
);

export const Default: Story = {
  render: () => (
    <SketchSettingsLayout nav={<Nav />}>
      <SketchCard block style={{ padding: space[6] }}>
        <h2 style={{ marginTop: 0 }}>Profile</h2>
        <p style={{ marginBottom: 0 }}>Your name and photo appear on comments, mentions and invite emails.</p>
      </SketchCard>
    </SketchSettingsLayout>
  ),
};
