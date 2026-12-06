import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchSettingsLayout } from "./SketchSettingsLayout";
import { SketchCard } from "../primitives";
import { space } from "../tokens";

const meta: Meta<typeof SketchSettingsLayout> = {
  title: "Patterns/SketchSettingsLayout",
  component: SketchSettingsLayout,
};
export default meta;

type Story = StoryObj<typeof SketchSettingsLayout>;

const Nav = () => (
  <SketchCard style={{ padding: space[4] }}>
    <div style={{ display: "flex", flexDirection: "column", gap: space[2] }}>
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
      <SketchCard style={{ padding: space[6] }}>
        <h2 style={{ marginTop: 0 }}>Profile</h2>
        <p>Settings content sits to the right of the navigation column.</p>
      </SketchCard>
    </SketchSettingsLayout>
  ),
};
