import type { Meta, StoryObj } from "@storybook/react-vite";
import { SketchAvatar } from "./SketchAvatar";
import { space } from "../tokens";
import { SketchAvatarGroup } from "./SketchAvatar";

const meta: Meta<typeof SketchAvatar> = {
  title: "Composed/SketchAvatar",
  component: SketchAvatar,
};
export default meta;

type Story = StoryObj<typeof SketchAvatar>;

export const Default: Story = {
  render: () => <SketchAvatar initials="AL" />,
};

export const Large: Story = {
  render: () => <SketchAvatar initials="GH" size={64} />,
};

export const Group: Story = {
  render: () => (
    <div style={{ display: "flex", gap: space[2] }}>
      <SketchAvatar initials="AL" />
      <SketchAvatar initials="AT" />
      <SketchAvatar initials="GH" />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", alignItems: "center", gap: space[3] }}>
      <SketchAvatar name="Ada Lovelace" size="sm" />
      <SketchAvatar name="Ada Lovelace" size="md" />
      <SketchAvatar name="Ada Lovelace" size="lg" />
      <SketchAvatar name="Ada Lovelace" size={72} />
    </div>
  ),
};

/** A `src` that loads shows the image; one that fails falls back to the initials. */
export const ImageAndFallback: Story = {
  render: () => (
    <div style={{ display: "flex", alignItems: "center", gap: space[3] }}>
      <SketchAvatar
        name="Grace Hopper"
        size="lg"
        src={"data:image/svg+xml;utf8," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><rect width='40' height='40' fill='#bbb'/><circle cx='20' cy='16' r='7' fill='#666'/><rect x='8' y='26' width='24' height='14' rx='7' fill='#666'/></svg>")}
      />
      <SketchAvatar name="Grace Hopper" size="lg" src="/this-image-does-not-exist.png" />
    </div>
  ),
};

export const Overlapping: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: space[4] }}>
      <SketchAvatarGroup aria-label="Project team">
        <SketchAvatar name="Ada Lovelace" />
        <SketchAvatar name="Grace Hopper" />
        <SketchAvatar name="Alan Turing" />
      </SketchAvatarGroup>
      <SketchAvatarGroup max={3} size="lg" aria-label="Everyone">
        {["Ada Lovelace", "Grace Hopper", "Alan Turing", "Edsger Dijkstra", "Barbara Liskov", "Ken Thompson"].map((n) => (
          <SketchAvatar key={n} name={n} />
        ))}
      </SketchAvatarGroup>
    </div>
  ),
};
