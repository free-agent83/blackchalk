import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchPagination } from "./SketchPagination";

const meta: Meta<typeof SketchPagination> = {
  title: "Composed/SketchPagination",
  component: SketchPagination,
};
export default meta;

type Story = StoryObj<typeof SketchPagination>;

export const Default: Story = {
  render: () => {
    const Wrapper = () => {
      const [page, setPage] = useState(1);
      return (
        <SketchPagination value={page} totalPages={5} onValueChange={setPage} />
      );
    };
    return <Wrapper />;
  },
};

export const ManyPagesWithEllipsis: Story = {
  render: () => {
    const Wrapper = () => {
      const [page, setPage] = useState(6);
      return (
        <SketchPagination value={page} totalPages={20} onValueChange={setPage} />
      );
    };
    return <Wrapper />;
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 16 }}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <SketchPagination key={size} aria-label={`Pagination ${size}`} size={size} totalPages={7} defaultValue={3} />
      ))}
    </div>
  ),
};
