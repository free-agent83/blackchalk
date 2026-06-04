import type { Meta, StoryObj } from "@storybook/react";
import { SketchSettingsLayout } from "./SketchSettingsLayout";
import { SketchCard } from "../primitives";

const meta: Meta<typeof SketchSettingsLayout> = {
  title: "Patterns/SketchSettingsLayout",
  component: SketchSettingsLayout,
};
export default meta;

type Story = StoryObj<typeof SketchSettingsLayout>;

const Nav = () => (
  <SketchCard style={{ padding: 16 }}>
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <strong>Profile</strong>
      <span>Account</span>
      <span>Billing</span>
      <span>Notifications</span>
    </div>
  </SketchCard>
);

export const Default: Story = {
  render: () => (
    <SketchSettingsLayout nav={<Nav />}>
      <SketchCard style={{ padding: 24 }}>
        <h2 style={{ marginTop: 0 }}>Profile</h2>
        <p>Settings content sits to the right of the navigation column.</p>
      </SketchCard>
    </SketchSettingsLayout>
  ),
};
