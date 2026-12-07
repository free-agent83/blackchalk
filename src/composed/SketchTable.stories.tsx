import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SketchTable } from "./SketchTable";
import type { SketchTableColumn, SketchTableRowKey } from "./SketchTable";
import { SketchBadge } from "./SketchBadge";
import { SketchAvatar } from "./SketchAvatar";
import {
  SketchDropdownMenu,
  SketchDropdownMenuTrigger,
  SketchDropdownMenuContent,
  SketchDropdownMenuItem,
} from "./SketchDropdownMenu";
import { SketchIcon } from "../primitives/SketchIcon";
import { SketchText } from "../primitives/SketchText";
import { SketchEmptyState } from "../feedback/SketchEmptyState";
import { SketchButton } from "../primitives/SketchButton";
import { SketchToaster, toast } from "../feedback";
import { space } from "../tokens";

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
  { name: "Alan Turing", role: "Designer", status: "Active" },
  { name: "Grace Hopper", role: "Product manager", status: "Away" },
  { name: "Katherine Johnson", role: "Support", status: "Active" },
];

export const Default: Story = {
  render: () => <SketchTable columns={columns} data={data} />,
};

export const Clickable: Story = {
  render: () => (
    <>
      <SketchToaster />
      <SketchTable columns={columns} data={data} onRowClick={(row) => toast(`Clicked ${row.name}`)} />
    </>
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

interface Member {
  id: number;
  name: string;
  email: string;
  status: "Active" | "Away" | "Invited";
}

const members: Member[] = [
  { id: 1, name: "Ada Lovelace", email: "ada@example.com", status: "Active" },
  { id: 2, name: "Alan Turing", email: "alan@example.com", status: "Away" },
  { id: 3, name: "Grace Hopper", email: "grace@example.com", status: "Invited" },
  { id: 4, name: "Katherine Johnson", email: "kj@example.com", status: "Active" },
];

const memberColumns: SketchTableColumn<Member>[] = [
  {
    key: "name",
    label: "Member",
    render: (m) => (
      <span style={{ display: "inline-flex", alignItems: "center", gap: space[2] }}>
        <SketchAvatar name={m.name} size="md" />
        {m.name}
      </span>
    ),
  },
  { key: "email", label: "Email" },
  {
    key: "status",
    label: "Status",
    width: "140px",
    render: (m) => <SketchBadge variant={m.status === "Active" ? "default" : "muted"}>{m.status}</SketchBadge>,
  },
  { key: "actions", label: "", width: "100px", align: "end", render: (m) => (
      // The row opens the member; Edit is its own action and must not also open the row.
      <SketchButton size="sm" variant="tertiary" onClick={(e) => { e.stopPropagation(); toast(`Edit ${m.name}`); }}>
        Edit
      </SketchButton>
    ),
  },
];

/** Typed rows, `render` cells, `getRowId` and a caption. */
export const RenderedCells: Story = {
  render: () => (
    <>
      <SketchToaster />
      <SketchTable<Member>
        caption="Team members"
        columns={memberColumns}
        data={members}
        getRowId={(m) => m.id}
        onRowClick={(m) => toast(`Open ${m.name}`)}
      />
    </>
  ),
};

/** No rows: the `empty` slot fills the table. */
export const Empty: Story = {
  render: () => (
    <SketchTable<Member>
      columns={memberColumns}
      data={[]}
      empty={<SketchEmptyState style={{ padding: `${space[5]} ${space[6]}` }} title="No members yet" description="Invite someone to get started." action={<SketchButton variant="primary">Invite</SketchButton>} />}
    />
  ),
};

/** A tall table scrolls inside `maxHeight`; the header stays in view. */
export const StickyHeader: Story = {
  render: () => (
    <>
      <SketchToaster />
      <SketchTable<Member>
        stickyHeader
        maxHeight={220}
        columns={memberColumns}
        data={Array.from({ length: 5 }, () => members).flat().map((m, i) => ({ ...m, id: i }))}
        getRowId={(m) => m.id}
      />
    </>
  ),
};

const plainColumns: SketchTableColumn<Member>[] = [
  { key: "name", label: "Name", sortable: true },
  { key: "email", label: "Email", sortable: true },
  { key: "status", label: "Status", width: "140px", sortable: true },
];

/** Click a header: ascending, descending, then the original order. */
export const Sortable: Story = {
  render: () => (
    <SketchTable<Member>
      aria-label="Members"
      columns={plainColumns}
      data={members}
      rowKey="id"
      defaultSort={{ column: "name", direction: "asc" }}
    />
  ),
};

/** Checkboxes per row; the header box is indeterminate while only some are selected. */
export const Selectable: Story = {
  render: () => {
    const Wrapper = () => {
      const [keys, setKeys] = useState<SketchTableRowKey[]>([2]);
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: space[2] }}>
          <SketchText variant="caption">{keys.length} selected</SketchText>
          <SketchTable<Member>
            aria-label="Members"
            columns={plainColumns}
            data={members}
            rowKey="id"
            selectable
            selectedKeys={keys}
            onSelectedKeysChange={setKeys}
          />
        </div>
      );
    };
    return <Wrapper />;
  },
};

/** A "more" menu at the end of each row. */
export const RowActions: Story = {
  render: () => (
    <SketchTable<Member>
      aria-label="Members"
      columns={plainColumns}
      data={members}
      rowKey="id"
      rowActions={(m) => (
        <SketchDropdownMenu>
          <SketchDropdownMenuTrigger aria-label={`Actions for ${m.name}`}>
            <SketchButton size="sm" variant="tertiary">
              <SketchIcon name="more-vertical" size={24} />
            </SketchButton>
          </SketchDropdownMenuTrigger>
          <SketchDropdownMenuContent align="end">
            <SketchDropdownMenuItem>Edit</SketchDropdownMenuItem>
            <SketchDropdownMenuItem>Remove</SketchDropdownMenuItem>
          </SketchDropdownMenuContent>
        </SketchDropdownMenu>
      )}
    />
  ),
};

/** Skeleton rows while the data is on its way. */
export const Loading: Story = {
  render: () => <SketchTable<Member> aria-label="Members" columns={plainColumns} data={[]} selectable rowKey="id" loading />,
};
