import { describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchPagination } from "./SketchPagination";

const page = (n: number) => screen.getByRole("button", { name: `Page ${n}` });

describe("SketchPagination", () => {
  it("tracks the page itself when uncontrolled, starting at defaultValue", async () => {
    render(<SketchPagination totalPages={5} defaultValue={2} />);
    expect(page(2).getAttribute("aria-current")).toBe("page");
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(page(3).getAttribute("aria-current")).toBe("page");
    await userEvent.click(page(5));
    expect(page(5).getAttribute("aria-current")).toBe("page");
  });

  it("disables Previous on the first page and Next on the last", () => {
    const { rerender } = render(<SketchPagination totalPages={3} value={1} />);
    expect((screen.getByRole("button", { name: "Previous page" }) as HTMLButtonElement).disabled).toBe(true);
    rerender(<SketchPagination totalPages={3} value={3} />);
    expect((screen.getByRole("button", { name: "Next page" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("renders from value when controlled", async () => {
    const onValueChange = vi.fn();
    render(<SketchPagination totalPages={5} value={1} onValueChange={onValueChange} />);
    await userEvent.click(page(2));
    expect(onValueChange).toHaveBeenCalledWith(2);
    expect(page(1).getAttribute("aria-current")).toBe("page");
  });

  it("collapses a long run with an ellipsis", () => {
    render(<SketchPagination totalPages={20} defaultValue={10} />);
    expect(screen.queryByRole("button", { name: "Page 5" })).toBeNull();
    expect(page(9)).toBeTruthy();
    expect(page(20)).toBeTruthy();
  });

  it("still takes currentPage and onPageChange, and warns once", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const onPageChange = vi.fn();
    render(<SketchPagination totalPages={4} currentPage={1} onPageChange={onPageChange} />);
    await userEvent.click(page(2));
    expect(onPageChange).toHaveBeenCalledWith(2);
    expect(warn.mock.calls.filter((c) => String(c[0]).includes("SketchPagination"))).toHaveLength(1);
    warn.mockRestore();
  });

  it("forwards its ref to the nav and passes native props", () => {
    const ref = createRef<HTMLElement>();
    render(<SketchPagination ref={ref} totalPages={3} id="pg" className="mine" size="lg" />);
    expect(ref.current?.tagName).toBe("NAV");
    expect(ref.current?.id).toBe("pg");
    expect(ref.current?.className).toContain("mine");
    expect(ref.current?.getAttribute("data-size")).toBe("lg");
  });
});
