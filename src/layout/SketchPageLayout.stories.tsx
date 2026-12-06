import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchPageLayout } from "./SketchPageLayout";
import { SketchGrid } from "./SketchGrid";
import { SketchText } from "../primitives/SketchText";
import { SketchButton } from "../primitives/SketchButton";
import { SketchCard, SketchCardContent } from "../primitives/SketchCard";
import { InkRule } from "../_rough/InkRule";
import { space } from "../tokens";

const meta: Meta<typeof SketchPageLayout> = {
  title: "Layout/SketchPageLayout",
  component: SketchPageLayout,
};
export default meta;

type Story = StoryObj<typeof SketchPageLayout>;

const STATS = [
  { label: "Open orders", value: "24" },
  { label: "Shipped today", value: "11" },
  { label: "Returns", value: "3" },
];

function Stats() {
  return (
    <SketchGrid minColWidth={180} gap={space[4]}>
      {STATS.map((s) => (
        <SketchCard key={s.label}>
          <SketchCardContent>
            <SketchText variant="label">{s.label}</SketchText>
            <SketchText variant="display" as="p">{s.value}</SketchText>
          </SketchCardContent>
        </SketchCard>
      ))}
    </SketchGrid>
  );
}

export const Default: Story = {
  render: () => (
    <SketchPageLayout
      style={{ maxWidth: 720 }}
      header={
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: space[4] }}>
            <SketchText variant="title" as="h1">Orders</SketchText>
            <SketchButton>New order</SketchButton>
          </div>
          <InkRule />
        </div>
      }
    >
      <div style={{ padding: space[4], display: "flex", flexDirection: "column", gap: space[4] }}>
        <SketchText variant="body">Everything placed this week, newest first.</SketchText>
        <Stats />
      </div>
    </SketchPageLayout>
  ),
};

export const WithoutHeader: Story = {
  render: () => (
    <SketchPageLayout style={{ maxWidth: 720 }}>
      <div style={{ padding: space[4], display: "flex", flexDirection: "column", gap: space[4] }}>
        <SketchText variant="title" as="h1">This week</SketchText>
        <SketchText variant="body">A quiet week so far: orders are steady and nothing is waiting on you.</SketchText>
        <Stats />
      </div>
    </SketchPageLayout>
  ),
};
