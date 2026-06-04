import type { Meta, StoryObj } from "@storybook/react";
import { SketchTable } from "./SketchTable";

const meta: Meta<typeof SketchTable> = {
  title: "Composed/SketchTable",
  component: SketchTable,
};
export default meta;

type Story = StoryObj<typeof SketchTable>;

const columns = [
  { key: "name", label: "Name" },
  { key: "role", label: "Role" },
  { key: "status", label: "Status" },
];

const data = [
  { name: "Ada Lovelace", role: "Engineer", status: "Active" },
  { name: "Alan Turing", role: "Researcher", status: "Active" },
  { name: "Grace Hopper", role: "Admiral", status: "Away" },
  { name: "Katherine Johnson", role: "Mathematician", status: "Active" },
];

export const Default: Story = {
  render: () => <SketchTable columns={columns} data={data} />,
};

export const Clickable: Story = {
  render: () => (
    <SketchTable
      columns={columns}
      data={data}
      onRowClick={(row) => alert(`Clicked ${row.name}`)}
    />
  ),
};

export const FixedWidthColumn: Story = {
  render: () => (
    <SketchTable
      columns={[
        { key: "id", label: "ID", width: "60px" },
        { key: "name", label: "Name" },
        { key: "email", label: "Email" },
      ]}
      data={[
        { id: 1, name: "Ada Lovelace", email: "ada@example.com" },
        { id: 2, name: "Alan Turing", email: "alan@example.com" },
      ]}
    />
  ),
};
