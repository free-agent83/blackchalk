import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties } from "react";
import { SketchFrame } from "./SketchFrame";
import { SketchText } from "../primitives/SketchText";
import { SketchButton } from "../primitives/SketchButton";
import { SketchCheckbox } from "../primitives/SketchCheckbox";
import { SketchLabel } from "../primitives/SketchLabel";
import { SketchDivider } from "../primitives/SketchDivider";
import { space } from "../tokens";

const meta: Meta<typeof SketchFrame> = {
  title: "Layout/SketchFrame",
  component: SketchFrame,
};
export default meta;

type Story = StoryObj<typeof SketchFrame>;

const TASKS = [
  { text: "Reply to the pricing page comments", done: true },
  { text: "Review the invite flow with Sam", done: false },
  { text: "Write the release notes for 2.4", done: false },
  { text: "Prepare the 2pm design review", done: false },
];

// The canvas pads the story by 40px each side, so the frame takes the rest of the viewport.
export const Default: Story = {
  render: () => (
    <SketchFrame style={{ "--sketch-frame-height": "calc(100dvh - 80px)" } as CSSProperties}>
      <div style={{ padding: space[8], display: "flex", flexDirection: "column", gap: space[3], alignItems: "flex-start" }}>
        <SketchText variant="display" as="h1">Good morning, Sam</SketchText>
        <SketchText variant="lead">You have 3 tasks due today and a review at 2pm.</SketchText>
        <SketchButton>Open today's tasks</SketchButton>
        <div style={{ alignSelf: "stretch", maxWidth: 520, marginTop: space[5] }}>
          <SketchText variant="label" as="h2">Today</SketchText>
          <ul style={{ listStyle: "none", margin: `${space[2]} 0 0`, padding: 0 }}>
            {TASKS.map((t, i) => (
              <li key={t.text}>
                {i > 0 && <SketchDivider />}
                <SketchLabel style={{ display: "flex", alignItems: "center", gap: space[3], padding: `${space[3]} 0` }}>
                  <SketchCheckbox defaultChecked={t.done} />
                  {t.text}
                </SketchLabel>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SketchFrame>
  ),
};
