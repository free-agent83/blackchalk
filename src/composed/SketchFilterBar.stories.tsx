import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchFilterBar } from "./SketchFilterBar";

const meta: Meta<typeof SketchFilterBar> = {
  title: "Composed/SketchFilterBar",
  component: SketchFilterBar,
};
export default meta;

type Story = StoryObj<typeof SketchFilterBar>;

const labels = ["All", "Active", "Draft", "Archived"];

/** The active chip follows the clicks. */
export const Default: Story = {
  render: () => {
    const [active, setActive] = useState("All");
    return <SketchFilterBar filters={labels.map((label) => ({ label, active: label === active, onClick: () => setActive(label) }))} />;
  },
};
