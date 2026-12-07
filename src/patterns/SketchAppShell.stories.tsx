import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchAppShell } from "./SketchAppShell";
import { SketchButton, SketchCard, SketchText } from "../primitives";
import { SketchSidebar } from "../composed/SketchSidebar";
import { SketchPageHeader } from "./SketchPageHeader";
import { SketchCardGrid } from "./SketchCardGrid";
import { space, typography } from "../tokens";

const meta: Meta<typeof SketchAppShell> = {
  title: "Patterns/SketchAppShell",
  component: SketchAppShell,
};
export default meta;

type Story = StoryObj<typeof SketchAppShell>;

const navItems = [
  { label: "Dashboard", icon: "home" as const, value: "dashboard" },
  { label: "Reports", icon: "bar-chart" as const, value: "reports" },
  { label: "Team", icon: "users" as const, value: "team" },
  { label: "Settings", icon: "settings" as const, value: "settings" },
];

const Sidebar = ({ value = "dashboard" }: { value?: string }) => (
  <SketchSidebar aria-label="Main" defaultValue={value} items={navItems} style={{ width: 200 }} />
);

const TopBar = () => (
  <SketchCard block style={{ padding: `${space[3]} ${space[6]}`, marginBottom: space[4] }}>
    <strong>Acme Studio</strong>
  </SketchCard>
);

/** A page's worth of content: a header and a row of figures, so the shell has something to hold. */
const Page = ({ title, description, stats }: { title: string; description: string; stats: [string, string][] }) => (
  <div style={{ padding: space[6], display: "flex", flexDirection: "column", gap: space[6] }}>
    <SketchPageHeader title={title} description={description} actions={<SketchButton variant="primary">New report</SketchButton>} />
    <SketchCardGrid columns={4} minColWidth={120} gap={space[4]}>
      {stats.map(([label, value]) => (
        <SketchCard key={label} block style={{ padding: space[4] }}>
          <SketchText variant="label" as="div">{label}</SketchText>
          <div style={{ fontSize: typography.size["2xl"], fontWeight: 700 }}>{value}</div>
        </SketchCard>
      ))}
    </SketchCardGrid>
  </div>
);

const DASHBOARD: [string, string][] = [["Users", "1,284"], ["Issues", "37"], ["Uptime", "99.9%"], ["Response", "2.4 h"]];
const REPORTS: [string, string][] = [["Reports", "12"], ["Scheduled", "4"], ["Shared", "9"], ["Exports", "26"]];
const TEAM: [string, string][] = [["Members", "18"], ["Invites", "3"], ["Admins", "2"], ["Guests", "5"]];

export const Default: Story = {
  render: () => (
    <SketchAppShell sidebar={<Sidebar />}>
      <Page title="Dashboard" description="How the workspace is doing this week." stats={DASHBOARD} />
    </SketchAppShell>
  ),
};

export const WithTopBar: Story = {
  render: () => (
    <SketchAppShell topBar={<TopBar />} sidebar={<Sidebar value="reports" />}>
      <Page title="Reports" description="Scheduled and shared reports for this workspace." stats={REPORTS} />
    </SketchAppShell>
  ),
};

const Header = () => (
  <SketchCard block style={{ padding: `${space[3]} ${space[6]}`, marginBottom: space[4] }}>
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
      <Page title="Dashboard" description="How the workspace is doing this week." stats={DASHBOARD} />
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
      <Page title="Reports" description="Scheduled and shared reports for this workspace." stats={REPORTS} />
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
        <Page title="Team" description="Everyone with access to this workspace." stats={TEAM} />
      </SketchAppShell>
    </div>
  ),
};
