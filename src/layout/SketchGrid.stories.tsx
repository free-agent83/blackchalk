import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchGrid } from "./SketchGrid";
import { SketchCard } from "../primitives";
import { space } from "../tokens";

const meta: Meta<typeof SketchGrid> = {
  title: "Layout/SketchGrid",
  component: SketchGrid,
};
export default meta;

type Story = StoryObj<typeof SketchGrid>;

const PROJECTS = ["Onboarding", "Billing", "Mobile app", "Help centre", "Pricing page", "Q3 launch", "Design system", "Analytics"];

const cells = (n: number) =>
  PROJECTS.slice(0, n).map((name) => (
    <SketchCard key={name} style={{ padding: space[6], textAlign: "center" }}>
      {name}
    </SketchCard>
  ));

export const Default: Story = {
  render: () => <SketchGrid>{cells(6)}</SketchGrid>,
};

export const FourColumns: Story = {
  render: () => (
    <SketchGrid columns={4} gap={space[6]}>
      {cells(8)}
    </SketchGrid>
  ),
};
