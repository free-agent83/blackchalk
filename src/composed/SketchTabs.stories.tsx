import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SketchTabs } from "./SketchTabs";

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
      const [index, setIndex] = useState(1);
      return <SketchTabs tabs={tabs} activeIndex={index} onChange={setIndex} />;
    };
    return <Wrapper />;
  },
};
