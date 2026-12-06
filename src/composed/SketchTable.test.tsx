import { describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchTable, type SketchTableColumn } from "./SketchTable";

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
