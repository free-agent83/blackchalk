// Count-stress: render each data-driven component at 2 / 6 / 12 items so the
// rendered audit can measure whether it degrades gracefully (wrap/scroll) or
// overflows as the item count grows. Each instance sits in a full-width probe.
import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  SketchTabs, SketchBarChart, SketchLineChart, SketchPieChart, SketchSparkline,
  SketchStepper, SketchTable, SketchBreadcrumb, SketchSidebar, SketchIconRadioGroup,
  SketchSelect, SketchSortSelect, SketchOrderStatus, SketchButtonGroup, SketchPagination,
  SketchButton,
} from "../";

const COUNTS = [2, 6, 12];
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const chartData = (n: number) => range(n).map((i) => ({ label: `L${i + 1}`, value: ((i * 37) % 50) + 10 }));
const nums = (n: number) => range(n).map((i) => ((i * 37) % 50) + 10);

class B extends React.Component<{ children: React.ReactNode }, { e: Error | null }> {
  state: { e: Error | null } = { e: null };
  static getDerivedStateFromError(e: any) { return { e }; }
  render() { return this.state.e ? <span style={{ color: "red", fontSize: 11 }}>⚠ {String(this.state.e.message).slice(0, 70)}</span> : (this.props.children as any); }
}

// Each entry: name + a render(n) that builds the component with n items.
const SPECS: { name: string; render: (n: number) => React.ReactNode }[] = [
  { name: "Tabs", render: (n) => <SketchTabs tabs={range(n).map((i) => ({ label: `Tab ${i + 1}`, content: `Body ${i + 1}` }))} /> },
  { name: "BarChart", render: (n) => <SketchBarChart data={chartData(n)} /> },
  { name: "LineChart", render: (n) => <SketchLineChart data={chartData(n)} /> },
  { name: "PieChart", render: (n) => <SketchPieChart data={chartData(n)} /> },
  { name: "Sparkline", render: (n) => <SketchSparkline data={nums(n)} /> },
  { name: "Stepper", render: (n) => <SketchStepper steps={range(n).map((i) => ({ label: `Step ${i + 1}` }))} currentStep={1} /> },
  { name: "Table", render: (n) => <SketchTable columns={[{ key: "a", label: "Name" }, { key: "b", label: "Role" }, { key: "c", label: "Status" }]} data={range(n).map((i) => ({ a: `Row ${i + 1}`, b: "Engineer", c: "Active" }))} /> },
  { name: "Breadcrumb", render: (n) => <SketchBreadcrumb items={range(n).map((i) => ({ label: `Level ${i + 1}` }))} /> },
  { name: "Sidebar", render: (n) => <SketchSidebar items={range(n).map((i) => ({ label: `Item ${i + 1}`, active: i === 0 }))} /> },
  { name: "IconRadio", render: (n) => <SketchIconRadioGroup name="ir" options={range(n).map((i) => ({ label: `Opt ${i + 1}`, value: `o${i}` }))} value="o0" onChange={() => {}} /> },
  { name: "Select", render: (n) => <SketchSelect options={range(n).map((i) => ({ label: `Option ${i + 1}`, value: `o${i}` }))} selected="o0" onChange={() => {}} /> },
  { name: "SortSelect", render: (n) => <SketchSortSelect options={range(n).map((i) => ({ label: `Sort ${i + 1}`, value: `o${i}` }))} selected="o0" onChange={() => {}} /> },
  { name: "OrderStatus", render: (n) => <SketchOrderStatus steps={range(n).map((i) => `Step ${i + 1}`)} currentStep={1} /> },
  { name: "ButtonGroup", render: (n) => <SketchButtonGroup>{range(n).map((i) => <SketchButton key={i}>Btn {i + 1}</SketchButton>)}</SketchButtonGroup> },
  { name: "Pagination", render: (n) => <SketchPagination currentPage={1} totalPages={n} onPageChange={() => {}} /> },
];

// tags: ["!dev"] hides this machine-only harness from the sidebar while keeping it
// reachable by URL/id for the headless count-stress audit.
const meta: Meta = { title: "_Responsive/CountStress", tags: ["!dev"], parameters: { layout: "fullscreen" } };
export default meta;
type Story = StoryObj;

export const Stress: Story = {
  render: () => (
    <div className="sketch-paper" style={{ padding: 16, width: "100%", boxSizing: "border-box" }}>
      {SPECS.map((s) => (
        <div key={s.name} style={{ marginBottom: 22 }}>
          <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.7, marginBottom: 4 }}>{s.name}</div>
          {COUNTS.map((n) => (
            <div key={n} style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 9, opacity: 0.45 }}>n={n}</div>
              <div data-probe={`${s.name}@${n}`} style={{ width: "100%", boxSizing: "border-box" }}>
                <B>{s.render(n)}</B>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};
