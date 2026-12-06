import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchAppShell } from "./SketchAppShell";
import { SketchCard } from "../primitives";
import { space } from "../tokens";

const meta: Meta<typeof SketchAppShell> = {
  title: "Patterns/SketchAppShell",
  component: SketchAppShell,
};
export default meta;

type Story = StoryObj<typeof SketchAppShell>;

const Sidebar = () => (
  <SketchCard style={{ width: 200, height: "100%", padding: space[4] }}>
    <div style={{ fontWeight: 700, marginBottom: space[3] }}>Menu</div>
    <div style={{ display: "flex", flexDirection: "column", gap: space[2] }}>
      <span>Dashboard</span>
      <span>Projects</span>
      <span>Settings</span>
    </div>
  </SketchCard>
);

const TopBar = () => (
  <SketchCard style={{ padding: `${space[3]} ${space[6]}`, marginBottom: space[2] }}>
    <strong>Acme Studio</strong>
  </SketchCard>
);

export const Default: Story = {
  render: () => (
    <SketchAppShell sidebar={<Sidebar />}>
      <div style={{ padding: space[6] }}>
        <h1 style={{ marginTop: 0 }}>Main content</h1>
        <p>The app shell arranges an optional sidebar and top bar around the page.</p>
      </div>
    </SketchAppShell>
  ),
};

export const WithTopBar: Story = {
  render: () => (
    <SketchAppShell topBar={<TopBar />} sidebar={<Sidebar />}>
      <div style={{ padding: space[6] }}>
        <h1 style={{ marginTop: 0 }}>Main content</h1>
        <p>With both a top bar and a sidebar.</p>
      </div>
    </SketchAppShell>
  ),
};
