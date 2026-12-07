import { describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchSidebar } from "./SketchSidebar";

const items = [
  { label: "Home", icon: "home" as const, href: "/", value: "home" },
  { label: "Reports", icon: "chart" as const, value: "reports" },
  {
    label: "Settings",
    icon: "settings" as const,
    children: [
      { label: "Profile", href: "/profile", value: "profile" },
      { label: "Billing", href: "/billing", value: "billing" },
    ],
  },
];

describe("SketchSidebar", () => {
  it("renders links for items with an href, current one marked aria-current", () => {
    render(<SketchSidebar items={items} defaultValue="home" />);
    const home = screen.getByRole("link", { name: "Home" });
    expect(home.getAttribute("href")).toBe("/");
    expect(home.getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("button", { name: "Reports" }).getAttribute("aria-current")).toBeNull();
  });

  it("takes `active` on an item by hand", () => {
    render(<SketchSidebar items={[{ label: "A", href: "/a", active: true }, { label: "B", href: "/b" }]} />);
    expect(screen.getByRole("link", { name: "A" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "B" }).getAttribute("aria-current")).toBeNull();
  });

  it("selects by value, uncontrolled, and reports it", async () => {
    const onValueChange = vi.fn();
    render(<SketchSidebar items={items} defaultValue="home" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Reports" }));
    expect(onValueChange).toHaveBeenCalledWith("reports");
    expect(screen.getByRole("button", { name: "Reports" }).getAttribute("aria-current")).toBe("page");
  });

  it("renders from value when controlled", async () => {
    render(<SketchSidebar items={items} value="home" onValueChange={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "Reports" }));
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBe("page");
  });

  it("opens and closes a group, and starts open when it holds the current item", async () => {
    const { unmount } = render(<SketchSidebar items={items} defaultValue="home" />);
    const group = screen.getByRole("button", { name: "Settings" });
    expect(group.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("link", { name: "Profile" })).toBeNull();
    await userEvent.click(group);
    expect(group.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", { name: "Profile" })).toBeTruthy();
    await userEvent.click(group);
    expect(screen.queryByRole("link", { name: "Profile" })).toBeNull();
    unmount();
    render(<SketchSidebar items={items} defaultValue="billing" />);
    expect(screen.getByRole("link", { name: "Billing" }).getAttribute("aria-current")).toBe("page");
  });

  it("collapses to icons but keeps accessible names", () => {
    render(<SketchSidebar items={items} collapsed width={200} collapsedWidth={60} data-testid="nav" />);
    const nav = screen.getByTestId("nav");
    expect(nav.style.width).toBe("60px");
    expect(nav.getAttribute("data-state")).toBe("collapsed");
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("title")).toBeNull();
  });

  it("forwards its ref to the nav and passes native props", () => {
    const ref = createRef<HTMLElement>();
    render(<SketchSidebar ref={ref} items={items} id="side" className="mine" size="sm" />);
    expect(ref.current?.tagName).toBe("NAV");
    expect(ref.current?.id).toBe("side");
    expect(ref.current?.className).toContain("mine");
    expect(ref.current?.getAttribute("data-size")).toBe("sm");
  });

  it("calls an item's onClick", async () => {
    const onClick = vi.fn();
    render(<SketchSidebar items={[{ label: "Go", onClick }]} />);
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("shows a collapsed item's label as a tooltip on keyboard focus", async () => {
    render(<SketchSidebar items={items} collapsed />);
    await userEvent.tab();
    expect((await screen.findByRole("tooltip")).textContent).toContain("Home");
  });
});
