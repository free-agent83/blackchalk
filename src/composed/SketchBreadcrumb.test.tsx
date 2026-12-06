import { describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchBreadcrumb } from "./SketchBreadcrumb";

describe("SketchBreadcrumb", () => {
  it("links crumbs with an href, and marks the last crumb as the current page", () => {
    render(<SketchBreadcrumb items={[{ label: "Home", href: "/" }, { label: "Docs", href: "/docs" }, { label: "Page", href: "/docs/page" }]} />);
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/");
    expect(screen.getByRole("link", { name: "Docs" })).toBeTruthy();
    // The last crumb is plain text, not a link.
    expect(screen.queryByRole("link", { name: "Page" })).toBeNull();
    expect(screen.getByText("Page").getAttribute("aria-current")).toBe("page");
  });

  it("makes onClick-only crumbs buttons, and calls the handler", async () => {
    const onClick = vi.fn();
    render(<SketchBreadcrumb items={[{ label: "Up", onClick }, { label: "Here" }]} />);
    await userEvent.click(screen.getByRole("button", { name: "Up" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("takes `as` so a router Link can be used", () => {
    const Link = ({ href, children, ...p }: { href?: string; children?: React.ReactNode }) => <a data-router="" href={href} {...p}>{children}</a>;
    render(<SketchBreadcrumb items={[{ label: "Home", href: "/", as: Link }, { label: "Here" }]} />);
    expect(screen.getByRole("link", { name: "Home" }).hasAttribute("data-router")).toBe(true);
  });

  it("uses a custom separator", () => {
    render(<SketchBreadcrumb separator=">" items={[{ label: "A", href: "/" }, { label: "B" }]} />);
    expect(screen.getByText(">")).toBeTruthy();
  });

  it("forwards its ref to the nav and passes native props", () => {
    const ref = createRef<HTMLElement>();
    render(<SketchBreadcrumb ref={ref} items={[{ label: "A" }]} id="bc" aria-label="Trail" className="mine" />);
    expect(ref.current?.tagName).toBe("NAV");
    expect(ref.current?.getAttribute("aria-label")).toBe("Trail");
    expect(ref.current?.className).toContain("mine");
  });
});
