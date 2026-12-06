import { describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchTable, type SketchTableColumn } from "./SketchTable";
import {
  SketchDropdownMenu,
  SketchDropdownMenuTrigger,
  SketchDropdownMenuContent,
  SketchDropdownMenuItem,
} from "./SketchDropdownMenu";

interface Person {
  id: number;
  name: string;
  role: string;
}
const people: Person[] = [
  { id: 7, name: "Ada", role: "Engineer" },
  { id: 9, name: "Grace", role: "Admiral" },
];
const columns: SketchTableColumn<Person>[] = [
  { key: "name", label: "Name" },
  { key: "role", label: "Role", render: (p) => <em>{p.role.toUpperCase()}</em> },
];

describe("SketchTable", () => {
  it("is a table with headers, cells from fields and rendered cells", () => {
    render(<SketchTable columns={columns} data={people} caption="Team" />);
    const table = screen.getByRole("table", { name: "Team" });
    expect(within(table).getAllByRole("columnheader").map((c) => c.textContent)).toEqual(["Name", "Role"]);
    expect(within(table).getByText("Ada")).toBeTruthy();
    expect(within(table).getByText("ADMIRAL").tagName).toBe("EM");
    expect(within(table).getAllByRole("row")).toHaveLength(3);
  });

  it("still takes plain records and string labels (backwards compatible)", () => {
    render(
      <SketchTable
        columns={[{ key: "a", label: "A", width: "100px" }]}
        data={[{ a: "x" }, { a: "y" }]}
      />,
    );
    expect(screen.getByText("y")).toBeTruthy();
  });

  it("keeps rows keyed by getRowId when the data reorders", () => {
    const { rerender } = render(<SketchTable columns={columns} data={people} getRowId={(p) => p.id} />);
    const ada = screen.getByText("Ada").closest("[role=row]");
    rerender(<SketchTable columns={columns} data={[...people].reverse()} getRowId={(p) => p.id} />);
    // The same DOM row moved with its data, instead of being rewritten in place.
    expect(screen.getByText("Ada").closest("[role=row]")).toBe(ada);
  });

  it("makes rows keyboard-operable only with onRowClick", async () => {
    const { rerender } = render(<SketchTable columns={columns} data={people} />);
    expect(document.querySelectorAll("[tabindex]").length).toBe(0);
    const onRowClick = vi.fn();
    rerender(<SketchTable columns={columns} data={people} onRowClick={onRowClick} />);
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await userEvent.click(screen.getByText("Ada"));
    expect(onRowClick.mock.calls.map(([row, i]) => [row.name, i])).toEqual([
      ["Ada", 0],
      ["Ada", 0],
      ["Grace", 1],
      ["Ada", 0],
    ]);
  });

  it("fills with the empty slot when there are no rows", () => {
    render(<SketchTable columns={columns} data={[]} empty={<p>No people yet</p>} />);
    expect(screen.getByText("No people yet")).toBeTruthy();
    expect(screen.getAllByRole("row")).toHaveLength(2); // header + empty
  });

  it("forwards its ref to the card and passes native props through", () => {
    const ref = createRef<HTMLDivElement>();
    render(<SketchTable ref={ref} columns={columns} data={people} id="t" data-testid="t" aria-label="People" />);
    expect(ref.current).toBe(screen.getByTestId("t"));
    expect(ref.current?.id).toBe("t");
    expect(screen.getByRole("table", { name: "People" })).toBe(ref.current);
  });

  it("pins the header when sticky", () => {
    render(<SketchTable columns={columns} data={people} stickyHeader maxHeight={200} />);
    const header = screen.getAllByRole("columnheader")[0].closest("[role=rowgroup]") as HTMLElement;
    expect(header.style.position).toBe("sticky");
  });
});

interface Item {
  id: string;
  name: string;
  qty: number | null;
}
const items: Item[] = [
  { id: "b", name: "Banana", qty: 10 },
  { id: "c", name: "cherry", qty: null },
  { id: "a", name: "Apple", qty: 9 },
];
const itemColumns: SketchTableColumn<Item>[] = [
  { key: "name", label: "Name", sortable: true },
  { key: "qty", label: "Qty", sortable: true },
];
const names = () => screen.getAllByRole("row").slice(1).map((r) => within(r).getAllByRole("cell").map((c) => c.textContent).find(Boolean));
const header = (name: RegExp) => screen.getByRole("columnheader", { name });
const box = (name: string) => screen.getByRole("checkbox", { name }) as HTMLInputElement;

