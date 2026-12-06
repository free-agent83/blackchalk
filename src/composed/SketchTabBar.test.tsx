import { describe, expect, it, vi } from "vitest";
import { createRef, forwardRef, type AnchorHTMLAttributes } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchTabBar } from "./SketchTabBar";

const items = [
  { icon: "home" as const, label: "Home" },
  { icon: "search" as const, label: "Search" },
  { icon: "user" as const, label: "Me" },
];

describe("SketchTabBar", () => {
  it("tracks the current item itself when uncontrolled", async () => {
    render(<SketchTabBar items={items} defaultValue="1" />);
    expect(screen.getByRole("button", { name: "Search" }).getAttribute("aria-current")).toBe("page");
    await userEvent.click(screen.getByRole("button", { name: "Me" }));
    expect(screen.getByRole("button", { name: "Me" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("button", { name: "Search" }).getAttribute("aria-current")).toBeNull();
  });

  it("renders from value when controlled", async () => {
    const onValueChange = vi.fn();
    render(<SketchTabBar items={items} value="0" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Me" }));
    expect(onValueChange).toHaveBeenCalledWith("2");
    expect(screen.getByRole("button", { name: "Home" }).getAttribute("data-state")).toBe("active");
  });

  it("renders links for items with an href, and takes `as` for a router Link", async () => {
    const Link = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement>>((p, ref) => <a ref={ref} data-router="" {...p} />);
    render(
      <SketchTabBar
        items={[
          { icon: "home", label: "Home", href: "/" },
          { icon: "search", label: "Search", href: "/s", as: Link },
        ]}
        defaultValue="1"
      />,
    );
    const home = screen.getByRole("link", { name: "Home" });
    expect(home.getAttribute("href")).toBe("/");
    expect(home.getAttribute("aria-current")).toBeNull();
    const search = screen.getByRole("link", { name: "Search" });
    expect(search.getAttribute("aria-current")).toBe("page");
    expect(search.hasAttribute("data-router")).toBe(true);
  });

  it("still takes activeIndex and onChange(index)", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const onChange = vi.fn();
    render(<SketchTabBar items={items} activeIndex={0} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Me" }));
    expect(onChange).toHaveBeenCalledWith(2);
    vi.restoreAllMocks();
  });

  it("forwards its ref to the nav and passes native props", () => {
    const ref = createRef<HTMLElement>();
    render(<SketchTabBar ref={ref} items={items} data-testid="bar" className="mine" />);
    expect(ref.current?.tagName).toBe("NAV");
    expect(ref.current?.className).toContain("mine");
    expect(screen.getByTestId("bar")).toBe(ref.current);
  });
});
