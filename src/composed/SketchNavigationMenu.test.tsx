import { forwardRef, useState, type ComponentPropsWithoutRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  SketchNavigationMenu,
  SketchNavigationMenuList,
  SketchNavigationMenuItem,
  SketchNavigationMenuTrigger,
  SketchNavigationMenuContent,
  SketchNavigationMenuLink,
  type SketchNavigationMenuProps,
} from "./SketchNavigationMenu";

function Nav(props: SketchNavigationMenuProps) {
  return (
    <SketchNavigationMenu aria-label="Main" {...props}>
      <SketchNavigationMenuList>
        <SketchNavigationMenuItem value="product">
          <SketchNavigationMenuTrigger>Product</SketchNavigationMenuTrigger>
          <SketchNavigationMenuContent>
            <SketchNavigationMenuLink href="#boards" description="Plan">Boards</SketchNavigationMenuLink>
            <SketchNavigationMenuLink href="#notes">Notes</SketchNavigationMenuLink>
          </SketchNavigationMenuContent>
        </SketchNavigationMenuItem>
        <SketchNavigationMenuItem>
          <SketchNavigationMenuLink href="#pricing" active>Pricing</SketchNavigationMenuLink>
        </SketchNavigationMenuItem>
      </SketchNavigationMenuList>
    </SketchNavigationMenu>
  );
}

const trigger = () => screen.getByRole("button", { name: "Product" });
const boards = () => screen.queryByRole("link", { name: /Boards/ });

describe("SketchNavigationMenu", () => {
  it("is a named nav and marks the current link", () => {
    render(<Nav />);
    expect(screen.getByRole("navigation", { name: "Main" })).toBeTruthy();
    const pricing = screen.getByRole("link", { name: "Pricing" });
    expect(pricing.getAttribute("aria-current")).toBe("page");
    expect(pricing.getAttribute("href")).toBe("#pricing");
    expect(pricing.getAttribute("data-state")).toBe("active");
  });

  it("opens a panel with Enter, moves into it with ArrowDown and returns focus on Escape", async () => {
    const onValueChange = vi.fn();
    render(<Nav onValueChange={onValueChange} />);
    await userEvent.tab();
    expect(document.activeElement).toBe(trigger());
    await userEvent.keyboard("{Enter}");
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    expect(onValueChange).toHaveBeenLastCalledWith("product");
    expect(boards()).toBeTruthy();
    expect(boards()!.getAttribute("aria-current")).toBeNull();
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(document.activeElement).toBe(boards()));
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(document.activeElement?.textContent).toBe("Notes"));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(boards()).toBeNull());
    expect(document.activeElement).toBe(trigger());
    expect(onValueChange).toHaveBeenLastCalledWith("");
  });

  it("closes the panel when one of its links is chosen", async () => {
    render(<Nav defaultValue="product" />);
    await userEvent.click(boards()!);
    await waitFor(() => expect(boards()).toBeNull());
  });

  it("follows a controlled value", async () => {
    function Fixture() {
      const [value, setValue] = useState("");
      return (
        <>
          <Nav value={value} onValueChange={setValue} />
          <button onClick={() => setValue("product")}>Show</button>
        </>
      );
    }
    render(<Fixture />);
    await userEvent.click(screen.getByRole("button", { name: "Show" }));
    expect(boards()).toBeTruthy();
  });

  it("renders a router link through `as`, with refs and native props", () => {
    const RouterLink = forwardRef<HTMLAnchorElement, ComponentPropsWithoutRef<"a">>(function RouterLink(props, ref) {
      return <a ref={ref} data-router="" {...props} />;
    });
    const nav = { current: null as HTMLElement | null };
    const link = { current: null as HTMLElement | null };
    const onClick = vi.fn();
    render(
      <SketchNavigationMenu ref={nav} id="nav" size="lg">
        <SketchNavigationMenuList>
          <SketchNavigationMenuItem>
            <SketchNavigationMenuLink as={RouterLink} href="/home" ref={link} data-testid="home" onClick={onClick}>
              Home
            </SketchNavigationMenuLink>
          </SketchNavigationMenuItem>
        </SketchNavigationMenuList>
      </SketchNavigationMenu>,
    );
    const home = screen.getByTestId("home");
    expect(link.current).toBe(home);
    expect(home.getAttribute("href")).toBe("/home");
    expect(home.hasAttribute("data-router")).toBe(true);
    expect(nav.current?.id).toBe("nav");
    expect(nav.current?.getAttribute("data-size")).toBe("lg");
    home.addEventListener("click", (e) => e.preventDefault());
    home.click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
