// Ref and native-prop passthrough for the layout, pattern and commerce components
// (docs/contract.md, section 1). One cheap check each.
import { beforeAll, describe, expect, it, vi } from "vitest";
import { cloneElement, createRef, type ReactElement, type Ref } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchFrame, SketchGrid, SketchPageLayout, SketchPanel, SketchPhoneFrame } from "../layout";
import { SketchAppShell, SketchCardGrid, SketchPageContainer, SketchPageHeader, SketchSection, SketchSettingsLayout, SketchSplitLayout } from ".";
import {
  SketchCartItem,
  SketchCartSummary,
  SketchCompareTable,
  SketchFilterBar,
  SketchInventoryBadge,
  SketchOrderStatus,
  SketchPriceTag,
  SketchProductCard,
  SketchProductGrid,
  SketchRating,
  SketchSearchBar,
  SketchSortSelect,
  SketchSpinViewer,
} from "../ecommerce";

// jsdom lacks the pointer-capture and scroll APIs Radix Select calls.
beforeAll(() => {
  const p = Element.prototype as unknown as Record<string, unknown>;
  p.hasPointerCapture ??= () => false;
  p.setPointerCapture ??= () => {};
  p.releasePointerCapture ??= () => {};
  p.scrollIntoView ??= () => {};
});

const cases: [string, (ref: Ref<never>) => ReactElement, string][] = [
  ["SketchFrame", (ref) => <SketchFrame ref={ref as never}>x</SketchFrame>, "DIV"],
  ["SketchGrid", (ref) => <SketchGrid ref={ref as never}>x</SketchGrid>, "DIV"],
  ["SketchPageLayout", (ref) => <SketchPageLayout ref={ref as never}>x</SketchPageLayout>, "DIV"],
  ["SketchPanel", (ref) => <SketchPanel ref={ref as never} title="t">x</SketchPanel>, "DIV"],
  ["SketchPhoneFrame", (ref) => <SketchPhoneFrame ref={ref as never}>x</SketchPhoneFrame>, "DIV"],
  ["SketchAppShell", (ref) => <SketchAppShell ref={ref as never}>x</SketchAppShell>, "DIV"],
  ["SketchCardGrid", (ref) => <SketchCardGrid ref={ref as never}>x</SketchCardGrid>, "DIV"],
  ["SketchPageContainer", (ref) => <SketchPageContainer ref={ref as never}>x</SketchPageContainer>, "DIV"],
  ["SketchPageHeader", (ref) => <SketchPageHeader ref={ref as never} title="t" />, "DIV"],
  ["SketchSection", (ref) => <SketchSection ref={ref as never} title="t">x</SketchSection>, "SECTION"],
  ["SketchSettingsLayout", (ref) => <SketchSettingsLayout ref={ref as never} nav="n">x</SketchSettingsLayout>, "DIV"],
  ["SketchSplitLayout", (ref) => <SketchSplitLayout ref={ref as never} left="l" right="r" />, "DIV"],
  ["SketchCartItem", (ref) => <SketchCartItem ref={ref as never} name="n" price="1" quantity={1} />, "DIV"],
  ["SketchCartSummary", (ref) => <SketchCartSummary ref={ref as never} subtotal="1" total="1" />, "DIV"],
  ["SketchCompareTable", (ref) => <SketchCompareTable ref={ref as never} products={[{ name: "a", attributes: {} }]} attributes={["x"]} />, "DIV"],
  ["SketchFilterBar", (ref) => <SketchFilterBar ref={ref as never} filters={[{ label: "a" }]} />, "DIV"],
  ["SketchInventoryBadge", (ref) => <SketchInventoryBadge ref={ref as never} status="in-stock" />, "SPAN"],
  ["SketchOrderStatus", (ref) => <SketchOrderStatus ref={ref as never} />, "DIV"],
  ["SketchPriceTag", (ref) => <SketchPriceTag ref={ref as never} price="1" />, "SPAN"],
  ["SketchProductCard", (ref) => <SketchProductCard ref={ref as never} title="t" price="1" />, "DIV"],
  ["SketchProductGrid", (ref) => <SketchProductGrid ref={ref as never}>x</SketchProductGrid>, "DIV"],
  ["SketchRating", (ref) => <SketchRating ref={ref as never} value={3} />, "SPAN"],
  ["SketchSpinViewer", (ref) => <SketchSpinViewer ref={ref as never} frames={["a.png", "b.png"]} />, "DIV"],
];

