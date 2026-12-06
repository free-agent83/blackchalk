import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchTab } from "../primitives/SketchTab";
import { SketchTabs, SketchTabsList, SketchTabsContent } from "./SketchTabs";

const meta: Meta<typeof SketchTabs> = {
  title: "Composed/SketchTabs",
  component: SketchTabs,
};
export default meta;

type Story = StoryObj<typeof SketchTabs>;

const tabs = [
  { label: "Overview", content: <p>This is the overview panel.</p> },
  { label: "Details", content: <p>Here are all the details.</p> },
  { label: "Settings", content: <p>Adjust your settings here.</p> },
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
        { label: "Open", content: <p>12 open issues.</p> },
        { label: "Closed", content: <p>48 closed issues.</p> },
        { label: "Mine", content: <p>3 assigned to you.</p> },
        { label: "Archived", content: <p>Nothing archived yet.</p> },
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
        { label: "Team members", content: <p>Everyone with access to this workspace.</p> },
        { label: "Billing", content: <p>Plan, invoices and usage.</p> },
        { label: "Access tokens", content: <p>Keys for the API and integrations.</p> },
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
      <SketchTabsContent value="account">Account settings.</SketchTabsContent>
      <SketchTabsContent value="billing">Billing settings.</SketchTabsContent>
    </SketchTabs>
  ),
};

export const TwoSetsOnOnePage: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 24 }}>
      <SketchTabs aria-label="First" tabs={tabs} />
      <SketchTabs aria-label="Second" tabs={tabs} defaultValue="2" />
    </div>
  ),
};
