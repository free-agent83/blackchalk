import type { Meta, StoryObj } from "@storybook/react";
import { SketchPageLayout } from "./SketchPageLayout";

const meta: Meta<typeof SketchPageLayout> = {
  title: "Layout/SketchPageLayout",
  component: SketchPageLayout,
};
export default meta;

type Story = StoryObj<typeof SketchPageLayout>;

export const Default: Story = {
  render: () => (
    <SketchPageLayout
      header={
        <div style={{ padding: 24, borderBottom: "1px solid var(--sketch-border)" }}>
          <h1 style={{ margin: 0 }}>Dashboard</h1>
        </div>
      }
    >
      <div style={{ padding: 24 }}>
        <p>Page body content sits below the header with bottom breathing room.</p>
      </div>
    </SketchPageLayout>
  ),
};

export const WithoutHeader: Story = {
  render: () => (
    <SketchPageLayout>
      <div style={{ padding: 24 }}>
        <p>A page layout with no header — just the scrollable body region.</p>
      </div>
    </SketchPageLayout>
  ),
};