describe("SketchTable sorting", () => {
  it("cycles ascending, descending and off, with aria-sort on the header", async () => {
    const onSortChange = vi.fn();
    render(<SketchTable columns={itemColumns} data={items} rowKey="id" onSortChange={onSortChange} />);
    const button = screen.getByRole("button", { name: "Name" });
    expect(header(/Name/).getAttribute("aria-sort")).toBeNull();
    await userEvent.click(button);
    expect(names()).toEqual(["Apple", "Banana", "cherry"]);
    expect(header(/Name/).getAttribute("aria-sort")).toBe("ascending");
    await userEvent.keyboard("{Enter}");
    expect(names()).toEqual(["cherry", "Banana", "Apple"]);
    expect(header(/Name/).getAttribute("aria-sort")).toBe("descending");
    await userEvent.click(button);
    expect(names()).toEqual(["Banana", "cherry", "Apple"]);
    expect(onSortChange.mock.calls.map(([s]) => s)).toEqual([
      { column: "name", direction: "asc" },
      { column: "name", direction: "desc" },
      null,
    ]);
  });

  it("sorts numbers as numbers and keeps blanks last both ways", async () => {
    render(<SketchTable columns={itemColumns} data={items} rowKey="id" defaultSort={{ column: "qty", direction: "asc" }} />);
    expect(names()).toEqual(["Apple", "Banana", "cherry"]);
    await userEvent.click(screen.getByRole("button", { name: "Qty" }));
    expect(names()).toEqual(["Banana", "Apple", "cherry"]);
  });

  it("uses a column's compare, and reports the index in data", async () => {
    const onRowClick = vi.fn();
    const columns: SketchTableColumn<Item>[] = [
      { key: "name", label: "Name", sortable: true, compare: (a, b) => a.id.localeCompare(b.id) },
    ];
    render(<SketchTable columns={columns} data={items} rowKey="id" onRowClick={onRowClick} defaultSort={{ column: "name", direction: "desc" }} />);
    expect(names()).toEqual(["cherry", "Banana", "Apple"]);
    await userEvent.click(screen.getByText("Apple"));
    expect(onRowClick).toHaveBeenCalledWith(items[2], 2);
  });

  it("renders from the prop when controlled, and leaves the order alone with manualSort", async () => {
    const onSortChange = vi.fn();
    const { rerender } = render(<SketchTable columns={itemColumns} data={items} rowKey="id" sort={null} onSortChange={onSortChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(onSortChange).toHaveBeenCalledWith({ column: "name", direction: "asc" });
    expect(names()).toEqual(["Banana", "cherry", "Apple"]);
    rerender(<SketchTable columns={itemColumns} data={items} rowKey="id" sort={{ column: "name", direction: "asc" }} manualSort />);
    expect(names()).toEqual(["Banana", "cherry", "Apple"]);
    expect(header(/Name/).getAttribute("aria-sort")).toBe("ascending");
  });

  it("has no sort buttons unless a column asks", () => {
    render(<SketchTable columns={columns} data={people} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("checkbox")).toBeNull();
  });
});

describe("SketchTable selection", () => {
  it("selects rows and makes the header indeterminate, then checked", async () => {
    const onChange = vi.fn();
    render(<SketchTable columns={itemColumns} data={items} rowKey="id" selectable onSelectedKeysChange={onChange} />);
    const all = box("Select all rows");
    expect([all.checked, all.indeterminate]).toEqual([false, false]);
    await userEvent.click(box("Select Apple"));
    expect([all.checked, all.indeterminate]).toEqual([false, true]);
    expect(onChange).toHaveBeenLastCalledWith(["a"]);
    expect(box("Select Apple").closest("[role=row]")!.getAttribute("data-state")).toBe("selected");
    await userEvent.click(all);
    expect([all.checked, all.indeterminate]).toEqual([true, false]);
    expect(onChange).toHaveBeenLastCalledWith(["b", "c", "a"]);
    await userEvent.click(all);
    expect(onChange).toHaveBeenLastCalledWith([]);
    expect(box("Select Apple").checked).toBe(false);
  });

  it("renders from selectedKeys when controlled and keeps keys from other pages", async () => {
    const onChange = vi.fn();
    render(<SketchTable columns={itemColumns} data={items} rowKey="id" selectable selectedKeys={["z", "b"]} onSelectedKeysChange={onChange} />);
    const all = box("Select all rows");
    await userEvent.click(box("Select Apple"));
    expect(onChange).toHaveBeenLastCalledWith(["z", "b", "a"]);
    expect(box("Select Apple").checked).toBe(false);
    await userEvent.click(all);
    expect(onChange).toHaveBeenLastCalledWith(["z", "b", "c", "a"]);
    expect(all.indeterminate).toBe(true);
  });

  it("follows the row, not the position, through a sort, and does not click the row", async () => {
    const onRowClick = vi.fn();
    render(
      <SketchTable columns={itemColumns} data={items} getRowId={(i) => i.id} selectable defaultSelectedKeys={["a"]} onRowClick={onRowClick} />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(box("Select Apple").checked).toBe(true);
    await userEvent.click(box("Select Banana"));
    expect(onRowClick).not.toHaveBeenCalled();
  });
});

describe("SketchTable row actions and loading", () => {
  it("adds a named actions column whose menu does not click the row", async () => {
    const onRowClick = vi.fn();
    const onEdit = vi.fn();
    render(
      <SketchTable
        columns={itemColumns}
        data={items}
        rowKey="id"
        onRowClick={onRowClick}
        rowActions={(item) => (
          <SketchDropdownMenu>
            <SketchDropdownMenuTrigger>
              <button type="button">{`More for ${item.name}`}</button>
            </SketchDropdownMenuTrigger>
            <SketchDropdownMenuContent>
              <SketchDropdownMenuItem onSelect={() => onEdit(item.id)}>Edit</SketchDropdownMenuItem>
            </SketchDropdownMenuContent>
          </SketchDropdownMenu>
        )}
      />,
    );
    expect(header(/Actions/)).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "More for Apple" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Edit" }));
    expect(onEdit).toHaveBeenCalledWith("a");
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it("shows skeleton rows while loading, not the data or the empty slot", () => {
    const { rerender } = render(<SketchTable columns={itemColumns} data={[]} empty={<p>Nothing</p>} selectable rowKey="id" loading loadingRows={4} />);
    const table = screen.getByRole("table");
    expect(table.getAttribute("aria-busy")).toBe("true");
    expect(table.hasAttribute("data-loading")).toBe(true);
    expect(screen.getAllByRole("row")).toHaveLength(5);
    expect(screen.queryByText("Nothing")).toBeNull();
    expect(box("Select all rows").disabled).toBe(true);
    rerender(<SketchTable columns={itemColumns} data={items} rowKey="id" />);
    expect(table.getAttribute("aria-busy")).toBeNull();
    expect(screen.getAllByRole("row")).toHaveLength(4);
  });
});
