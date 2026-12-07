import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchSparkline } from "./SketchSparkline";
import { SketchCard } from "../primitives/SketchCard";
import { SketchText } from "../primitives/SketchText";
import { space } from "../tokens";

const meta: Meta<typeof SketchSparkline> = {
  title: "Charts/SketchSparkline",
  component: SketchSparkline,
};
export default meta;

type Story = StoryObj<typeof SketchSparkline>;

/** Where a sparkline usually lives: under a figure, showing its recent shape. */
export const Default: Story = {
  render: () => (
    <SketchCard style={{ width: 260 }}>
      <SketchText variant="label">Weekly sign-ups</SketchText>
      <SketchText variant="display" as="p" style={{ margin: `${space[1]} 0 ${space[2]}` }}>
        214
      </SketchText>
      <SketchSparkline data={[3, 7, 4, 9, 6, 11, 8, 14, 10]} aria-label="Sign-ups, last nine weeks" />
    </SketchCard>
  ),
};

export const Wide: Story = {
  render: () => (
    <SketchSparkline
      data={[12, 9, 14, 8, 16, 11, 18, 13, 20, 15]}
      height={48}
      aria-label="Active users, last ten days"
    />
  ),
};
