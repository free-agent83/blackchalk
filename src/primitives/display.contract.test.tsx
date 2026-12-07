// Ref and native-prop passthrough, data attributes and roles for the display primitives and
// feedback components (docs/contract.md, sections 1 and 2). One cheap check each.
import { describe, expect, it, vi } from "vitest";
import { cloneElement, createRef, type ReactElement, type Ref } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchCard, SketchCardContent, SketchCardDescription, SketchCardFooter, SketchCardHeader, SketchCardTitle } from "./SketchCard";
import { SketchText } from "./SketchText";
import { SketchOutline } from "./SketchOutline";
import { SketchShape } from "./SketchShape";
import { SketchIcon } from "./SketchIcon";
import { SketchDivider } from "./SketchDivider";
import { SketchVerticalDivider } from "./SketchVerticalDivider";
import { SketchProgress } from "./SketchProgress";
import { SketchSpinner } from "./SketchSpinner";
import { SketchPaper } from "./SketchPaper";
import { SketchSkeleton } from "../feedback/SketchSkeleton";
import { SketchImagePlaceholder } from "../feedback/SketchImagePlaceholder";
import { SketchAlert } from "../feedback/SketchAlert";
import { SketchEmptyState } from "../feedback/SketchEmptyState";
import { SketchList } from "../composed/SketchList";
import { SketchListItem } from "../composed/SketchListItem";
import { SketchButtonGroup } from "../composed/SketchButtonGroup";
import { SketchThemeToggle } from "../composed/SketchThemeToggle";

const cases: [string, (ref: Ref<never>) => ReactElement, string][] = [
  ["SketchCard", (ref) => <SketchCard ref={ref as never}>x</SketchCard>, "DIV"],
  ["SketchText", (ref) => <SketchText ref={ref as never}>x</SketchText>, "P"],
  ["SketchOutline", (ref) => <SketchOutline ref={ref as never}>x</SketchOutline>, "DIV"],
  ["SketchShape", (ref) => <SketchShape ref={ref as never} shape="circle" />, "svg"],
  ["SketchIcon", (ref) => <SketchIcon ref={ref as never} name="bell" />, "svg"],
  ["SketchDivider", (ref) => <SketchDivider ref={ref as never} />, "DIV"],
  ["SketchVerticalDivider", (ref) => <SketchVerticalDivider ref={ref as never} />, "DIV"],
  ["SketchProgress", (ref) => <SketchProgress ref={ref as never} value={3} />, "DIV"],
  ["SketchSpinner", (ref) => <SketchSpinner ref={ref as never} />, "SPAN"],
  ["SketchPaper", (ref) => <SketchPaper ref={ref as never} />, "DIV"],
  ["SketchSkeleton", (ref) => <SketchSkeleton ref={ref as never} />, "DIV"],
  ["SketchImagePlaceholder", (ref) => <SketchImagePlaceholder ref={ref as never} />, "DIV"],
  ["SketchAlert", (ref) => <SketchAlert ref={ref as never} title="t" />, "DIV"],
  ["SketchEmptyState", (ref) => <SketchEmptyState ref={ref as never} title="t" />, "DIV"],
  ["SketchList", (ref) => <SketchList ref={ref as never} />, "DIV"],
  ["SketchListItem", (ref) => <SketchListItem ref={ref as never} />, "DIV"],
  ["SketchButtonGroup", (ref) => <SketchButtonGroup ref={ref as never} />, "DIV"],
  ["SketchThemeToggle", (ref) => <SketchThemeToggle ref={ref as never} />, "INPUT"],
];

describe("display components: ref and native props", () => {
  it.each(cases)("%s forwards its ref to its root", (_name, make, tag) => {
    const ref = createRef<Element>();
    render(make(ref as never));
    expect(ref.current?.tagName.toLowerCase()).toBe(tag.toLowerCase());
  });

  it.each(cases)("%s passes id, data-* and merges className and style", (name, make) => {
    // Re-render with the extra props by cloning the element.
    const el = make(null as never);
    const { container } = render(cloneElement(el, { id: "i", "data-x": "1", className: "mine", style: { color: "rgb(1, 2, 3)" } } as object));
    const root = (name === "SketchThemeToggle" ? container.querySelector("input") : container.firstElementChild) as HTMLElement;
    expect(root.id).toBe("i");
    expect(root.getAttribute("data-x")).toBe("1");
    if (name !== "SketchThemeToggle") {
      expect(root.getAttribute("class")).toContain("mine");
      expect(root.style.color).toBe("rgb(1, 2, 3)");
    }
  });
});

