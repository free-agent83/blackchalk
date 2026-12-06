import { describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SketchSearchInput } from "./SketchSearchInput";

describe("SketchSearchInput", () => {
  it("forwards its ref to the native input and defaults the placeholder", () => {
    const ref = createRef<HTMLInputElement>();
    render(<SketchSearchInput ref={ref} />);
    expect(ref.current?.tagName).toBe("INPUT");
    expect(ref.current?.placeholder).toBe("Search…");
  });

  it("passes native props through", () => {
    render(<SketchSearchInput aria-label="Find" id="q" name="q" autoComplete="off" data-testid="s" />);
    const i = screen.getByTestId("s") as HTMLInputElement;
    expect(i.id).toBe("q");
    expect(i.name).toBe("q");
    expect(i.autocomplete).toBe("off");
  });

  it("is uncontrolled with defaultValue and calls onChange(event) and onValueChange(value)", async () => {
    const onChange = vi.fn();
    const onValueChange = vi.fn();
    render(<SketchSearchInput aria-label="Find" defaultValue="in" onChange={onChange} onValueChange={onValueChange} />);
    const i = screen.getByLabelText("Find") as HTMLInputElement;
    await userEvent.type(i, "v");
    expect(i.value).toBe("inv");
    expect(onChange.mock.calls[0][0].target).toBe(i);
    expect(onValueChange).toHaveBeenLastCalledWith("inv");
  });

  it("holds a controlled value", async () => {
    render(<SketchSearchInput aria-label="Find" value="fixed" onChange={() => {}} />);
    const i = screen.getByLabelText("Find") as HTMLInputElement;
    await userEvent.type(i, "x");
    expect(i.value).toBe("fixed");
  });

  it("works with register()-style wiring", async () => {
    const store: Record<string, string> = {};
    const onBlur = vi.fn();
    let el: HTMLInputElement | null = null;
    render(
      <SketchSearchInput
        aria-label="Find"
        name="q"
        ref={(n) => {
          el = n;
        }}
        onChange={(e) => {
          store[e.target.name] = e.target.value;
        }}
        onBlur={onBlur}
      />,
    );
    expect(el).toBeInstanceOf(HTMLInputElement);
    await userEvent.type(screen.getByLabelText("Find"), "abc");
    expect(store.q).toBe("abc");
    await userEvent.tab();
    expect(onBlur).toHaveBeenCalled();
  });

  it("shows invalid and size state", () => {
    render(<SketchSearchInput aria-label="Find" invalid size="lg" />);
    const i = screen.getByLabelText("Find");
    expect(i.getAttribute("aria-invalid")).toBe("true");
    expect(i.hasAttribute("data-invalid")).toBe(true);
    expect(i.dataset.size).toBe("lg");
  });
});
