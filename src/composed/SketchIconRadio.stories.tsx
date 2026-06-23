import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SketchIcon } from "../primitives";
import { SketchIconRadio, SketchIconRadioGroup } from "./SketchIconRadio";

const meta: Meta<typeof SketchIconRadio> = {
  title: "Composed/SketchIconRadio",
  component: SketchIconRadio,
};
export default meta;

type Story = StoryObj<typeof SketchIconRadio>;

export const Single: Story = {
  render: () => {
    const Wrapper = () => {
      const [value, setValue] = useState("a");
      return (
        <div style={{ display: "flex", gap: 8 }}>
          <SketchIconRadio
            icon={<SketchIcon name="star" size={22} />}
            label="Starred"
            value="a"
            checked={value === "a"}
            onChange={setValue}
          />
          <SketchIconRadio
            icon={<SketchIcon name="bookmark" size={22} />}
            label="Saved"
            value="b"
            checked={value === "b"}
            onChange={setValue}
          />
        </div>
      );
    };
    return <Wrapper />;
  },
};

export const Group: Story = {
  render: () => {
    const Wrapper = () => {
      const [value, setValue] = useState("grid");
      return (
        <SketchIconRadioGroup
          name="layout"
          value={value}
          onChange={setValue}
          options={[
            { icon: <SketchIcon name="grid" size={22} />, label: "Grid", value: "grid" },
            { icon: <SketchIcon name="list" size={22} />, label: "List", value: "list" },
            { icon: <SketchIcon name="layout" size={22} />, label: "Cards", value: "cards" },
          ]}
        />
      );
    };
    return <Wrapper />;
  },
};

export const GridLayout: Story = {
  render: () => {
    const Wrapper = () => {
      const [value, setValue] = useState("xs");
      return (
        <div style={{ width: 360 }}>
          <SketchIconRadioGroup
            name="size"
            grid
            value={value}
            onChange={setValue}
            options={[
              { label: "XS", value: "xs" },
              { label: "S", value: "s" },
              { label: "M", value: "m" },
              { label: "L", value: "l" },
            ]}
          />
        </div>
      );
    };
    return <Wrapper />;
  },
};
