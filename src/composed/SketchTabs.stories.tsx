import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ReactNode } from "react";
import { SketchText } from "../primitives/SketchText";
import { space } from "../tokens";
import { SketchTab } from "../primitives/SketchTab";
import { SketchTabs, SketchTabsList, SketchTabsContent } from "./SketchTabs";

const meta: Meta<typeof SketchTabs> = {
  title: "Composed/SketchTabs",
  component: SketchTabs,
};
export default meta;

type Story = StoryObj<typeof SketchTabs>;

/** Panel copy as body text, with no browser paragraph margin pushing it away from the tabs. */
const P = ({ children }: { children: ReactNode }) => <SketchText variant="body">{children}</SketchText>;

const tabs = [
  { label: "Overview", content: <P>Three projects are due this week, and one is waiting on review.</P> },
  { label: "Details", content: <P>Created 4 March by Maya Chen. Last edited two hours ago.</P> },
  { label: "Settings", content: <P>Notifications, access and the default view for this project.</P> },
];

export const Default: Story = {
  render: () => <SketchTabs tabs={tabs} />,
};

export const Controlled: Story = {
  render: () => {
    const Wrapper = () => {
      const [value, setValue] = useState("1");
      return <SketchTabs tabs={tabs} value={value} onValueChange={setValue} />;
    };
    return <Wrapper />;
  },
};

// Short one-word labels are the case that used to run together
// ("OpenClosedMineArchived"): the strip's gap keeps them reading as separate tabs,
// and each active underline stays centred under its own label.
export const ShortLabels: Story = {
  render: () => (
    <SketchTabs
      aria-label="Issues"
      tabs={[
        { label: "Open", content: <P>12 open issues.</P> },
        { label: "Closed", content: <P>48 closed issues.</P> },
        { label: "Mine", content: <P>3 assigned to you.</P> },
        { label: "Archived", content: <P>Nothing archived yet.</P> },
      ]}
    />
  ),
};

// Multi-word labels stay on one line — the strip is max-content, so a tab never
// wraps to share the row.
export const MultiWordLabels: Story = {
  render: () => (
    <SketchTabs
      aria-label="Workspace"
      tabs={[
        { label: "Team members", content: <P>Everyone with access to this workspace.</P> },
        { label: "Billing", content: <P>Plan, invoices and usage.</P> },
        { label: "Access tokens", content: <P>Keys for the API and integrations.</P> },
      ]}
    />
  ),
};

export const Vertical: Story = {
  render: () => <SketchTabs tabs={tabs} orientation="vertical" aria-label="Sections" />,
};

export const PartsForm: Story = {
  render: () => (
    <SketchTabs defaultValue="account">
      <SketchTabsList aria-label="Settings">
        <SketchTab value="account">Account</SketchTab>
        <SketchTab value="billing">Billing</SketchTab>
      </SketchTabsList>
      <SketchTabsContent value="account"><P>Your name, email address and password.</P></SketchTabsContent>
      <SketchTabsContent value="billing"><P>Your plan, payment method and past invoices.</P></SketchTabsContent>
    </SketchTabs>
  ),
};

export const TwoSetsOnOnePage: Story = {
  render: () => (
    <div style={{ display: "grid", gap: space[6] }}>
      <SketchTabs aria-label="First" tabs={tabs} />
      <SketchTabs aria-label="Second" tabs={tabs} defaultValue="2" />
    </div>
  ),
};
