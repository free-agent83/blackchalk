import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchAppShell } from "./SketchAppShell";
import { SketchCard } from "../primitives";
import { SketchSidebar } from "../composed/SketchSidebar";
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

const navItems = [
  { label: "Dashboard", icon: "home" as const, value: "dashboard" },
  { label: "Reports", icon: "bar-chart" as const, value: "reports" },
  { label: "Team", icon: "users" as const, value: "team" },
  { label: "Settings", icon: "settings" as const, value: "settings" },
];

const Header = () => (
  <SketchCard style={{ padding: `${space[3]} ${space[6]}`, marginBottom: space[2] }}>
    <strong>Acme Studio</strong>
  </SketchCard>
);

/** The shell owns the collapsed state and hands it to SketchSidebar; the toggle sits under the nav. */
export const CollapsibleSidebar: Story = {
  render: () => (
    <SketchAppShell
      collapsible
      header={<Header />}
      sidebar={({ collapsed }) => <SketchSidebar aria-label="Main" collapsed={collapsed} defaultValue="dashboard" items={navItems} />}
    >
      <div style={{ padding: space[6] }}>
        <h1 style={{ marginTop: 0 }}>Dashboard</h1>
        <p>Use the arrow under the menu to collapse the sidebar to icons.</p>
      </div>
    </SketchAppShell>
  ),
};

export const CollapsedByDefault: Story = {
  render: () => (
    <SketchAppShell
      collapsible
      defaultCollapsed
      header={<Header />}
      sidebar={({ collapsed }) => <SketchSidebar aria-label="Main" collapsed={collapsed} defaultValue="reports" items={navItems} />}
    >
      <div style={{ padding: space[6] }}>
        <h1 style={{ marginTop: 0 }}>Reports</h1>
        <p>Each icon keeps its label as its accessible name and tooltip.</p>
      </div>
    </SketchAppShell>
  ),
};

/** Compact density steps the sidebar rows and the spacing scale down, for dense desktop screens. */
export const Compact: Story = {
  render: () => (
    <div data-density="compact">
      <SketchAppShell
        collapsible
        header={<Header />}
        sidebar={({ collapsed }) => <SketchSidebar aria-label="Main" size="sm" collapsed={collapsed} defaultValue="team" items={navItems} />}
      >
        <div style={{ padding: space[4] }}>
          <h1 style={{ marginTop: 0 }}>Team</h1>
          <p>The same shell at compact density.</p>
        </div>
      </SketchAppShell>
    </div>
  ),
};
