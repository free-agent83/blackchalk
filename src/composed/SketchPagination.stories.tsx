import type { Meta, StoryObj } from "@storybook/react";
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
        <SketchPagination currentPage={page} totalPages={5} onPageChange={setPage} />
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
        <SketchPagination currentPage={page} totalPages={20} onPageChange={setPage} />
      );
    };
    return <Wrapper />;
  },
};
