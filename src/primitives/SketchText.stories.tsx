import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchText, type SketchTextVariant } from "./SketchText";
import { SketchButton } from "./SketchButton";
import { SketchButtonGroup } from "../composed/SketchButtonGroup";
import { space } from "../tokens";

const meta: Meta<typeof SketchText> = {
  title: "Primitives/SketchText",
  component: SketchText,
  argTypes: {
    variant: {
      control: "select",
      options: ["display", "title", "heading", "lead", "body", "label", "caption", "note"],
    },
    size: { control: "select", options: ["2xs", "xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl"] },
  },
};
export default meta;

type Story = StoryObj<typeof SketchText>;

export const Body: Story = {
  args: { variant: "body", children: "Sketch the screen first, so the team argues about the idea, not the pixels." },
};

const SAMPLES: [SketchTextVariant, string][] = [
  ["label", "For product teams"],
  ["display", "Plan the product in sketches"],
  ["title", "One board, the whole flow"],
  ["heading", "This week"],
  ["lead", "Draw the flow, share the link, and collect comments before anyone opens a design tool."],
  ["body", "Every comment is pinned to the part of the sketch it is about, so feedback stays in context."],
  ["caption", "Free for three boards, then £29 a month."],
  ["note", "the button stays pinned once the hero scrolls away"],
];

/** Every style, in the order a page usually uses them. */
export const AllStyles: Story = {
  render: () => (
    <div style={{ display: "grid", gap: space[5], maxWidth: 560 }}>
      {SAMPLES.map(([variant, text]) => (
        <div key={variant} style={{ display: "grid", gap: space[1] }}>
          <SketchText variant="caption" as="span">
            {variant}
          </SketchText>
          <SketchText variant={variant} as={variant === "display" || variant === "title" || variant === "heading" ? "div" : undefined}>
            {text}
          </SketchText>
        </div>
      ))}
    </div>
  ),
};

/**
 * A hero, built by hand from the styles: the case the type scale's display steps exist for.
 * On a phone the display style sits at its default size; on a wide screen it steps up to "6xl".
 */
export const Hero: Story = {
  render: () => (
    <div style={{ display: "grid", gap: space[4], maxWidth: 640 }}>
      <SketchText variant="label">For product teams</SketchText>
      <SketchText variant="display" size="6xl">
        Plan the product in sketches
      </SketchText>
      <SketchText variant="lead">
        Draw the flow, share one link, and get feedback on the idea before anyone polishes a pixel.
      </SketchText>
      <SketchButtonGroup>
        <SketchButton variant="primary">Start sketching</SketchButton>
        <SketchButton>See it work</SketchButton>
      </SketchButtonGroup>
      <SketchText variant="caption">Free for three boards · then £29 a month</SketchText>
    </div>
  ),
};

/** The same headline at each step it is meant to take, phone to wide screen. */
export const DisplaySteps: Story = {
  render: () => (
    <div style={{ display: "grid", gap: space[4] }}>
      {(["3xl", "4xl", "5xl", "6xl"] as const).map((size) => (
        <div key={size} style={{ display: "grid", gap: space[1] }}>
          <SketchText variant="caption" as="span">
            display · {size}
          </SketchText>
          <SketchText variant="display" size={size} as="div">
            Brought to life
          </SketchText>
        </div>
      ))}
    </div>
  ),
};