describe("layout, patterns and commerce: ref and native props", () => {
  it.each(cases)("%s forwards its ref to its root", (_n, make, tag) => {
    const ref = createRef<Element>();
    render(make(ref as never));
    expect(ref.current?.tagName).toBe(tag);
  });

  it.each(cases)("%s passes id and data-*, and merges className and style", (_name, make) => {
    const el = make(null as never);
    const { container } = render(cloneElement(el, { id: "i", "data-x": "1", className: "mine", style: { color: "rgb(1, 2, 3)" } } as object));
    const root = container.firstElementChild as HTMLElement;
    expect(root.id).toBe("i");
    expect(root.getAttribute("data-x")).toBe("1");
    expect(root.getAttribute("class")).toContain("mine");
    expect(root.style.color).toBe("rgb(1, 2, 3)");
  });

  it("SketchSearchBar's ref reaches the input and native props pass through", () => {
    const ref = createRef<HTMLInputElement>();
    render(<SketchSearchBar ref={ref} id="q" name="q" data-x="1" />);
    expect(ref.current?.tagName).toBe("INPUT");
    expect(ref.current?.id).toBe("q");
    expect(ref.current?.name).toBe("q");
  });

  it("SketchSortSelect's ref reaches the trigger; native props go on the wrapper", () => {
    const ref = createRef<HTMLButtonElement>();
    const { container } = render(<SketchSortSelect ref={ref} data-x="1" options={[{ value: "a", label: "A" }]} />);
    expect(ref.current?.tagName).toBe("BUTTON");
    expect((container.firstElementChild as HTMLElement).getAttribute("data-x")).toBe("1");
  });
});

describe("commerce behaviour", () => {
  it("SketchRating sets a value by key, controlled and uncontrolled, and keeps the old API", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<SketchRating defaultValue={2} onValueChange={onValueChange} />);
    const slider = screen.getByRole("slider");
    expect(slider.getAttribute("aria-valuenow")).toBe("2");
    slider.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith(3);
    expect(slider.getAttribute("aria-valuenow")).toBe("3");
    await userEvent.keyboard("{End}");
    expect(slider.getAttribute("aria-valuenow")).toBe("5");

    // Controlled: renders from `value` and does not move until the parent says so.
    rerender(<SketchRating value={1} onValueChange={onValueChange} />);
    expect(screen.getByRole("slider").getAttribute("aria-valuenow")).toBe("1");
    await userEvent.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole("slider").getAttribute("aria-valuenow")).toBe("1");
  });

  it("SketchRating still takes `rating` and `onChange`, and readOnly is an image", async () => {
    const onChange = vi.fn();
    const { rerender } = render(<SketchRating rating={4} onChange={onChange} />);
    expect(screen.getByRole("slider").getAttribute("aria-valuenow")).toBe("4");
    screen.getByRole("slider").focus();
    await userEvent.keyboard("{Home}");
    expect(onChange).toHaveBeenCalledWith(0);
    rerender(<SketchRating rating={3} readOnly />);
    expect(screen.queryByRole("slider")).toBeNull();
    expect(screen.getByRole("img", { name: "Rating: 3 of 5" })).toBeTruthy();
  });

  it("SketchSearchBar reports text through onValueChange and the deprecated onChange(value)", async () => {
    const onValueChange = vi.fn();
    const onChange = vi.fn();
    render(<SketchSearchBar onValueChange={onValueChange} onChange={onChange} />);
    await userEvent.type(screen.getByRole("textbox"), "ab");
    expect(onValueChange).toHaveBeenLastCalledWith("ab");
    expect(onChange).toHaveBeenLastCalledWith("ab");
  });

  it("SketchSortSelect shows the chosen option and reports a pick", async () => {
    const onValueChange = vi.fn();
    render(<SketchSortSelect defaultValue="b" onValueChange={onValueChange} options={[{ value: "a", label: "Price" }, { value: "b", label: "Newest" }]} />);
    const trigger = screen.getByRole("combobox");
    expect(trigger.textContent).toContain("Newest");
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("option", { name: "Price" }));
    expect(onValueChange).toHaveBeenCalledWith("a");
  });

  it("SketchFilterBar chips are non-submitting toggle buttons", async () => {
    const onClick = vi.fn();
    render(<SketchFilterBar aria-label="Filters" filters={[{ label: "Sale", active: true, onClick }, { label: "New" }]} />);
    const sale = screen.getByRole("button", { name: "Sale" });
    expect(sale.getAttribute("aria-pressed")).toBe("true");
    expect(sale.getAttribute("type")).toBe("button");
    expect(screen.getByRole("button", { name: "New" }).getAttribute("aria-pressed")).toBe("false");
    await userEvent.click(sale);
    expect(onClick).toHaveBeenCalled();
  });
});
