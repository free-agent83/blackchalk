import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchHoverCard, SketchHoverCardTrigger, SketchHoverCardContent } from "./SketchHoverCard";
import { SketchAvatar } from "./SketchAvatar";
import { SketchText } from "../primitives";
import { colors, space } from "../tokens";

const meta: Meta<typeof SketchHoverCard> = {
  title: "Composed/SketchHoverCard",
  component: SketchHoverCard,
};
export default meta;
type Story = StoryObj<typeof SketchHoverCard>;

function Example({ defaultOpen }: { defaultOpen?: boolean }) {
  return (
    <div style={{ padding: space[6], minHeight: 260 }}>
      <SketchText>
        Drawn by{" "}
        <SketchHoverCard defaultOpen={defaultOpen}>
          <SketchHoverCardTrigger>
            <a href="#sam" style={{ color: colors.fg }}>
              Sam Reed
            </a>
          </SketchHoverCardTrigger>
          <SketchHoverCardContent align="start" style={{ width: 280 }}>
            <div style={{ display: "flex", gap: space[3] }}>
              <SketchAvatar name="Sam Reed" />
              <SketchText variant="caption">Designs the boards. Joined in March.</SketchText>
            </div>
          </SketchHoverCardContent>
        </SketchHoverCard>
        .
      </SketchText>
    </div>
  );
}

/** Rest the pointer on the name, or Tab to it. */
export const Default: Story = { render: () => <Example /> };

export const Open: Story = { render: () => <Example defaultOpen /> };