describe("SketchCard", () => {
  it("renders as another element with `as` and shows its variant", () => {
    render(
      <>
        <SketchCard as="section" aria-label="s" data-testid="plain" />
        <SketchCard inverted data-testid="inv" />
        <SketchCard surface data-testid="sur" />
      </>,
    );
    expect(screen.getByTestId("plain").tagName).toBe("SECTION");
    expect(screen.getByTestId("plain").dataset.variant).toBe("default");
    expect(screen.getByTestId("inv").dataset.variant).toBe("inverted");
    // Inversion is a stylesheet rule on data-variant, not a forced data-theme.
    expect(screen.getByTestId("inv").hasAttribute("data-theme")).toBe(false);
    expect(screen.getByTestId("sur").dataset.variant).toBe("surface");
  });

  it("composes from its parts", () => {
    render(
      <SketchCard>
        <SketchCardHeader data-testid="h">
          <SketchCardTitle>Plan</SketchCardTitle>
          <SketchCardDescription>Billing</SketchCardDescription>
        </SketchCardHeader>
        <SketchCardContent>Body</SketchCardContent>
        <SketchCardFooter>Foot</SketchCardFooter>
      </SketchCard>,
    );
    expect(screen.getByRole("heading", { name: "Plan" }).tagName).toBe("H3");
    expect(screen.getByText("Billing").dataset.variant).toBe("caption");
    expect(screen.getByText("Body")).toBeTruthy();
    expect(screen.getByText("Foot")).toBeTruthy();
  });

  it("is clickable and passes role and aria props through", async () => {
    const onClick = vi.fn();
    render(<SketchCard onClick={onClick} role="button" tabIndex={0} aria-label="Pick" />);
    await userEvent.click(screen.getByRole("button", { name: "Pick" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("SketchIcon", () => {
  it("is hidden unless labelled, then an image", () => {
    const { rerender, container } = render(<SketchIcon name="bell" />);
    const svg = () => container.querySelector("svg")!;
    expect(svg().getAttribute("aria-hidden")).toBe("true");
    expect(svg().getAttribute("role")).toBeNull();
    rerender(<SketchIcon name="bell" aria-label="Notifications" />);
    expect(screen.getByRole("img", { name: "Notifications" })).toBe(svg());
    expect(svg().getAttribute("aria-hidden")).toBeNull();
  });

  it("takes pixel sizes and control sizes, and the new SaaS names exist", () => {
    const { container, rerender } = render(<SketchIcon name="log-out" size="lg" />);
    expect(container.querySelector("svg")!.getAttribute("width")).toBe("24");
    expect(container.querySelectorAll("path").length).toBeGreaterThan(0);
    rerender(<SketchIcon name="help" size={18} />);
    expect(container.querySelector("svg")!.getAttribute("width")).toBe("18");
    expect(container.querySelectorAll("path").length).toBeGreaterThan(0);
    rerender(<SketchIcon name="not-an-icon" />);
    expect(container.querySelector("rect")).toBeTruthy();
  });
});

describe("SketchProgress", () => {
  it("is a progressbar with its value", () => {
    render(<SketchProgress value={40} aria-label="Upload" />);
    const p = screen.getByRole("progressbar", { name: "Upload" });
    expect(p.getAttribute("aria-valuenow")).toBe("40");
    expect(p.getAttribute("aria-valuemax")).toBe("100");
    expect(p.dataset.state).toBe("loading");
  });
  it("is indeterminate with value null: no value announced", () => {
    render(<SketchProgress value={null} aria-label="Working" />);
    const p = screen.getByRole("progressbar");
    expect(p.hasAttribute("aria-valuenow")).toBe(false);
    expect(p.dataset.state).toBe("indeterminate");
  });
  it("says complete at the max", () => {
    render(<SketchProgress value={100} />);
    expect(screen.getByRole("progressbar").dataset.state).toBe("complete");
  });
  it("writes its value after the bar: a percentage, or the raw value", () => {
    const label = () => screen.getByRole("progressbar").querySelector("[data-progress-value]")?.textContent ?? "";
    const { rerender } = render(<SketchProgress value={42} percentage aria-label="Upload" />);
    expect(label()).toBe("42%");
    rerender(<SketchProgress value={42} aria-label="Upload" />);
    expect(label()).toBe("42");
    rerender(<SketchProgress value={null} aria-label="Upload" />);
    expect(screen.getByRole("progressbar").textContent).toBe("");
  });
  it("keeps the label slot as wide as its widest value, so the track never changes width", () => {
    const sizer = () => screen.getByRole("progressbar").querySelector("[data-progress-sizer]");
    const { rerender } = render(<SketchProgress value={0} percentage aria-label="Upload" />);
    expect(sizer()?.textContent).toBe("100%");
    expect((sizer() as HTMLElement).style.visibility).toBe("hidden");
    rerender(<SketchProgress value={3} max={250} aria-label="Upload" />);
    expect(sizer()?.textContent).toBe("250");
  });
});

describe("SketchSpinner / SketchSkeleton / SketchDivider", () => {
  it("spinner is a status named Loading, and takes a control size", () => {
    render(<SketchSpinner size="sm" />);
    const s = screen.getByRole("status", { name: "Loading" });
    expect(s.dataset.size).toBe("sm");
  });
  it("skeleton shapes and lines", () => {
    const { container, rerender } = render(<SketchSkeleton shape="circle" width={48} />);
    expect((container.firstElementChild as HTMLElement).dataset.shape).toBe("circle");
    expect((container.firstElementChild as HTMLElement).style.height).toBe("48px");
    rerender(<SketchSkeleton lines={3} />);
    expect(container.firstElementChild!.children).toHaveLength(3);
  });
  it("divider is a separator unless decorative", () => {
    const { rerender } = render(<SketchDivider />);
    expect(screen.getByRole("separator")).toBeTruthy();
    rerender(<SketchDivider decorative />);
    expect(screen.queryByRole("separator")).toBeNull();
  });
});

describe("SketchAlert", () => {
  it("announces by severity and renders title, description and action", async () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <SketchAlert variant="error" title="Payment failed" description="Card declined" action={<button>Retry</button>} onClose={onClose} />,
    );
    const a = screen.getByRole("alert");
    expect(a.dataset.variant).toBe("error");
    expect(screen.getByText("Payment failed")).toBeTruthy();
    expect(screen.getByText("Card declined")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Retry" })).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onClose).toHaveBeenCalled();
    rerender(<SketchAlert variant="success" title="Done" />);
    expect(screen.getByRole("status")).toBeTruthy();
  });
});

describe("SketchListItem / SketchList", () => {
  it("activates from the keyboard only when it has onClick", async () => {
    const onClick = vi.fn();
    const { rerender } = render(<SketchListItem>Plain</SketchListItem>);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<SketchListItem onClick={onClick} active>Row</SketchListItem>);
    const row = screen.getByRole("button", { name: "Row" });
    expect(row.dataset.state).toBe("active");
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });
  it("is a list of items", () => {
    render(<SketchList><SketchListItem>a</SketchListItem><SketchListItem>b</SketchListItem></SketchList>);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("list")).toBeTruthy();
  });
});

describe("SketchThemeToggle", () => {
  it("flips the document theme and reports it", async () => {
    const onThemeChange = vi.fn();
    render(<SketchThemeToggle onThemeChange={onThemeChange} />);
    await userEvent.click(screen.getByRole("switch", { name: "Dark mode" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(onThemeChange).toHaveBeenLastCalledWith("dark");
    await userEvent.click(screen.getByRole("switch"));
    expect(document.documentElement.hasAttribute("data-theme")).toBe(false);
  });
});

describe("SketchShape / SketchEmptyState", () => {
  it("shape is hidden unless labelled", () => {
    const { container, rerender } = render(<SketchShape shape="triangle" />);
    expect(container.querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
    rerender(<SketchShape shape="triangle" aria-label="Triangle" />);
    expect(screen.getByRole("img", { name: "Triangle" })).toBeTruthy();
  });
  it("empty state accepts nodes for title and description", () => {
    render(<SketchEmptyState title={<b>None</b>} description={<i>Add one</i>} />);
    expect(screen.getByText("None").tagName).toBe("B");
  });
});

describe("SketchIcon stroke", () => {
  it("draws with the same pen at every size (the stroke does not scale)", () => {
    const { container } = render(
      <>
        <SketchIcon name="bell" size={16} />
        <SketchIcon name="bell" size={48} />
      </>,
    );
    const paths = [...container.querySelectorAll("path")];
    expect(paths.length).toBeGreaterThan(1);
    for (const p of paths) {
      expect(p.getAttribute("vector-effect")).toBe("non-scaling-stroke");
      expect(p.getAttribute("stroke-width")).toBe("2");
    }
  });
});
