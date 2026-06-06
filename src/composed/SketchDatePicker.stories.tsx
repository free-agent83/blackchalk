import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SketchDatePicker } from "./SketchDatePicker";

const meta: Meta<typeof SketchDatePicker> = {
  title: "Composed/SketchDatePicker",
  component: SketchDatePicker,
};
export default meta;
type Story = StoryObj<typeof SketchDatePicker>;

export const Default: Story = {
  render: () => {
    const Demo = () => {
      const [date, setDate] = useState<Date | undefined>(undefined);
      return <SketchDatePicker value={date} onChange={setDate} />;
    };
    return <Demo />;
  },
};
