import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchKbd } from "./SketchKbd";
import { SketchText } from "./SketchText";
import { space } from "../tokens";

const meta: Meta<typeof SketchKbd> = {
  title: "Primitives/SketchKbd",
  component: SketchKbd,
};
export default meta;
type Story = StoryObj<typeof SketchKbd>;

export const Default: Story = {
  render: () => (
    <SketchText variant="body">
      Press <SketchKbd>⌘</SketchKbd> <SketchKbd>K</SketchKbd> to search, or <SketchKbd>Esc</SketchKbd> to close.
    </SketchText>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", gap: space[3], alignItems: "center" }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <SketchKbd key={size} size={size}>
          ⌘K
        </SketchKbd>
      ))}
    </div>
  ),
};
