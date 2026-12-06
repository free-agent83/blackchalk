import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchAppShell } from "./SketchAppShell";
import { SketchPageHeader } from "./SketchPageHeader";
import { SketchSidebar } from "../composed/SketchSidebar";

const items = [
  { label: "Home", icon: "home" as const, value: "home" },
  { label: "Reports", icon: "bar-chart" as const, value: "reports" },
];

describe("SketchAppShell", () => {
  it("shows header, sidebar and main; `topBar` still works", () => {
    render(
      <>
        <SketchAppShell header={<div>H</div>} sidebar={<div>S</div>}>body</SketchAppShell>
        <SketchAppShell topBar={<div>old</div>}>x</SketchAppShell>
      </>,
    );
    expect(screen.getByText("H")).toBeTruthy();
    expect(screen.getByText("S")).toBeTruthy();
    expect(screen.getByText("old")).toBeTruthy();
  });

  it("collapses its sidebar from the toggle, and the sidebar function follows", async () => {
    const { container } = render(
      <SketchAppShell collapsible sidebar={({ collapsed }) => <SketchSidebar aria-label="Main" collapsed={collapsed} items={items} />}>
        body
      </SketchAppShell>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.dataset.sidebarState).toBe("expanded");
    const toggle = screen.getByRole("button", { name: "Collapse sidebar" });
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    await userEvent.click(toggle);
    expect(root.dataset.sidebarState).toBe("collapsed");
    expect(screen.getByRole("button", { name: "Expand sidebar" }).getAttribute("aria-expanded")).toBe("false");
    // Collapsed, the sidebar's rows keep their names (title), the labels are not shown as text.
    expect(screen.getByRole("button", { name: "Reports" }).getAttribute("title")).toBe("Reports");
  });

  it("is controllable with `collapsed` and reports changes", async () => {
    const onCollapsedChange = vi.fn();
    const { container, rerender } = render(
      <SketchAppShell collapsible collapsed sidebar={<div>S</div>} onCollapsedChange={onCollapsedChange}>x</SketchAppShell>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.dataset.sidebarState).toBe("collapsed");
    await userEvent.click(screen.getByRole("button", { name: "Expand sidebar" }));
    expect(onCollapsedChange).toHaveBeenCalledWith(false);
    // Controlled: it does not move until the parent says so.
    expect(root.dataset.sidebarState).toBe("collapsed");
    rerender(<SketchAppShell collapsible collapsed={false} sidebar={<div>S</div>}>x</SketchAppShell>);
    expect(root.dataset.sidebarState).toBe("expanded");
  });

  it("starts collapsed with defaultCollapsed, and has no toggle unless `collapsible`", () => {
    const { container } = render(<SketchAppShell defaultCollapsed sidebar={<div>S</div>}>x</SketchAppShell>);
    expect((container.firstElementChild as HTMLElement).dataset.sidebarState).toBe("collapsed");
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("SketchPageHeader", () => {
  it("renders breadcrumb crumbs, the title as h1, and actions", () => {
    render(
      <SketchPageHeader
        title="Billing"
        description="Plans"
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Billing" }]}
        actions={<button type="button">New</button>}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Billing" })).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/");
    expect(screen.getByRole("button", { name: "New" })).toBeTruthy();
  });

  it("takes a node as the breadcrumb", () => {
    render(<SketchPageHeader title="T" breadcrumb={<span>custom trail</span>} />);
    expect(screen.getByText("custom trail")).toBeTruthy();
    expect(screen.queryByRole("navigation")).toBeNull();
  });
});
