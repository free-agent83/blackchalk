import { describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchBadge } from "./SketchBadge";

describe("SketchBadge", () => {
  it("forwards its ref, passes native props and shows variant and size", () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <SketchBadge ref={ref} id="b" data-testid="b" className="mine" variant="muted" size="lg" title="Tag">
        New
      </SketchBadge>,
    );
    const b = screen.getByTestId("b");
    expect(ref.current).toBe(b);
    expect(b.id).toBe("b");
    expect(b.title).toBe("Tag");
    expect(b.className).toBe("mine");
    expect(b.dataset.variant).toBe("muted");
    expect(b.dataset.size).toBe("lg");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("is a removable chip with a real, named button when onRemove is given", async () => {
    const onRemove = vi.fn();
    render(<SketchBadge onRemove={onRemove}>design</SketchBadge>);
    const remove = screen.getByRole("button", { name: "Remove design" });
    expect(remove.getAttribute("type")).toBe("button");
    await userEvent.click(remove);
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it("removes from the keyboard and takes a custom label", async () => {
    const onRemove = vi.fn();
    render(
      <SketchBadge onRemove={onRemove} removeLabel="Clear filter">
        <b>Open</b>
      </SketchBadge>,
    );
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Clear filter" }));
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onRemove).toHaveBeenCalledTimes(2);
  });
});
